import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Badge,
  Spinner,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  FormGroup,
  Label,
  Input,
} from "reactstrap"
import Breadcrumb from "components/Common/Breadcrumb"
import {
  getCancelRequests,
  acknowledgeCancellation,
} from "store/ContractRequest/CancelRequests/actions"

const STATUS_CONFIG = {
  pending:  { color: "#fd7e14", bg: "#fff3e0", label: "Pending" },
  approved: { color: "#0ab39c", bg: "#e6f9f6", label: "Approved" },
  rejected: { color: "#f46a6a", bg: "#fff0f0", label: "Rejected" },
}

const ROLE_CONFIG = {
  seller: { color: "#556ee6", bg: "#eef0fb", icon: "mdi mdi-arrow-right-circle" },
  buyer:  { color: "#0ab39c", bg: "#e6f9f6", icon: "mdi mdi-arrow-left-circle" },
}

const formatDate = dateStr => {
  if (!dateStr) return "N/A"
  return new Date(dateStr).toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const StatusPill = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { color: "#74788d", bg: "#f8f9fa", label: status }
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "3px 10px",
        borderRadius: 20,
        backgroundColor: cfg.bg,
        color: cfg.color,
        fontWeight: 600,
        fontSize: 11,
        textTransform: "capitalize",
        border: `1px solid ${cfg.color}30`,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: cfg.color,
          display: "inline-block",
        }}
      />
      {cfg.label}
    </span>
  )
}

const CancelRequests = () => {
  const dispatch = useDispatch()
  const { cancelRequests, total, loading, error, acknowledgeLoading, acknowledgeSuccess, acknowledgeError } = useSelector(
    state => state.CancelRequests
  )

  const [modal, setModal] = useState({ open: false, req: null, action: null })
  const [remarks, setRemarks] = useState("")

  useEffect(() => {
    dispatch(getCancelRequests())
  }, [dispatch])

  useEffect(() => {
    if (acknowledgeSuccess) {
      setModal({ open: false, req: null, action: null })
      setRemarks("")
      dispatch(getCancelRequests())
    }
  }, [acknowledgeSuccess, dispatch])

  const openModal = (req, action) => {
    setRemarks("")
    setModal({ open: true, req, action })
  }

  const closeModal = () => {
    if (acknowledgeLoading) return
    setModal({ open: false, req: null, action: null })
    setRemarks("")
  }

  const handleSubmit = () => {
    dispatch(acknowledgeCancellation({
      contract_id: modal.req.contract_id,
      action: modal.action,
      remarks,
    }))
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title="Contract Requests" breadcrumbItem="Cancel Requests" />

        {/* Page Header */}
        <Row className="mb-4 align-items-center">
          <Col>
            <div className="d-flex align-items-center gap-3">
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  backgroundColor: "#fff0f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i className="mdi mdi-file-cancel font-size-20" style={{ color: "#f46a6a" }}></i>
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Cancellation Requests</h5>
                <p className="mb-0 text-muted font-size-12">
                  {loading ? "Loading..." : `${total} request${total !== 1 ? "s" : ""} pending your review`}
                </p>
              </div>
            </div>
          </Col>
          <Col xs="auto">
            <Button
              color="light"
              size="sm"
              onClick={() => dispatch(getCancelRequests())}
              disabled={loading}
            >
              <i className="mdi mdi-refresh me-1"></i>
              Refresh
            </Button>
          </Col>
        </Row>

        {loading ? (
          <div className="text-center py-5">
            <Spinner color="danger" style={{ width: 36, height: 36 }} />
            <p className="mt-3 text-muted">Loading cancellation requests...</p>
          </div>
        ) : error ? (
          <div
            className="d-flex align-items-center gap-3 p-3 rounded"
            style={{ backgroundColor: "#fff0f0", border: "1px solid #f46a6a40" }}
          >
            <i className="mdi mdi-alert-circle font-size-22" style={{ color: "#f46a6a" }}></i>
            <div>
              <p className="mb-0 fw-medium" style={{ color: "#f46a6a" }}>Failed to load requests</p>
              <p className="mb-0 text-muted font-size-12">{error}</p>
            </div>
          </div>
        ) : cancelRequests.length === 0 ? (
          <Card className="shadow-none border">
            <CardBody className="text-center py-5">
              <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: "#e6f9f6" }}
              >
                <i className="mdi mdi-check-circle font-size-30" style={{ color: "#0ab39c" }}></i>
              </div>
              <h5 className="fw-bold mb-1">All caught up!</h5>
              <p className="text-muted mb-0">No pending cancellation requests require your action.</p>
            </CardBody>
          </Card>
        ) : (
          cancelRequests.map(req => {
            const roleCfg = ROLE_CONFIG[req.my_role] || ROLE_CONFIG.seller
            return (
              <Card
                key={req.cancellation_id}
                className="mb-3"
                style={{
                  border: "1px solid #e9ecef",
                  borderLeft: `4px solid ${req.action_needed ? "#f46a6a" : "#ced4da"}`,
                  boxShadow: req.action_needed
                    ? "0 2px 12px rgba(244,106,106,0.12)"
                    : "0 2px 8px rgba(0,0,0,0.05)",
                  borderRadius: 8,
                  transition: "box-shadow 0.2s",
                }}
              >
                <CardBody className="p-0">

                  {/* Card Header */}
                  <div
                    className="d-flex align-items-center justify-content-between px-4 py-3"
                    style={{ borderBottom: "1px solid #f0f0f0", backgroundColor: "#fafafa", borderRadius: "0 7px 0 0" }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          backgroundColor: "#eef0fb",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <i className="bx bx-file font-size-18" style={{ color: "#556ee6" }}></i>
                      </div>
                      <div>
                        <span className="fw-bold font-size-14" style={{ color: "#2c3e50" }}>
                          {req.contract_number}
                        </span>
                        <span className="text-muted font-size-11 ms-2">
                          ID #{req.contract_id}
                        </span>
                      </div>
                      {/* My Role */}
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "3px 10px",
                          borderRadius: 20,
                          backgroundColor: roleCfg.bg,
                          color: roleCfg.color,
                          fontWeight: 600,
                          fontSize: 11,
                          border: `1px solid ${roleCfg.color}30`,
                        }}
                      >
                        <i className={`${roleCfg.icon} font-size-12`}></i>
                        {req.my_role?.charAt(0).toUpperCase() + req.my_role?.slice(1)}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      {req.action_needed && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "4px 12px",
                            borderRadius: 20,
                            backgroundColor: "#fff0f0",
                            color: "#f46a6a",
                            fontWeight: 600,
                            fontSize: 11,
                            border: "1px solid #f46a6a40",
                            animation: "pulse 2s infinite",
                          }}
                        >
                          <i className="mdi mdi-bell-ring font-size-12"></i>
                          Action Required
                        </span>
                      )}
                      <span className="text-muted font-size-11">
                        <i className="mdi mdi-clock-outline me-1"></i>
                        {formatDate(req.requested_at)}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="px-4 py-3">
                    <Row className="g-3">

                      {/* Parties */}
                      <Col md={3}>
                        <p className="text-muted font-size-11 fw-medium mb-2 text-uppercase" style={{ letterSpacing: "0.5px" }}>
                          Parties
                        </p>
                        <div className="d-flex align-items-start gap-2 mb-2">
                          <div
                            style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                          >
                            <i className="mdi mdi-arrow-right font-size-12" style={{ color: "#556ee6" }}></i>
                          </div>
                          <div>
                            <p className="mb-0 text-muted font-size-10">Seller</p>
                            <p className="mb-0 fw-medium font-size-13">{req.seller_entity}</p>
                          </div>
                        </div>
                        <div className="d-flex align-items-start gap-2">
                          <div
                            style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: "#e6f9f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                          >
                            <i className="mdi mdi-arrow-left font-size-12" style={{ color: "#0ab39c" }}></i>
                          </div>
                          <div>
                            <p className="mb-0 text-muted font-size-10">Buyer</p>
                            <p className="mb-0 fw-medium font-size-13">{req.buyer_entity}</p>
                          </div>
                        </div>
                      </Col>

                      {/* Approval Status */}
                      <Col md={3}>
                        <p className="text-muted font-size-11 fw-medium mb-2 text-uppercase" style={{ letterSpacing: "0.5px" }}>
                          Approval Status
                        </p>
                        <div className="d-flex flex-column gap-2">
                          <div className="d-flex align-items-center justify-content-between" style={{ padding: "6px 10px", backgroundColor: "#f8f9fa", borderRadius: 6 }}>
                            <span className="text-muted font-size-12">Seller</span>
                            <StatusPill status={req.seller_status} />
                          </div>
                          <div className="d-flex align-items-center justify-content-between" style={{ padding: "6px 10px", backgroundColor: "#f8f9fa", borderRadius: 6 }}>
                            <span className="text-muted font-size-12">Buyer</span>
                            <StatusPill status={req.buyer_status} />
                          </div>
                        </div>
                      </Col>

                      {/* Contract Status */}
                      <Col md={2}>
                        <p className="text-muted font-size-11 fw-medium mb-2 text-uppercase" style={{ letterSpacing: "0.5px" }}>
                          Contract Status
                        </p>
                        <div
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#fff3e0",
                            borderRadius: 8,
                            border: "1px solid #fd7e1430",
                            display: "inline-block",
                          }}
                        >
                          <p className="mb-0 fw-semibold font-size-12" style={{ color: "#fd7e14", textTransform: "capitalize" }}>
                            {req.contract_status?.replace(/_/g, " ")}
                          </p>
                        </div>
                      </Col>

                      {/* Reason */}
                      <Col md={4}>
                        <p className="text-muted font-size-11 fw-medium mb-2 text-uppercase" style={{ letterSpacing: "0.5px" }}>
                          Cancellation Reason
                        </p>
                        <div
                          style={{
                            padding: "10px 14px",
                            backgroundColor: "#f8f9fa",
                            borderRadius: 8,
                            border: "1px solid #e9ecef",
                            borderLeft: "3px solid #f46a6a",
                          }}
                        >
                          <p className="mb-0 font-size-13" style={{ color: "#495057", lineHeight: 1.5 }}>
                            {req.cancellation_reason || "No reason provided"}
                          </p>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Card Footer */}
                  <div
                    className="d-flex align-items-center justify-content-between px-4 py-2"
                    style={{ borderTop: "1px solid #f0f0f0", backgroundColor: "#fafafa", borderRadius: "0 0 7px 7px" }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span className="text-muted font-size-11">
                        <i className="mdi mdi-identifier me-1"></i>
                        Cancellation #{req.cancellation_id}
                      </span>
                      <span className="text-muted font-size-11 ms-3">My Status:</span>
                      <StatusPill status={req.my_status} />
                    </div>

                    {req.action_needed && req.my_status === "pending" && (
                      <div className="d-flex align-items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => openModal(req, "accepted")}
                          style={{
                            backgroundColor: "#0ab39c",
                            borderColor: "#0ab39c",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 12,
                            padding: "4px 14px",
                            borderRadius: 6,
                          }}
                        >
                          <i className="mdi mdi-check me-1"></i>
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => openModal(req, "rejected")}
                          style={{
                            backgroundColor: "#fff0f0",
                            borderColor: "#f46a6a",
                            color: "#f46a6a",
                            fontWeight: 600,
                            fontSize: 12,
                            padding: "4px 14px",
                            borderRadius: 6,
                          }}
                        >
                          <i className="mdi mdi-close me-1"></i>
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>

                </CardBody>
              </Card>
            )
          })
        )}
      </Container>

      {/* Accept / Reject Modal */}
      <Modal isOpen={modal.open} toggle={closeModal} centered size="md">
        <ModalHeader
          toggle={closeModal}
          style={{
            backgroundColor: modal.action === "accepted" ? "#e6f9f6" : "#fff0f0",
            borderBottom: `2px solid ${modal.action === "accepted" ? "#0ab39c" : "#f46a6a"}`,
          }}
        >
          <div className="d-flex align-items-center gap-2">
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: modal.action === "accepted" ? "#0ab39c" : "#f46a6a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <i
                className={`mdi ${modal.action === "accepted" ? "mdi-check" : "mdi-close"} font-size-16`}
                style={{ color: "#fff" }}
              ></i>
            </div>
            <span className="fw-bold font-size-15" style={{ color: "#2c3e50" }}>
              {modal.action === "accepted" ? "Accept" : "Reject"} Cancellation
            </span>
          </div>
        </ModalHeader>

        <ModalBody className="p-4">
          {modal.req && (
            <div
              className="d-flex align-items-center gap-3 p-3 mb-4 rounded"
              style={{ backgroundColor: "#f8f9fa", border: "1px solid #e9ecef" }}
            >
              <i className="bx bx-file font-size-20" style={{ color: "#556ee6" }}></i>
              <div>
                <p className="mb-0 fw-bold font-size-13">{modal.req.contract_number}</p>
                <p className="mb-0 text-muted font-size-12">
                  {modal.req.seller_entity} → {modal.req.buyer_entity}
                </p>
              </div>
            </div>
          )}

          <div
            className="p-3 mb-4 rounded"
            style={{
              backgroundColor: modal.action === "accepted" ? "#e6f9f6" : "#fff0f0",
              border: `1px solid ${modal.action === "accepted" ? "#0ab39c30" : "#f46a6a30"}`,
            }}
          >
            <p className="mb-0 font-size-13" style={{ color: modal.action === "accepted" ? "#0ab39c" : "#f46a6a" }}>
              <i className={`mdi ${modal.action === "accepted" ? "mdi-information" : "mdi-alert"} me-2`}></i>
              {modal.action === "accepted"
                ? "You are agreeing to cancel this contract. This action will be recorded."
                : "You are rejecting this cancellation request. The contract will remain active."}
            </p>
          </div>

          <FormGroup>
            <Label className="fw-medium font-size-13">
              Remarks
              {modal.action === "rejected" && <span className="text-danger ms-1">*</span>}
              {modal.action === "accepted" && <span className="text-muted ms-1">(optional)</span>}
            </Label>
            <Input
              type="textarea"
              rows={3}
              placeholder={
                modal.action === "accepted"
                  ? "e.g. We agree to the cancellation"
                  : "Please provide a reason for rejecting..."
              }
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              style={{ resize: "none", fontSize: 13 }}
            />
          </FormGroup>

          {acknowledgeError && (
            <div
              className="d-flex align-items-center gap-2 p-2 rounded"
              style={{ backgroundColor: "#fff0f0", border: "1px solid #f46a6a30" }}
            >
              <i className="mdi mdi-alert-circle font-size-16" style={{ color: "#f46a6a" }}></i>
              <p className="mb-0 font-size-12" style={{ color: "#f46a6a" }}>{acknowledgeError}</p>
            </div>
          )}
        </ModalBody>

        <ModalFooter style={{ borderTop: "1px solid #f0f0f0", gap: 8 }}>
          <Button
            color="light"
            onClick={closeModal}
            disabled={acknowledgeLoading}
            style={{ fontWeight: 600, fontSize: 13 }}
          >
            Cancel
          </Button>
          <Button
            disabled={acknowledgeLoading || (modal.action === "rejected" && !remarks.trim())}
            onClick={handleSubmit}
            style={{
              backgroundColor: modal.action === "accepted" ? "#0ab39c" : "#f46a6a",
              borderColor: modal.action === "accepted" ? "#0ab39c" : "#f46a6a",
              color: "#fff",
              fontWeight: 600,
              fontSize: 13,
              minWidth: 110,
            }}
          >
            {acknowledgeLoading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Processing...
              </>
            ) : (
              <>
                <i className={`mdi ${modal.action === "accepted" ? "mdi-check" : "mdi-close"} me-1`}></i>
                Confirm {modal.action === "accepted" ? "Accept" : "Reject"}
              </>
            )}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

export default CancelRequests
