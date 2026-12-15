import Breadcrumb from "components/Common/Breadcrumb"
import { t } from "i18next"
import React, { useState, useEffect, useRef, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import axios from "axios"
import {
  Card,
  CardBody,
  Row,
  Col,
  Input,
  Button,
  Container,
  Spinner,
} from "reactstrap"
import {
  getAllLoadings,
  clearAllLoadingsState,
  getPreUnloadingDetail,
  submitPreUnloadingSellerResponse,
  uploadPreUnloadingSamplingVideo,
  clearContractUnloadingState,
} from "store/actions"
import { get } from "helpers/api_helper"
import {
  postJwtUploadPresign,
  postJwtCreateContractUnloading,
  postJwtSubmitPreUnloading,
  getJwtUploadDownloadUrl,
} from "helpers/fakebackend_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import Swal from "sweetalert2"

// ─── State machine config ────────────────────────────────────────────────────
const STATE_LABELS = {
  pending: { label: "Awaiting Seller Response", color: "#f1b44c", bg: "#fff8ec" },
  sampling_video_requested: { label: "Sampling Video Requested", color: "#50a5f1", bg: "#eef6ff" },
  sampling_video_uploaded: { label: "Video Uploaded – Seller Reviewing", color: "#7b5ea7", bg: "#f3efff" },
  surveyor_witness_requested: { label: "Surveyor / Witness Requested", color: "#34c38f", bg: "#eafbf4" },
  accepted: { label: "Accepted", color: "#34c38f", bg: "#eafbf4" },
}

const TERMINAL_STATES = ["surveyor_witness_requested", "accepted"]

// ─── Small shared UI pieces ───────────────────────────────────────────────────
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"

const StatCard = ({ icon, label, value, color, bg }) => (
  <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
    <div style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <i className={icon} style={{ fontSize: 22, color }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#1a1f36", lineHeight: 1.2 }}>{value}</p>
    </div>
  </div>
)

// ─── Extract IDs from a loadingCommodityDetail item ──────────────────────────
const getCommodityIds = (c) => ({
  commodity_category_id: c.commodity_category_id ?? c.category?.id,
  commodity_subcategory_id: c.commodity_subcategory_id ?? c.subcategory?.id,
  commodity_variety_id: c.commodity_variety_id ?? c.variety?.id,
})

const getCommodityLabel = (c) => {
  const cat = c.category?.category_name || `Cat ${c.commodity_category_id ?? "?"}`
  const sub = c.subcategory?.subcategory_name || `Sub ${c.commodity_subcategory_id ?? "?"}`
  const varr = c.variety?.variety_name || `Var ${c.commodity_variety_id ?? "?"}`
  return `${cat} › ${sub} › ${varr}`
}

// ─── S3 upload helper ─────────────────────────────────────────────────────────
const uploadFileToS3 = async (file, resourceType = "pre_unloading", contractId) => {
  const presignData = await postJwtUploadPresign({
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    resource_type: resourceType,
    contract_id: contractId,
  })
  await axios.put(presignData.upload_url, file, { headers: { "Content-Type": file.type } })
  return presignData.object_key
}

const PreUnloadingDetails = () => {
  const dispatch = useDispatch()

  // ── Redux ──────────────────────────────────────────────────────────────────
  const { loadings, loading: loadingsLoading, error: loadingsError } = useSelector(s => s.AllLoadings)
  const {
    preUnloadingDetail,
    loadingPreDetail,
    submittingSellerResponse,
    uploadingSamplingVideo,
    error: unloadingError,
  } = useSelector(s => s.ContractUnloading)

  // ── phase: 'list' | 'commodities' | 'documents' | 'status' ───────────────
  const [phase, setPhase] = useState("list")
  const [selectedLoading, setSelectedLoading] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedGroups, setExpandedGroups] = useState(new Set())

  // ── commodity selection (from loading's own commodities) ──────────────────
  // selectedCommodityIdxs: Set of indices into selectedLoading.loadingCommodityDetails
  const [selectedCommodityIdxs, setSelectedCommodityIdxs] = useState(new Set())

  // ── documents fields ───────────────────────────────────────────────────────
  const [qualityFile, setQualityFile] = useState(null)
  const [weightFile, setWeightFile] = useState(null)
  const [remarks, setRemarks] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // ── role ───────────────────────────────────────────────────────────────────
  const [myRole, setMyRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)

  // ── sampling video ─────────────────────────────────────────────────────────
  const [videoFile, setVideoFile] = useState(null)
  const [uploadingVideoToS3, setUploadingVideoToS3] = useState(false)
  const videoInputRef = useRef()

  // ── On mount ───────────────────────────────────────────────────────────────
  useEffect(() => {
    dispatch(getAllLoadings())
    return () => {
      dispatch(clearAllLoadingsState())
      dispatch(clearContractUnloadingState())
    }
  }, [dispatch])

  // ── Errors ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (unloadingError) {
      Swal.fire({ icon: "error", title: "Error", text: unloadingError, confirmButtonColor: "#556ee6" })
      dispatch(clearContractUnloadingState())
    }
  }, [unloadingError])

  // ── Seller response toast ──────────────────────────────────────────────────
  const prevSellerResp = useRef(null)
  useEffect(() => {
    if (preUnloadingDetail && !submittingSellerResponse) {
      const s = preUnloadingDetail?.seller_response
      if (s && s !== prevSellerResp.current) {
        prevSellerResp.current = s
        Swal.fire({ icon: "success", title: "Done", text: STATE_LABELS[s]?.label || "Response recorded.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      }
    }
  }, [preUnloadingDetail, submittingSellerResponse])

  useEffect(() => {
    if (preUnloadingDetail && !uploadingSamplingVideo && videoFile) {
      Swal.fire({ icon: "success", title: "Video Uploaded!", text: "Seller can now review and respond.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      setVideoFile(null)
    }
  }, [preUnloadingDetail, uploadingSamplingVideo])

  // ── Stat cards ─────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    if (!loadings || !loadings.length) return { total: 0, today: 0, trucks: 0, qty: 0 }
    const todayStr = new Date().toDateString()
    const trucks = new Set()
    let qty = 0, today = 0
    loadings.forEach(rec => {
      if (rec.truck_no) trucks.add(rec.truck_no)
      if (rec.date_of_loading && new Date(rec.date_of_loading).toDateString() === todayStr) today++
      if (Array.isArray(rec.loadingCommodityDetails))
        rec.loadingCommodityDetails.forEach(c => { qty += parseFloat(c.loaded_quantity || 0) })
    })
    return { total: loadings.length, today, trucks: trucks.size, qty: parseFloat(qty.toFixed(2)) }
  }, [loadings])

  // ── Filtered + grouped ─────────────────────────────────────────────────────
  const filteredLoadings = useMemo(() => {
    if (!loadings || !loadings.length) return []
    if (!searchTerm.trim()) return loadings
    const q = searchTerm.toLowerCase()
    return loadings.filter(r =>
      (r.contract_number || "").toLowerCase().includes(q) ||
      (r.truck_no || "").toLowerCase().includes(q) ||
      (r.driver_name || "").toLowerCase().includes(q) ||
      (r.invoice_number || "").toLowerCase().includes(q)
    )
  }, [loadings, searchTerm])

  const groupedLoadings = useMemo(() => {
    const map = new Map()
    filteredLoadings.forEach(rec => {
      const key = rec.contract_number || "(No Contract)"
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(rec)
    })
    return Array.from(map.entries()).sort(([, a], [, b]) => b.length - a.length)
  }, [filteredLoadings])

  const toggleGroup = (key) => setExpandedGroups(prev => {
    const next = new Set(prev)
    next.has(key) ? next.delete(key) : next.add(key)
    return next
  })

  const hasBuyerPermission = async contract => {
    if (!contract?.contract_id) return false

    try {
      const endpoint = GET_CONTRACT_MY_ROLE.replace(":id", contract.contract_id)
      const res = await get(endpoint)
      const roles = (res?.my_roles || []).map(r => r.toLowerCase())
      return roles.some(r => r.includes("buyer"))
    } catch {
      return false
    }
  }

  const handleUpdateLoading = async rec => {
    const allowed = await hasBuyerPermission(rec)
    if (!allowed) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "You do not have permission for this action. Only buyer can perform pre-unloading operations!",
        confirmButtonColor: "#556ee6",
      })
      return
    }

    handleSelectLoading(rec)
  }

  // ── Select a loading record ────────────────────────────────────────────────
  const handleSelectLoading = async (rec) => {
    setSelectedLoading(rec)
    dispatch(clearContractUnloadingState())
    setQualityFile(null)
    setWeightFile(null)
    setRemarks("")
    setSubmitError(null)

    // Pre-select ALL commodities from this loading
    const all = Array.isArray(rec.loadingCommodityDetails) ? rec.loadingCommodityDetails : []
    setSelectedCommodityIdxs(new Set(all.map((_, i) => i)))

    if (rec.contract_unloading_id) {
      await fetchRoleForContract(rec.contract_id)
      dispatch(getPreUnloadingDetail(rec.contract_unloading_id))
      setPhase("status")
    } else {
      setPhase("commodities")
    }
  }

  // ── Fetch role ─────────────────────────────────────────────────────────────
  const fetchRoleForContract = async (contractId) => {
    if (!contractId) { setMyRole("buyer"); return }
    setRoleLoading(true)
    try {
      const endpoint = GET_CONTRACT_MY_ROLE.replace(":id", contractId)
      const res = await get(endpoint)
      const roles = (res?.my_roles || []).map(r => r.toLowerCase())
      if (roles.some(r => r.includes("buyer"))) setMyRole("buyer")
      else if (roles.some(r => r.includes("seller"))) setMyRole("seller")
      else setMyRole("buyer")
    } catch {
      setMyRole("buyer")
    } finally {
      setRoleLoading(false)
    }
  }

  // ── Toggle commodity selection ─────────────────────────────────────────────
  const toggleCommodity = (idx) => {
    setSelectedCommodityIdxs(prev => {
      const next = new Set(prev)
      next.has(idx) ? next.delete(idx) : next.add(idx)
      return next
    })
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (selectedCommodityIdxs.size === 0) {
      Swal.fire({ icon: "warning", title: "No Commodities", text: "Please select at least one commodity.", confirmButtonColor: "#556ee6" })
      return
    }
    if (!qualityFile && !weightFile) {
      Swal.fire({ icon: "warning", title: "No documents", text: "Please upload at least one document.", confirmButtonColor: "#556ee6" })
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      let qualityKey = null, weightKey = null
      if (qualityFile) qualityKey = await uploadFileToS3(qualityFile, "pre_unloading", selectedLoading?.contract_id)
      if (weightFile) weightKey = await uploadFileToS3(weightFile, "pre_unloading", selectedLoading?.contract_id)

      const allCommodities = selectedLoading.loadingCommodityDetails || []
      const payload = {
        commodities: [...selectedCommodityIdxs].map(i => getCommodityIds(allCommodities[i])),
      }
      if (qualityKey) payload.pre_claim_quality_report = qualityKey
      if (weightKey) payload.pre_claim_weight_scale_ticket = weightKey
      if (remarks.trim()) payload.remarks = remarks.trim()

      let unloadingId = selectedLoading.contract_unloading_id
      if (!unloadingId) {
        const res = await postJwtCreateContractUnloading({
          contract_loading_id: selectedLoading.id,
          contract_number: selectedLoading.contract_number,
          contract_id: selectedLoading.contract_id,
          invoice_id: selectedLoading.invoice_id,
          expected_arrival_date: new Date().toISOString(),
          actual_arrival_date: new Date().toISOString(),
          destination_location: "Warehouse",
          unloading_status: "pending",
        })
        unloadingId = res?.contractUnloading?.id ?? res?.data?.contractUnloading?.id ?? res?.data?.id ?? res?.id
        if (!unloadingId) throw new Error("Could not get unloading record ID")
      }

      await postJwtSubmitPreUnloading(unloadingId, payload)
      await fetchRoleForContract(selectedLoading.contract_id)
      dispatch(getPreUnloadingDetail(unloadingId))

      Swal.fire({ icon: "success", title: "Submitted!", text: "Pre-unloading details submitted successfully.", confirmButtonColor: "#556ee6", timer: 2500, timerProgressBar: true })
      setPhase("status")
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Submission failed. Please try again."
      setSubmitError(msg)
      Swal.fire({ icon: "error", title: "Error", text: msg, confirmButtonColor: "#556ee6" })
    } finally {
      setSubmitting(false)
    }
  }

  // ── Seller response ────────────────────────────────────────────────────────
  const handleSellerResponse = (responseValue) => {
    const unloadingId = preUnloadingDetail?.contract_unloading_id || selectedLoading?.contract_unloading_id
    if (!unloadingId) return
    const labels = { surveyor_witness: "Send Surveyor / Witness", sampling_video: "Request Sampling Video", accept: "Accept Reports" }
    Swal.fire({
      title: "Confirm Response", text: `Send response: "${labels[responseValue]}"?`,
      icon: "question", showCancelButton: true, confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd", confirmButtonText: "Yes, confirm",
    }).then(r => { if (r.isConfirmed) dispatch(submitPreUnloadingSellerResponse(unloadingId, responseValue)) })
  }

  const handleVideoUpload = async () => {
    if (!videoFile || uploadingVideoToS3) return
    const unloadingId = preUnloadingDetail?.contract_unloading_id || selectedLoading?.contract_unloading_id
    if (!unloadingId) return
    try {
      setUploadingVideoToS3(true)
      const videoKey = await uploadFileToS3(videoFile, "pre_unloading", selectedLoading?.contract_id)
      dispatch(uploadPreUnloadingSamplingVideo(unloadingId, {
        sampling_video: videoKey,
      }))
    } catch (error) {
      const msg = error?.response?.data?.message || error?.message || "Failed to upload sampling video"
      Swal.fire({ icon: "error", title: "Error", text: msg, confirmButtonColor: "#556ee6" })
    } finally {
      setUploadingVideoToS3(false)
    }
  }

  const openDocument = async (path) => {
    if (!path) return
    try {
      let finalUrl = path
      if (!/^https?:\/\//i.test(path)) {
        const response = await getJwtUploadDownloadUrl({ key: path, sensitive: true })
        finalUrl = response?.download_url || response?.url || response?.data?.download_url || response?.data?.url
        if (!finalUrl) throw new Error("Could not get document URL")
      }
      window.open(finalUrl, "_blank", "noopener,noreferrer")
    } catch {
      window.open(path, "_blank", "noopener,noreferrer")
    }
  }

  // ── Render helpers ─────────────────────────────────────────────────────────
  const sellerResponseState = preUnloadingDetail?.seller_response
  const isTerminal = TERMINAL_STATES.includes(sellerResponseState)

  const renderStatusBadge = () => {
    if (!sellerResponseState) return null
    const cfg = STATE_LABELS[sellerResponseState] || { label: sellerResponseState, color: "#74788d", bg: "#f8f9fa" }
    return (
      <span className="rounded-pill px-3 py-1 fw-semibold" style={{ background: cfg.bg, color: cfg.color, fontSize: 13 }}>
        <i className="mdi mdi-circle-medium me-1" />{cfg.label}
      </span>
    )
  }

  const renderSellerActions = () => {
    if (myRole !== "seller" || !preUnloadingDetail || isTerminal) return null
    const s = sellerResponseState
    return (
      <div className="mt-3">
        <div className="text-muted mb-2" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Your Response</div>
        <div className="d-flex flex-wrap gap-2">
          {(s === "pending" || s === "sampling_video_uploaded") && (
            <Button size="sm" style={{ background: "#eef0fb", color: "#556ee6", border: "none", borderRadius: 6 }} disabled={submittingSellerResponse} onClick={() => handleSellerResponse("surveyor_witness")}>
              <i className="mdi mdi-account-hard-hat me-1" /> Send Surveyor / Witness
            </Button>
          )}
          {s === "pending" && (
            <Button size="sm" style={{ background: "#eef6ff", color: "#50a5f1", border: "none", borderRadius: 6 }} disabled={submittingSellerResponse} onClick={() => handleSellerResponse("sampling_video")}>
              <i className="mdi mdi-video me-1" /> Request Sampling Video
            </Button>
          )}
          {(s === "pending" || s === "sampling_video_uploaded") && (
            <Button size="sm" style={{ background: "#eafbf4", color: "#34c38f", border: "none", borderRadius: 6 }} disabled={submittingSellerResponse} onClick={() => handleSellerResponse("accept")}>
              <i className="mdi mdi-check-circle me-1" /> Accept Reports
            </Button>
          )}
          {submittingSellerResponse && <Spinner size="sm" className="ms-2 align-self-center" />}
        </div>
      </div>
    )
  }

  const renderBuyerVideoUpload = () => {
    if (myRole !== "buyer" || sellerResponseState !== "sampling_video_requested") return null
    return (
      <div className="mt-3 p-3 rounded-2" style={{ background: "#eef6ff", border: "1px solid #b8d9f7" }}>
        <div className="fw-semibold mb-1" style={{ color: "#50a5f1" }}><i className="mdi mdi-video me-1" /> Seller has requested a sampling video</div>
        <div className="text-muted mb-2" style={{ fontSize: 13 }}>Upload the video so the seller can review and respond.</div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <input type="file" accept="video/*" hidden ref={videoInputRef} onChange={e => setVideoFile(e.target.files[0])} />
          <Button size="sm" color="primary" outline onClick={() => videoInputRef.current.click()}><i className="mdi mdi-upload me-1" /> Choose Video</Button>
          {videoFile && <span className="text-muted" style={{ fontSize: 13 }}>{videoFile.name}</span>}
          {videoFile && (
            <Button size="sm" color="primary" onClick={handleVideoUpload} disabled={uploadingSamplingVideo || uploadingVideoToS3}>
              {uploadingSamplingVideo || uploadingVideoToS3 ? <Spinner size="sm" /> : <><i className="mdi mdi-send me-1" />Upload</>}
            </Button>
          )}
        </div>
      </div>
    )
  }

  const renderDocRow = (label, path) => {
    if (!path) return null
    return (
      <div className="d-flex align-items-center gap-2 py-1">
        <i className="mdi mdi-file-document-outline text-primary" />
        <span style={{ fontSize: 13, color: "#495057" }}>{label}:</span>
        <button
          type="button"
          onClick={() => openDocument(path)}
          className="btn btn-link p-0 text-primary"
          style={{ fontSize: 13, textDecoration: "underline" }}
        >
          {path.split("/").pop()}
        </button>
      </div>
    )
  }

  const renderLoadingSummary = () => (
    <div className="rounded-2 p-3 mb-3" style={{ background: "#f8f9fa", border: "1px solid #e9ecef" }}>
      <Row className="g-2">
        <Col xs={6} md={3}>
          <span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Contract</span>
          <div><strong>{selectedLoading.contract_number || "N/A"}</strong></div>
        </Col>
        <Col xs={6} md={3}>
          <span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Truck</span>
          <div><strong>{selectedLoading.truck_no || "N/A"}</strong></div>
        </Col>
        <Col xs={6} md={3}>
          <span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Driver</span>
          <div><strong>{selectedLoading.driver_name || "N/A"}</strong></div>
        </Col>
        <Col xs={6} md={3}>
          <span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Loading Date</span>
          <div><strong>{fmtDate(selectedLoading.date_of_loading)}</strong></div>
        </Col>
      </Row>
    </div>
  )

  const crumbBtn = (label, target) => (
    <button onClick={() => setPhase(target)} style={{ background: "none", border: "none", color: "#556ee6", cursor: "pointer", fontSize: 13, padding: 0 }}>
      <i className="mdi mdi-chevron-left me-1" />{label}
    </button>
  )

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Pre Unloading Details")} breadcrumbItem={t("Pre Unloading Details")} />

        {/* ═══════════════════════════════════════════════════════════════
            PHASE: LIST — allLoading.js-style grouped view
        ═══════════════════════════════════════════════════════════════ */}
        {phase === "list" && (
          <>
            {/* Page Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#556ee6,#6f7ff2)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(85,110,230,0.3)" }}>
                <i className="bx bx-truck" style={{ fontSize: 24, color: "#fff" }} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>Pre-Unloading Details</h4>
                <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                  {loadingsLoading ? "Loading..." : `${(loadings || []).length} loading record${(loadings || []).length !== 1 ? "s" : ""}`}
                </p>
              </div>
            </div>

            {/* Stat Cards */}
            {!loadingsLoading && stats.total > 0 && (
              <Row className="g-3 mb-4">
                <Col xs={6} sm={3}><StatCard icon="bx bx-truck" label="Total Loadings" value={stats.total} color="#556ee6" bg="#eef0fb" /></Col>
                <Col xs={6} sm={3}><StatCard icon="bx bx-calendar-check" label="Today" value={stats.today} color="#0ab39c" bg="#e6f9f6" /></Col>
                <Col xs={6} sm={3}><StatCard icon="bx bx-car" label="Unique Trucks" value={stats.trucks} color="#f1b44c" bg="#fdf6e3" /></Col>
                <Col xs={6} sm={3}><StatCard icon="bx bx-cube" label="Total Qty" value={stats.qty} color="#6f42c1" bg="#f0ebff" /></Col>
              </Row>
            )}

            {/* Search Bar */}
            <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 12, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <div style={{ flex: "1 1 260px", position: "relative", minWidth: 200 }}>
                <i className="bx bx-search" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }} />
                <input type="text" placeholder="Search contract no., truck, driver, invoice…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ width: "100%", paddingLeft: 34, paddingRight: 12, height: 38, border: "1px solid #e9ecef", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151", background: "#f8f9fa" }} />
              </div>
              {searchTerm && (
                <button onClick={() => setSearchTerm("")} style={{ padding: "6px 14px", border: "1px solid #e9ecef", borderRadius: 8, background: "#f3f4f8", color: "#6b7280", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>Clear</button>
              )}
              <span style={{ marginLeft: "auto", fontSize: 12, color: "#9ca3af", fontWeight: 600, whiteSpace: "nowrap" }}>
                {groupedLoadings.length} contract{groupedLoadings.length !== 1 ? "s" : ""} · {filteredLoadings.length} trip{filteredLoadings.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Error */}
            {loadingsError && (
              <div style={{ background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 10, padding: "12px 18px", marginBottom: 16, color: "#f46a6a", fontSize: 13, fontWeight: 500 }}>
                <i className="bx bx-error-circle me-2" />{loadingsError}
              </div>
            )}

            {/* Spinner */}
            {loadingsLoading && (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <Spinner style={{ width: 40, height: 40, color: "#556ee6" }} />
                <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading records…</p>
              </div>
            )}

            {/* Empty */}
            {!loadingsLoading && filteredLoadings.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #e0e4ff" }}>
                <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <i className="bx bx-truck" style={{ fontSize: 34, color: "#556ee6" }} />
                </div>
                <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>
                  {searchTerm ? "No matching records" : "No loading records yet"}
                </h5>
                <p style={{ color: "#9ca3af", fontSize: 13 }}>
                  {searchTerm ? "Try adjusting your search." : "Loading records will appear here once added."}
                </p>
              </div>
            )}

            {/* Grouped Loading List */}
            {!loadingsLoading && filteredLoadings.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {groupedLoadings.map(([contractNo, recs]) => {
                  const isOpen = expandedGroups.has(contractNo) || recs.length === 1
                  const groupQty = recs.reduce((sum, r) => {
                    if (!Array.isArray(r.loadingCommodityDetails)) return sum
                    return sum + r.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0)
                  }, 0)
                  const uniqueTrucks = [...new Set(recs.map(r => r.truck_no).filter(Boolean))]

                  return (
                    <div key={contractNo} style={{ background: "#fff", border: "1px solid #e9ecef", borderLeft: `4px solid ${recs.length > 1 ? "#0ab39c" : "#556ee6"}`, borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,0.05)", overflow: "hidden" }}>

                      {/* Group Header */}
                      <div
                        onClick={() => recs.length > 1 && toggleGroup(contractNo)}
                        style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, padding: "14px 20px", background: recs.length > 1 ? "#f8fffe" : "#fff", cursor: recs.length > 1 ? "pointer" : "default", borderBottom: isOpen ? "1px solid #e9ecef" : "none" }}
                      >
                        {/* Contract icon + number */}
                        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "0 0 auto" }}>
                          <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: recs.length > 1 ? "#e6f9f6" : "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <i className="bx bx-file" style={{ fontSize: 20, color: recs.length > 1 ? "#0ab39c" : "#556ee6" }} />
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#1a1f36" }}>{contractNo}</p>
                            <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                              {recs.length} trip{recs.length !== 1 ? "s" : ""}{uniqueTrucks.length > 0 ? ` · ${uniqueTrucks.length} truck${uniqueTrucks.length !== 1 ? "s" : ""}` : ""}
                            </p>
                          </div>
                        </div>

                        {/* Summary pills */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", flex: "1 1 auto" }}>
                          {recs.length > 1 && (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#e6f9f6", color: "#0ab39c", fontSize: 11, fontWeight: 700, border: "1px solid #0ab39c20" }}>
                              <i className="bx bx-trip" style={{ fontSize: 12 }} />{recs.length} Trips
                            </span>
                          )}
                          {groupQty > 0 && (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 700, border: "1px solid #f1b44c20" }}>
                              <i className="bx bx-cube" style={{ fontSize: 12 }} />
                              {groupQty % 1 === 0 ? groupQty.toLocaleString("en-IN") : groupQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                            </span>
                          )}
                          {uniqueTrucks.slice(0, 3).map(tn => (
                            <span key={tn} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #556ee620" }}>
                              <i className="bx bx-car" style={{ fontSize: 12 }} />{tn}
                            </span>
                          ))}
                          {uniqueTrucks.length > 3 && <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>+{uniqueTrucks.length - 3} more</span>}
                        </div>

                        {/* Expand toggle / single-trip Select button */}
                        {recs.length > 1 ? (
                          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
                            <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>{isOpen ? "Collapse" : "Expand"}</span>
                            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f3f4f8", display: "flex", alignItems: "center", justifyContent: "center", transition: "transform .2s", transform: isOpen ? "rotate(180deg)" : "none" }}>
                              <i className="bx bx-chevron-down" style={{ fontSize: 18, color: "#6b7280" }} />
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); handleUpdateLoading(recs[0]) }}
                            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, marginLeft: "auto", background: "#556ee6", color: "#fff", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(85,110,230,0.3)" }}
                          >
                            <i className="bx bx-check-circle" style={{ fontSize: 15 }} />Select
                          </button>
                        )}
                      </div>

                      {/* Trip rows (multi-trip, expanded) */}
                      {isOpen && recs.length > 1 && (
                        <div style={{ background: "#fafbfc" }}>
                          {recs.map((rec, idx) => {
                            const tripQty = Array.isArray(rec.loadingCommodityDetails)
                              ? rec.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0)
                              : 0
                            return (
                              <div
                                key={rec.id || idx}
                                style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, padding: "12px 20px 12px 28px", borderBottom: idx < recs.length - 1 ? "1px solid #e9ecef" : "none", transition: "background .15s", cursor: "default" }}
                                onMouseEnter={e => e.currentTarget.style.background = "#f0f4ff"}
                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                              >
                                <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, background: "#556ee620", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                  <span style={{ fontSize: 11, fontWeight: 800, color: "#556ee6" }}>#{idx + 1}</span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 130, flex: "0 0 auto" }}>
                                  <i className="bx bx-truck" style={{ fontSize: 16, color: "#556ee6" }} />
                                  <div>
                                    <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#1a1f36" }}>{rec.truck_no || "—"}</p>
                                    <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{fmtDate(rec.date_of_loading)}</p>
                                  </div>
                                </div>
                                <div style={{ minWidth: 100, flex: "0 0 auto" }}>
                                  <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Invoice</p>
                                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151" }}>{rec.invoice_number || "—"}</p>
                                </div>
                                <div style={{ flex: "1 1 120px", minWidth: 0 }}>
                                  <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Driver</p>
                                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{rec.driver_name || "—"}</p>
                                </div>
                                {tripQty > 0 && (
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 600, border: "1px solid #f1b44c20", flex: "0 0 auto" }}>
                                    <i className="bx bx-cube" style={{ fontSize: 11 }} />
                                    {tripQty % 1 === 0 ? tripQty.toLocaleString("en-IN") : tripQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={e => { e.stopPropagation(); handleUpdateLoading(rec) }}
                                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 7, marginLeft: "auto", background: "#556ee6", color: "#fff", border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flex: "0 0 auto" }}
                                >
                                  <i className="bx bx-check-circle" style={{ fontSize: 13 }} />Select
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            PHASE: COMMODITIES — select from loading's own commodity list
        ═══════════════════════════════════════════════════════════════ */}
        {phase === "commodities" && selectedLoading && (
          <Card className="shadow-sm border-0" style={{ borderRadius: 12 }}>
            <div style={{ height: 3, background: "#556ee6", borderRadius: "12px 12px 0 0" }} />
            <CardBody>
              <div className="d-flex align-items-center gap-2 mb-3">
                {crumbBtn("All Loadings", "list")}
                <i className="mdi mdi-chevron-right text-muted" style={{ fontSize: 14 }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#495057" }}>Select Commodities</span>
              </div>

              <h5 className="mb-3"><i className="mdi mdi-package-variant me-2 text-primary" />Select Commodities</h5>
              {renderLoadingSummary()}

              {/* Commodity cards from the loading record */}
              {(() => {
                const items = Array.isArray(selectedLoading.loadingCommodityDetails)
                  ? selectedLoading.loadingCommodityDetails
                  : []

                if (items.length === 0) {
                  return (
                    <div className="alert alert-warning">
                      <i className="mdi mdi-alert-outline me-2" />
                      This loading record has no commodity details. You can still proceed.
                    </div>
                  )
                }

                return (
                  <>
                    <div className="mb-2 d-flex align-items-center justify-content-between">
                      <span style={{ fontSize: 12, color: "#74788d", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Commodities in this loading ({selectedCommodityIdxs.size} of {items.length} selected)
                      </span>
                      <div className="d-flex gap-2">
                        <button onClick={() => setSelectedCommodityIdxs(new Set(items.map((_, i) => i)))} style={{ fontSize: 11, color: "#556ee6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Select All</button>
                        <span style={{ color: "#dee2e6" }}>|</span>
                        <button onClick={() => setSelectedCommodityIdxs(new Set())} style={{ fontSize: 11, color: "#74788d", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Deselect All</button>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                      {items.map((c, idx) => {
                        const selected = selectedCommodityIdxs.has(idx)
                        const qty = c.loaded_quantity ? `${parseFloat(c.loaded_quantity).toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${c.loaded_quantity_unit || ""}`.trim() : null
                        return (
                          <div
                            key={idx}
                            onClick={() => toggleCommodity(idx)}
                            style={{
                              display: "flex", alignItems: "center", gap: 14,
                              padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                              border: `2px solid ${selected ? "#556ee6" : "#e9ecef"}`,
                              background: selected ? "#f0f2ff" : "#fafbfc",
                              transition: "all .15s",
                            }}
                          >
                            {/* Checkbox */}
                            <div style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, border: `2px solid ${selected ? "#556ee6" : "#ced4da"}`, background: selected ? "#556ee6" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s" }}>
                              {selected && <i className="mdi mdi-check" style={{ fontSize: 14, color: "#fff" }} />}
                            </div>

                            {/* Commodity icon */}
                            <div style={{ width: 38, height: 38, borderRadius: 8, background: selected ? "#556ee620" : "#e9ecef", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <i className="mdi mdi-grain" style={{ fontSize: 20, color: selected ? "#556ee6" : "#9ca3af" }} />
                            </div>

                            {/* Labels */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1f36", marginBottom: 2 }}>
                                {getCommodityLabel(c)}
                              </div>
                              {qty && (
                                <div style={{ fontSize: 12, color: "#6b7280" }}>
                                  <i className="bx bx-cube" style={{ marginRight: 4, fontSize: 12 }} />
                                  Loaded: <strong>{qty}</strong>
                                </div>
                              )}
                            </div>

                            {/* Selected indicator */}
                            {selected && (
                              <span style={{ padding: "2px 10px", borderRadius: 20, background: "#556ee6", color: "#fff", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                                Selected
                              </span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </>
                )
              })()}

              <div className="d-flex gap-2">
                <Button color="light" onClick={() => setPhase("list")}><i className="mdi mdi-arrow-left me-1" />Back</Button>
                <Button color="primary" disabled={selectedCommodityIdxs.size === 0 && (selectedLoading.loadingCommodityDetails?.length ?? 0) > 0} onClick={() => setPhase("documents")}>
                  Next: Upload Documents<i className="mdi mdi-arrow-right ms-1" />
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            PHASE: DOCUMENTS
        ═══════════════════════════════════════════════════════════════ */}
        {phase === "documents" && selectedLoading && (
          <Card className="shadow-sm border-0" style={{ borderRadius: 12 }}>
            <div style={{ height: 3, background: "#34c38f", borderRadius: "12px 12px 0 0" }} />
            <CardBody>
              <div className="d-flex align-items-center gap-2 mb-3">
                {crumbBtn("All Loadings", "list")}
                <i className="mdi mdi-chevron-right text-muted" style={{ fontSize: 14 }} />
                <button onClick={() => setPhase("commodities")} style={{ background: "none", border: "none", color: "#556ee6", cursor: "pointer", fontSize: 13, padding: 0 }}>Commodities</button>
                <i className="mdi mdi-chevron-right text-muted" style={{ fontSize: 14 }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#495057" }}>Upload Documents</span>
              </div>

              <h5 className="mb-3"><i className="mdi mdi-file-upload-outline me-2 text-success" />Upload Pre-Unloading Documents</h5>
              {renderLoadingSummary()}

              {/* Selected commodity chips */}
              {selectedCommodityIdxs.size > 0 && (
                <div className="mb-3">
                  <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px" }}>Selected Commodities</div>
                  <div className="d-flex flex-wrap gap-2">
                    {[...selectedCommodityIdxs].map(i => {
                      const c = (selectedLoading.loadingCommodityDetails || [])[i]
                      if (!c) return null
                      return (
                        <span key={i} style={{ padding: "3px 12px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 12, fontWeight: 600 }}>
                          <i className="mdi mdi-grain me-1" />{getCommodityLabel(c)}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* File pickers */}
              <Row className="mb-3">
                <Col lg={6} className="mb-3">
                  <label style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px", color: "#74788d" }}>Pre-claim Quality Report</label>
                  <div className="mt-1 d-flex align-items-center gap-2 flex-wrap">
                    <input type="file" id="preQuality" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => setQualityFile(e.target.files[0] || null)} />
                    <Button size="sm" color="primary" outline onClick={() => document.getElementById("preQuality").click()}>
                      <i className="mdi mdi-upload me-1" />Browse
                    </Button>
                    {qualityFile && (
                      <>
                        <span style={{ fontSize: 13, color: "#495057" }}>{qualityFile.name}</span>
                        <button onClick={() => setQualityFile(null)} style={{ background: "none", border: "none", color: "#f46a6a", cursor: "pointer", fontSize: 16 }}>×</button>
                      </>
                    )}
                  </div>
                </Col>
                <Col lg={6} className="mb-3">
                  <label style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px", color: "#74788d" }}>Pre-claim Weight Scale Ticket</label>
                  <div className="mt-1 d-flex align-items-center gap-2 flex-wrap">
                    <input type="file" id="preWeight" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => setWeightFile(e.target.files[0] || null)} />
                    <Button size="sm" color="primary" outline onClick={() => document.getElementById("preWeight").click()}>
                      <i className="mdi mdi-upload me-1" />Browse
                    </Button>
                    {weightFile && (
                      <>
                        <span style={{ fontSize: 13, color: "#495057" }}>{weightFile.name}</span>
                        <button onClick={() => setWeightFile(null)} style={{ background: "none", border: "none", color: "#f46a6a", cursor: "pointer", fontSize: 16 }}>×</button>
                      </>
                    )}
                  </div>
                </Col>
              </Row>

              <div className="mb-3">
                <label style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px", color: "#74788d" }}>Remarks (optional)</label>
                <Input type="textarea" rows={2} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add any pre-inspection remarks…" className="mt-1" />
              </div>

              {submitError && (
                <div className="alert alert-danger mb-3"><i className="mdi mdi-alert-circle me-2" />{submitError}</div>
              )}

              <div className="d-flex gap-2">
                <Button color="light" disabled={submitting} onClick={() => setPhase("commodities")}><i className="mdi mdi-arrow-left me-1" />Back</Button>
                <Button color="success" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? <><Spinner size="sm" className="me-2" />Submitting…</> : <><i className="mdi mdi-send me-1" />Submit Pre-Unloading</>}
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            PHASE: STATUS
        ═══════════════════════════════════════════════════════════════ */}
        {phase === "status" && selectedLoading && (
          <>
            {roleLoading && <div className="text-center mt-4"><Spinner color="primary" /><div className="text-muted mt-2">Checking your role…</div></div>}
            {!roleLoading && (
              <Card className="shadow-sm border-0 mt-3" style={{ borderRadius: 12 }}>
                <div style={{ height: 3, background: isTerminal ? "#34c38f" : "#f1b44c", borderRadius: "12px 12px 0 0" }} />
                <CardBody>
                  <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                    <h5 className="mb-0"><i className="mdi mdi-clipboard-check-outline me-2" />Pre-Unloading Status</h5>
                    {renderStatusBadge()}
                  </div>

                  <div className="rounded-2 p-3 mb-3" style={{ background: "#f8f9fa", border: "1px solid #e9ecef" }}>
                    <Row>
                      <Col md={3}><span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Contract</span><br /><strong>{selectedLoading.contract_number || "N/A"}</strong></Col>
                      <Col md={3}><span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Truck</span><br /><strong>{selectedLoading.truck_no || "N/A"}</strong></Col>
                      <Col md={3}><span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Driver</span><br /><strong>{selectedLoading.driver_name || "N/A"}</strong></Col>
                      <Col md={3}><span className="text-muted" style={{ fontSize: 11, textTransform: "uppercase" }}>Your Role</span><br />
                        <span className="badge" style={{ background: myRole === "buyer" ? "#eef0fb" : "#eafbf4", color: myRole === "buyer" ? "#556ee6" : "#34c38f", textTransform: "capitalize" }}>{myRole || "—"}</span>
                      </Col>
                    </Row>
                  </div>

                  {loadingPreDetail
                    ? <div className="text-center py-3"><Spinner color="primary" /></div>
                    : preUnloadingDetail && (
                      <div className="mb-3">
                        <div className="mb-1" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.5px", color: "#74788d" }}>Submitted Documents</div>
                        {renderDocRow("Quality Report", preUnloadingDetail.pre_claim_quality_report)}
                        {renderDocRow("Weight Scale Ticket", preUnloadingDetail.pre_claim_weight_scale_ticket)}
                        {preUnloadingDetail.sampling_video && renderDocRow("Sampling Video", preUnloadingDetail.sampling_video)}
                        {preUnloadingDetail.remarks && <div className="text-muted mt-1" style={{ fontSize: 13 }}><i className="mdi mdi-comment-outline me-1" />{preUnloadingDetail.remarks}</div>}
                      </div>
                    )
                  }

                  {isTerminal && (
                    <div className="rounded-2 p-3 mb-2 d-flex align-items-center gap-2" style={{ background: "#eafbf4", border: "1px solid #b7ebd8" }}>
                      <i className="mdi mdi-check-decagram text-success" style={{ fontSize: 22 }} />
                      <div>
                        <div className="fw-semibold text-success">{STATE_LABELS[sellerResponseState]?.label}</div>
                        <div className="text-muted" style={{ fontSize: 13 }}>This pre-unloading step is complete.</div>
                      </div>
                    </div>
                  )}

                  {myRole === "buyer" && sellerResponseState === "pending" && (
                    <div className="rounded-2 p-3 mb-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                      <i className="mdi mdi-clock-outline me-2" style={{ color: "#f1b44c" }} />
                      <span style={{ color: "#f1b44c", fontWeight: 500 }}>Awaiting seller response…</span>
                    </div>
                  )}
                  {myRole === "buyer" && sellerResponseState === "sampling_video_uploaded" && (
                    <div className="rounded-2 p-3 mb-2" style={{ background: "#f3efff", border: "1px solid #c9b8e8" }}>
                      <i className="mdi mdi-eye-outline me-2" style={{ color: "#7b5ea7" }} />
                      <span style={{ color: "#7b5ea7", fontWeight: 500 }}>Seller is reviewing the sampling video…</span>
                    </div>
                  )}

                  {renderBuyerVideoUpload()}
                  {renderSellerActions()}

                  <div className="mt-4">
                    <Button color="light" size="sm" onClick={() => { setPhase("list"); setSelectedLoading(null) }}>
                      <i className="mdi mdi-arrow-left me-1" />Back to All Loadings
                    </Button>
                  </div>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </Container>
    </div>
  )
}

export default PreUnloadingDetails

