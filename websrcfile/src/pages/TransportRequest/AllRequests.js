import React, { useEffect, useMemo, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { Container, Row, Col, Card, CardBody, Spinner, Input } from "reactstrap"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import "./TransportRequest.scss"
import {
  getAllTransportRequests,
  getTransportRequestById,
  getTruckNomination,
  getRequestProposals,
  sendRequestToTransporters,
  cancelTransportRequest,
  clearGetAllTransportRequestsState,
  getBiltyByContract,
  downloadBiltyPDF,
} from "../../store/actions"
import RequestDetailsModal from "./RequestDetailsModal"

// ─── Module-level constants ───────────────────────────────────────────────────

const STATUS_CONFIG = {
  draft:             { color: "#74788d", bg: "#f3f4f8", text: "Draft" },
  pending:           { color: "#556ee6", bg: "#eef0fb", text: "Pending" },
  proposal_received: { color: "#f1b44c", bg: "#fdf6e3", text: "Proposals Received" },
  negotiating:       { color: "#fd7e14", bg: "#fff3e0", text: "Negotiating" },
  accepted:          { color: "#0ab39c", bg: "#e6f9f6", text: "Accepted" },
  completed:         { color: "#2c3e50", bg: "#f0f2f5", text: "Completed" },
  cancelled:         { color: "#f46a6a", bg: "#fff0f0", text: "Cancelled" },
}

const getStatusConfig = (status) =>
  STATUS_CONFIG[status] || { color: "#74788d", bg: "#f3f4f8", text: status }

// ─── Sub-components (module-level — stable identity, never re-created) ────────

const InfoRow = ({ icon, label, value, color }) => (
  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 7 }}>
    <div style={{ width: 22, height: 22, borderRadius: 5, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
      <i className={icon} style={{ color, fontSize: 11 }}></i>
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</div>
      <div style={{ fontSize: 12.5, color: "#374151", fontWeight: 500, marginTop: 1 }}>
        {value || <span style={{ color: "#d1d5db" }}>—</span>}
      </div>
    </div>
  </div>
)
InfoRow.defaultProps = { color: "#556ee6" }

const StatusPill = ({ status }) => {
  const cfg = getStatusConfig(status)
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: cfg.bg, color: cfg.color, border: "1px solid " + cfg.color + "40", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, flexShrink: 0 }}></span>
      {cfg.text}
    </span>
  )
}

const StatPill = ({ value, label, color }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: color + "12", border: "1px solid " + color + "30", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600, color }}>
    <span style={{ fontWeight: 800, fontSize: 12 }}>{value}</span>
    <span style={{ fontWeight: 500, opacity: 0.85 }}>{label}</span>
  </span>
)

const EmptyState = ({ filtered }) => (
  <div style={{ textAlign: "center", padding: "60px 20px" }}>
    <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#f3f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
      <i className="bx bx-truck" style={{ fontSize: 36, color: "#d1d5db" }}></i>
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, color: "#6b7280", marginBottom: 6 }}>
      {filtered ? "No requests match your filters" : "No transport requests yet"}
    </div>
    <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>
      {filtered ? "Try clearing some filters to see more results." : "Create your first transport request to get started."}
    </div>
    <Link to="/transport-request/contracts">
      <button style={{ background: "#556ee6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
        <i className="bx bx-plus"></i> Create New Request
      </button>
    </Link>
  </div>
)

const ActionBtn = ({ color, bg, disabled, onClick, children }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{ display: "inline-flex", alignItems: "center", gap: 5, background: disabled ? "#f3f4f8" : bg, color: disabled ? "#9ca3af" : color, border: "1px solid " + (disabled ? "#e5e7eb" : color + "40"), borderRadius: 7, padding: "5px 12px", fontSize: 12, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer" }}
  >
    {children}
  </button>
)

const RequestCard = ({ request, sendLoading, cancelLoading, onView, onProposals, onTrucks, onBilty, onSend, onCancel }) => {
  const cfg = getStatusConfig(request.status)
  const loadingDate = request.loading_date ? new Date(request.loading_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"
  const createdDate = request.created_at ? new Date(request.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"
  const transportersInvited = request.transporters_invited || request.transporter_count || 0
  const proposalsReceived = (request.proposals_received ?? request.proposal_count ?? (Array.isArray(request.proposals) ? request.proposals.length : 0)) || 0
  const canSend = request.status === "draft"
  const canCancel = request.status !== "completed" && request.status !== "cancelled"
  const hasProposals = proposalsReceived > 0

  return (
    <Card style={{ borderRadius: 12, border: "1px solid #e9ecef", borderLeft: "4px solid " + cfg.color, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 16, overflow: "hidden" }}>
      <CardBody style={{ padding: "16px 20px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: cfg.color + "15", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bx bx-transfer-alt" style={{ fontSize: 18, color: cfg.color }}></i>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36", lineHeight: 1.2 }}>
                {request.request_number || ("REQ-" + request.id)}
              </div>
              {request.contract_number && (
                <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                  <i className="bx bx-file-blank" style={{ fontSize: 10, marginRight: 3 }}></i>
                  {request.contract_number}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <StatusPill status={request.status} />
            <span style={{ fontSize: 11, color: "#9ca3af" }}>
              <i className="bx bx-calendar" style={{ fontSize: 10, marginRight: 3 }}></i>
              {createdDate}
            </span>
          </div>
        </div>

        {/* Route Banner */}
        <div style={{ background: "linear-gradient(135deg,#f8f9ff,#f0f4ff)", border: "1px solid #e8ecff", borderRadius: 8, padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0ab39c", flexShrink: 0 }}></div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{request.origin || "Origin N/A"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#9ca3af" }}>
            <div style={{ width: 20, height: 1, background: "#9ca3af" }}></div>
            <i className="bx bx-right-arrow-alt" style={{ fontSize: 16 }}></i>
            <div style={{ width: 20, height: 1, background: "#9ca3af" }}></div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0, justifyContent: "flex-end" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{request.destination || "Destination N/A"}</span>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f46a6a", flexShrink: 0 }}></div>
          </div>
        </div>

        {/* Details */}
        <Row style={{ marginBottom: 10 }}>
          <Col xs={6} sm={3}><InfoRow icon="bx bx-calendar-event" label="Loading Date" value={loadingDate} color="#556ee6" /></Col>
          <Col xs={6} sm={3}><InfoRow icon="bx bx-package" label="Quantity" value={request.total_quantity ? (request.total_quantity + " " + (request.quantity_unit || "")).trim() : null} color="#0ab39c" /></Col>
          <Col xs={6} sm={3}><InfoRow icon="bx bx-money" label="Freight By" value={request.freight_payable_by ? request.freight_payable_by.charAt(0).toUpperCase() + request.freight_payable_by.slice(1) : null} color="#fd7e14" /></Col>
          <Col xs={6} sm={3}><InfoRow icon="bx bx-layer" label="Commodity" value={request.commodity_details && request.commodity_details[0] ? request.commodity_details[0].commodity_name : request.commodity_name || null} color="#f1b44c" /></Col>
        </Row>

        {/* Stats + Actions */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, paddingTop: 10, borderTop: "1px solid #f3f4f6" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <StatPill value={transportersInvited} label="Transporters Invited" color="#556ee6" />
            {hasProposals
              ? <StatPill value={proposalsReceived} label="Proposals Received" color="#f1b44c" />
              : <span style={{ fontSize: 11, color: "#d1d5db", fontWeight: 500 }}>No proposals yet</span>
            }
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <ActionBtn color="#556ee6" bg="#f0f2ff" onClick={() => onView(request)}><i className="bx bx-show"></i> View</ActionBtn>
            {hasProposals && <ActionBtn color="#f1b44c" bg="#fdf6e3" onClick={() => onProposals(request)}><i className="bx bx-file"></i> Proposals</ActionBtn>}
            <ActionBtn color="#0ab39c" bg="#e6f9f6" onClick={() => onTrucks(request)}><i className="bx bxs-truck"></i> Trucks</ActionBtn>
            <ActionBtn color="#fd7e14" bg="#fff3e0" onClick={() => onBilty(request)}><i className="bx bx-receipt"></i> Bilty</ActionBtn>
            {canSend && <ActionBtn color="#0ab39c" bg="#e6f9f6" disabled={sendLoading} onClick={() => onSend(request)}><i className="bx bx-send"></i> Send</ActionBtn>}
            {canCancel && <ActionBtn color="#f46a6a" bg="#fff0f0" disabled={cancelLoading} onClick={() => onCancel(request)}><i className="bx bx-x"></i> Cancel</ActionBtn>}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const AllRequests = () => {
  const dispatch = useDispatch()

  const { requests, requestsLoading, requestsError, sendLoading, cancelLoading, selectedRequest, requestLoading, nomination, nominationLoading, proposals, proposalsLoading } =
    useSelector(state => state.TransportRequest || {})

  const { contractBilties, contractBiltyLoading } = useSelector(state => state.Bilty || {})

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [activeRequest, setActiveRequest] = useState(null)
  const [modalSection, setModalSection] = useState("overview")

  useEffect(() => {
    dispatch(clearGetAllTransportRequestsState())
    dispatch(getAllTransportRequests({ page: 1, limit: 100 }))
  }, [dispatch])

  const filteredRequests = useMemo(() => {
    if (!requests || requests.length === 0) return []
    let filtered = [...requests]
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(req =>
        (req.request_number || "").toLowerCase().includes(term) ||
        (req.contract_number || "").toLowerCase().includes(term) ||
        (req.origin || "").toLowerCase().includes(term) ||
        (req.destination || "").toLowerCase().includes(term)
      )
    }
    if (statusFilter !== "all") filtered = filtered.filter(req => req.status === statusFilter)
    if (dateFrom) filtered = filtered.filter(req => new Date(req.created_at) >= new Date(dateFrom))
    if (dateTo) filtered = filtered.filter(req => new Date(req.created_at) <= new Date(dateTo))
    return filtered
  }, [requests, searchTerm, statusFilter, dateFrom, dateTo])

  const statCounts = useMemo(() => {
    if (!requests) return {}
    return requests.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc }, {})
  }, [requests])

  const handleViewDetails = (request) => {
    setActiveRequest(request)
    dispatch(getTransportRequestById(request.id))
    dispatch(getTruckNomination(request.id))
    dispatch(getRequestProposals(request.id))
    const contractId = request.contract_id || request.contract?.id
    console.log("[Bilty] contract_id for request:", request.id, "→", contractId, request)
    if (contractId) dispatch(getBiltyByContract(contractId))
    setModalSection("overview")
    setShowDetailsModal(true)
  }
  const handleViewProposals = (request) => {
    setActiveRequest(request)
    dispatch(getTransportRequestById(request.id))
    dispatch(getTruckNomination(request.id))
    dispatch(getRequestProposals(request.id))
    const contractId = request.contract_id || request.contract?.id
    if (contractId) dispatch(getBiltyByContract(contractId))
    setModalSection("proposals")
    setShowDetailsModal(true)
  }
  const handleViewTrucks = (request) => {
    setActiveRequest(request)
    dispatch(getTransportRequestById(request.id))
    dispatch(getTruckNomination(request.id))
    dispatch(getRequestProposals(request.id))
    const contractId = request.contract_id || request.contract?.id
    if (contractId) dispatch(getBiltyByContract(contractId))
    setModalSection("trucks")
    setShowDetailsModal(true)
  }
  const handleViewBilty = (request) => {
    setActiveRequest(request)
    const contractId = request.contract_id || request.contract?.id
    dispatch(getTransportRequestById(request.id))
    dispatch(getTruckNomination(request.id))
    dispatch(getRequestProposals(request.id))
    if (contractId) dispatch(getBiltyByContract(contractId))
    setModalSection("bilty")
    setShowDetailsModal(true)
  }

  const handleSendRequest = (request) => {
    if (request.status !== "draft") {
      Swal.fire({ icon: "info", title: "Already Sent", text: "This request has already been sent to transporters." })
      return
    }
    Swal.fire({ title: "Send Request?", text: "Send request " + request.request_number + " to " + (request.transporters_invited || 0) + " transporters?", icon: "question", showCancelButton: true, confirmButtonColor: "#0ab39c", cancelButtonColor: "#6c757d", confirmButtonText: "Yes, Send It!", cancelButtonText: "Cancel" })
      .then(result => {
        if (result.isConfirmed) {
          dispatch(sendRequestToTransporters(request.id, { additional_notes: request.special_instructions || "" }))
          Swal.fire({ icon: "success", title: "Request Sent!", text: "Transport request has been sent to transporters.", timer: 2000 })
          setTimeout(() => dispatch(getAllTransportRequests({ page: 1, limit: 100 })), 2000)
        }
      })
  }

  const handleCancelRequest = (request) => {
    if (request.status === "completed" || request.status === "cancelled") {
      Swal.fire({ icon: "error", title: "Cannot Cancel", text: "Cannot cancel a " + request.status + " request." })
      return
    }
    Swal.fire({ title: "Cancel Request?", text: "Are you sure you want to cancel request " + request.request_number + "? This action cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "#f46a6a", cancelButtonColor: "#6c757d", confirmButtonText: "Yes, Cancel It!", cancelButtonText: "No, Keep It", input: "textarea", inputPlaceholder: "Enter cancellation reason (optional)...", inputAttributes: { rows: 3 } })
      .then(result => {
        if (result.isConfirmed) {
          dispatch(cancelTransportRequest(request.id, { cancellation_reason: result.value || "Cancelled by user" }))
          Swal.fire({ icon: "success", title: "Request Cancelled", text: "Transport request has been cancelled.", timer: 2000 })
          setTimeout(() => dispatch(getAllTransportRequests({ page: 1, limit: 100 })), 2000)
        }
      })
  }

  const isFiltered = searchTerm || statusFilter !== "all" || dateFrom || dateTo

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          

          {/* Page Header */}
          <div style={{ background: "linear-gradient(135deg,#1a1f36,#2d3561)", borderRadius: 14, padding: "22px 28px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="bx bx-transfer-alt" style={{ fontSize: 26, color: "#fff" }}></i>
              </div>
              <div>
                <h4 style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: 18 }}>All Transport Requests</h4>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Manage and track your transport requests</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              {[{ key: null, label: "Total", color: "#a78bfa" }, { key: "draft", label: "Draft", color: "#94a3b8" }, { key: "pending", label: "Pending", color: "#818cf8" }, { key: "proposal_received", label: "Proposals", color: "#fbbf24" }, { key: "accepted", label: "Accepted", color: "#34d399" }].map(({ key, label, color }) => {
                const count = key === null ? (requests || []).length : (statCounts[key] || 0)
                if (key !== null && count === 0) return null
                return (
                  <div key={key || "total"} style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 20, padding: "4px 14px", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontWeight: 800, fontSize: 14, color }}>{count}</span>
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{label}</span>
                  </div>
                )
              })}
              <Link to="/transport-request/contracts">
                <button style={{ background: "#556ee6", color: "#fff", border: "none", borderRadius: 9, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, boxShadow: "0 2px 8px rgba(85,110,230,0.4)" }}>
                  <i className="bx bx-plus" style={{ fontSize: 16 }}></i> New Request
                </button>
              </Link>
            </div>
          </div>

          {/* Filter Bar */}
          <Card style={{ borderRadius: 12, border: "1px solid #e9ecef", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", marginBottom: 20 }}>
            <CardBody style={{ padding: "14px 20px" }}>
              <Row className="g-2 align-items-center">
                <Col xs={12} sm={6} md={4} lg={3}>
                  <div style={{ position: "relative" }}>
                    <i className="bx bx-search" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16, zIndex: 1 }}></i>
                    <Input type="text" placeholder="Search request, contract, route..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ paddingLeft: 34, borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13 }} />
                  </div>
                </Col>
                <Col xs={12} sm={6} md={3} lg={2}>
                  <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, height: 38 }}>
                    <option value="all">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="pending">Pending</option>
                    <option value="proposal_received">Proposals Received</option>
                    <option value="negotiating">Negotiating</option>
                    <option value="accepted">Accepted</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </Col>
                <Col xs={6} sm={4} md={2}>
                  <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, height: 38 }} title="From Date" />
                </Col>
                <Col xs={6} sm={4} md={2}>
                  <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13, height: 38 }} title="To Date" />
                </Col>
                <Col xs={12} sm={4} md="auto" className="ms-auto">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
                    {isFiltered && (
                      <button onClick={() => { setSearchTerm(""); setStatusFilter("all"); setDateFrom(""); setDateTo("") }} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#f3f4f8", color: "#6b7280", border: "1px solid #e5e7eb", borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                        <i className="bx bx-x"></i> Clear
                      </button>
                    )}
                    <div style={{ background: "#f0f2ff", color: "#556ee6", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700 }}>
                      {filteredRequests.length} {filteredRequests.length === 1 ? "Request" : "Requests"}
                    </div>
                  </div>
                </Col>
              </Row>
              {statusFilter === "all" && (
                <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                    const count = statCounts[key] || 0
                    if (count === 0) return null
                    return (
                      <button key={key} onClick={() => setStatusFilter(key)} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: cfg.bg, color: cfg.color, border: "1px solid " + cfg.color + "40", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                        <span style={{ fontWeight: 800 }}>{count}</span> {cfg.text}
                      </button>
                    )
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Content */}
          {requestsLoading ? (
            <div style={{ textAlign: "center", padding: "70px 20px" }}>
              <Spinner style={{ width: 44, height: 44, color: "#556ee6" }} />
              <p style={{ marginTop: 16, color: "#9ca3af", fontSize: 14 }}>Loading transport requests...</p>
            </div>
          ) : requestsError ? (
            <div style={{ background: "#fff0f0", border: "1px solid #f46a6a40", borderRadius: 12, padding: "18px 22px", display: "flex", alignItems: "center", gap: 12, color: "#f46a6a" }}>
              <i className="bx bx-error-circle" style={{ fontSize: 22 }}></i>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{requestsError}</span>
            </div>
          ) : filteredRequests.length === 0 ? (
            <Card style={{ borderRadius: 12, border: "1px solid #e9ecef", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <CardBody><EmptyState filtered={!!isFiltered} /></CardBody>
            </Card>
          ) : (
            filteredRequests.map(request => (
              <RequestCard
                key={request.id || request.request_number}
                request={request}
                sendLoading={sendLoading}
                cancelLoading={cancelLoading}
                onView={handleViewDetails}
                onProposals={handleViewProposals}
                onTrucks={handleViewTrucks}
                onBilty={handleViewBilty}
                onSend={handleSendRequest}
                onCancel={handleCancelRequest}
              />
            ))
          )}

          <RequestDetailsModal
            isOpen={showDetailsModal}
            toggle={() => {
              setShowDetailsModal(false)
              setActiveRequest(null)
            }}
            request={selectedRequest || activeRequest}
            loading={requestLoading}
            nomination={nomination}
            nominationLoading={nominationLoading}
            proposals={proposals}
            proposalsLoading={proposalsLoading}
            initialSection={modalSection}
            onProposalAction={() => {
              const requestId = selectedRequest?.id || activeRequest?.id
              if (requestId) dispatch(getRequestProposals(requestId))
            }}
            bilties={(() => {
              const requestRef = selectedRequest || activeRequest
              const cid = requestRef?.contract_id || requestRef?.contract?.id
              const group = cid ? contractBilties?.[cid] : null
              return group?.data || group || null
            })()}
            biltyLoading={contractBiltyLoading}
            onDownloadBilty={(loadingId) => dispatch(downloadBiltyPDF(loadingId))}
          />
        </Container>
      </div>
    </React.Fragment>
  )
}

export default AllRequests
