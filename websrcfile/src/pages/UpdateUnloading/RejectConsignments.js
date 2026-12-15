import Breadcrumb from "components/Common/Breadcrumb"
import { t } from "i18next"
import React, { useState, useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Card, CardBody, Row, Col, Input, Button, Container, InputGroup, Spinner, Label,
} from "reactstrap"
import {
  searchContractLoadingByTruck,
  clearSearchContractLoadingState,
  createContractUnloading,
  submitRejectConsignment,
  getAllRejectedConsignments,
  submitRejectConsignmentSellerResponse,
  submitRejectConsignmentBuyerRevision,
  clearRejectConsignmentState,
  clearContractUnloadingState,
} from "store/actions"
import { get } from "helpers/api_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import Swal from "sweetalert2"

// ─── State machine ────────────────────────────────────────────────────────────
const getRejectionState = (rej) => {
  if (rej.surveyor_witness_sent === "yes")   return "surveyor_sent"
  if (rej.redeliver_the_consignment === "yes") return "redelivered"
  if (rej.pay_the_settlement_amount === "yes") return "settlement_paid"
  if (rej.pay_settlement_if_revised === "yes") {
    return rej.buyer_revision_response === "pending" ? "revision_submitted" : "pay_if_revised"
  }
  return "pending"
}

const REJECT_STATE = {
  pending:            { label: "Awaiting Seller Response",    color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-outline" },
  surveyor_sent:      { label: "Surveyor / Witness Sent",     color: "#50a5f1", bg: "#eef6ff", icon: "mdi-account-search-outline" },
  redelivered:        { label: "Redelivery Agreed",           color: "#34c38f", bg: "#eafbf4", icon: "mdi-truck-delivery-outline" },
  settlement_paid:    { label: "Settlement Agreed",           color: "#34c38f", bg: "#eafbf4", icon: "mdi-cash-check" },
  pay_if_revised:     { label: "Revised Amount Requested",    color: "#7b5ea7", bg: "#f3efff", icon: "mdi-pencil-outline" },
  revision_submitted: { label: "Revised Amount Submitted",    color: "#556ee6", bg: "#eef0fb", icon: "mdi-check-underline-circle-outline" },
}
const REJECT_TERMINAL_STATES = ["surveyor_sent", "redelivered", "settlement_paid"]

const RejectConsignments = () => {
  const dispatch = useDispatch()

  const { searchResults, loading: searchLoading } = useSelector(state => state.SearchContractLoading)
  const { contractUnloading, creatingUnloading, error: unloadingError } = useSelector(state => state.ContractUnloading)
  const {
    rejections,
    loading: submitLoading,
    loadingRejections,
    submittingSellerResponse,
    sellerResponseError,
    sellerResponseSuccess,
    submittingBuyerRevision,
    buyerRevisionError,
    buyerRevisionSuccess,
    error: rejectionError,
    success: rejectionSuccess,
  } = useSelector(state => state.RejectConsignment)

  // ── local state ─────────────────────────────────────────────────────────────
  const [query, setQuery] = useState("")
  const [selectedLoading, setSelectedLoading] = useState(null)
  const [phase, setPhase] = useState("search") // 'search' | 'detail'
  const [unloadingId, setUnloadingId] = useState(null)
  const [myRole, setMyRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)
  const [pendingUnloadingSubmit, setPendingUnloadingSubmit] = useState(false)

  // Add rejection form
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({ reason_for_rejection: "", settlement_amount: "", rejection_date: "", remarks: "" })
  const [videoFiles,      setVideoFiles]      = useState([])
  const [qualityFiles,    setQualityFiles]    = useState([])
  const [settlementFiles, setSettlementFiles] = useState([])

  // Buyer revision state per rejection id
  const [revisionAmounts, setRevisionAmounts] = useState({})   // { rejectionId: string }
  const [revisionFiles,   setRevisionFiles]   = useState({})   // { rejectionId: File }
  const revisionFileRefs = useRef({})

  // ── cleanup ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      dispatch(clearSearchContractLoadingState())
      dispatch(clearRejectConsignmentState())
      dispatch(clearContractUnloadingState())
    }
  }, [])

  // ── After createContractUnloading → submit rejection ────────────────────────
  useEffect(() => {
    if (!pendingUnloadingSubmit || !contractUnloading) return
    const id = contractUnloading.id || contractUnloading.data?.id
    if (!id) {
      Swal.fire({ icon: "error", title: "Error", text: "Unloading record created but ID missing.", confirmButtonColor: "#556ee6" })
      setPendingUnloadingSubmit(false)
      return
    }
    setUnloadingId(id)
    setPendingUnloadingSubmit(false)
    submitRejectionToServer(id)
  }, [contractUnloading])

  // ── After rejection submit success ──────────────────────────────────────────
  useEffect(() => {
    if (rejectionSuccess) {
      Swal.fire({ icon: "success", title: "Submitted!", text: "Rejection added successfully.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      resetAddForm()
      setShowAddForm(false)
    }
  }, [rejectionSuccess])

  // ── After seller response success ────────────────────────────────────────────
  useEffect(() => {
    if (sellerResponseSuccess) {
      Swal.fire({ icon: "success", title: "Response Recorded", text: "Seller response submitted.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
    }
  }, [sellerResponseSuccess])

  // ── After buyer revision success ────────────────────────────────────────────
  useEffect(() => {
    if (buyerRevisionSuccess) {
      Swal.fire({ icon: "success", title: "Revision Submitted", text: "Revised settlement amount sent to seller.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      setRevisionAmounts({})
      setRevisionFiles({})
    }
  }, [buyerRevisionSuccess])

  // ── Error handlers ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (unloadingError) {
      Swal.fire({ icon: "error", title: "Error", text: unloadingError, confirmButtonColor: "#556ee6" })
      dispatch(clearContractUnloadingState())
      setPendingUnloadingSubmit(false)
    }
  }, [unloadingError])

  useEffect(() => {
    if (rejectionError) Swal.fire({ icon: "error", title: "Error", text: rejectionError, confirmButtonColor: "#556ee6" })
  }, [rejectionError])

  useEffect(() => {
    if (sellerResponseError) Swal.fire({ icon: "error", title: "Error", text: sellerResponseError, confirmButtonColor: "#556ee6" })
  }, [sellerResponseError])

  useEffect(() => {
    if (buyerRevisionError) Swal.fire({ icon: "error", title: "Error", text: buyerRevisionError, confirmButtonColor: "#556ee6" })
  }, [buyerRevisionError])

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const fetchRole = async (contractId) => {
    if (!contractId) { setMyRole("buyer"); return }
    setRoleLoading(true)
    try {
      const res = await get(GET_CONTRACT_MY_ROLE.replace(":id", contractId))
      const roles = (res?.my_roles || []).map(r => r.toLowerCase())
      if (roles.some(r => r.includes("seller")))      setMyRole("seller")
      else if (roles.some(r => r.includes("buyer")))  setMyRole("buyer")
      else                                            setMyRole("buyer")
    } catch { setMyRole("buyer") }
    finally  { setRoleLoading(false) }
  }

  const handleFileSelect = (e, setter) => {
    const files = Array.from(e.target.files).map(f => ({
      file: f,
      url: f.type.includes("pdf") ? "pdf" : URL.createObjectURL(f),
    }))
    setter(prev => [...prev, ...files])
  }

  const removeFile = (i, setter) => setter(prev => prev.filter((_, idx) => idx !== i))

  const resetAddForm = () => {
    setForm({ reason_for_rejection: "", settlement_amount: "", rejection_date: "", remarks: "" })
    setVideoFiles([]); setQualityFiles([]); setSettlementFiles([])
  }

  const submitRejectionToServer = (uid) => {
    const data = {
      reason_for_rejection: form.reason_for_rejection,
      ...(form.settlement_amount && { settlement_amount_for_non_delivery: parseFloat(form.settlement_amount) }),
      ...(form.rejection_date && { rejection_date: form.rejection_date }),
      ...(form.remarks.trim() && { remarks: form.remarks.trim() }),
      ...(videoFiles.length > 0 && { sampling_video: `/uploads/rejection/video_${Date.now()}_${videoFiles[0].file.name}` }),
      ...(qualityFiles.length > 0 && { quality_report: `/uploads/rejection/quality_${Date.now()}_${qualityFiles[0].file.name}` }),
      ...(settlementFiles.length > 0 && { settlement_calculation: `/uploads/rejection/settlement_${Date.now()}_${settlementFiles[0].file.name}` }),
    }
    dispatch(submitRejectConsignment(uid, data))
  }

  // ── Search ───────────────────────────────────────────────────────────────────
  const handleSearch = () => {
    if (!query.trim()) return
    dispatch(searchContractLoadingByTruck(query))
  }

  // ── Select truck ─────────────────────────────────────────────────────────────
  const handleSelectLoading = async (record) => {
    setSelectedLoading(record)
    dispatch(clearRejectConsignmentState())
    dispatch(clearContractUnloadingState())
    resetAddForm(); setShowAddForm(false); setRevisionAmounts({}); setRevisionFiles({})
    setPhase("detail")
    await fetchRole(record.contract_id)
    if (record.contract_unloading_id) {
      setUnloadingId(record.contract_unloading_id)
      dispatch(getAllRejectedConsignments(record.contract_unloading_id))
    } else {
      setUnloadingId(null)
    }
  }

  // ── Add rejection (buyer) ────────────────────────────────────────────────────
  const handleAddRejection = () => {
    if (!form.reason_for_rejection.trim()) {
      Swal.fire({ icon: "warning", title: "Required", text: "Reason for rejection is required.", confirmButtonColor: "#556ee6" })
      return
    }
    if (unloadingId) {
      submitRejectionToServer(unloadingId)
    } else {
      setPendingUnloadingSubmit(true)
      dispatch(createContractUnloading({
        contract_loading_id: selectedLoading.id,
        contract_number: selectedLoading.contract_number,
        contract_id: selectedLoading.contract_id,
        invoice_id: selectedLoading.invoice_id,
        expected_arrival_date: new Date().toISOString(),
        actual_arrival_date: new Date().toISOString(),
        destination_location: "Warehouse",
        unloading_status: "rejected",
      }))
    }
  }

  // ── Seller response ──────────────────────────────────────────────────────────
  const handleSellerResponse = (rejectionId, responseValue) => {
    if (!unloadingId) return
    const labels = {
      surveyor_witness: "Send Surveyor / Witness",
      redeliver: "Agree to Redeliver",
      pay_settlement: "Pay Settlement Amount",
      pay_if_revised: "Pay if Amount is Revised",
    }
    Swal.fire({
      title: "Confirm Response",
      text: `Send: "${labels[responseValue]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd",
      confirmButtonText: "Yes, confirm",
    }).then(r => {
      if (r.isConfirmed) dispatch(submitRejectConsignmentSellerResponse(unloadingId, rejectionId, { response: responseValue }))
    })
  }

  // ── Buyer revision ───────────────────────────────────────────────────────────
  const handleBuyerRevision = (rejectionId) => {
    const amount = revisionAmounts[rejectionId]
    if (!amount) {
      Swal.fire({ icon: "warning", title: "Required", text: "Enter a revised settlement amount.", confirmButtonColor: "#556ee6" })
      return
    }
    const data = {
      revised_settlement_amount: parseFloat(amount),
      ...(revisionFiles[rejectionId] && {
        revised_settlement_calculation: `/uploads/rejection/revised_${Date.now()}_${revisionFiles[rejectionId].name}`,
      }),
    }
    dispatch(submitRejectConsignmentBuyerRevision(unloadingId, rejectionId, data))
  }

  // ── Render helpers ───────────────────────────────────────────────────────────
  const renderInfoBox = (label, value, color = "#556ee6") => (
    <div className="rounded-2 p-2" style={{ background: "#f8f9fa", border: "1px solid #eff2f7" }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd", marginBottom: 2 }}>{label}</div>
      <div className="fw-semibold" style={{ fontSize: 13, color: value ? color : "#adb5bd" }}>{value || "—"}</div>
    </div>
  )

  const renderDocLink = (label, path, icon = "mdi-file-outline") => {
    if (!path) return null
    return (
      <a href={path} target="_blank" rel="noopener noreferrer"
        className="d-inline-flex align-items-center gap-1 rounded-2 px-2 py-1"
        style={{ background: "#eef0fb", color: "#556ee6", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>
        <i className={`mdi ${icon}`}></i>{label}
      </a>
    )
  }

  const renderFilePreviews = (files, setter) => (
    <div className="d-flex flex-wrap gap-2 mt-2">
      {files.map((item, i) => (
        <div key={i} className="position-relative rounded-2 border overflow-hidden" style={{ width: 60, height: 60, background: "#f8f9fa" }}>
          {item.url !== "pdf"
            ? <img src={item.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <div className="d-flex align-items-center justify-content-center h-100 text-muted" style={{ fontSize: 10 }}>
                {item.file.type.includes("video") ? "VIDEO" : "PDF"}
              </div>}
          <button type="button" onClick={() => removeFile(i, setter)}
            className="position-absolute top-0 end-0 btn btn-sm p-0"
            style={{ background: "rgba(0,0,0,0.45)", color: "#fff", lineHeight: 1, width: 18, height: 18, fontSize: 12 }}>×</button>
        </div>
      ))}
    </div>
  )

  const renderUploadField = (label, inputId, accept, files, setter) => (
    <div>
      <Label className="mb-1" style={{ fontSize: 13 }}>{label}</Label>
      <div>
        <input type="file" id={inputId} accept={accept} hidden onChange={e => handleFileSelect(e, setter)} />
        <Button size="sm" color="secondary" outline onClick={() => document.getElementById(inputId).click()}>
          <i className="mdi mdi-file-upload me-1"></i>Browse
        </Button>
      </div>
      {renderFilePreviews(files, setter)}
    </div>
  )

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Reject Consignments")} breadcrumbItem={t("Reject Consignments")} />

        {/* ── Search phase ────────────────────────────────────────────────── */}
        {phase === "search" && (
          <>
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 14 }}>
              <div style={{ height: 4, background: "linear-gradient(90deg,#f46a6a,#f1b44c)", borderRadius: "14px 14px 0 0" }}></div>
              <CardBody className="p-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <i className="mdi mdi-truck-outline text-danger font-size-18"></i>
                  <h5 className="mb-0 fw-semibold">Search Truck</h5>
                </div>
                <Row>
                  <Col md={6}>
                    <InputGroup>
                      <Input placeholder="Enter truck number..." value={query}
                        onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
                      <Button color="danger" onClick={handleSearch} disabled={searchLoading}>
                        {searchLoading ? <Spinner size="sm" /> : <><i className="mdi mdi-magnify me-1"></i>Search</>}
                      </Button>
                    </InputGroup>
                  </Col>
                </Row>
              </CardBody>
            </Card>

            {searchResults.length > 0 && (
              <Row className="g-3">
                {searchResults.map((rec, idx) => (
                  <Col md={6} lg={4} key={idx}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: 12 }}>
                      <div style={{ height: 3, background: "#f46a6a", borderRadius: "12px 12px 0 0" }}></div>
                      <CardBody className="p-3">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <span className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                            style={{ width: 38, height: 38, background: "#f46a6a", fontSize: 14, flexShrink: 0 }}>
                            {(rec.truck_no || "T").charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <div className="fw-semibold" style={{ fontSize: 14 }}>{rec.truck_no}</div>
                            <div className="text-muted" style={{ fontSize: 12 }}>{rec.contract_number || rec.contract_no || "—"}</div>
                          </div>
                        </div>
                        <div className="d-flex flex-wrap gap-2 mb-2" style={{ fontSize: 12 }}>
                          <span><i className="mdi mdi-account-outline me-1 text-muted"></i>{rec.driver_name || "—"}</span>
                          <span><i className="mdi mdi-phone-outline me-1 text-muted"></i>{rec.driver_mobile_no || rec.driver_mobile || "—"}</span>
                        </div>
                        <div className="d-flex flex-wrap gap-2 mb-3" style={{ fontSize: 12 }}>
                          <span className="rounded-pill px-2" style={{ background: "#fef0f0", color: "#f46a6a" }}>
                            <i className="mdi mdi-weight me-1"></i>{rec.loaded_quantity}
                          </span>
                          {rec.date_of_loading && (
                            <span className="rounded-pill px-2" style={{ background: "#f8f9fa", color: "#74788d" }}>
                              {new Date(rec.date_of_loading).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>
                        <Button color="danger" size="sm" className="w-100" onClick={() => handleSelectLoading(rec)}>
                          Select
                        </Button>
                      </CardBody>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </>
        )}

        {/* ── Detail phase ─────────────────────────────────────────────────── */}
        {phase === "detail" && selectedLoading && (
          <>
            {/* Header */}
            <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 14 }}>
              <div style={{ height: 4, background: "linear-gradient(90deg,#f46a6a,#f1b44c)", borderRadius: "14px 14px 0 0" }}></div>
              <CardBody className="p-4">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div className="d-flex align-items-center gap-3">
                    <span className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                      style={{ width: 44, height: 44, background: "#f46a6a", fontSize: 16, flexShrink: 0 }}>
                      {(selectedLoading.truck_no || "T").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="fw-semibold" style={{ fontSize: 16 }}>{selectedLoading.truck_no}</div>
                      <div className="text-muted" style={{ fontSize: 13 }}>{selectedLoading.contract_number || selectedLoading.contract_no || "—"}</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    {!roleLoading && myRole && (
                      <span className="badge rounded-pill" style={{ background: myRole === "buyer" ? "#eef0fb" : "#eafbf4", color: myRole === "buyer" ? "#556ee6" : "#34c38f", textTransform: "capitalize" }}>
                        {myRole}
                      </span>
                    )}
                    {!roleLoading && myRole === "buyer" && (
                      <Button size="sm" color="danger" outline onClick={() => setShowAddForm(v => !v)}>
                        <i className="mdi mdi-plus me-1"></i>Add Rejection
                      </Button>
                    )}
                    <Button size="sm" color="secondary" outline onClick={() => { setPhase("search"); setSelectedLoading(null); dispatch(clearRejectConsignmentState()) }}>
                      <i className="mdi mdi-arrow-left me-1"></i>Back
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Add rejection form (buyer) */}
            {showAddForm && !roleLoading && myRole === "buyer" && (
              <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 12 }}>
                <div style={{ height: 3, background: "#f46a6a", borderRadius: "12px 12px 0 0" }}></div>
                <CardBody className="p-4">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <i className="mdi mdi-file-plus-outline text-danger font-size-18"></i>
                    <h6 className="mb-0 fw-semibold">New Rejection</h6>
                  </div>
                  <Row className="g-3 mb-3">
                    <Col md={12}>
                      <Label style={{ fontSize: 13 }}>Reason for Rejection <span className="text-danger">*</span></Label>
                      <Input type="textarea" rows={3} placeholder="Enter detailed reason..."
                        value={form.reason_for_rejection}
                        onChange={e => setForm(v => ({ ...v, reason_for_rejection: e.target.value }))} />
                    </Col>
                    <Col md={4}>
                      <Label style={{ fontSize: 13 }}>Settlement Amount (₹)</Label>
                      <Input type="number" min="0" placeholder="0.00"
                        value={form.settlement_amount}
                        onChange={e => setForm(v => ({ ...v, settlement_amount: e.target.value }))} />
                    </Col>
                    <Col md={4}>
                      <Label style={{ fontSize: 13 }}>Rejection Date</Label>
                      <Input type="datetime-local"
                        value={form.rejection_date}
                        onChange={e => setForm(v => ({ ...v, rejection_date: e.target.value }))} />
                    </Col>
                    <Col md={4}>
                      <Label style={{ fontSize: 13 }}>Remarks</Label>
                      <Input type="text" placeholder="Optional"
                        value={form.remarks}
                        onChange={e => setForm(v => ({ ...v, remarks: e.target.value }))} />
                    </Col>
                  </Row>
                  <Row className="g-3 mb-4">
                    <Col md={4}>{renderUploadField("Sampling Video", "videoUploadRej", "video/*", videoFiles, setVideoFiles)}</Col>
                    <Col md={4}>{renderUploadField("Quality Report", "qualityUploadRej", ".pdf,.jpg,.jpeg,.png", qualityFiles, setQualityFiles)}</Col>
                    <Col md={4}>{renderUploadField("Settlement Calculation", "settlementUploadRej", ".pdf,.xlsx,.xls,.jpg,.jpeg,.png", settlementFiles, setSettlementFiles)}</Col>
                  </Row>
                  <Button color="danger" disabled={submitLoading || creatingUnloading || pendingUnloadingSubmit} onClick={handleAddRejection}>
                    {(submitLoading || creatingUnloading || pendingUnloadingSubmit)
                      ? <><Spinner size="sm" className="me-2" />Submitting…</>
                      : <><i className="mdi mdi-send me-1"></i>Submit Rejection</>}
                  </Button>
                </CardBody>
              </Card>
            )}

            {/* Loading state */}
            {(loadingRejections || roleLoading) && (
              <div className="text-center py-5">
                <Spinner color="danger" />
                <div className="text-muted mt-2" style={{ fontSize: 13 }}>{roleLoading ? "Detecting your role…" : "Loading rejections…"}</div>
              </div>
            )}

            {/* No rejections yet */}
            {!loadingRejections && !roleLoading && rejections.length === 0 && (
              <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <CardBody className="p-5 text-center">
                  <i className="mdi mdi-cancel text-muted" style={{ fontSize: 40 }}></i>
                  <div className="fw-semibold mt-2" style={{ fontSize: 15 }}>No Rejections Yet</div>
                  <div className="text-muted mt-1" style={{ fontSize: 13 }}>
                    {myRole === "buyer" ? "Use the 'Add Rejection' button above to record a rejection." : "No rejection records have been submitted for this truck."}
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Rejection cards */}
            {!loadingRejections && !roleLoading && rejections.length > 0 && (
              <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                <div style={{ height: 3, background: "#f46a6a", borderRadius: "12px 12px 0 0" }}></div>
                <CardBody className="p-4">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <i className="mdi mdi-cancel text-danger font-size-18"></i>
                    <h6 className="mb-0 fw-semibold">Rejections ({rejections.length})</h6>
                  </div>

                  {rejections.map((rej, i) => {
                    const rState = getRejectionState(rej)
                    const rCfg   = REJECT_STATE[rState]
                    const isTerminal = REJECT_TERMINAL_STATES.includes(rState)
                    const revisionAmount = revisionAmounts[rej.id] || ""
                    const revisionFile   = revisionFiles[rej.id]

                    return (
                      <div key={rej.id} className={i > 0 ? "mt-4 pt-4 border-top" : ""}>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                          <div className="fw-semibold" style={{ fontSize: 13, color: "#f46a6a" }}>Rejection #{i + 1}</div>
                          {rCfg && (
                            <span className="rounded-pill fw-semibold" style={{ background: rCfg.bg, color: rCfg.color, fontSize: 11, padding: "2px 10px" }}>
                              <i className={`mdi ${rCfg.icon} me-1`}></i>{rCfg.label}
                            </span>
                          )}
                        </div>

                        <Row className="g-2 mb-2">
                          <Col md={6}>{renderInfoBox("Reason", rej.reason_for_rejection)}</Col>
                          <Col md={3} xs={6}>{renderInfoBox("Settlement Amount", rej.settlement_amount_for_non_delivery ? `₹${rej.settlement_amount_for_non_delivery}` : null, "#f46a6a")}</Col>
                          {rej.rejection_date && <Col md={3} xs={6}>{renderInfoBox("Rejection Date", new Date(rej.rejection_date).toLocaleDateString("en-IN"))}</Col>}
                        </Row>

                        <div className="d-flex flex-wrap gap-2 mb-2">
                          {renderDocLink("Quality Report", rej.quality_report)}
                          {renderDocLink("Settlement Calc", rej.settlement_calculation)}
                          {renderDocLink("Sampling Video", rej.sampling_video, "mdi-video-outline")}
                          {rej.revised_settlement_calculation && renderDocLink("Revised Calc", rej.revised_settlement_calculation)}
                        </div>

                        {rej.remarks && <div className="text-muted mb-2" style={{ fontSize: 12 }}>{rej.remarks}</div>}
                        {rej.revised_settlement_amount && (
                          <div className="text-muted mb-2" style={{ fontSize: 12 }}>
                            <i className="mdi mdi-pencil-outline me-1"></i>
                            Revised amount: <strong>₹{rej.revised_settlement_amount}</strong>
                          </div>
                        )}

                        {/* Terminal banner */}
                        {isTerminal && rCfg && (
                          <div className="rounded-2 p-2 d-flex align-items-center gap-2 mb-2"
                            style={{ background: rCfg.bg, border: `1px solid ${rCfg.color}33`, fontSize: 13 }}>
                            <i className={`mdi ${rCfg.icon}`} style={{ color: rCfg.color, fontSize: 16 }}></i>
                            <span className="fw-semibold" style={{ color: rCfg.color }}>{rCfg.label}</span>
                          </div>
                        )}

                        {/* Seller: response buttons */}
                        {myRole === "seller" && rState === "pending" && (
                          <div className="mt-2 pt-2 border-top">
                            <div className="mb-1" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>Your Response</div>
                            <div className="d-flex flex-wrap gap-2">
                              {[
                                { val: "surveyor_witness", label: "Send Surveyor",     style: { background: "#eef6ff", color: "#50a5f1" } },
                                { val: "redeliver",        label: "Redeliver",          style: { background: "#eafbf4", color: "#34c38f" } },
                                { val: "pay_settlement",   label: "Pay Settlement",      style: { background: "#eafbf4", color: "#34c38f" } },
                                { val: "pay_if_revised",   label: "Pay if Revised",      style: { background: "#f3efff", color: "#7b5ea7" } },
                              ].map(opt => (
                                <button key={opt.val} className="btn btn-sm fw-semibold"
                                  style={{ ...opt.style, border: "none", borderRadius: 6 }}
                                  disabled={submittingSellerResponse}
                                  onClick={() => handleSellerResponse(rej.id, opt.val)}>
                                  {opt.label}
                                </button>
                              ))}
                              {submittingSellerResponse && <Spinner size="sm" className="align-self-center" />}
                            </div>
                          </div>
                        )}

                        {/* Buyer: awaiting */}
                        {myRole === "buyer" && rState === "pending" && (
                          <div className="rounded-2 p-2 mt-2 d-flex align-items-center gap-2"
                            style={{ background: "#fff8ec", border: "1px solid #ffe0a3", fontSize: 13 }}>
                            <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c" }}></i>
                            <span style={{ color: "#f1b44c" }}>Awaiting seller response…</span>
                          </div>
                        )}

                        {/* Buyer: revision submitted */}
                        {myRole === "buyer" && rState === "revision_submitted" && (
                          <div className="rounded-2 p-2 mt-2 d-flex align-items-center gap-2"
                            style={{ background: "#eef0fb", border: "1px solid #c8d0f5", fontSize: 13 }}>
                            <i className="mdi mdi-check-underline-circle-outline" style={{ color: "#556ee6" }}></i>
                            <span style={{ color: "#556ee6" }}>Revised amount submitted — awaiting seller confirmation.</span>
                          </div>
                        )}

                        {/* Buyer: submit revision */}
                        {myRole === "buyer" && rState === "pay_if_revised" && (
                          <div className="mt-2 pt-2 border-top">
                            <div className="rounded-2 p-3" style={{ background: "#f3efff", border: "1px solid #c8b6f0" }}>
                              <div className="fw-semibold mb-1" style={{ color: "#7b5ea7", fontSize: 13 }}>
                                <i className="mdi mdi-pencil me-1"></i>Seller willing to pay a revised amount
                              </div>
                              <div className="text-muted mb-2" style={{ fontSize: 12 }}>Submit a revised settlement amount for the seller's review.</div>
                              <div className="d-flex align-items-end gap-2 flex-wrap">
                                <div>
                                  <Label style={{ fontSize: 12 }}>Revised Amount (₹)</Label>
                                  <Input type="number" min="0" placeholder="0.00" style={{ maxWidth: 160 }}
                                    value={revisionAmount}
                                    onChange={e => setRevisionAmounts(prev => ({ ...prev, [rej.id]: e.target.value }))} />
                                </div>
                                <div>
                                  <Label style={{ fontSize: 12 }}>Revised Calculation (optional)</Label>
                                  <div className="d-flex align-items-center gap-2">
                                    <input type="file" accept=".pdf,.xlsx,.xls" hidden
                                      ref={el => revisionFileRefs.current[rej.id] = el}
                                      onChange={e => setRevisionFiles(prev => ({ ...prev, [rej.id]: e.target.files[0] }))} />
                                    <Button size="sm" color="secondary" outline onClick={() => revisionFileRefs.current[rej.id]?.click()}>
                                      <i className="mdi mdi-upload me-1"></i>File
                                    </Button>
                                    {revisionFile && <span className="text-muted" style={{ fontSize: 12 }}>{revisionFile.name}</span>}
                                  </div>
                                </div>
                                <Button color="primary" size="sm" onClick={() => handleBuyerRevision(rej.id)} disabled={submittingBuyerRevision}>
                                  {submittingBuyerRevision ? <Spinner size="sm" /> : <><i className="mdi mdi-send me-1"></i>Submit Revision</>}
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </CardBody>
              </Card>
            )}
          </>
        )}
      </Container>
    </div>
  )
}

export default RejectConsignments

