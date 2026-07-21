import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState, useEffect, useRef, useCallback } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Col,
  Container,
  Row,
  CardBody,
  Card,
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
  Input,
  InputGroup,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import SimpleBar from "simplebar-react"
import Swal from "sweetalert2"
import { get } from "helpers/api_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import { getJwtUploadDownloadUrl } from "helpers/fakebackend_helper"
import {
  getAllContractUnloading,
  clearAllContractUnloadingState,
  submitPreUnloadingSellerResponse,
  uploadPreUnloadingSamplingVideo,
  clearContractUnloadingState,
  submitInterimReportSellerResponse,
  uploadInterimReportSamplingVideo,
  clearInterimUnloadingState,
  submitPostUnloadingLiabilityChoice,
  submitPostUnloadingClaimHeadResponse,
  getPostUnloadingDetail,
  clearPostUnloadingState,
  submitRejectConsignmentSellerResponse,
  submitRejectConsignmentBuyerRevision,
  clearRejectConsignmentState,
} from "store/actions"

// ─── Design helpers ───────────────────────────────────────────────────────────
const avatarColors = ["#556ee6", "#34c38f", "#f46a6a", "#f1b44c", "#50a5f1", "#74788d"]
const getAvatarColor = (i) => avatarColors[i % avatarColors.length]
const getInitials = (str = "") => str.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "UN"

// ─── Pre-unloading state config ───────────────────────────────────────────────
const PRE_STATE = {
  pending:                    { label: "Awaiting Seller Response",          color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-outline" },
  sampling_video_requested:   { label: "Sampling Video Requested",          color: "#50a5f1", bg: "#eef6ff", icon: "mdi-video-outline" },
  sampling_video_uploaded:    { label: "Video Uploaded – Seller Reviewing", color: "#7b5ea7", bg: "#f3efff", icon: "mdi-eye-outline" },
  surveyor_witness_requested: { label: "Surveyor / Witness Requested",      color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-decagram" },
  accepted:                   { label: "Accepted",                          color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-decagram" },
}
const TERMINAL_STATES = ["surveyor_witness_requested", "accepted"]

// ─── Post-unloading state config ────────────────────────────────────────────
const POST_UNLOADING_STATE = {
  pending:  { label: "Pending Decisions",        color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-outline" },
  accepted: { label: "Accepted",                 color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-circle-outline" },
  partial:  { label: "Partial",                  color: "#50a5f1", bg: "#eef6ff", icon: "mdi-scale-balance" },
  dispute:  { label: "Disputed",                 color: "#f46a6a", bg: "#fef0f0", icon: "mdi-alert-circle-outline" },
}
const POST_UNLOADING_TERMINAL_STATES = ["accepted", "partial", "dispute"]

const CLAIM_HEAD_STATUS = {
  pending:  { label: "Pending",  color: "#f1b44c", bg: "#fff8ec" },
  accepted: { label: "Accepted", color: "#34c38f", bg: "#eafbf4" },
  rejected: { label: "Rejected", color: "#f46a6a", bg: "#fef0f0" },
  partial:  { label: "Partial",  color: "#50a5f1", bg: "#eef6ff" },
}

const LIABILITY_CHOICE_META = {
  seller_payable: {
    label: "Seller liable",
    detail: "SHORTFALL head must be included by buyer in final report.",
    color: "#f46a6a",
    bg: "#fef0f0",
  },
  transporter_payable: {
    label: "Transporter liable",
    detail: "SHORTFALL head is optional for buyer in final report.",
    color: "#50a5f1",
    bg: "#eef6ff",
  },
}

// ─── Interim report state config ─────────────────────────────────────────────
const INTERIM_STATE = {
  pending:                  { label: "Awaiting Seller Response",          color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-outline" },
  sampling_video_requested: { label: "Sampling Video Requested",          color: "#50a5f1", bg: "#eef6ff", icon: "mdi-video-outline" },
  sampling_video_uploaded:  { label: "Video Uploaded – Seller Reviewing", color: "#7b5ea7", bg: "#f3efff", icon: "mdi-eye-outline" },
  stop_unloading_requested: { label: "Stop Unloading Requested",          color: "#f46a6a", bg: "#fef0f0", icon: "mdi-stop-circle-outline" },
  accepted:                 { label: "Accepted",                          color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-decagram" },
}
const INTERIM_TERMINAL_STATES = ["stop_unloading_requested", "accepted"]

const STATUS_CONFIG = {
  pending:    { label: "Pending",     color: "#f1b44c", bg: "#fff8ec" },
  approved:   { label: "Approved",    color: "#34c38f", bg: "#eafbf4" },
  rejected:   { label: "Rejected",    color: "#f46a6a", bg: "#fef0f0" },
  completed:  { label: "Completed",   color: "#34c38f", bg: "#eafbf4" },
}

// ─── Rejected consignment state config ────────────────────────────────────────
const getRejectionState = (rej) => {
  if (rej.surveyor_witness_sent === "yes")    return "surveyor_sent"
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

const AllUpdateUnloading = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { unloadingList, loading, error } = useSelector(state => state.AllUnloading)
  const {
    preUnloadingDetail: updatedPreDetail,
    submittingSellerResponse,
    uploadingSamplingVideo,
    error: unloadingError,
  } = useSelector(state => state.ContractUnloading)

  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [myRole, setMyRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)
  const [roleCache, setRoleCache] = useState({}) // contractId → role
  const [videoFile, setVideoFile] = useState(null)
  const [search, setSearch] = useState("")
  const [hoveredId, setHoveredId] = useState(null)
  const [modalTab, setModalTab] = useState("overview")
  const [docActionLoading, setDocActionLoading] = useState({})
  const videoInputRef = useRef()

  // ── Reject consignment state ────────────────────────────────────────────────
  const {
    submittingSellerResponse: submittingRejectSellerResponse,
    sellerResponseError: rejectSellerResponseError,
    sellerResponseSuccess: rejectSellerResponseSuccess,
    submittingBuyerRevision,
    buyerRevisionError,
    buyerRevisionSuccess,
  } = useSelector(state => state.RejectConsignment)
  const [rejectRevisionAmounts, setRejectRevisionAmounts] = useState({}) // rejectionId → string
  const [rejectRevisionFiles, setRejectRevisionFiles] = useState({})     // rejectionId → File
  const rejectRevisionFileRefs = useRef({})

  // ── Interim report state ──────────────────────────────────────────────────
  const {
    submittingSellerResponse: submittingInterimResponse,
    uploadingSamplingVideo: uploadingInterimVideo,
    error: interimError,
    interimReports: updatedInterimReports,
    success: interimSuccess,
  } = useSelector(state => state.InterimUnloading)
  const [interimVideoFiles, setInterimVideoFiles] = useState({}) // reportId → File
  const interimVideoRefs = useRef({})

  // ── Post-unloading state ──────────────────────────────────────────────────
  const {
    submittingLiabilityChoice,
    liabilityChoiceError,
    liabilityChoiceSuccess,
    submittingClaimHeadResponse,
    claimHeadResponseError,
    claimHeadResponseSuccess,
    postDetail: updatedPostDetail,
  } = useSelector(state => state.PostUnloading)

  const [claimHeadDrafts, setClaimHeadDrafts] = useState({})

  useEffect(() => {
    dispatch(getAllContractUnloading())
    return () => { dispatch(clearAllContractUnloadingState()) }
  }, [dispatch])

  // After action — update selected modal state + refresh list
  useEffect(() => {
    if (updatedPreDetail && !submittingSellerResponse && !uploadingSamplingVideo) {
      setSelected(prev => prev ? { ...prev, preUnloadingDetail: updatedPreDetail } : prev)
      setVideoFile(null)
      dispatch(getAllContractUnloading())
      dispatch(clearContractUnloadingState())
    }
  }, [updatedPreDetail, submittingSellerResponse, uploadingSamplingVideo])

  useEffect(() => {
    if (unloadingError) {
      Swal.fire({ icon: "error", title: "Error", text: unloadingError, confirmButtonColor: "#556ee6" })
      dispatch(clearContractUnloadingState())
    }
  }, [unloadingError])

  // After interim seller-response / video-upload success — update selected modal
  useEffect(() => {
    if (interimSuccess && !submittingInterimResponse && !uploadingInterimVideo && updatedInterimReports?.length >= 0) {
      setSelected(prev => prev ? { ...prev, interimReports: updatedInterimReports } : prev)
      setInterimVideoFiles({})
      dispatch(getAllContractUnloading())
      dispatch(clearInterimUnloadingState())
    }
  }, [interimSuccess, submittingInterimResponse, uploadingInterimVideo, updatedInterimReports])

  useEffect(() => {
    if (interimError) {
      Swal.fire({ icon: "error", title: "Error", text: interimError, confirmButtonColor: "#556ee6" })
      dispatch(clearInterimUnloadingState())
    }
  }, [interimError])

  // After post-unloading seller action success — update selected modal
  useEffect(() => {
    if ((liabilityChoiceSuccess || claimHeadResponseSuccess) && updatedPostDetail) {
      setSelected(prev => prev ? { ...prev, postUnloadingDetail: updatedPostDetail } : prev)
      dispatch(getAllContractUnloading())
      dispatch(clearPostUnloadingState())
    }
  }, [liabilityChoiceSuccess, claimHeadResponseSuccess, updatedPostDetail])

  // Keep modal post detail synced when full detail is fetched directly.
  useEffect(() => {
    if (!updatedPostDetail || !showModal) return
    setSelected(prev => {
      if (!prev) return prev
      const selectedUnloadingId = prev.contract_unloading_id || prev.id
      const detailUnloadingId = updatedPostDetail.contract_unloading_id
      if (selectedUnloadingId && detailUnloadingId && String(selectedUnloadingId) !== String(detailUnloadingId)) {
        return prev
      }
      return { ...prev, postUnloadingDetail: updatedPostDetail }
    })
  }, [updatedPostDetail, showModal])

  useEffect(() => {
    const err = liabilityChoiceError || claimHeadResponseError
    if (err) {
      Swal.fire({ icon: "error", title: "Error", text: err, confirmButtonColor: "#556ee6" })
      dispatch(clearPostUnloadingState())
    }
  }, [liabilityChoiceError, claimHeadResponseError])

  useEffect(() => {
    if (rejectSellerResponseSuccess) {
      Swal.fire({ icon: "success", title: "Response Recorded", text: "Seller response submitted.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      dispatch(getAllContractUnloading())
      dispatch(clearRejectConsignmentState())
    }
  }, [rejectSellerResponseSuccess])

  useEffect(() => {
    if (buyerRevisionSuccess) {
      Swal.fire({ icon: "success", title: "Revision Submitted", text: "Revised amount sent to seller.", confirmButtonColor: "#556ee6", timer: 2000, timerProgressBar: true })
      setRejectRevisionAmounts({}); setRejectRevisionFiles({})
      dispatch(getAllContractUnloading())
      dispatch(clearRejectConsignmentState())
    }
  }, [buyerRevisionSuccess])

  useEffect(() => {
    if (rejectSellerResponseError) {
      Swal.fire({ icon: "error", title: "Error", text: rejectSellerResponseError, confirmButtonColor: "#556ee6" })
      dispatch(clearRejectConsignmentState())
    }
  }, [rejectSellerResponseError])

  useEffect(() => {
    if (buyerRevisionError) {
      Swal.fire({ icon: "error", title: "Error", text: buyerRevisionError, confirmButtonColor: "#556ee6" })
      dispatch(clearRejectConsignmentState())
    }
  }, [buyerRevisionError])

  // ── Role fetch (with cache) ────────────────────────────────────────────────
  const fetchRole = useCallback(async (contractId) => {
    if (!contractId) return "buyer"
    if (roleCache[contractId]) return roleCache[contractId]
    try {
      const res = await get(GET_CONTRACT_MY_ROLE.replace(":id", contractId))
      const roles = (res?.my_roles || []).map(r => r.toLowerCase())
      const role = roles.some(r => r.includes("seller")) ? "seller"
                 : roles.some(r => r.includes("buyer")) ? "buyer"
                 : "buyer"
      setRoleCache(prev => ({ ...prev, [contractId]: role }))
      return role
    } catch {
      return "buyer"
    }
  }, [roleCache])

  // ── Open modal ──────────────────────────────────────────────────────────────
  const handleView = async (unloading) => {
    setSelected(unloading)
    setMyRole(null)
    setVideoFile(null)
    setModalTab("overview")
    setShowModal(true)
    setRoleLoading(true)
    const role = await fetchRole(unloading.contract_id)
    setMyRole(role)
    setRoleLoading(false)

    const unloadingId = unloading?.contract_unloading_id || unloading?.id
    if (unloadingId) {
      dispatch(getPostUnloadingDetail(unloadingId))
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelected(null)
    setMyRole(null)
    setVideoFile(null)
    setModalTab("overview")
    dispatch(clearContractUnloadingState())
  }

  // ── Reject consignment seller response ─────────────────────────────────────
  const handleRejectSellerResponse = (unloadingId, rejectionId, responseValue) => {
    const labels = {
      surveyor_witness: "Send Surveyor / Witness",
      redeliver:        "Agree to Redeliver",
      pay_settlement:   "Pay Settlement Amount",
      pay_if_revised:   "Pay if Amount is Revised",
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

  // ── Reject consignment buyer revision ────────────────────────────────────────
  const handleRejectBuyerRevision = (unloadingId, rejectionId) => {
    const amount = rejectRevisionAmounts[rejectionId]
    if (!amount) {
      Swal.fire({ icon: "warning", title: "Required", text: "Enter a revised settlement amount.", confirmButtonColor: "#556ee6" })
      return
    }
    const data = {
      revised_settlement_amount: parseFloat(amount),
      ...(rejectRevisionFiles[rejectionId] && {
        revised_settlement_calculation: `/uploads/rejection/revised_${Date.now()}_${rejectRevisionFiles[rejectionId].name}`,
      }),
    }
    dispatch(submitRejectConsignmentBuyerRevision(unloadingId, rejectionId, data))
  }

  // ── Post-unloading seller liability choice (Stage-A) ────────────────────
  const handlePostLiabilityChoice = (unloadingId, choiceValue) => {
    if (!unloadingId) {
      Swal.fire({ icon: "error", title: "Missing unloading ID", text: "Could not determine unloading reference for liability choice.", confirmButtonColor: "#556ee6" })
      return
    }

    const labels = {
      seller_payable: "Seller is liable",
      transporter_payable: "Transporter / Vehicle owner is liable",
    }
    Swal.fire({
      title: "Confirm Liability Choice",
      text: `Send choice: "${labels[choiceValue]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd",
      confirmButtonText: "Yes, confirm",
    }).then(r => {
      if (r.isConfirmed) {
        dispatch(submitPostUnloadingLiabilityChoice(unloadingId, { liability_choice: choiceValue }))
      }
    })
  }

  // ── Post-unloading claim head response (Stage-B) ─────────────────────────
  const handlePostClaimHeadResponse = async (unloadingId, head, responseValue) => {
    if (!unloadingId) {
      Swal.fire({ icon: "error", title: "Missing unloading ID", text: "Could not determine unloading reference for claim-head response.", confirmButtonColor: "#556ee6" })
      return
    }

    if (!head?.id) return

    const payload = { response: responseValue }
    const remarks = claimHeadDrafts?.[head.id]?.seller_remarks
    if (remarks?.trim()) payload.seller_remarks = remarks.trim()

    if (responseValue === "partial") {
      const { value: amount } = await Swal.fire({
        title: `Accepted Amount for ${head.claim_head_name}`,
        input: "number",
        inputLabel: `Claim amount: ${head.claim_amount}`,
        inputAttributes: {
          min: 0,
          max: Number(head.claim_amount || 0),
          step: "0.01",
        },
        showCancelButton: true,
        confirmButtonText: "Submit",
        confirmButtonColor: "#556ee6",
        inputValidator: (value) => {
          if (value === "") return "Accepted amount is required"
          const num = Number(value)
          const claimAmount = Number(head.claim_amount || 0)
          if (Number.isNaN(num) || num < 0) return "Enter a valid amount"
          if (num >= claimAmount) return "Partial amount must be less than claim amount"
          return null
        },
      })

      if (amount === undefined) return
      payload.accepted_amount = Number(Number(amount).toFixed(2))
    }

    dispatch(submitPostUnloadingClaimHeadResponse(unloadingId, head.id, payload))
  }

  // ── Interim seller response ───────────────────────────────────────────────
  const handleInterimSellerResponse = (unloadingId, reportId, responseValue) => {
    const labels = { stop_unloading: "Stop Further Unloading", sampling_video: "Request Sampling Video", accept: "Accept Report" }
    Swal.fire({
      title: "Confirm Response",
      text: `Send: "${labels[responseValue]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd",
      confirmButtonText: "Yes, confirm",
    }).then(r => { if (r.isConfirmed) dispatch(submitInterimReportSellerResponse(unloadingId, reportId, responseValue)) })
  }

  const handleInterimVideoUpload = (reportId) => {
    const file = interimVideoFiles[reportId]
    if (!file || !selected?.id) return
    dispatch(uploadInterimReportSamplingVideo(selected.id, reportId, {
      sampling_video: `/uploads/interim-unloading/video_${Date.now()}_${file.name}`,
    }))
  }

  // ── Seller response (used in both card + modal) ────────────────────────────
  const handleSellerResponse = (unloadingId, responseValue) => {
    const labels = { surveyor_witness: "Send Surveyor / Witness", sampling_video: "Request Sampling Video", accept: "Accept Reports" }
    Swal.fire({
      title: "Confirm Response",
      text: `Send: "${labels[responseValue]}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd",
      confirmButtonText: "Yes, confirm",
    }).then(r => { if (r.isConfirmed) dispatch(submitPreUnloadingSellerResponse(unloadingId, responseValue)) })
  }

  // ── Quick action from card (fetches role first) ────────────────────────────
  const handleCardAction = async (unloading, responseValue) => {
    const role = await fetchRole(unloading.contract_id)
    if (role !== "seller" && responseValue !== "upload_video") {
      Swal.fire({ icon: "warning", title: "Not permitted", text: "Only the seller can respond to pre-unloading.", confirmButtonColor: "#556ee6" })
      return
    }
    if (responseValue === "upload_video") {
      // Open modal to upload video
      handleView(unloading)
    } else {
      handleSellerResponse(unloading.id, responseValue)
    }
  }

  const handleVideoUpload = () => {
    if (!videoFile || !selected?.id) return
    dispatch(uploadPreUnloadingSamplingVideo(selected.id, {
      sampling_video: `/uploads/pre-unloading/video_${Date.now()}_${videoFile.name}`,
    }))
  }

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = (unloadingList || []).filter(u => {
    const q = search.toLowerCase()
    return (
      (u.contract_number || "").toLowerCase().includes(q) ||
      (u.contractLoading?.truck_no || "").toLowerCase().includes(q) ||
      (u.contractLoading?.driver_name || "").toLowerCase().includes(q)
    )
  })

  // ── Stats ──────────────────────────────────────────────────────────────────
  const total = (unloadingList || []).length
  const pendingAction = (unloadingList || []).filter(u => {
    const prePending = ["pending", "sampling_video_requested", "sampling_video_uploaded"].includes(u.preUnloadingDetail?.seller_response)
    const interimPending = (u.interimReports || []).some(r => !INTERIM_TERMINAL_STATES.includes(r.seller_response))
    const postPending = u.postUnloadingDetail?.status_of_claim === "pending"
    const rejectPending = (u.rejectedConsignments || []).some(rej => !REJECT_TERMINAL_STATES.includes(getRejectionState(rej)))
    return prePending || interimPending || postPending || rejectPending
  }).length
  const preComplete = (unloadingList || []).filter(u => TERMINAL_STATES.includes(u.preUnloadingDetail?.seller_response)).length
  const postSubmitted = (unloadingList || []).filter(u => !!u.postUnloadingDetail).length
  const withRejections = (unloadingList || []).filter(u => (u.rejectedConsignments || []).length > 0).length

  const stats = [
    { label: "Total Records",          value: total,          color: "#556ee6", bg: "#eef0fb", icon: "mdi-truck-delivery-outline" },
    { label: "Action Required",        value: pendingAction,  color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-alert-outline" },
    { label: "Pre-Unloading Complete", value: preComplete,    color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-decagram" },
    { label: "Post-Unloading Filed",   value: postSubmitted,  color: "#50a5f1", bg: "#eef6ff", icon: "mdi-clipboard-check-outline" },
  ]

  // ── Helper renderers ───────────────────────────────────────────────────────
  const renderStateBadge = (state, small = false) => {
    const cfg = PRE_STATE[state]
    if (!cfg) return null
    return (
      <span className="rounded-pill fw-semibold" style={{ background: cfg.bg, color: cfg.color, fontSize: small ? 11 : 12, padding: small ? "2px 8px" : "3px 10px" }}>
        <i className={`mdi ${cfg.icon} me-1`}></i>{cfg.label}
      </span>
    )
  }

  const renderStatusChip = (status) => {
    const cfg = STATUS_CONFIG[status?.toLowerCase()] || { label: status || "N/A", color: "#74788d", bg: "#f3f4f7" }
    return (
      <span className="rounded-pill fw-semibold" style={{ background: cfg.bg, color: cfg.color, fontSize: 12, padding: "3px 10px" }}>
        {cfg.label}
      </span>
    )
  }

  const handleDocumentAction = async (path, action = "view", label = "document") => {
    if (!path) return
    const actionKey = `${action}:${path}`
    try {
      setDocActionLoading(prev => ({ ...prev, [actionKey]: true }))
      let finalUrl = path
      if (!/^https?:\/\//i.test(path)) {
        const response = await getJwtUploadDownloadUrl({ key: path, sensitive: true })
        finalUrl = response?.download_url || response?.url || response?.data?.download_url || response?.data?.url
        if (!finalUrl) throw new Error("Could not get document URL")
      }

      if (action === "download") {
        const anchor = document.createElement("a")
        anchor.href = finalUrl
        anchor.setAttribute("download", label || "document")
        document.body.appendChild(anchor)
        anchor.click()
        document.body.removeChild(anchor)
        return
      }

      window.open(finalUrl, "_blank", "noopener,noreferrer")
    } catch (error) {
      const msg = error?.response?.data?.message || error?.message || "Failed to open document"
      Swal.fire({ icon: "error", title: "Error", text: msg, confirmButtonColor: "#556ee6" })
    } finally {
      setDocActionLoading(prev => ({ ...prev, [actionKey]: false }))
    }
  }

  const renderDocLink = (label, path, icon = "mdi-file-pdf-outline") => {
    if (!path) return null
    const viewKey = `view:${path}`
    const downloadKey = `download:${path}`
    const loadingView = !!docActionLoading[viewKey]
    const loadingDownload = !!docActionLoading[downloadKey]

    return (
      <div
        className="d-inline-flex align-items-center gap-1 rounded px-2 py-1 me-2 mb-1"
        style={{ background: "#eef0fb", color: "#556ee6", fontSize: 12, border: "1px solid #d0d5f5" }}
      >
        <i className={`mdi ${icon}`}></i>
        <span className="fw-semibold">{label}</span>
        <button
          type="button"
          className="btn btn-link p-0 ms-1"
          style={{ color: "#556ee6", fontSize: 12, textDecoration: "none" }}
          disabled={loadingView || loadingDownload}
          onClick={() => handleDocumentAction(path, "view", label)}
        >
          {loadingView ? <BootstrapSpinner size="sm" /> : "View"}
        </button>
        <span style={{ color: "#9aa3c7" }}>|</span>
        <button
          type="button"
          className="btn btn-link p-0"
          style={{ color: "#556ee6", fontSize: 12, textDecoration: "none" }}
          disabled={loadingView || loadingDownload}
          onClick={() => handleDocumentAction(path, "download", label)}
        >
          {loadingDownload ? <BootstrapSpinner size="sm" /> : "Download"}
        </button>
      </div>
    )
  }

  const renderInfoBox = (label, value, accent) => (
    <div className="rounded-2 p-2" style={{ background: "#f8f9fa", border: "1px solid #e9ecef" }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>{label}</div>
      <div className="fw-semibold mt-1" style={{ fontSize: 14, color: accent || "#343a40" }}>{value || "N/A"}</div>
    </div>
  )

  // ── Seller actions panel (shared between card & modal) ────────────────────
  const renderSellerActions = (unloadingItem, role, isModal = false) => {
    const state = unloadingItem?.preUnloadingDetail?.seller_response
    if (!state || TERMINAL_STATES.includes(state) || role !== "seller") return null
    return (
      <div className={isModal ? "mt-3 pt-3 border-top" : ""}>
        {isModal && <div className="mb-2 text-muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px" }}>Your Response</div>}
        <div className="d-flex flex-wrap gap-2">
          {(state === "pending" || state === "sampling_video_uploaded") && (
            <button className="btn btn-sm fw-semibold" style={{ background: "#eef0fb", color: "#556ee6", border: "none", borderRadius: 6 }}
              disabled={submittingSellerResponse}
              onClick={() => handleSellerResponse(unloadingItem.id, "surveyor_witness")}>
              <i className="mdi mdi-account-hard-hat me-1"></i> Surveyor / Witness
            </button>
          )}
          {state === "pending" && (
            <button className="btn btn-sm fw-semibold" style={{ background: "#eef6ff", color: "#50a5f1", border: "none", borderRadius: 6 }}
              disabled={submittingSellerResponse}
              onClick={() => handleSellerResponse(unloadingItem.id, "sampling_video")}>
              <i className="mdi mdi-video me-1"></i> Request Video
            </button>
          )}
          {(state === "pending" || state === "sampling_video_uploaded") && (
            <button className="btn btn-sm fw-semibold" style={{ background: "#eafbf4", color: "#34c38f", border: "none", borderRadius: 6 }}
              disabled={submittingSellerResponse}
              onClick={() => handleSellerResponse(unloadingItem.id, "accept")}>
              <i className="mdi mdi-check-circle me-1"></i> Accept
            </button>
          )}
          {submittingSellerResponse && <BootstrapSpinner size="sm" className="align-self-center" />}
        </div>
      </div>
    )
  }

  // ── Buyer video upload panel ───────────────────────────────────────────────
  const renderBuyerVideoPanel = (role) => {
    if (role !== "buyer" || selected?.preUnloadingDetail?.seller_response !== "sampling_video_requested") return null
    return (
      <div className="mt-3 pt-3 border-top">
        <div className="rounded-2 p-3" style={{ background: "#eef6ff", border: "1px solid #b8d9f7" }}>
          <div className="fw-semibold mb-1" style={{ color: "#50a5f1" }}>
            <i className="mdi mdi-video me-1"></i> Seller requested a sampling video
          </div>
          <div className="text-muted mb-2" style={{ fontSize: 13 }}>Upload so the seller can review and respond.</div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <input type="file" accept="video/*" hidden ref={videoInputRef} onChange={e => setVideoFile(e.target.files[0])} />
            <Button size="sm" color="primary" outline onClick={() => videoInputRef.current.click()}>
              <i className="mdi mdi-upload me-1"></i> Choose Video
            </Button>
            {videoFile && <span className="text-muted" style={{ fontSize: 13 }}>{videoFile.name}</span>}
            {videoFile && (
              <Button size="sm" color="primary" onClick={handleVideoUpload} disabled={uploadingSamplingVideo}>
                {uploadingSamplingVideo ? <BootstrapSpinner size="sm" /> : <><i className="mdi mdi-send me-1"></i>Upload</>}
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Contract Unloading")} breadcrumbItem={t("All Unloading Records")} />

        {/* ── Stats bar ─────────────────────────────────────── */}
        <Row className="g-3 mb-4">
          {stats.map((s, i) => (
            <Col key={i} lg={3} sm={6}>
              <Card className="shadow-sm border-0 mb-0" style={{ borderRadius: 12 }}>
                <CardBody className="p-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 48, height: 48, background: s.bg }}>
                      <i className={`mdi ${s.icon} font-size-20`} style={{ color: s.color }}></i>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>{s.label}</div>
                      <h4 className="mb-0 fw-bold" style={{ color: s.color }}>{s.value}</h4>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Col>
          ))}
        </Row>

        {/* ── Search ────────────────────────────────────────── */}
        <Card className="shadow-sm border-0 mb-3" style={{ borderRadius: 12 }}>
          <CardBody className="p-3">
            <Row className="align-items-center g-2">
              <Col md={6}>
                <InputGroup>
                  <span className="input-group-text bg-white border-end-0" style={{ border: "1px solid #ced4da" }}>
                    <i className="mdi mdi-magnify text-muted"></i>
                  </span>
                  <Input
                    type="text"
                    className="border-start-0"
                    placeholder="Search by contract, truck, driver..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ boxShadow: "none" }}
                  />
                  {search && (
                    <button className="btn btn-outline-secondary border-start-0" style={{ borderLeft: "none" }}
                      onClick={() => setSearch("")}>
                      <i className="mdi mdi-close"></i>
                    </button>
                  )}
                </InputGroup>
              </Col>
              <Col md={6} className="text-end">
                <span className="text-muted" style={{ fontSize: 13 }}>
                  Showing <strong>{filtered.length}</strong> of <strong>{total}</strong> records
                </span>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* ── List ──────────────────────────────────────────── */}
        {loading ? (
          <div className="text-center py-5"><BootstrapSpinner color="primary" /><p className="mt-2 text-muted">Loading records...</p></div>
        ) : error ? (
          <div className="alert alert-danger"><i className="mdi mdi-alert-circle-outline me-2"></i>{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-5">
            <i className="mdi mdi-truck-delivery-outline display-4 text-muted"></i>
            <p className="mt-3 text-muted">{search ? "No records match your search." : "No unloading records found."}</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filtered.map((u, idx) => {
              const preState     = u.preUnloadingDetail?.seller_response
              const preStateCfg  = PRE_STATE[preState]
              const isHovered    = hoveredId === u.id
              const needsPreAction = preState && !TERMINAL_STATES.includes(preState)

              // Interim
              const interimCount   = u.interimReports?.length || 0
              const interimPending = (u.interimReports || []).some(r => !INTERIM_TERMINAL_STATES.includes(r.seller_response))

              // Post-unloading
              const postState = u.postUnloadingDetail?.status_of_claim
              const postCfg   = POST_UNLOADING_STATE[postState]

              // Rejections
              const rejectCount   = u.rejectedConsignments?.length || 0
              const rejectPending = (u.rejectedConsignments || []).some(rej => !REJECT_TERMINAL_STATES.includes(getRejectionState(rej)))

              // Any action needed across all request types
              const anyActionNeeded = needsPreAction || interimPending || postState === "pending" || rejectPending

              // Top strip accent color
              const accentColor = anyActionNeeded
                ? "#f1b44c"
                : rejectCount > 0 ? "#f46a6a"
                : postState === "accepted" ? "#34c38f"
                : getAvatarColor(idx)

              return (
                <div key={u.id}
                  onMouseEnter={() => setHoveredId(u.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ borderRadius: 12, border: "1px solid #e9ecef", background: "#fff", overflow: "hidden",
                    boxShadow: isHovered ? "0 6px 24px rgba(85,110,230,0.13)" : "0 1px 4px rgba(0,0,0,0.05)",
                    transition: "box-shadow 0.18s ease" }}>

                  {/* Accent strip */}
                  <div style={{ height: 4, background: accentColor }}></div>

                  <div className="p-3 pb-2">
                    {/* ── Top row: identity + truck + destination + status + btn ── */}
                    <Row className="align-items-start g-2 mb-0">
                      {/* Contract + Invoice */}
                      <Col xs={12} md={3}>
                        <div className="d-flex align-items-center gap-2">
                          <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                            style={{ width: 42, height: 42, background: getAvatarColor(idx), fontSize: 13 }}>
                            {getInitials(u.contract_number)}
                          </div>
                          <div className="overflow-hidden">
                            <div className="fw-bold text-primary text-truncate" style={{ fontSize: 13 }}>{u.contract_number || "N/A"}</div>
                            <div className="text-muted text-truncate" style={{ fontSize: 11 }}>
                              <i className="mdi mdi-file-document-outline me-1"></i>{u.Invoice?.invoice_no || "No Invoice"}
                            </div>
                          </div>
                        </div>
                      </Col>

                      {/* Truck + Driver */}
                      <Col xs={6} md={2}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd", marginBottom: 2 }}>Truck / Driver</div>
                        <div className="fw-semibold" style={{ fontSize: 12 }}>
                          <i className="mdi mdi-truck-outline me-1" style={{ color: "#556ee6" }}></i>
                          {u.contractLoading?.truck_no || "N/A"}
                        </div>
                        <div className="text-muted" style={{ fontSize: 11 }}>{u.contractLoading?.driver_name || "—"}</div>
                        {u.contractLoading?.loaded_quantity && (
                          <div className="text-muted" style={{ fontSize: 11 }}>
                            <i className="mdi mdi-weight-kilogram me-1"></i>{u.contractLoading.loaded_quantity} loaded
                          </div>
                        )}
                      </Col>

                      {/* Destination + Date */}
                      <Col xs={6} md={2}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd", marginBottom: 2 }}>Destination</div>
                        <div className="fw-semibold" style={{ fontSize: 12 }}>{u.destination_location || "—"}</div>
                        <div className="text-muted" style={{ fontSize: 11 }}>
                          {u.expected_arrival_date
                            ? new Date(u.expected_arrival_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                            : ""}
                        </div>
                      </Col>

                      {/* Overall status chip */}
                      <Col xs={6} md={2}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd", marginBottom: 4 }}>Status</div>
                        {renderStatusChip(u.unloading_status)}
                        {anyActionNeeded && (
                          <div className="mt-1">
                            <span className="rounded-pill d-inline-flex align-items-center gap-1"
                              style={{ background: "#fff8ec", color: "#f1b44c", fontSize: 10, padding: "2px 8px", border: "1px solid #f1b44c33" }}>
                              <i className="mdi mdi-alert-circle-outline"></i> Action Needed
                            </span>
                          </div>
                        )}
                      </Col>

                      {/* View button */}
                      <Col xs={6} md={3} className="d-flex align-items-start justify-content-md-end">
                        <button className="btn btn-sm fw-semibold"
                          style={{ background: "linear-gradient(135deg,#556ee6,#6f42c1)", color: "#fff", border: "none", borderRadius: 8, padding: "6px 16px", fontSize: 12, boxShadow: "0 2px 8px rgba(85,110,230,0.3)" }}
                          onClick={() => handleView(u)}>
                          <i className="mdi mdi-eye me-1"></i>View Details
                        </button>
                      </Col>
                    </Row>

                    {/* ── Request Type Pipeline ── */}
                    <div className="mt-3 pt-2" style={{ borderTop: "1px dashed #e9ecef" }}>
                      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.6px", color: "#adb5bd", marginBottom: 7, fontWeight: 600 }}>
                        Request Progress
                      </div>
                      <div className="d-flex flex-wrap gap-2">

                        {/* 1. Pre-Unloading */}
                        {u.preUnloadingDetail ? (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1 fw-semibold"
                            style={{ background: preStateCfg?.bg || "#f3f4f7", color: preStateCfg?.color || "#74788d",
                              fontSize: 11, padding: "4px 11px", border: `1px solid ${preStateCfg?.color || "#ccc"}30` }}>
                            <i className={`mdi ${preStateCfg?.icon || "mdi-file-outline"}`}></i>
                            Pre-Unloading: {preStateCfg?.label || preState}
                          </span>
                        ) : (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1"
                            style={{ background: "#f8f9fa", color: "#adb5bd", fontSize: 11, padding: "4px 11px", border: "1px dashed #dee2e6" }}>
                            <i className="mdi mdi-file-outline"></i>Pre-Unloading: Not Submitted
                          </span>
                        )}

                        {/* 2. Interim Reports */}
                        {interimCount > 0 ? (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1 fw-semibold"
                            style={{ background: interimPending ? "#fff8ec" : "#eafbf4",
                              color: interimPending ? "#f1b44c" : "#34c38f",
                              fontSize: 11, padding: "4px 11px",
                              border: `1px solid ${interimPending ? "#f1b44c" : "#34c38f"}30` }}>
                            <i className={`mdi ${interimPending ? "mdi-clock-outline" : "mdi-check-circle-outline"}`}></i>
                            Interim: {interimCount} Report{interimCount > 1 ? "s" : ""}{interimPending ? " — Action Needed" : " — Done"}
                          </span>
                        ) : (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1"
                            style={{ background: "#f8f9fa", color: "#adb5bd", fontSize: 11, padding: "4px 11px", border: "1px dashed #dee2e6" }}>
                            <i className="mdi mdi-file-chart-outline"></i>Interim: None
                          </span>
                        )}

                        {/* 3. Post-Unloading */}
                        {u.postUnloadingDetail ? (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1 fw-semibold"
                            style={{ background: postCfg?.bg || "#f3f4f7", color: postCfg?.color || "#74788d",
                              fontSize: 11, padding: "4px 11px", border: `1px solid ${postCfg?.color || "#ccc"}30` }}>
                            <i className={`mdi ${postCfg?.icon || "mdi-clipboard-check-outline"}`}></i>
                            Post-Unloading: {postCfg?.label || postState}
                          </span>
                        ) : (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1"
                            style={{ background: "#f8f9fa", color: "#adb5bd", fontSize: 11, padding: "4px 11px", border: "1px dashed #dee2e6" }}>
                            <i className="mdi mdi-clipboard-outline"></i>Post-Unloading: Not Filed
                          </span>
                        )}

                        {/* 4. Reject Consignment */}
                        {rejectCount > 0 ? (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1 fw-semibold"
                            style={{ background: rejectPending ? "#fef0f0" : "#eafbf4",
                              color: rejectPending ? "#f46a6a" : "#34c38f",
                              fontSize: 11, padding: "4px 11px",
                              border: `1px solid ${rejectPending ? "#f46a6a" : "#34c38f"}30` }}>
                            <i className={`mdi ${rejectPending ? "mdi-cancel" : "mdi-check-circle-outline"}`}></i>
                            Rejected: {rejectCount}{rejectPending ? " — Pending" : " — Resolved"}
                          </span>
                        ) : (
                          <span className="rounded-pill d-inline-flex align-items-center gap-1"
                            style={{ background: "#f8f9fa", color: "#adb5bd", fontSize: 11, padding: "4px 11px", border: "1px dashed #dee2e6" }}>
                            <i className="mdi mdi-cancel"></i>No Rejection
                          </span>
                        )}

                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ── Detail Modal ─────────────────────────────────── */}
        <Modal isOpen={showModal} toggle={handleCloseModal} size="xl" scrollable style={{ maxWidth: "96vw" }}>

          {/* ── Redesigned Header ── */}
          <div style={{ background: "linear-gradient(135deg, #3a56d4 0%, #5e35b1 100%)", position: "relative" }}>
            {/* Close button */}
            <button onClick={handleCloseModal} aria-label="Close"
              style={{ position: "absolute", top: 12, right: 16, background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "50%", width: 32, height: 32, color: "#fff", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
              <i className="mdi mdi-close"></i>
            </button>

            <div style={{ padding: "20px 24px 0" }}>
              {/* Top row: avatar + contract + status + role */}
              <div className="d-flex align-items-center gap-3">
                <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                  style={{ width: 52, height: 52, background: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 18, border: "2px solid rgba(255,255,255,0.3)" }}>
                  {getInitials(selected?.contract_number)}
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="fw-bold text-white" style={{ fontSize: 20 }}>{selected?.contract_number || "Unloading Record"}</span>
                    {myRole && (
                      <span className="rounded-pill px-2 py-1" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        {myRole}
                      </span>
                    )}
                    {selected?.unloading_status && (
                      <span className="rounded-pill fw-semibold px-2 py-1" style={{ background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 11, border: "1px solid rgba(255,255,255,0.3)" }}>
                        {selected.unloading_status}
                      </span>
                    )}
                  </div>
                  <div className="d-flex align-items-center gap-3 flex-wrap mt-1" style={{ opacity: 0.82 }}>
                    {selected?.contractLoading?.truck_no && (
                      <span style={{ color: "#fff", fontSize: 13 }}>
                        <i className="mdi mdi-truck-outline me-1"></i>{selected.contractLoading.truck_no}
                      </span>
                    )}
                    {selected?.contractLoading?.driver_name && (
                      <span style={{ color: "#fff", fontSize: 12 }}>
                        <i className="mdi mdi-account-outline me-1"></i>{selected.contractLoading.driver_name}
                      </span>
                    )}
                    {selected?.Invoice?.invoice_no && (
                      <span style={{ color: "#fff", fontSize: 12 }}>
                        <i className="mdi mdi-file-document-outline me-1"></i>{selected.Invoice.invoice_no}
                      </span>
                    )}
                    {selected?.destination_location && (
                      <span style={{ color: "#fff", fontSize: 12 }}>
                        <i className="mdi mdi-map-marker-outline me-1"></i>{selected.destination_location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Sidebar tabs rendered as top tabs inside header ── */}
              <div className="d-flex gap-1 mt-4" style={{ overflowX: "auto", paddingBottom: 0 }}>
                {[
                  { id: "overview",  label: "Overview",        icon: "mdi-view-dashboard-outline",   color: "#fff" },
                  { id: "pre",       label: "Pre-Unloading",   icon: "mdi-file-document-outline",    color: selected?.preUnloadingDetail ? PRE_STATE[selected.preUnloadingDetail.seller_response]?.color || "#fff" : "rgba(255,255,255,0.5)" },
                  { id: "interim",   label: `Interim${(selected?.interimReports?.length || 0) > 0 ? ` (${selected.interimReports.length})` : ""}`, icon: "mdi-file-chart-outline", color: (selected?.interimReports?.length || 0) > 0 ? "#f1b44c" : "rgba(255,255,255,0.5)" },
                  { id: "post",      label: "Post-Unloading",  icon: "mdi-clipboard-check-outline",  color: selected?.postUnloadingDetail ? POST_UNLOADING_STATE[selected.postUnloadingDetail.status_of_claim]?.color || "#34c38f" : "rgba(255,255,255,0.5)" },
                  { id: "reject",    label: `Reject${(selected?.rejectedConsignments?.length || 0) > 0 ? ` (${selected.rejectedConsignments.length})` : ""}`, icon: "mdi-cancel", color: (selected?.rejectedConsignments?.length || 0) > 0 ? "#f46a6a" : "rgba(255,255,255,0.5)" },
                ].map(tab => {
                  const isActive = modalTab === tab.id
                  return (
                    <button key={tab.id} onClick={() => setModalTab(tab.id)}
                      className="border-0 d-flex align-items-center gap-1 fw-semibold flex-shrink-0"
                      style={{
                        background: isActive ? "rgba(255,255,255,0.18)" : "transparent",
                        color: isActive ? "#fff" : "rgba(255,255,255,0.6)",
                        borderBottom: isActive ? "3px solid #fff" : "3px solid transparent",
                        padding: "10px 14px 10px",
                        fontSize: 13,
                        cursor: "pointer",
                        borderRadius: "8px 8px 0 0",
                        transition: "all 0.15s",
                      }}>
                      <i className={`mdi ${tab.icon}`}></i>
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <ModalBody className="p-0" style={{ background: "#f0f2f7" }}>
            {selected && (
              <SimpleBar style={{ maxHeight: "76vh" }}>
                <div className="p-4">

                  {/* ── OVERVIEW TAB ── */}
                  {modalTab === "overview" && (
                    <>
                      <Card className="border-0 shadow-sm mb-3" style={{ borderRadius: 12 }}>
                        <div style={{ height: 3, background: "#556ee6", borderRadius: "12px 12px 0 0" }}></div>
                        <CardBody className="p-4">
                          <div className="mb-3 d-flex align-items-center gap-2">
                            <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 34, height: 34, background: "#eef0fb" }}>
                              <i className="mdi mdi-information-outline" style={{ color: "#556ee6", fontSize: 18 }}></i>
                            </div>
                            <h6 className="mb-0 fw-semibold">Basic Information</h6>
                            <div className="ms-auto">{renderStatusChip(selected.unloading_status)}</div>
                          </div>
                          <Row className="g-2">
                            <Col md={3} xs={6}>{renderInfoBox("Contract No", selected.contract_number, "#556ee6")}</Col>
                            <Col md={3} xs={6}>{renderInfoBox("Invoice No", selected.Invoice?.invoice_no)}</Col>
                            <Col md={3} xs={6}>{renderInfoBox("Destination", selected.destination_location)}</Col>
                            <Col md={3} xs={6}>{renderInfoBox("Expected Arrival", selected.expected_arrival_date ? new Date(selected.expected_arrival_date).toLocaleDateString("en-IN") : null)}</Col>
                          </Row>
                        </CardBody>
                      </Card>

                      {selected.contractLoading && (
                        <Card className="border-0 shadow-sm mb-3" style={{ borderRadius: 12 }}>
                          <div style={{ height: 3, background: "#50a5f1", borderRadius: "12px 12px 0 0" }}></div>
                          <CardBody className="p-4">
                            <div className="mb-3 d-flex align-items-center gap-2">
                              <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{ width: 34, height: 34, background: "#eef6ff" }}>
                                <i className="mdi mdi-truck-outline" style={{ color: "#50a5f1", fontSize: 18 }}></i>
                              </div>
                              <h6 className="mb-0 fw-semibold">Loading Information</h6>
                            </div>
                            <Row className="g-2">
                              <Col md={3} xs={6}>{renderInfoBox("Truck No", selected.contractLoading.truck_no, "#50a5f1")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Driver", selected.contractLoading.driver_name)}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Mobile", selected.contractLoading.driver_mobile_no)}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Loaded Qty", selected.contractLoading.loaded_quantity)}</Col>
                            </Row>
                          </CardBody>
                        </Card>
                      )}

                      {/* Request summary grid */}
                      <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                        <div style={{ height: 3, background: "#6f42c1", borderRadius: "12px 12px 0 0" }}></div>
                        <CardBody className="p-4">
                          <div className="mb-3 d-flex align-items-center gap-2">
                            <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 34, height: 34, background: "#f3efff" }}>
                              <i className="mdi mdi-timeline-check-outline" style={{ color: "#6f42c1", fontSize: 18 }}></i>
                            </div>
                            <h6 className="mb-0 fw-semibold">Request Summary</h6>
                          </div>
                          <div className="d-flex flex-column gap-2">
                            {[
                              {
                                tabId: "pre", label: "Pre-Unloading", icon: "mdi-file-document-outline",
                                color: PRE_STATE[selected.preUnloadingDetail?.seller_response]?.color || "#adb5bd",
                                bg:    PRE_STATE[selected.preUnloadingDetail?.seller_response]?.bg    || "#f3f4f7",
                                status: selected.preUnloadingDetail ? (PRE_STATE[selected.preUnloadingDetail.seller_response]?.label || selected.preUnloadingDetail.seller_response) : "Not Submitted",
                                hasData: !!selected.preUnloadingDetail,
                              },
                              {
                                tabId: "interim", label: "Interim Reports", icon: "mdi-file-chart-outline",
                                color: (selected.interimReports?.length || 0) > 0 ? "#f1b44c" : "#adb5bd",
                                bg:    (selected.interimReports?.length || 0) > 0 ? "#fff8ec" : "#f3f4f7",
                                status: (selected.interimReports?.length || 0) > 0 ? `${selected.interimReports.length} report${selected.interimReports.length > 1 ? "s" : ""}` : "None",
                                hasData: (selected.interimReports?.length || 0) > 0,
                              },
                              {
                                tabId: "post", label: "Post-Unloading", icon: "mdi-clipboard-check-outline",
                                color: POST_UNLOADING_STATE[selected.postUnloadingDetail?.status_of_claim]?.color || "#adb5bd",
                                bg:    POST_UNLOADING_STATE[selected.postUnloadingDetail?.status_of_claim]?.bg    || "#f3f4f7",
                                status: selected.postUnloadingDetail ? (POST_UNLOADING_STATE[selected.postUnloadingDetail.status_of_claim]?.label || "Submitted") : "Not Filed",
                                hasData: !!selected.postUnloadingDetail,
                              },
                              {
                                tabId: "reject", label: "Rejections", icon: "mdi-cancel",
                                color: (selected.rejectedConsignments?.length || 0) > 0 ? "#f46a6a" : "#adb5bd",
                                bg:    (selected.rejectedConsignments?.length || 0) > 0 ? "#fef0f0" : "#f3f4f7",
                                status: (selected.rejectedConsignments?.length || 0) > 0 ? `${selected.rejectedConsignments.length} rejection${selected.rejectedConsignments.length > 1 ? "s" : ""}` : "None",
                                hasData: (selected.rejectedConsignments?.length || 0) > 0,
                              },
                            ].map((s, i) => (
                              <button key={i} onClick={() => setModalTab(s.tabId)}
                                className="d-flex align-items-center gap-3 rounded-2 p-3 border-0 text-start w-100"
                                style={{ background: s.bg, border: `1px solid ${s.color}22`, cursor: "pointer", transition: "opacity 0.15s" }}>
                                <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                  style={{ width: 34, height: 34, background: "#fff" }}>
                                  <i className={`mdi ${s.icon}`} style={{ color: s.color, fontSize: 16 }}></i>
                                </div>
                                <div className="flex-grow-1">
                                  <div style={{ fontSize: 11, color: "#adb5bd", textTransform: "uppercase", letterSpacing: "0.4px" }}>{s.label}</div>
                                  <div className="fw-semibold" style={{ fontSize: 13, color: s.color }}>{s.status}</div>
                                </div>
                                <div className="d-flex align-items-center gap-1">
                                  {s.hasData && <i className="mdi mdi-check-circle" style={{ color: s.color, fontSize: 18 }}></i>}
                                  <i className="mdi mdi-chevron-right" style={{ color: "#adb5bd", fontSize: 18 }}></i>
                                </div>
                              </button>
                            ))}
                          </div>
                        </CardBody>
                      </Card>
                    </>
                  )}

                  {/* ── PRE-UNLOADING TAB ── */}
                  {modalTab === "pre" && (
                    selected.preUnloadingDetail ? (
                      <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                        <div style={{ height: 3, background: PRE_STATE[selected.preUnloadingDetail.seller_response]?.color || "#f1b44c", borderRadius: "12px 12px 0 0" }}></div>
                        <CardBody className="p-4">
                          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                            <div className="d-flex align-items-center gap-2">
                              <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{ width: 34, height: 34, background: "#eef0fb" }}>
                                <i className="mdi mdi-file-document-outline" style={{ color: "#556ee6", fontSize: 18 }}></i>
                              </div>
                              <h6 className="mb-0 fw-semibold">Pre-Unloading Details</h6>
                            </div>
                            {renderStateBadge(selected.preUnloadingDetail.seller_response)}
                          </div>
                          <Row className="g-2 mb-3">
                            <Col md={3} xs={6}>{renderInfoBox("Surveyor Sent", selected.preUnloadingDetail.surveyor_witness_sent === "yes" ? "Yes" : "No")}</Col>
                            <Col md={3} xs={6}>{renderInfoBox("Accept Reports", selected.preUnloadingDetail.accept_pre_loading_reports)}</Col>
                            <Col md={6}>{renderInfoBox("Remarks", selected.preUnloadingDetail.remarks)}</Col>
                          </Row>
                          <div className="d-flex flex-wrap gap-1 mb-3">
                            {renderDocLink("Quality Report", selected.preUnloadingDetail.pre_claim_quality_report)}
                            {renderDocLink("Weight Scale Ticket", selected.preUnloadingDetail.pre_claim_weight_scale_ticket)}
                            {renderDocLink("Sampling Video", selected.preUnloadingDetail.sampling_video, "mdi-video-outline")}
                          </div>
                          {roleLoading && <div className="text-muted mb-2" style={{ fontSize: 13 }}><BootstrapSpinner size="sm" className="me-1" />Checking your role...</div>}
                          {TERMINAL_STATES.includes(selected.preUnloadingDetail.seller_response) && (
                            <div className="rounded-2 p-3 d-flex align-items-center gap-3" style={{ background: "#eafbf4", border: "1px solid #b7ebd8" }}>
                              <i className="mdi mdi-check-decagram text-success" style={{ fontSize: 26 }}></i>
                              <div>
                                <div className="fw-semibold text-success">{PRE_STATE[selected.preUnloadingDetail.seller_response]?.label}</div>
                                <div className="text-muted" style={{ fontSize: 13 }}>Pre-unloading step complete.</div>
                              </div>
                            </div>
                          )}
                          {!roleLoading && renderSellerActions(selected, myRole, true)}
                          {!roleLoading && renderBuyerVideoPanel(myRole)}
                          {!roleLoading && myRole === "buyer" && selected.preUnloadingDetail.seller_response === "pending" && (
                            <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                              <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c", fontSize: 20 }}></i>
                              <span style={{ color: "#f1b44c", fontSize: 13 }}>Awaiting seller response...</span>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    ) : (
                      <div className="text-center py-5">
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                          style={{ width: 72, height: 72, background: "#f3f4f7" }}>
                          <i className="mdi mdi-file-document-outline" style={{ fontSize: 36, color: "#adb5bd" }}></i>
                        </div>
                        <p className="text-muted mb-0">No pre-unloading details submitted yet.</p>
                      </div>
                    )
                  )}

                  {/* ── INTERIM TAB ── */}
                  {modalTab === "interim" && (
                    (selected.interimReports?.length || 0) > 0 ? (
                      selected.interimReports.map((r, i) => {
                        const stateCfg = INTERIM_STATE[r.seller_response]
                        const isTerminal = INTERIM_TERMINAL_STATES.includes(r.seller_response)
                        const interimVideoFile = interimVideoFiles[r.id]
                        return (
                          <Card key={r.id} className="border-0 shadow-sm mb-3" style={{ borderRadius: 12 }}>
                            <div style={{ height: 3, background: stateCfg?.color || "#f1b44c", borderRadius: "12px 12px 0 0" }}></div>
                            <CardBody className="p-4">
                              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div className="d-flex align-items-center gap-2">
                                  <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: 34, height: 34, background: "#fff8ec" }}>
                                    <span className="fw-bold" style={{ color: "#f1b44c", fontSize: 14 }}>#{i + 1}</span>
                                  </div>
                                  <h6 className="mb-0 fw-semibold">Interim Report #{i + 1}</h6>
                                </div>
                                {stateCfg && (
                                  <span className="rounded-pill fw-semibold" style={{ background: stateCfg.bg, color: stateCfg.color, fontSize: 11, padding: "3px 10px" }}>
                                    <i className={`mdi ${stateCfg.icon} me-1`}></i>{stateCfg.label}
                                  </span>
                                )}
                              </div>
                              <Row className="g-2 mb-2">
                                <Col md={3} xs={6}>{renderInfoBox("Stop Unloading", r.stop_further_unloading === "yes" ? "Yes" : "No", r.stop_further_unloading === "yes" ? "#f46a6a" : "#34c38f")}</Col>
                                <Col md={3} xs={6}>{renderInfoBox("Accept Interim", r.accept_interim_report)}</Col>
                                {r.remarks && <Col md={6}>{renderInfoBox("Remarks", r.remarks)}</Col>}
                              </Row>
                              <div className="d-flex flex-wrap gap-1 mb-2">
                                {renderDocLink("Quality Report", r.interim_quality_report)}
                                {renderDocLink("Sampling Video", r.sampling_video, "mdi-video-outline")}
                              </div>
                              {r.created_at && <div className="text-muted mb-2" style={{ fontSize: 11 }}>{new Date(r.created_at).toLocaleString()}</div>}
                              {isTerminal && stateCfg && (
                                <div className="rounded-2 p-3 d-flex align-items-center gap-2"
                                  style={{ background: stateCfg.bg, border: `1px solid ${stateCfg.color}33` }}>
                                  <i className={`mdi ${stateCfg.icon}`} style={{ color: stateCfg.color, fontSize: 20 }}></i>
                                  <span className="fw-semibold" style={{ color: stateCfg.color }}>{stateCfg.label}</span>
                                </div>
                              )}
                              {!roleLoading && myRole === "seller" && !isTerminal && r.seller_response !== "sampling_video_requested" && (
                                <div className="mt-3 pt-3 border-top">
                                  <div className="mb-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>Your Response</div>
                                  <div className="d-flex flex-wrap gap-2">
                                    {(r.seller_response === "pending" || r.seller_response === "sampling_video_uploaded") && (
                                      <button className="btn btn-sm fw-semibold" style={{ background: "#fef0f0", color: "#f46a6a", border: "none", borderRadius: 6 }}
                                        disabled={submittingInterimResponse} onClick={() => handleInterimSellerResponse(selected.id, r.id, "stop_unloading")}>
                                        <i className="mdi mdi-stop-circle me-1"></i>Stop Unloading
                                      </button>
                                    )}
                                    {r.seller_response === "pending" && (
                                      <button className="btn btn-sm fw-semibold" style={{ background: "#eef6ff", color: "#50a5f1", border: "none", borderRadius: 6 }}
                                        disabled={submittingInterimResponse} onClick={() => handleInterimSellerResponse(selected.id, r.id, "sampling_video")}>
                                        <i className="mdi mdi-video me-1"></i>Request Video
                                      </button>
                                    )}
                                    {(r.seller_response === "pending" || r.seller_response === "sampling_video_uploaded") && (
                                      <button className="btn btn-sm fw-semibold" style={{ background: "#eafbf4", color: "#34c38f", border: "none", borderRadius: 6 }}
                                        disabled={submittingInterimResponse} onClick={() => handleInterimSellerResponse(selected.id, r.id, "accept")}>
                                        <i className="mdi mdi-check-circle me-1"></i>Accept
                                      </button>
                                    )}
                                    {submittingInterimResponse && <BootstrapSpinner size="sm" className="align-self-center" />}
                                  </div>
                                </div>
                              )}
                              {!roleLoading && myRole === "buyer" && r.seller_response === "pending" && (
                                <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                                  <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c", fontSize: 18 }}></i>
                                  <span style={{ color: "#f1b44c", fontSize: 13 }}>Awaiting seller response...</span>
                                </div>
                              )}
                              {!roleLoading && myRole === "buyer" && r.seller_response === "sampling_video_requested" && (
                                <div className="mt-3 rounded-2 p-3" style={{ background: "#eef6ff", border: "1px solid #b8d9f7" }}>
                                  <div className="fw-semibold mb-1" style={{ color: "#50a5f1" }}>
                                    <i className="mdi mdi-video me-1"></i>Seller requested a sampling video
                                  </div>
                                  <div className="text-muted mb-2" style={{ fontSize: 13 }}>Upload the video so the seller can review.</div>
                                  <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <input type="file" accept="video/*" hidden ref={el => interimVideoRefs.current[r.id] = el}
                                      onChange={e => setInterimVideoFiles(prev => ({ ...prev, [r.id]: e.target.files[0] }))} />
                                    <Button size="sm" color="primary" outline onClick={() => interimVideoRefs.current[r.id]?.click()}>
                                      <i className="mdi mdi-upload me-1"></i>Choose Video
                                    </Button>
                                    {interimVideoFile && <span className="text-muted" style={{ fontSize: 13 }}>{interimVideoFile.name}</span>}
                                    {interimVideoFile && (
                                      <Button size="sm" color="primary" onClick={() => handleInterimVideoUpload(r.id)} disabled={uploadingInterimVideo}>
                                        {uploadingInterimVideo ? <BootstrapSpinner size="sm" /> : <><i className="mdi mdi-send me-1"></i>Upload</>}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        )
                      })
                    ) : (
                      <div className="text-center py-5">
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                          style={{ width: 72, height: 72, background: "#f3f4f7" }}>
                          <i className="mdi mdi-file-chart-outline" style={{ fontSize: 36, color: "#adb5bd" }}></i>
                        </div>
                        <p className="text-muted mb-0">No interim reports submitted yet.</p>
                      </div>
                    )
                  )}

                  {/* ── POST-UNLOADING TAB ── */}
                  {modalTab === "post" && (
                    selected.postUnloadingDetail ? (() => {
                      const pDetail = selected.postUnloadingDetail
                      const pStatus = pDetail.status_of_claim
                      const pCfg = POST_UNLOADING_STATE[pStatus]
                      const pTerminal = POST_UNLOADING_TERMINAL_STATES.includes(pStatus)
                      const inStageA = pDetail.lifecycle_stage === "stage_a"
                      const inStageB = pDetail.lifecycle_stage === "stage_b"
                      const liabilityMeta = LIABILITY_CHOICE_META[pDetail.seller_liability_choice]
                      return (
                        <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                          <div style={{ height: 3, background: pCfg?.color || "#34c38f", borderRadius: "12px 12px 0 0" }}></div>
                          <CardBody className="p-4">
                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
                              <div className="d-flex align-items-center gap-2">
                                <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                  style={{ width: 34, height: 34, background: "#eafbf4" }}>
                                  <i className="mdi mdi-clipboard-check-outline" style={{ color: "#34c38f", fontSize: 18 }}></i>
                                </div>
                                <h6 className="mb-0 fw-semibold">Post-Unloading Details</h6>
                              </div>
                              <div className="d-flex align-items-center gap-2 flex-wrap">
                                <span className="rounded-pill fw-semibold" style={{ background: inStageA ? "#eef0fb" : "#eafbf4", color: inStageA ? "#556ee6" : "#34c38f", fontSize: 11, padding: "3px 10px" }}>
                                  {inStageA ? "Stage A" : "Stage B"}
                                </span>
                                {pCfg && (
                                  <span className="rounded-pill fw-semibold" style={{ background: pCfg.bg, color: pCfg.color, fontSize: 11, padding: "3px 10px" }}>
                                    <i className={`mdi ${pCfg.icon} me-1`}></i>{pCfg.label}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Row className="g-2 mb-3">
                              <Col md={3} xs={6}>{renderInfoBox("Completion Date", pDetail.date_of_completion_of_unloading ? new Date(pDetail.date_of_completion_of_unloading).toLocaleDateString("en-IN") : null)}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Qty at Destination", `${pDetail.quantity_at_destination} ${pDetail.quantity_unit || ""}`)}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Shortfall", `${pDetail.shortfall_in_quantity} ${pDetail.shortfall_quantity_unit || ""}`, "#f46a6a")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Shortfall Amount", pDetail.total_shortfall_amount ? `₹${pDetail.total_shortfall_amount}` : null, "#f46a6a")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Claim Total", pDetail.total_amount_of_deduction_claimed ? `₹${pDetail.total_amount_of_deduction_claimed}` : null, "#f46a6a")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Accepted Amount", pDetail.accepted_amount ? `₹${pDetail.accepted_amount}` : null, "#34c38f")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Disputed Amount", pDetail.disputed_amount ? `₹${pDetail.disputed_amount}` : null, "#f46a6a")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Liability Deadline", pDetail.liability_response_deadline ? new Date(pDetail.liability_response_deadline).toLocaleString("en-IN") : null, "#f1b44c")}</Col>
                              <Col md={3} xs={6}>{renderInfoBox("Head Decision Deadline", pDetail.claim_auto_accept_deadline ? new Date(pDetail.claim_auto_accept_deadline).toLocaleString("en-IN") : null, "#50a5f1")}</Col>
                            </Row>

                            {liabilityMeta && (
                              <div className="rounded-2 p-3 mb-3" style={{ background: liabilityMeta.bg, border: `1px solid ${liabilityMeta.color}33` }}>
                                <div className="fw-semibold" style={{ color: liabilityMeta.color }}>{liabilityMeta.label}</div>
                                <div className="text-muted" style={{ fontSize: 12 }}>{liabilityMeta.detail}</div>
                              </div>
                            )}

                            <div className="d-flex flex-wrap gap-1 mb-2">
                              {renderDocLink("Final Weight Ticket", pDetail.final_weight_scale_ticket)}
                              {renderDocLink("Final Quality Report", pDetail.final_quality_report)}
                              {renderDocLink("Deduction Calc", pDetail.deduction_discount_calculation)}
                            </div>
                            {pDetail.remarks && <div className="text-muted mb-3" style={{ fontSize: 13 }}>{pDetail.remarks}</div>}
                            {pTerminal && pCfg && (
                              <div className="rounded-2 p-3 d-flex align-items-center gap-3 mb-3"
                                style={{ background: pCfg.bg, border: `1px solid ${pCfg.color}33` }}>
                                <i className={`mdi ${pCfg.icon}`} style={{ color: pCfg.color, fontSize: 26 }}></i>
                                <div>
                                  <div className="fw-semibold" style={{ color: pCfg.color }}>{pCfg.label}</div>
                                  <div className="text-muted" style={{ fontSize: 12 }}>Post-unloading step complete.</div>
                                </div>
                              </div>
                            )}

                            {!roleLoading && myRole === "seller" && inStageA && !pDetail.seller_liability_choice && (
                              <div className="mt-2 pt-3 border-top">
                                <div className="mb-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>Stage-A: Liability Choice</div>
                                <div className="d-flex flex-wrap gap-2">
                                  <button className="btn btn-sm fw-semibold" style={{ background: "#fef0f0", color: "#f46a6a", border: "none", borderRadius: 6 }}
                                    disabled={submittingLiabilityChoice} onClick={() => handlePostLiabilityChoice(selected.contract_unloading_id || selected.id, "seller_payable")}>
                                    <i className="mdi mdi-account-cash-outline me-1"></i>Seller Payable
                                  </button>
                                  <button className="btn btn-sm fw-semibold" style={{ background: "#eef6ff", color: "#50a5f1", border: "none", borderRadius: 6 }}
                                    disabled={submittingLiabilityChoice} onClick={() => handlePostLiabilityChoice(selected.contract_unloading_id || selected.id, "transporter_payable")}>
                                    <i className="mdi mdi-truck-check-outline me-1"></i>Transporter Payable
                                  </button>
                                  {submittingLiabilityChoice && <BootstrapSpinner size="sm" className="align-self-center" />}
                                </div>
                              </div>
                            )}

                            {!roleLoading && myRole === "buyer" && inStageA && !pDetail.seller_liability_choice && (
                              <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                                <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c", fontSize: 20 }}></i>
                                <span style={{ color: "#f1b44c", fontSize: 13 }}>Stage-A complete. Awaiting seller liability choice…</span>
                              </div>
                            )}

                            {!roleLoading && myRole === "buyer" && inStageA && pDetail.seller_liability_choice && (
                              <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#eef6ff", border: "1px solid #b8d9f7" }}>
                                <i className="mdi mdi-information-outline" style={{ color: "#50a5f1", fontSize: 20 }}></i>
                                <div className="d-flex flex-wrap align-items-center gap-2" style={{ color: "#50a5f1", fontSize: 13 }}>
                                  <span>Seller has chosen liability. Buyer can now submit Stage-B final report and claim heads.</span>
                                  <Button
                                    size="sm"
                                    color="primary"
                                    onClick={() => {
                                      const prefillPostUnloading = {
                                        contractUnloadingId: selected?.contract_unloading_id || selected?.id,
                                        contractLoadingId: selected?.contract_loading_id || selected?.contractLoading?.id || selected?.loading_id,
                                        contractId: selected?.contract_id,
                                        truckNo: selected?.truck_no || selected?.contractLoading?.truck_no,
                                      }
                                      handleCloseModal()
                                      navigate("/post-unloading-deatils", { state: { prefillPostUnloading } })
                                    }}
                                  >
                                    <i className="mdi mdi-open-in-new me-1"></i>Open Stage-B Page
                                  </Button>
                                </div>
                              </div>
                            )}

                            {inStageB && (pDetail.claimHeads || []).length > 0 && (
                              <div className="mt-3 pt-3 border-top">
                                {!roleLoading && (
                                  <div className="rounded-2 p-3 mb-3 d-flex align-items-center gap-2" style={{ background: "#eef6ff", border: "1px solid #b8d9f7" }}>
                                    <i className="mdi mdi-information-outline" style={{ color: "#50a5f1", fontSize: 20 }}></i>
                                    <div className="d-flex flex-wrap align-items-center gap-2" style={{ color: "#50a5f1", fontSize: 13 }}>
                                      <span>
                                        {myRole === "seller"
                                          ? "Stage-B claim heads are listed below. Seller can Accept / Reject / Partial for each pending head."
                                          : "Stage-B claim heads are listed below. Buyer can track seller decision on each head here."}
                                      </span>
                                      <Button
                                        size="sm"
                                        color="primary"
                                        onClick={() => {
                                          const prefillPostUnloading = {
                                            contractUnloadingId: selected?.contract_unloading_id || selected?.id,
                                            contractLoadingId: selected?.contract_loading_id || selected?.contractLoading?.id || selected?.loading_id,
                                            contractId: selected?.contract_id,
                                            truckNo: selected?.truck_no || selected?.contractLoading?.truck_no,
                                          }
                                          handleCloseModal()
                                          navigate("/post-unloading-deatils", { state: { prefillPostUnloading } })
                                        }}
                                      >
                                        <i className="mdi mdi-open-in-new me-1"></i>Open Claim Review Page
                                      </Button>
                                    </div>
                                  </div>
                                )}
                                <div className="mb-2 fw-semibold" style={{ fontSize: 13 }}>Claim Heads</div>
                                <div className="d-flex flex-column gap-2">
                                  {(pDetail.claimHeads || []).map((head) => {
                                    const headCfg = CLAIM_HEAD_STATUS[head.seller_response_status] || CLAIM_HEAD_STATUS.pending
                                    const headDraft = claimHeadDrafts[head.id] || {}
                                    return (
                                      <div key={head.id} className="rounded-2 p-3" style={{ background: "#f8f9fa", border: "1px solid #e9ecef" }}>
                                        <div className="d-flex align-items-start justify-content-between gap-2 flex-wrap">
                                          <div>
                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                              <span className="fw-semibold" style={{ fontSize: 13 }}>{head.claim_head_name}</span>
                                              <span className="rounded-pill px-2 py-1" style={{ background: headCfg.bg, color: headCfg.color, fontSize: 10, fontWeight: 700 }}>{headCfg.label}</span>
                                              <span className="text-muted" style={{ fontSize: 11 }}>{head.claim_head_code}</span>
                                            </div>
                                            {head.basis_for_claim && <div className="text-muted mt-1" style={{ fontSize: 12 }}>{head.basis_for_claim}</div>}
                                            <div className="text-muted" style={{ fontSize: 12 }}>Claim Amount: ₹{head.claim_amount}</div>
                                            {head.seller_response_amount !== null && <div className="text-muted" style={{ fontSize: 12 }}>Seller Amount: ₹{head.seller_response_amount}</div>}
                                            {head.seller_remarks && <div className="text-muted" style={{ fontSize: 12 }}>Remarks: {head.seller_remarks}</div>}
                                          </div>
                                          {renderDocLink("Supporting Doc", head.supporting_documents)}
                                        </div>

                                        {!roleLoading && myRole === "seller" && head.seller_response_status === "pending" && (
                                          <div className="mt-2 pt-2 border-top">
                                            <Input
                                              bsSize="sm"
                                              type="text"
                                              placeholder="Optional seller remarks"
                                              value={headDraft.seller_remarks || ""}
                                              onChange={(e) => setClaimHeadDrafts(prev => ({ ...prev, [head.id]: { ...(prev[head.id] || {}), seller_remarks: e.target.value } }))}
                                            />
                                            <div className="d-flex flex-wrap gap-2 mt-2">
                                              <button className="btn btn-sm fw-semibold" style={{ background: "#eafbf4", color: "#34c38f", border: "none", borderRadius: 6 }}
                                                disabled={submittingClaimHeadResponse}
                                                onClick={() => handlePostClaimHeadResponse(selected.contract_unloading_id || selected.id, head, "accept")}>
                                                <i className="mdi mdi-check-circle me-1"></i>Accept
                                              </button>
                                              <button className="btn btn-sm fw-semibold" style={{ background: "#fef0f0", color: "#f46a6a", border: "none", borderRadius: 6 }}
                                                disabled={submittingClaimHeadResponse}
                                                onClick={() => handlePostClaimHeadResponse(selected.contract_unloading_id || selected.id, head, "reject")}>
                                                <i className="mdi mdi-close-circle me-1"></i>Reject
                                              </button>
                                              <button className="btn btn-sm fw-semibold" style={{ background: "#eef6ff", color: "#50a5f1", border: "none", borderRadius: 6 }}
                                                disabled={submittingClaimHeadResponse}
                                                onClick={() => handlePostClaimHeadResponse(selected.contract_unloading_id || selected.id, head, "partial")}>
                                                <i className="mdi mdi-scale-balance me-1"></i>Partial
                                              </button>
                                              {submittingClaimHeadResponse && <BootstrapSpinner size="sm" className="align-self-center" />}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            )}

                            {!roleLoading && myRole === "seller" && inStageB && (pDetail.claimHeads || []).every(h => h.seller_response_status !== "pending") && (
                              <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#eafbf4", border: "1px solid #b7ebd8" }}>
                                <i className="mdi mdi-check-decagram" style={{ color: "#34c38f", fontSize: 20 }}></i>
                                <span style={{ color: "#34c38f", fontSize: 13 }}>All claim heads have been decided.</span>
                              </div>
                            )}
                          </CardBody>
                        </Card>
                      )
                    })() : (
                      <div className="text-center py-5">
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                          style={{ width: 72, height: 72, background: "#f3f4f7" }}>
                          <i className="mdi mdi-clipboard-outline" style={{ fontSize: 36, color: "#adb5bd" }}></i>
                        </div>
                        <p className="text-muted mb-0">No post-unloading details filed yet.</p>
                      </div>
                    )
                  )}

                  {/* ── REJECT TAB ── */}
                  {modalTab === "reject" && (
                    (selected.rejectedConsignments?.length || 0) > 0 ? (
                      selected.rejectedConsignments.map((rej, i) => {
                        const rState = getRejectionState(rej)
                        const rCfg   = REJECT_STATE[rState]
                        const isTerminal = REJECT_TERMINAL_STATES.includes(rState)
                        const revisionAmt  = rejectRevisionAmounts[rej.id] || ""
                        const revisionFile = rejectRevisionFiles[rej.id]
                        return (
                          <Card key={rej.id} className="border-0 shadow-sm mb-3" style={{ borderRadius: 12 }}>
                            <div style={{ height: 3, background: rCfg?.color || "#f46a6a", borderRadius: "12px 12px 0 0" }}></div>
                            <CardBody className="p-4">
                              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div className="d-flex align-items-center gap-2">
                                  <div className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: 34, height: 34, background: "#fef0f0" }}>
                                    <span className="fw-bold" style={{ color: "#f46a6a", fontSize: 14 }}>#{i + 1}</span>
                                  </div>
                                  <h6 className="mb-0 fw-semibold" style={{ color: "#f46a6a" }}>Rejection #{i + 1}</h6>
                                </div>
                                {rCfg && (
                                  <span className="rounded-pill fw-semibold" style={{ background: rCfg.bg, color: rCfg.color, fontSize: 11, padding: "3px 10px" }}>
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
                              {rej.remarks && <div className="text-muted mb-1" style={{ fontSize: 12 }}>{rej.remarks}</div>}
                              {rej.revised_settlement_amount && (
                                <div className="text-muted mb-2" style={{ fontSize: 12 }}>
                                  <i className="mdi mdi-pencil-outline me-1"></i>Revised: <strong>₹{rej.revised_settlement_amount}</strong>
                                </div>
                              )}
                              {isTerminal && rCfg && (
                                <div className="rounded-2 p-3 mb-2 d-flex align-items-center gap-3"
                                  style={{ background: rCfg.bg, border: `1px solid ${rCfg.color}33` }}>
                                  <i className={`mdi ${rCfg.icon}`} style={{ color: rCfg.color, fontSize: 26 }}></i>
                                  <span className="fw-semibold" style={{ color: rCfg.color }}>{rCfg.label}</span>
                                </div>
                              )}
                              {!roleLoading && myRole === "seller" && rState === "pending" && (
                                <div className="mt-2 pt-3 border-top">
                                  <div className="mb-2" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd" }}>Your Response</div>
                                  <div className="d-flex flex-wrap gap-2">
                                    {[
                                      { val: "surveyor_witness", label: "Send Surveyor",  style: { background: "#eef6ff", color: "#50a5f1" } },
                                      { val: "redeliver",        label: "Redeliver",      style: { background: "#eafbf4", color: "#34c38f" } },
                                      { val: "pay_settlement",   label: "Pay Settlement", style: { background: "#eafbf4", color: "#34c38f" } },
                                      { val: "pay_if_revised",   label: "Pay if Revised", style: { background: "#f3efff", color: "#7b5ea7" } },
                                    ].map(opt => (
                                      <button key={opt.val} className="btn btn-sm fw-semibold"
                                        style={{ ...opt.style, border: "none", borderRadius: 6 }}
                                        disabled={submittingRejectSellerResponse}
                                        onClick={() => handleRejectSellerResponse(selected.id, rej.id, opt.val)}>
                                        {opt.label}
                                      </button>
                                    ))}
                                    {submittingRejectSellerResponse && <BootstrapSpinner size="sm" className="align-self-center" />}
                                  </div>
                                </div>
                              )}
                              {!roleLoading && myRole === "buyer" && rState === "pending" && (
                                <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                                  <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c", fontSize: 18 }}></i>
                                  <span style={{ color: "#f1b44c", fontSize: 13 }}>Awaiting seller response…</span>
                                </div>
                              )}
                              {!roleLoading && myRole === "buyer" && rState === "revision_submitted" && (
                                <div className="rounded-2 p-3 mt-3 d-flex align-items-center gap-2" style={{ background: "#eef0fb", border: "1px solid #c8d0f5" }}>
                                  <i className="mdi mdi-check-underline-circle-outline" style={{ color: "#556ee6", fontSize: 18 }}></i>
                                  <span style={{ color: "#556ee6", fontSize: 13 }}>Revision submitted — awaiting seller confirmation.</span>
                                </div>
                              )}
                              {!roleLoading && myRole === "buyer" && rState === "pay_if_revised" && (
                                <div className="mt-2 pt-3 border-top">
                                  <div className="rounded-2 p-3" style={{ background: "#f3efff", border: "1px solid #c8b6f0" }}>
                                    <div className="fw-semibold mb-2" style={{ color: "#7b5ea7", fontSize: 13 }}>
                                      <i className="mdi mdi-pencil me-1"></i>Seller willing to pay a revised amount
                                    </div>
                                    <div className="d-flex align-items-end gap-2 flex-wrap">
                                      <div>
                                        <label style={{ fontSize: 12 }}>Revised Amount (₹)</label>
                                        <Input type="number" min="0" placeholder="0.00" style={{ maxWidth: 140, fontSize: 13 }}
                                          value={revisionAmt}
                                          onChange={e => setRejectRevisionAmounts(prev => ({ ...prev, [rej.id]: e.target.value }))} />
                                      </div>
                                      <div>
                                        <label style={{ fontSize: 12 }}>Revised Calc (optional)</label>
                                        <div className="d-flex align-items-center gap-1">
                                          <input type="file" accept=".pdf,.xlsx,.xls" hidden
                                            ref={el => rejectRevisionFileRefs.current[rej.id] = el}
                                            onChange={e => setRejectRevisionFiles(prev => ({ ...prev, [rej.id]: e.target.files[0] }))} />
                                          <Button size="sm" color="secondary" outline onClick={() => rejectRevisionFileRefs.current[rej.id]?.click()}>
                                            <i className="mdi mdi-upload me-1"></i>File
                                          </Button>
                                          {revisionFile && <span className="text-muted" style={{ fontSize: 11 }}>{revisionFile.name}</span>}
                                        </div>
                                      </div>
                                      <Button color="primary" size="sm" disabled={submittingBuyerRevision}
                                        onClick={() => handleRejectBuyerRevision(selected.id, rej.id)}>
                                        {submittingBuyerRevision ? <BootstrapSpinner size="sm" /> : <><i className="mdi mdi-send me-1"></i>Submit Revision</>}
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        )
                      })
                    ) : (
                      <div className="text-center py-5">
                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                          style={{ width: 72, height: 72, background: "#f3f4f7" }}>
                          <i className="mdi mdi-cancel" style={{ fontSize: 36, color: "#adb5bd" }}></i>
                        </div>
                        <p className="text-muted mb-0">No rejections for this record.</p>
                      </div>
                    )
                  )}

                </div>
              </SimpleBar>
            )}
          </ModalBody>
        </Modal>

      </Container>
    </div>
  )
}

export default AllUpdateUnloading
