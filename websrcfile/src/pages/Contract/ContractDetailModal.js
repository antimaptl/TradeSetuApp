import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Row, Col, Card, CardBody, Table, Spinner } from "reactstrap";
import {
  getTransportRequestsByContract,
  getTransportRequestById,
  getRequestProposals,
  getTruckNomination,
  getBiltyByContract,
  downloadBiltyPDF,
  getUploadDownloadUrl,
  clearUploadDownloadUrlState,
} from "../../store/actions";
import { axiosApi } from "../../helpers/api_helper";
import * as url from "../../helpers/url_helper";
import { getJwtCommodityDetail, putJwtRespondAmendmentRequest, getJwtMyPendingCancelRequests, putJwtAcknowledgeCancellation } from "../../helpers/fakebackend_helper";
import Swal from "sweetalert2";
import AcceptProposalModal from "../TransportRequest/AcceptProposalModal";
import RejectProposalModal from "../TransportRequest/RejectProposalModal";
import CounterProposalModal from "../TransportRequest/CounterProposalModal";

/* ─────────────────────────────────────────────────────────────────
   SIDEBAR MENU CONFIG
──────────────────────────────────────────────────────────────────── */
const SIDEBAR_ITEMS = [
  { id: "all",              label: "All",                     icon: "bx bx-grid-alt" },
  { id: "basic",            label: "Basic Info",              icon: "bx bx-info-circle" },
  { id: "parties",          label: "Parties Info",            icon: "bx bx-group" },
  { id: "delivery",         label: "Delivery Info",           icon: "bx bx-map-alt" },
  { id: "commodity",        label: "Commodity Details",       icon: "bx bx-package" },
  { id: "invoice",          label: "Invoice Details",         icon: "bx bx-receipt" },
  { id: "transport",        label: "Transport Request",       icon: "bx bx-bus" },
  { id: "cancel",           label: "Cancel Request",          icon: "bx bx-x-circle" },
  { id: "amend",            label: "Amend Request",           icon: "bx bx-edit" },
  { id: "settlement",       label: "Settlement Request",      icon: "bx bx-transfer" },
  { id: "loading",          label: "Loading Details",         icon: "bx bx-upload" },
  { id: "unloading",        label: "Unloading Details",       icon: "bx bx-download" },
  { id: "bilty",            label: "Bilty",                   icon: "bx bx-file-blank" },
];

/* ─────────────────────────────────────────────────────────────────
   TOPBAR ACTION BUTTONS CONFIG
──────────────────────────────────────────────────────────────────── */
const ACTION_BUTTONS = [
  { id: "invoice",    label: "Create Invoice",          icon: "bx bx-receipt",       color: "#0ab39c", bg: "#e6f9f6", route: "/invoice/new" },
  { id: "proforma",   label: "Create Proforma Invoice", icon: "bx bx-file",          color: "#2563eb", bg: "#eff6ff", route: "/invoice/new" },
  { id: "loading",    label: "Add Loading",             icon: "bx bx-upload",        color: "#556ee6", bg: "#eef0fb", route: "/loading/add" },
  { id: "transport",  label: "Transport Request",       icon: "bx bx-bus",           color: "#fd7e14", bg: "#fff3e0", route: "/transport-request" },
  { id: "amend",      label: "Amend Contract",          icon: "bx bx-edit",          color: "#f1b44c", bg: "#fdf6e3", route: "/contract/amend" },
  { id: "cancel",     label: "Cancel Contract",         icon: "bx bx-x-circle",      color: "#f46a6a", bg: "#fff0f0", route: "/contract/cancel" },
  { id: "settlement", label: "Settlement",              icon: "bx bx-transfer",      color: "#74788d", bg: "#f8f9fa", route: "/contract-requests/settlement" },
];

/* ─────────────────────────────────────────────────────────────────
   HELPERS
──────────────────────────────────────────────────────────────────── */
const fmt = (val) =>
  val !== undefined && val !== null && val !== ""
    ? val
    : <span className="text-muted">—</span>;

const fmtMoney = (val, unit = "") =>
  val !== undefined && val !== null && val !== ""
    ? `₹${parseFloat(val).toLocaleString("en-IN", { minimumFractionDigits: 2 })} ${unit}`.trim()
    : <span className="text-muted">—</span>;

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : <span className="text-muted">—</span>;

const InfoRow = ({ icon, label, value, color = "#556ee6" }) => (
  <div className="d-flex align-items-start mb-3">
    <div
      style={{
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        backgroundColor: `${color}18`,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginRight: 10, marginTop: 2,
      }}
    >
      <i className={`${icon} font-size-15`} style={{ color }} />
    </div>
    <div>
      <p className="text-muted mb-0 font-size-11">{label}</p>
      <p className="mb-0 font-size-13 fw-medium">{value}</p>
    </div>
  </div>
);

const SectionTitle = ({ icon, title, color = "#556ee6" }) => (
  <div className="d-flex align-items-center mb-4" style={{ borderBottom: `2px solid ${color}20`, paddingBottom: 10 }}>
    <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10 }}>
      <i className={`${icon} font-size-18`} style={{ color }} />
    </div>
    <h5 className="mb-0 fw-bold font-size-15" style={{ color: "#2c3e50" }}>{title}</h5>
  </div>
);

const EmptyState = ({ icon, message }) => (
  <div className="text-center py-5">
    <div className="mx-auto mb-3" style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: "#f0f2f5", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <i className={`${icon} font-size-28 text-muted`} />
    </div>
    <p className="text-muted mb-0 font-size-13">{message}</p>
  </div>
);

const STATUS_CFG = {
  active:                 { color: "#0ab39c", bg: "#e6f9f6", label: "Active" },
  pending:                { color: "#fd7e14", bg: "#fff3e0", label: "Pending" },
  completed:              { color: "#556ee6", bg: "#eef0fb", label: "Completed" },
  cancelled:              { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
  cancellation_requested: { color: "#f46a6a", bg: "#fff5f5", label: "Cancel Req." },
};

const StatusPill = ({ status }) => {
  const s = STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f8f9fa", label: status || "Unknown" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, backgroundColor: s.bg, color: s.color, fontWeight: 700, fontSize: 12, border: `1px solid ${s.color}30` }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: s.color }} />
      {s.label}
    </span>
  );
};

/* ─────────────────────────────────────────────────────────────────
   SECTION COMPONENTS
──────────────────────────────────────────────────────────────────── */

const BasicSection = ({ c }) => (
  <div>
    <SectionTitle icon="bx bx-info-circle" title="Basic Information" color="#556ee6" />
    <Row>
      <Col md={4}><InfoRow icon="bx bx-file" label="Contract Number" value={fmt(c.contract_number)} color="#556ee6" /></Col>
      <Col md={4}><InfoRow icon="bx bx-transfer" label="Transportation By" value={fmt(c.transportation_by)} color="#fd7e14" /></Col>
      <Col md={4}><InfoRow icon="bx bx-world" label="Incoterm" value={fmt(c.incoterm)} color="#0ab39c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-buildings" label="Entity" value={fmt(c.entity_name)} color="#f1b44c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-user-pin" label="Broker For" value={fmt(c.broker_for)} color="#74788d" /></Col>
      <Col md={4}><InfoRow icon="bx bx-check-shield" label="Status" value={<StatusPill status={c.status} />} color="#0ab39c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-calendar-plus" label="Created At" value={fmtDate(c.created_at)} color="#556ee6" /></Col>
      <Col md={4}><InfoRow icon="bx bx-revision" label="Updated At" value={fmtDate(c.updated_at)} color="#74788d" /></Col>
    </Row>
  </div>
);

const PartiesSection = ({ c }) => (
  <div>
    <SectionTitle icon="bx bx-group" title="Parties Information" color="#0ab39c" />
    <Row>
      {/* Seller */}
      <Col md={6}>
        <div style={{ border: "1px solid #e9ecef", borderTop: "3px solid #0ab39c", borderRadius: 8, padding: "16px 20px", backgroundColor: "#fff", marginBottom: 16 }}>
          <div className="d-flex align-items-center mb-3">
            <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: "#e6f9f6", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10 }}>
              <i className="bx bx-export font-size-16" style={{ color: "#0ab39c" }} />
            </div>
            <h6 className="mb-0 fw-bold" style={{ color: "#0ab39c" }}>Seller Details</h6>
          </div>
          <InfoRow icon="bx bx-buildings" label="Seller Name" value={fmt(c.seller_name)} color="#0ab39c" />
          <InfoRow icon="bx bx-user" label="Representative" value={fmt(c.seller_representative_name)} color="#74788d" />
          {c.seller_broker_name && <>
            <InfoRow icon="bx bx-briefcase" label="Broker" value={fmt(c.seller_broker_name)} color="#f1b44c" />
            <InfoRow icon="bx bx-user-check" label="Broker Representative" value={fmt(c.seller_broker_representative_name)} color="#74788d" />
          </>}
          {c.seller_brokerage_amount && (
            <InfoRow icon="bx bx-money" label="Brokerage" value={fmtMoney(c.seller_brokerage_amount, c.seller_brokerage_amount_unit)} color="#0ab39c" />
          )}
        </div>
      </Col>
      {/* Buyer */}
      <Col md={6}>
        <div style={{ border: "1px solid #e9ecef", borderTop: "3px solid #556ee6", borderRadius: 8, padding: "16px 20px", backgroundColor: "#fff", marginBottom: 16 }}>
          <div className="d-flex align-items-center mb-3">
            <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10 }}>
              <i className="bx bx-import font-size-16" style={{ color: "#556ee6" }} />
            </div>
            <h6 className="mb-0 fw-bold" style={{ color: "#556ee6" }}>Buyer Details</h6>
          </div>
          <InfoRow icon="bx bx-buildings" label="Buyer Name" value={fmt(c.buyer_name)} color="#556ee6" />
          <InfoRow icon="bx bx-user" label="Representative" value={fmt(c.buyer_representative_name)} color="#74788d" />
          {c.buyer_broker_name && <>
            <InfoRow icon="bx bx-briefcase" label="Broker" value={fmt(c.buyer_broker_name)} color="#f1b44c" />
            <InfoRow icon="bx bx-user-check" label="Broker Representative" value={fmt(c.buyer_broker_representative_name)} color="#74788d" />
          </>}
          {c.buyer_brokerage_amount && (
            <InfoRow icon="bx bx-money" label="Brokerage" value={fmtMoney(c.buyer_brokerage_amount, c.buyer_brokerage_amount_unit)} color="#556ee6" />
          )}
        </div>
      </Col>
    </Row>
  </div>
);

const DeliverySection = ({ c }) => (
  <div>
    <SectionTitle icon="bx bx-map-alt" title="Delivery Information" color="#fd7e14" />
    {(c.origin || c.destination || c.delivery_period_from || c.delivery_basis) ? (
      <Row>
        <Col md={4}><InfoRow icon="bx bx-map-pin" label="Origin" value={fmt(c.origin)} color="#0ab39c" /></Col>
        <Col md={4}><InfoRow icon="bx bx-map" label="Destination" value={fmt(c.destination)} color="#f46a6a" /></Col>
        <Col md={4}><InfoRow icon="bx bx-truck" label="Delivery Basis" value={fmt(c.delivery_basis)} color="#fd7e14" /></Col>
        <Col md={6}>
          <InfoRow icon="bx bx-calendar-range" label="Delivery Period"
            value={c.delivery_period_from ? `${fmtDate(c.delivery_period_from)} → ${c.delivery_period_to ? fmtDate(c.delivery_period_to) : "—"}` : <span className="text-muted">—</span>}
            color="#556ee6"
          />
        </Col>
        <Col md={6}><InfoRow icon="bx bx-check-double" label="Final Quantity / Quality At" value={fmt(c.quantity_quality_final_at)} color="#74788d" /></Col>
        {(c.payment_term || c.others_terms) && (
          <>
            <Col xs={12}><hr className="my-2" /></Col>
            <Col xs={12}><h6 className="fw-bold text-muted font-size-12 text-uppercase mb-3" style={{ letterSpacing: "0.5px" }}>Payment & Terms</h6></Col>
            <Col md={4}><InfoRow icon="bx bx-credit-card" label="Payment Term" value={fmt(c.payment_term)} color="#0ab39c" /></Col>
            {c.others_terms && <Col xs={12}><InfoRow icon="bx bx-note" label="Other Terms" value={fmt(c.others_terms)} color="#74788d" /></Col>}
          </>
        )}
      </Row>
    ) : (
      <EmptyState icon="bx bx-map-alt" message="No delivery information available." />
    )}
  </div>
);

const CommoditySection = ({ c }) => {
  const dispatch = useDispatch()
  const [downloadingIdx, setDownloadingIdx] = useState(null)

  // Select download URL state from Redux store
  const downloadUrlSelector = createSelector(
    (state) => state.UploadDownloadUrl,
    ({ downloadUrl, loading: dlLoading, error: dlError }) => ({ downloadUrl, dlLoading, dlError })
  )
  const { downloadUrl, dlLoading, dlError } = useSelector(downloadUrlSelector)

  // When the saga resolves the presigned URL, open it and clear Redux state
  useEffect(() => {
    if (downloadUrl) {
      window.open(downloadUrl, "_blank", "noopener,noreferrer")
      dispatch(clearUploadDownloadUrlState())
      setDownloadingIdx(null)
    }
  }, [downloadUrl, dispatch])

  // Reset spinner if the saga returns an error
  useEffect(() => {
    if (dlError) {
      setDownloadingIdx(null)
    }
  }, [dlError])

  const handleDownloadFile = (filePath, idx) => {
    setDownloadingIdx(idx)
    dispatch(clearUploadDownloadUrlState())
    dispatch(getUploadDownloadUrl({ key: filePath, sensitive: true }))
  }

  // Determine whether a file_path is an S3 object key (contains '/') or just a legacy filename
  const isS3Key = (fp) => fp && fp.includes("/")

  return (
    <div>
      <SectionTitle icon="bx bx-package" title={`Commodity Details (${c.commodityDetails?.length || 0})`} color="#f1b44c" />
      {c.commodityDetails && c.commodityDetails.length > 0 ? (
        c.commodityDetails.map((detail, idx) => (
          <div
            key={detail.id || idx}
            style={{ border: "1px solid #e9ecef", borderLeft: "4px solid #f1b44c", borderRadius: 8, padding: "16px 20px", backgroundColor: "#fff", marginBottom: 16 }}
          >
            {/* Commodity header */}
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="d-flex align-items-center gap-2">
                <div style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: "#fdf6e3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className="bx bx-package font-size-15" style={{ color: "#f1b44c" }} />
                </div>
                <span className="fw-bold font-size-14" style={{ color: "#2c3e50" }}>Commodity #{idx + 1}</span>
              </div>
              <span style={{ padding: "3px 12px", borderRadius: 20, backgroundColor: "#fdf6e3", color: "#f1b44c", fontWeight: 700, fontSize: 11 }}>
                {detail.commodity_name}
              </span>
            </div>

            {/* Core commodity rows */}
            <Row>
              <Col md={4}><InfoRow icon="bx bx-label" label="Category" value={fmt(detail.commodity_name)} color="#f1b44c" /></Col>
              <Col md={4}><InfoRow icon="bx bx-tag" label="Subcategory" value={fmt(detail.commodity_subcategory_name)} color="#fd7e14" /></Col>
              <Col md={4}><InfoRow icon="bx bx-diamond" label="Variety" value={fmt(detail.commodity_variety_name)} color="#0ab39c" /></Col>
              <Col md={4}><InfoRow icon="bx bx-money" label="Price" value={detail.price ? `₹${detail.price} / ${detail.price_unit || ""}`.trim() : <span className="text-muted">—</span>} color="#0ab39c" /></Col>
              <Col md={4}><InfoRow icon="bx bx-weight" label="Quantity" value={detail.quantity ? `${detail.quantity} ${detail.quantity_unit || ""}`.trim() : <span className="text-muted">—</span>} color="#556ee6" /></Col>
              <Col md={4}><InfoRow icon="bx bx-expand" label="Tolerance" value={detail.quantity_tolerance != null ? `${detail.quantity_tolerance}%` : <span className="text-muted">—</span>} color="#fd7e14" /></Col>
            </Row>

            {/* Quality / Rebate Schedule section — rendered based on type */}
            <div className="mt-3" style={{ borderTop: "1px solid #f0f0f0", paddingTop: 12 }}>
              <h6 className="fw-bold font-size-12 text-uppercase text-muted mb-2" style={{ letterSpacing: "0.5px" }}>Specification &amp; Rebate Schedule</h6>

              {/* ── As is where is basis ── */}
              {detail.quality_rebate_schedule_type === "As is where is basis" && (
                <div
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "6px 14px", borderRadius: 20,
                    backgroundColor: "#e9f5fe", color: "#2196f3",
                    fontSize: 12, fontWeight: 600,
                  }}
                >
                  <i className="bx bx-info-circle" style={{ fontSize: 14 }} />
                  As is where is basis
                </div>
              )}

              {/* ── Manual upload ── */}
              {detail.quality_rebate_schedule_type === "manual" && (
                <div
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 14px", borderRadius: 8,
                    border: "1px solid #d4edda", backgroundColor: "#f0faf3",
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <i className="bx bx-file" style={{ fontSize: 18, color: "#28a745" }} />
                    <div>
                      <p className="mb-0 fw-semibold font-size-12" style={{ color: "#28a745" }}>Specification Document</p>
                      <p className="mb-0 text-muted font-size-11">
                        {detail.file_path
                          ? isS3Key(detail.file_path)
                            ? detail.file_path.split("/").pop()
                            : detail.file_path
                          : "No document uploaded"}
                      </p>
                    </div>
                  </div>
                  {detail.file_path && isS3Key(detail.file_path) && (
                    <button
                      type="button"
                      disabled={downloadingIdx === idx}
                      onClick={() => handleDownloadFile(detail.file_path, idx)}
                      style={{
                        border: "none", borderRadius: 6, padding: "5px 14px",
                        backgroundColor: "#28a745", color: "#fff",
                        fontSize: 12, fontWeight: 600, cursor: "pointer",
                        display: "flex", alignItems: "center", gap: 5,
                        opacity: downloadingIdx === idx ? 0.7 : 1,
                      }}
                    >
                      {downloadingIdx === idx
                        ? <><span className="spinner-border spinner-border-sm" />&nbsp;Loading…</>
                        : <><i className="bx bx-download" style={{ fontSize: 14 }} /> Download</>}
                    </button>
                  )}
                  {detail.file_path && !isS3Key(detail.file_path) && (
                    <span
                      style={{
                        padding: "4px 10px", borderRadius: 6,
                        backgroundColor: "#fdf6e3", color: "#856404",
                        fontSize: 11, fontWeight: 600,
                      }}
                    >
                      <i className="bx bx-file-blank me-1" />Legacy file
                    </span>
                  )}
                </div>
              )}

              {/* ── QualityAndRebateScheduleList ── */}
              {detail.quality_rebate_schedule_type === "QualityAndRebateScheduleList" && (
                detail.quality_rebate_details && detail.quality_rebate_details.length > 0 ? (
                  <div className="table-responsive">
                    <Table bordered size="sm" className="mb-0" style={{ fontSize: 12 }}>
                      <thead style={{ backgroundColor: "#f8f9fa" }}>
                        <tr>
                          <th>Description</th>
                          <th>Parameters Limit</th>
                          <th>Rebate Schedule</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.quality_rebate_details.map((r, i) => (
                          <tr key={i}>
                            <td>{r.description || "—"}</td>
                            <td>{r.parameters_limit || "—"}</td>
                            <td>{r.rebate_schedule || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <span className="text-muted font-size-12">No rebate schedule data available.</span>
                )
              )}

              {/* Fallback: type not recognised or null */}
              {!detail.quality_rebate_schedule_type && (
                <span className="text-muted font-size-12">—</span>
              )}
            </div>
          </div>
        ))
      ) : (
        <EmptyState icon="bx bx-package" message="No commodity details available." />
      )}
    </div>
  )
};

const InvoiceSection = ({ c }) => {
  const invoices = c.invoiceDetails || c.invoices || [];
  return (
    <div>
      <SectionTitle icon="bx bx-receipt" title={`Invoice Details (${invoices.length})`} color="#0ab39c" />
      {invoices.length > 0 ? (
        <div className="table-responsive">
          <Table bordered hover size="sm" style={{ fontSize: 13 }}>
            <thead style={{ backgroundColor: "#f8f9fa" }}>
              <tr>
                <th>#</th>
                <th>Invoice No.</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, idx) => (
                <tr key={inv.id || idx}>
                  <td>{idx + 1}</td>
                  <td>{inv.invoice_number || "—"}</td>
                  <td>{inv.amount ? fmtMoney(inv.amount) : "—"}</td>
                  <td><StatusPill status={inv.status} /></td>
                  <td>{fmtDate(inv.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <EmptyState icon="bx bx-receipt" message="No invoices found for this contract." />
      )}
    </div>
  );
};

/* ── Transport sub-section helpers ── */
const TR_STATUS_CFG = {
  draft:             { color: "#74788d", bg: "#f3f4f8",  label: "Draft" },
  pending:           { color: "#556ee6", bg: "#eef0fb",  label: "Pending" },
  proposal_received: { color: "#f1b44c", bg: "#fdf6e3",  label: "Proposals Received" },
  negotiating:       { color: "#fd7e14", bg: "#fff3e0",  label: "Negotiating" },
  accepted:          { color: "#0ab39c", bg: "#e6f9f6",  label: "Accepted" },
  completed:         { color: "#2c3e50", bg: "#f0f2f5",  label: "Completed" },
  cancelled:         { color: "#f46a6a", bg: "#fff0f0",  label: "Cancelled" },
};
const TRStatusPill = ({ status }) => {
  const s = TR_STATUS_CFG[status] || { color: "#74788d", bg: "#f3f4f8", label: status || "Unknown" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 12px", borderRadius: 20, background: s.bg, color: s.color, fontWeight: 700, fontSize: 11, border: `1px solid ${s.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
      {s.label}
    </span>
  );
};

const PROPOSAL_STATUS_CFG = {
  submitted:  { color: "#556ee6", bg: "#eef0fb",  label: "Submitted" },
  accepted:   { color: "#0ab39c", bg: "#e6f9f6",  label: "Accepted" },
  rejected:   { color: "#f46a6a", bg: "#fff0f0",  label: "Rejected" },
  countered:  { color: "#f1b44c", bg: "#fdf6e3",  label: "Countered" },
  withdrawn:  { color: "#74788d", bg: "#f3f4f8",  label: "Withdrawn" },
};

const TRInfoRow = ({ icon, label, value, color = "#556ee6" }) => (
  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 14 }}>
    <div style={{ width: 30, height: 30, borderRadius: 7, flexShrink: 0, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 8, marginTop: 2 }}>
      <i className={icon} style={{ color, fontSize: 14 }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#374151", marginTop: 1 }}>{value ?? fmt(null)}</p>
    </div>
  </div>
);

const fmtDateTime = d =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : null;

/* ─── Expanded Request Card ─────────────────────────────────────── */
const ExpandedRequestCard = ({ req, proposals, proposalsLoading, nomination, nominationLoading, onAccept, onReject, onCounter }) => {
  const [tab, setTab] = useState("overview");

  const flatProposals = useMemo(() => {
    if (!proposals || !Array.isArray(proposals)) return [];
    if (proposals[0] && proposals[0].proposals) {
      return proposals.flatMap(g => (g.proposals || []).map(p => ({ ...p, transporter: g.transporter })));
    }
    return proposals;
  }, [proposals]);

  // Only consider proposals that belong to this request. Some callers reuse the
  // global `proposals` state for different requests, so scope it to `req.id`
  // to avoid showing proposals from other requests (which caused wrong units).
  const filteredProposals = useMemo(() => {
    if (!flatProposals || !Array.isArray(flatProposals)) return [];
    if (!req || !req.id) return flatProposals;

    // First try exact id match
    const matches = flatProposals.filter(p => String(p.request_id) === String(req.id) || String(p.requestId) === String(req.id));
    if (matches.length > 0) return matches;

    // If proposals don't include any request_id/requestId fields, assume the
    // provided proposals already belong to this request (fallback to full list).
    const hasAnyRequestId = flatProposals.some(p => p.request_id !== undefined || p.requestId !== undefined);
    if (!hasAnyRequestId) return flatProposals;

    // Try matching by request number as another fallback
    const byNumber = flatProposals.filter(p => String(p.request_number) === String(req.request_number) || String(p.requestNumber) === String(req.request_number));
    if (byNumber.length > 0) return byNumber;

    return matches;
  }, [flatProposals, req]);

  const lowestRate = filteredProposals.length
    ? Math.min(...filteredProposals.map(p => parseFloat(p.transport_rate) || 0))
    : null;

    const TABS = [
    { id: "overview",  label: "Overview",      icon: "bx bx-grid-alt" },
    { id: "route",     label: "Route",          icon: "bx bx-map-alt" },
    { id: "transporters", label: "Transporters", icon: "bx bxs-truck" },
    { id: "proposals", label: `Proposals (${filteredProposals.length || req.proposals_received || 0})`, icon: "bx bx-file-blank" },
    { id: "trucks",    label: "Truck Nomination", icon: "bx bx-car" },
  ];

  const renderTab = () => {
    switch (tab) {
      case "overview": return (
        <Row>
          <Col md={4}><TRInfoRow icon="bx bx-hash"          label="Request Number"  value={fmt(req.request_number)}  color="#556ee6" /></Col>
          <Col md={4}><TRInfoRow icon="bx bx-file-blank"    label="Contract Number" value={fmt(req.contract_number)} color="#0ab39c" /></Col>
          <Col md={4}><TRInfoRow icon="bx bx-check-shield"  label="Status"          value={<TRStatusPill status={req.status} />} color="#0ab39c" /></Col>
          <Col md={4}><TRInfoRow icon="bx bx-money"         label="Freight By"      value={fmt(req.freight_payable_by ? req.freight_payable_by.charAt(0).toUpperCase() + req.freight_payable_by.slice(1) : null)} color="#fd7e14" /></Col>
          <Col md={4}><TRInfoRow icon="bx bx-package"       label="Total Quantity"  value={req.total_quantity ? `${req.total_quantity} ${req.quantity_unit || ""}`.trim() : null} color="#f1b44c" /></Col>
          <Col md={4}><TRInfoRow icon="bx bx-calendar-plus" label="Created At"      value={fmt(fmtDateTime(req.created_at))} color="#74788d" /></Col>
          {req.notes && <Col xs={12}><div style={{ background: "#f8f9ff", border: "1px solid #556ee620", borderRadius: 8, padding: "10px 14px" }}><p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 4 }}>Notes</p><p style={{ margin: 0, fontSize: 13, color: "#374151" }}>{req.notes}</p></div></Col>}
          <Col xs={12} style={{ marginTop: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>
                <i className="bx bx-bus" style={{ marginRight: 5 }} />{req.transporters_invited ?? (req.transporters?.length || req.transporter_count || 0)} Transporters Invited
              </div>
              <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>
                <i className="bx bx-file" style={{ marginRight: 5 }} />{req.proposals_received ?? (req.proposals?.length || req.proposal_count || 0)} Proposals Received
              </div>
            </div>
          </Col>
        </Row>
      );
      case "route": return (
        <div>
          <div style={{ background: "linear-gradient(135deg,#f8f9ff,#f0f4ff)", border: "1px solid #e8ecff", borderRadius: 10, padding: "14px 18px", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Origin</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#0ab39c", flexShrink: 0 }} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36" }}>{req.origin || "—"}</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#9ca3af" }}>
                <div style={{ width: 20, height: 1, background: "#9ca3af" }} />
                <i className="bx bx-right-arrow-alt" style={{ fontSize: 20 }} />
                <div style={{ width: 20, height: 1, background: "#9ca3af" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Destination</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end", marginTop: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36" }}>{req.destination || "—"}</span>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#f46a6a", flexShrink: 0 }} />
                </div>
              </div>
            </div>
          </div>
          <Row>
            <Col md={4}><TRInfoRow icon="bx bx-calendar-event" label="Loading Date"       value={fmtDate(req.loading_date)}         color="#556ee6" /></Col>
            <Col md={4}><TRInfoRow icon="bx bx-time"           label="Loading Time"       value={fmt(req.loading_time)}             color="#0ab39c" /></Col>
            <Col md={4}><TRInfoRow icon="bx bx-bus"            label="Vehicle Type"       value={fmt(req.vehicle_type)}             color="#fd7e14" /></Col>
            <Col md={4}><TRInfoRow icon="bx bxs-truck"         label="No. of Trucks"      value={fmt(req.number_of_trucks)}         color="#f1b44c" /></Col>
            <Col md={4}><TRInfoRow icon="bx bx-layer"          label="Material Type"      value={fmt(req.material_type)}            color="#74788d" /></Col>
            <Col md={4}><TRInfoRow icon="bx bx-shield-alt-2"   label="Insurance Required" value={req.insurance_required !== undefined ? (req.insurance_required ? "Yes" : "No") : null} color="#0ab39c" /></Col>
          </Row>
        </div>
      );
      case "transporters": {
        const transporters = req.transporters || [];
        return (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>
                {req.transporters_invited ?? transporters.length} Invited
              </div>
              <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>
                {req.proposals_received || req.proposal_count || 0} Proposals
              </div>
            </div>
            {transporters.length > 0 ? (
              <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead><tr style={{ background: "#f8f9ff" }}>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Company</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Code</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Status</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Invited At</th>
                  </tr></thead>
                  <tbody>
                    {transporters.map((t, i) => {
                      const ts = { invited: { c: "#556ee6", bg: "#eef0fb", l: "Invited" }, proposal_submitted: { c: "#f1b44c", bg: "#fdf6e3", l: "Proposal Submitted" }, accepted: { c: "#0ab39c", bg: "#e6f9f6", l: "Accepted" }, rejected: { c: "#f46a6a", bg: "#fff0f0", l: "Rejected" } };
                      const sc = ts[t.status] || { c: "#74788d", bg: "#f3f4f8", l: t.status || "—" };
                      return (
                        <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafbff" }}>
                          <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: 500 }}>{t.company_name || t.party_name || "—"}</td>
                          <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>{t.company_code || "—"}</td>
                          <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}><span style={{ background: sc.bg, color: sc.c, border: `1px solid ${sc.c}30`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>{sc.l}</span></td>
                          <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280", fontSize: 12 }}>{t.invited_at ? new Date(t.invited_at).toLocaleString("en-IN") : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "28px 20px", background: "#f8f9ff", borderRadius: 10, border: "1px dashed #e0e4ff" }}>
                <i className="bx bxs-truck" style={{ fontSize: 32, color: "#d1d5db", display: "block", marginBottom: 6 }} />
                <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>No transporters invited yet</p>
              </div>
            )}
          </div>
        );
      }
      case "proposals": {
        if (proposalsLoading) return (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <Spinner style={{ width: 32, height: 32, color: "#556ee6" }} />
            <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Loading proposals...</p>
          </div>
        );
        if (!flatProposals.length) return (
          <div style={{ textAlign: "center", padding: "32px 20px", background: "#f8f9ff", borderRadius: 10, border: "1px dashed #e0e4ff" }}>
            <i className="bx bx-file-blank" style={{ fontSize: 36, color: "#d1d5db", display: "block", marginBottom: 8 }} />
            <p style={{ color: "#6b7280", fontWeight: 600, fontSize: 13, margin: 0 }}>No proposals received yet</p>
          </div>
        );
        return (
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>{filteredProposals.length} Total</div>
              <div style={{ background: "#e6f9f6", border: "1px solid #0ab39c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#0ab39c" }}>{filteredProposals.filter(p => p.status === "submitted").length} Pending Review</div>
              {lowestRate !== null && <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>Best: ₹{lowestRate.toLocaleString("en-IN")} / {req.quantity_unit || "unit"}</div>}
            </div>
            <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ background: "#f8f9ff" }}>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Transporter</th>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Rate</th>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Total</th>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Advance</th>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Status</th>
                  <th style={{ padding: "9px 10px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Actions</th>
                </tr></thead>
                <tbody>
                  {filteredProposals.map((p, i) => {
                    const isBest = lowestRate !== null && parseFloat(p.transport_rate) === lowestRate;
                    const sc = PROPOSAL_STATUS_CFG[p.status] || { color: "#74788d", bg: "#f3f4f8", label: p.status };
                    const totalCost = ((parseFloat(p.transport_rate) || 0) * (parseFloat(req.total_quantity) || 0)).toFixed(2);
                    const advanceAmt = ((parseFloat(totalCost) * (parseFloat(p.advance_percentage) || 0)) / 100).toFixed(2);
                    return (
                      <tr key={p.id || i} style={{ background: isBest ? "#f0fdf9" : i % 2 === 0 ? "#fff" : "#fafbff" }}>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0" }}>
                          <p style={{ margin: 0, fontWeight: 600, color: "#374151" }}>{p.transporter?.company_name || p.transporter_name || p.company_name || "—"}</p>
                          <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{p.transporter?.company_code || p.company_code || ""}</p>
                        </td>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0", textAlign: "right" }}>
                          <span style={{ fontWeight: 800, color: isBest ? "#0ab39c" : "#556ee6", fontSize: 13 }}>₹{parseFloat(p.transport_rate || 0).toLocaleString("en-IN")}</span>
                          {isBest && <i className="bx bxs-star" style={{ color: "#f1b44c", fontSize: 11, marginLeft: 3 }} />}
                          <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>/{p.rate_unit || req.quantity_unit || "unit"}</p>
                        </td>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0", textAlign: "right", fontWeight: 700, color: "#374151" }}>₹{parseFloat(totalCost).toLocaleString("en-IN")}</td>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                          <span style={{ fontWeight: 600, color: "#556ee6" }}>{p.advance_percentage || 0}%</span>
                          <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>₹{parseFloat(advanceAmt).toLocaleString("en-IN")}</p>
                        </td>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                          <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}30`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>{sc.label}</span>
                        </td>
                        <td style={{ padding: "9px 10px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                          {p.status === "submitted" ? (
                            <div style={{ display: "flex", gap: 5, justifyContent: "center", flexWrap: "wrap" }}>
                              <button type="button" onClick={() => onAccept(p)} style={{ background: "#0ab39c", color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}><i className="bx bx-check" /> Accept</button>
                              <button type="button" onClick={() => onCounter(p)} style={{ background: "#556ee6", color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}><i className="bx bx-refresh" /> Counter</button>
                              <button type="button" onClick={() => onReject(p)} style={{ background: "#f46a6a", color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}><i className="bx bx-x" /> Reject</button>
                            </div>
                          ) : <span style={{ fontSize: 11, color: "#9ca3af" }}>—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      }
      case "trucks": {
        if (nominationLoading) return (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <Spinner style={{ width: 32, height: 32, color: "#0ab39c" }} />
            <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Loading truck nomination...</p>
          </div>
        );

        const payload = nomination?.data?.data || nomination?.data || nomination || null;
        let nominations = Array.isArray(payload?.nominations)
          ? payload.nominations
          : Array.isArray(payload)
            ? payload
            : payload?.nomination
              ? [payload.nomination]
              : payload && (payload.id || payload.truck_number)
                ? [payload]
                : [];

        const getNominatedAt = item => item?.nominated_at || item?.created_at || item?.createdAt;
        const getLastUpdatedAt = item => item?.updated_at || item?.updatedAt || getNominatedAt(item);

        if (!nominations.length) return (
          <div style={{ textAlign: "center", padding: "32px 20px", background: "#fff9f0", borderRadius: 10, border: "1px dashed #f1b44c50" }}>
            <i className="bx bxs-truck" style={{ fontSize: 36, color: "#f1b44c", display: "block", marginBottom: 8 }} />
            <p style={{ color: "#6b7280", fontWeight: 600, fontSize: 13, margin: 0 }}>No truck nominated yet</p>
          </div>
        );

        const n = nominations[0] || null;

        const statusKey = (n.status || "").toLowerCase().replace(" ", "_");
        const nomSC = { nominated: { c: "#0ab39c", bg: "#e6f9f6", l: "Nominated" }, cancelled: { c: "#f46a6a", bg: "#fff0f0", l: "Cancelled" }, on_route: { c: "#556ee6", bg: "#eef0fb", l: "On Route" }, delivered: { c: "#2c3e50", bg: "#f0f2f5", l: "Delivered" } };
        const sc = nomSC[statusKey] || { c: "#0ab39c", bg: "#e6f9f6", l: n.status || "Nominated" };

        return (
          <div>
            {/* Nominations list */}
            <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8f9ff" }}>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Truck No.</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Driver</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Driver Phone</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Capacity</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Proposal</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Nominated At</th>
                    <th style={{ padding: "9px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {nominations.map((item, index) => {
                    const itemStatusKey = (item.status || "").toLowerCase().replace(" ", "_");
                    const itemStatus = nomSC[itemStatusKey] || { c: "#0ab39c", bg: "#e6f9f6", l: item.status || "Nominated" };
                    const capacity = item.loading_capacity || item.truck_capacity;
                    const driverPhone = item.driver_phone || item.driver?.mobile;
                    return (
                      <tr key={item.id || index} style={{ background: index % 2 === 0 ? "#fff" : "#fafbff" }}>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: 700, letterSpacing: 1 }}>
                          {item.truck_number || item.truck?.truckNumber || "—"}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>
                          <p style={{ margin: 0, fontWeight: 600 }}>{item.driver_name || item.driver?.name || "—"}</p>
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>
                          {driverPhone ? <a href={`tel:${driverPhone}`} style={{ color: "#556ee6", fontWeight: 600 }}>{driverPhone}</a> : "—"}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "right", fontWeight: 600 }}>
                          {capacity ? parseFloat(capacity).toLocaleString("en-IN") : "—"}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>
                          {item.proposal?.proposal_number || "—"}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280", fontSize: 12 }}>
                          {fmtDateTime(getNominatedAt(item))}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                          <span style={{ background: itemStatus.bg, color: itemStatus.c, border: `1px solid ${itemStatus.c}30`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
                            {itemStatus.l}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ background: sc.bg, border: `1px solid ${sc.c}30`, borderRadius: 8, padding: "9px 14px", display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <i className="bx bx-check-circle" style={{ fontSize: 18, color: sc.c }} />
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: sc.c, textTransform: "capitalize" }}>{sc.l}</p>
                {getNominatedAt(n) && <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>Nominated on {fmtDateTime(getNominatedAt(n))}</p>}
              </div>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "#9ca3af" }}>
                {nominations.length} {nominations.length === 1 ? "Nomination" : "Nominations"}
              </span>
            </div>

            {nominations.map((item, index) => {
              const truckNo = item.truck_number || item.truck?.truckNumber;
              const driverName = item.driver_name || item.driver?.name;
              const driverPhone = item.driver_phone || item.driver?.mobile;
              const capacity = item.loading_capacity || item.truck_capacity;
              const cardStatusKey = (item.status || "").toLowerCase().replace(" ", "_");
              const cardStatus = nomSC[cardStatusKey] || { c: "#0ab39c", bg: "#e6f9f6", l: item.status || "Nominated" };

              return (
                <div key={item.id || `${truckNo || "truck"}_${index}`} style={{ border: "1px solid #e9ecef", borderTop: "3px solid #556ee6", borderRadius: 8, padding: "14px", marginBottom: 12, background: index % 2 === 0 ? "#fff" : "#fafbff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#2c3e50", display: "flex", alignItems: "center", gap: 6 }}>
                      <i className="bx bxs-truck" style={{ color: "#0ab39c" }} />
                      {truckNo || "Truck Number Not Available"}
                    </p>
                    <span style={{ background: cardStatus.bg, color: cardStatus.c, border: `1px solid ${cardStatus.c}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      {cardStatus.l}
                    </span>
                  </div>

                  <Row>
                    <Col md={6}>
                      <TRInfoRow icon="bx bx-buildings" label="Transporter" value={fmt(item.truck?.company?.company_name || item.transporter?.company_name)} color="#0ab39c" />
                      <TRInfoRow icon="bx bx-hash" label="Company Code" value={fmt(item.truck?.company?.company_code || item.transporter?.company_code)} color="#74788d" />
                      <TRInfoRow icon="bx bx-wrench" label="Chassis No." value={fmt(item.truck?.chasisNumber)} color="#556ee6" />
                      <TRInfoRow icon="bx bx-cog" label="Engine No." value={fmt(item.truck?.engineNumber)} color="#74788d" />
                      <TRInfoRow icon="bx bx-git-branch" label="Capacity" value={capacity ? parseFloat(capacity).toLocaleString("en-IN") : null} color="#fd7e14" />
                    </Col>
                    <Col md={6}>
                      <TRInfoRow icon="bx bx-user-circle" label="Driver Name" value={fmt(driverName)} color="#556ee6" />
                      <TRInfoRow icon="bx bx-phone" label="Driver Phone" value={driverPhone ? <a href={`tel:${driverPhone}`} style={{ color: "#556ee6", fontWeight: 600 }}>{driverPhone}</a> : fmt(null)} color="#0ab39c" />
                      <TRInfoRow icon="bx bx-id-card" label="License No." value={fmt(item.driver?.drivingLicenseNumber)} color="#74788d" />
                      <TRInfoRow icon="bx bx-file-blank" label="Proposal" value={fmt(item.proposal?.proposal_number)} color="#f1b44c" />
                      <TRInfoRow icon="bx bx-calendar" label="Nominated At" value={fmt(fmtDateTime(getNominatedAt(item)))} color="#74788d" />
                    </Col>
                  </Row>

                  {item.proposal && (
                    <div style={{ marginTop: 8, background: "#fffdf0", border: "1px solid #f1b44c30", borderRadius: 8, padding: "10px 12px" }}>
                      <Row>
                        <Col md={4}><TRInfoRow icon="bx bx-money" label="Transport Rate" value={item.proposal.transport_rate ? `₹${parseFloat(item.proposal.transport_rate).toLocaleString("en-IN")}` : null} color="#fd7e14" /></Col>
                        <Col md={4}><TRInfoRow icon="bx bx-receipt" label="Total Freight" value={item.proposal.total_freight_cost ? `₹${parseFloat(item.proposal.total_freight_cost).toLocaleString("en-IN")}` : null} color="#556ee6" /></Col>
                        <Col md={4}><TRInfoRow icon="bx bx-check-circle" label="Proposal Status" value={fmt(item.proposal.status)} color="#0ab39c" /></Col>
                      </Row>
                    </div>
                  )}

                  {item.nominator && (
                    <div style={{ marginTop: 8, background: "#f8f9ff", border: "1px solid #556ee620", borderRadius: 8, padding: "10px 12px" }}>
                      <Row>
                        <Col md={6}><TRInfoRow icon="bx bx-user-check" label="Nominated By" value={fmt(item.nominator.name)} color="#74788d" /></Col>
                        <Col md={6}><TRInfoRow icon="bx bx-envelope" label="Nominator Email" value={item.nominator.email ? <a href={`mailto:${item.nominator.email}`} style={{ color: "#556ee6" }}>{item.nominator.email}</a> : fmt(null)} color="#74788d" /></Col>
                      </Row>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }
      default: return null;
    }
  };

  return (
    <div>
      {/* Tab bar */}
      <div style={{ display: "flex", gap: 4, borderBottom: "2px solid #f0f0f0", marginBottom: 16, flexWrap: "wrap" }}>
        {TABS.map(t => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", border: "none", borderBottom: tab === t.id ? "2px solid #556ee6" : "2px solid transparent", background: "transparent", color: tab === t.id ? "#556ee6" : "#6b7280", fontWeight: tab === t.id ? 700 : 500, fontSize: 12, cursor: "pointer", marginBottom: -2 }}>
            <i className={t.icon} style={{ fontSize: 14 }} />{t.label}
          </button>
        ))}
      </div>
      {renderTab()}
    </div>
  );
};

const TransportSection = ({ requests = [], loading = false, proposals, proposalsLoading, nomination, nominationLoading, onSelectRequest, onAccept, onReject, onCounter, selectedRequestId }) => {
  return (
    <div>
      <SectionTitle icon="bx bx-bus" title={`Transport Requests (${requests.length})`} color="#fd7e14" />
      {loading ? (
        <div style={{ textAlign: "center", padding: "30px" }}>
          <Spinner style={{ color: "#fd7e14", width: 32, height: 32 }} />
          <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Loading transport requests...</p>
        </div>
      ) : requests.length > 0 ? (
        requests.map((req, idx) => {
          const isSelected = selectedRequestId === req.id;
          const s = TR_STATUS_CFG[req.status] || { color: "#74788d", bg: "#f3f4f8", label: req.status || "Unknown" };
          return (
            <div key={req.id || idx} style={{ border: "1px solid #e9ecef", borderLeft: `4px solid ${s.color}`, borderRadius: 10, backgroundColor: "#fff", marginBottom: 14, overflow: "hidden" }}>
              {/* Request header – click to expand */}
              <div
                onClick={() => onSelectRequest(isSelected ? null : req.id)}
                style={{ padding: "13px 18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, background: isSelected ? "#f8f9ff" : "#fff" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: s.color + "15", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <i className="bx bx-bus" style={{ color: s.color, fontSize: 18 }} />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#2c3e50" }}>{req.request_number || `REQ-${req.id}`}</p>
                    <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>{req.origin || "—"} → {req.destination || "—"}</p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <TRStatusPill status={req.status} />
                  <div style={{ display: "flex", gap: 6 }}>
                    <span style={{ background: "#eef0fb", color: "#556ee6", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      <i className="bx bx-bus" style={{ marginRight: 3 }} />{req.transporters_invited ?? (req.transporters?.length || 0)}
                    </span>
                    <span style={{ background: "#fdf6e3", color: "#f1b44c", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      <i className="bx bx-file" style={{ marginRight: 3 }} />{req.proposals_received ?? (req.proposals?.length || 0)}
                    </span>
                  </div>
                  <i className={`bx ${isSelected ? "bx-chevron-up" : "bx-chevron-down"}`} style={{ fontSize: 18, color: "#9ca3af" }} />
                </div>
              </div>
              {/* Expanded content */}
              {isSelected && (
                <div style={{ padding: "18px 18px 14px", borderTop: "1px solid #f0f0f0" }}>
                  <ExpandedRequestCard
                    req={req}
                    proposals={proposals}
                    proposalsLoading={proposalsLoading}
                    nomination={nomination}
                    nominationLoading={nominationLoading}
                    onAccept={onAccept}
                    onReject={onReject}
                    onCounter={onCounter}
                  />
                </div>
              )}
            </div>
          );
        })
      ) : (
        <EmptyState icon="bx bx-bus" message="No transport requests found for this contract." />
      )}
    </div>
  );
};

/* ── helpers local to CancelSection ── */
const CR_STATUS_CFG = {
  pending:  { color: "#fd7e14", bg: "#fff3e0", label: "Pending"  },
  approved: { color: "#0ab39c", bg: "#e6f9f6", label: "Approved" },
  accepted: { color: "#0ab39c", bg: "#e6f9f6", label: "Accepted" },
  rejected: { color: "#f46a6a", bg: "#fff0f0", label: "Rejected" },
}
const CR_ROLE_CFG = {
  seller: { color: "#556ee6", bg: "#eef0fb", icon: "mdi mdi-arrow-right-circle" },
  buyer:  { color: "#0ab39c", bg: "#e6f9f6", icon: "mdi mdi-arrow-left-circle"  },
}
const crFmtDate = d => d ? new Date(d).toLocaleString("en-IN", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"
const CrStatusPill = ({ status }) => {
  const cfg = CR_STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f8f9fa", label: status || "—" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 600, fontSize: 11, textTransform: "capitalize", border: `1px solid ${cfg.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: cfg.color, display: "inline-block" }} />
      {cfg.label}
    </span>
  )
}

const CancelSection = ({ c }) => {
  const [requests, setRequests]     = useState([])
  const [loading,  setLoading]      = useState(false)
  const [error,    setError]        = useState(null)
  const [modal,    setModal]        = useState({ open: false, req: null, action: null })
  const [remarks,  setRemarks]      = useState("")
  const [actLoading, setActLoading] = useState(false)
  const [actError,   setActError]   = useState(null)

  const fetchRequests = async () => {
    if (!c?.id) return
    setLoading(true); setError(null)
    try {
      const res = await getJwtMyPendingCancelRequests()
      // API returns { data: [...] } or plain array — filter to this contract
      const all  = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
      // Filter by contract_id OR contract_number (handle both numeric/string IDs)
      const list = all.filter(r => {
        const matchById = String(r.contract_id) === String(c.id)
        const matchByNumber = r.contract_number && c.contract_number && String(r.contract_number) === String(c.contract_number)
        return matchById || matchByNumber
      })
      setRequests(list)
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Failed to load cancel requests")
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchRequests() }, [c?.id]) // eslint-disable-line

  const openModal  = (req, action) => { setRemarks(""); setActError(null); setModal({ open: true, req, action }) }
  const closeModal = () => { if (actLoading) return; setModal({ open: false, req: null, action: null }); setRemarks(""); setActError(null) }

  const handleSubmit = async () => {
    setActLoading(true); setActError(null)
    try {
      await putJwtAcknowledgeCancellation({ contract_id: modal.req.contract_id, action: modal.action, remarks })
      closeModal()
      fetchRequests()
    } catch (e) {
      setActError(e?.response?.data?.message || e?.message || "Action failed")
    } finally { setActLoading(false) }
  }

  return (
    <div>
      {/* Section header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <SectionTitle icon="bx bx-x-circle" title={`Cancel Requests (${loading ? "…" : requests.length})`} color="#f46a6a" />
        <button
          onClick={fetchRequests}
          disabled={loading}
          style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8, border: "1px solid #e9ecef", background: "#fff", color: "#556ee6", fontSize: 12, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1 }}
        >
          <i className="mdi mdi-refresh" style={{ fontSize: 14 }} />Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <Spinner color="danger" style={{ width: 32, height: 32 }} />
          <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Loading cancellation requests…</p>
        </div>
      ) : error ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "#fff0f0", border: "1px solid #f46a6a40", borderRadius: 8 }}>
          <i className="mdi mdi-alert-circle" style={{ fontSize: 20, color: "#f46a6a" }} />
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: "#f46a6a", fontSize: 13 }}>Failed to load requests</p>
            <p style={{ margin: 0, color: "#74788d", fontSize: 12 }}>{error}</p>
          </div>
        </div>
      ) : requests.length === 0 ? (
        <EmptyState icon="bx bx-x-circle" message="No cancellation requests found for this contract." />
      ) : (
        requests.map(req => {
          const roleCfg = CR_ROLE_CFG[req.my_role] || CR_ROLE_CFG.seller
          return (
            <div
              key={req.cancellation_id || req.id}
              style={{ border: "1px solid #e9ecef", borderLeft: `4px solid ${req.action_needed ? "#f46a6a" : "#ced4da"}`, boxShadow: req.action_needed ? "0 2px 12px rgba(244,106,106,0.12)" : "0 2px 8px rgba(0,0,0,0.05)", borderRadius: 8, marginBottom: 14, overflow: "hidden" }}
            >
              {/* Card Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "#fafafa", borderBottom: "1px solid #f0f0f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <i className="bx bx-file" style={{ fontSize: 16, color: "#556ee6" }} />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 13, color: "#2c3e50" }}>{req.contract_number || `Contract #${req.contract_id}`}</span>
                  {/* Role pill */}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: roleCfg.bg, color: roleCfg.color, fontWeight: 600, fontSize: 11, border: `1px solid ${roleCfg.color}30` }}>
                    <i className={`${roleCfg.icon}`} style={{ fontSize: 11 }} />
                    {req.my_role ? req.my_role.charAt(0).toUpperCase() + req.my_role.slice(1) : "—"}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {req.action_needed && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, background: "#fff0f0", color: "#f46a6a", fontWeight: 600, fontSize: 11, border: "1px solid #f46a6a40" }}>
                      <i className="mdi mdi-bell-ring" style={{ fontSize: 11 }} />Action Required
                    </span>
                  )}
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>
                    <i className="mdi mdi-clock-outline me-1" />{crFmtDate(req.requested_at)}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: "12px 16px", background: "#fff" }}>
                <Row className="g-3">
                  {/* Parties */}
                  <Col md={3}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Parties</p>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 6, background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <i className="mdi mdi-arrow-right" style={{ fontSize: 12, color: "#556ee6" }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 10, color: "#9ca3af" }}>Seller</p>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>{req.seller_entity || "—"}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                      <div style={{ width: 24, height: 24, borderRadius: 6, background: "#e6f9f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <i className="mdi mdi-arrow-left" style={{ fontSize: 12, color: "#0ab39c" }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 10, color: "#9ca3af" }}>Buyer</p>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>{req.buyer_entity || "—"}</p>
                      </div>
                    </div>
                  </Col>

                  {/* Approval Status */}
                  <Col md={3}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Approval Status</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 10px", background: "#f8f9fa", borderRadius: 6 }}>
                        <span style={{ fontSize: 12, color: "#74788d" }}>Seller</span>
                        <CrStatusPill status={req.seller_status} />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 10px", background: "#f8f9fa", borderRadius: 6 }}>
                        <span style={{ fontSize: 12, color: "#74788d" }}>Buyer</span>
                        <CrStatusPill status={req.buyer_status} />
                      </div>
                    </div>
                  </Col>

                  {/* Contract Status */}
                  <Col md={2}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Contract Status</p>
                    <div style={{ padding: "7px 12px", background: "#fff3e0", borderRadius: 8, border: "1px solid #fd7e1430", display: "inline-block" }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 12, color: "#fd7e14", textTransform: "capitalize" }}>
                        {req.contract_status?.replace(/_/g, " ") || "—"}
                      </p>
                    </div>
                  </Col>

                  {/* Reason */}
                  <Col md={4}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Cancellation Reason</p>
                    <div style={{ padding: "9px 12px", background: "#f8f9fa", borderRadius: 8, border: "1px solid #e9ecef", borderLeft: "3px solid #f46a6a" }}>
                      <p style={{ margin: 0, fontSize: 13, color: "#495057", lineHeight: 1.5 }}>{req.cancellation_reason || "No reason provided"}</p>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Card Footer */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", background: "#fafafa", borderTop: "1px solid #f0f0f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>
                    <i className="mdi mdi-identifier me-1" />Cancellation #{req.cancellation_id || req.id}
                  </span>
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>My Status:</span>
                  <CrStatusPill status={req.my_status} />
                </div>
                {req.action_needed && req.my_status === "pending" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      onClick={() => openModal(req, "accepted")}
                      style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 14px", borderRadius: 6, border: "none", background: "#0ab39c", color: "#fff", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                    >
                      <i className="mdi mdi-check" />Accept
                    </button>
                    <button
                      onClick={() => openModal(req, "rejected")}
                      style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 14px", borderRadius: 6, border: "1px solid #f46a6a", background: "#fff0f0", color: "#f46a6a", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                    >
                      <i className="mdi mdi-close" />Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })
      )}

      {/* Accept / Reject confirmation modal */}
      {modal.open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} onClick={closeModal} />
          <div style={{ position: "relative", background: "#fff", borderRadius: 12, width: 460, maxWidth: "92vw", boxShadow: "0 8px 40px rgba(0,0,0,0.18)", overflow: "hidden" }}>
            {/* Modal header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", background: modal.action === "accepted" ? "#e6f9f6" : "#fff0f0", borderBottom: `2px solid ${modal.action === "accepted" ? "#0ab39c" : "#f46a6a"}` }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: modal.action === "accepted" ? "#0ab39c" : "#f46a6a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={`mdi ${modal.action === "accepted" ? "mdi-check" : "mdi-close"}`} style={{ fontSize: 18, color: "#fff" }} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#2c3e50" }}>{modal.action === "accepted" ? "Accept" : "Reject"} Cancellation</span>
              <button onClick={closeModal} style={{ marginLeft: "auto", background: "none", border: "none", fontSize: 18, color: "#9ca3af", cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>
            {/* Modal body */}
            <div style={{ padding: "20px 20px 0" }}>
              {modal.req && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#f8f9fa", border: "1px solid #e9ecef", borderRadius: 8, marginBottom: 14 }}>
                  <i className="bx bx-file" style={{ fontSize: 18, color: "#556ee6" }} />
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 13 }}>{modal.req.contract_number || `Contract #${modal.req.contract_id}`}</p>
                    <p style={{ margin: 0, fontSize: 12, color: "#74788d" }}>{modal.req.seller_entity} → {modal.req.buyer_entity}</p>
                  </div>
                </div>
              )}
              <div style={{ padding: "10px 14px", background: modal.action === "accepted" ? "#e6f9f6" : "#fff0f0", border: `1px solid ${modal.action === "accepted" ? "#0ab39c30" : "#f46a6a30"}`, borderRadius: 8, marginBottom: 14, fontSize: 13, color: modal.action === "accepted" ? "#0ab39c" : "#f46a6a" }}>
                <i className={`mdi ${modal.action === "accepted" ? "mdi-information" : "mdi-alert"} me-2`} />
                {modal.action === "accepted"
                  ? "You are agreeing to cancel this contract. This action will be recorded."
                  : "You are rejecting this cancellation request. The contract will remain active."}
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>
                  Remarks {modal.action === "rejected" ? <span style={{ color: "#f46a6a" }}>*</span> : <span style={{ color: "#9ca3af" }}>(optional)</span>}
                </label>
                <textarea
                  rows={3}
                  placeholder={modal.action === "accepted" ? "e.g. We agree to the cancellation" : "Please provide a reason for rejecting..."}
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  style={{ width: "100%", resize: "none", fontSize: 13, padding: "8px 12px", borderRadius: 8, border: "1px solid #dee2e6", outline: "none" }}
                />
              </div>
              {actError && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 8, marginBottom: 14 }}>
                  <i className="mdi mdi-alert-circle" style={{ fontSize: 16, color: "#f46a6a" }} />
                  <span style={{ fontSize: 12, color: "#f46a6a" }}>{actError}</span>
                </div>
              )}
            </div>
            {/* Modal footer */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "12px 20px", borderTop: "1px solid #f0f0f0" }}>
              <button onClick={closeModal} disabled={actLoading} style={{ padding: "7px 18px", borderRadius: 8, border: "1px solid #dee2e6", background: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button
                onClick={handleSubmit}
                disabled={actLoading || (modal.action === "rejected" && !remarks.trim())}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 20px", borderRadius: 8, border: "none", background: modal.action === "accepted" ? "#0ab39c" : "#f46a6a", color: "#fff", fontSize: 13, fontWeight: 700, cursor: actLoading ? "not-allowed" : "pointer", opacity: (actLoading || (modal.action === "rejected" && !remarks.trim())) ? 0.6 : 1, minWidth: 120 }}
              >
                {actLoading ? (<><Spinner size="sm" style={{ width: 14, height: 14 }} /> Processing…</>) : (<><i className={`mdi ${modal.action === "accepted" ? "mdi-check" : "mdi-close"} me-1`} />Confirm {modal.action === "accepted" ? "Accept" : "Reject"}</>)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Amend Section helpers ─────────────────────────────────────── */
const AM_STATUS_CFG = {
  pending:  { color: "#f1b44c", bg: "#fff8e6", label: "Pending"  },
  approved: { color: "#0ab39c", bg: "#e6f9f6", label: "Approved" },
  accepted: { color: "#0ab39c", bg: "#e6f9f6", label: "Accepted" },
  rejected: { color: "#f46a6a", bg: "#fff0f0", label: "Rejected" },
}
const AM_FIELD_META = {
  delivery_period_from:      { icon: "mdi-calendar-start",       label: "Delivery From"        },
  delivery_period_to:        { icon: "mdi-calendar-end",         label: "Delivery To"          },
  payment_term:              { icon: "mdi-cash-clock",           label: "Payment Term"         },
  incoterm:                  { icon: "mdi-map-marker-path",      label: "Incoterm"             },
  origin:                    { icon: "mdi-map-marker-up",        label: "Origin"               },
  destination:               { icon: "mdi-map-marker-down",      label: "Destination"          },
  delivery_basis:            { icon: "mdi-truck-delivery",       label: "Delivery Basis"       },
  transportation_by:         { icon: "mdi-truck-outline",        label: "Transportation By"    },
  quantity_quality_final_at: { icon: "mdi-scale-balance",        label: "Qty/Quality Final At" },
  others_terms:              { icon: "mdi-text-box-outline",     label: "Other Terms"          },
  broker_for:                { icon: "mdi-account-tie",          label: "Broker For"           },
}
const amParseVal = v => {
  if (v === null || v === undefined) return null
  if (typeof v !== "string") return v
  try { return JSON.parse(v) } catch { return v }
}
const amFmtDisplay = raw => {
  const parsed = amParseVal(raw)
  if (parsed === null || parsed === undefined) return "—"
  if (typeof parsed === "object") return JSON.stringify(parsed)
  const s = String(parsed)
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    try { return new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) } catch { return s }
  }
  return s
}
const amDeadlineInfo = deadline => {
  if (!deadline) return null
  const ms = new Date(deadline) - Date.now()
  const hours = ms / 3_600_000
  if (hours < 0)  return { label: "Overdue",                    color: "#f46a6a", icon: "mdi-clock-alert"          }
  if (hours < 6)  return { label: `${Math.floor(hours)}h left`, color: "#f46a6a", icon: "mdi-clock-alert-outline" }
  if (hours < 24) return { label: `${Math.floor(hours)}h left`, color: "#f1b44c", icon: "mdi-clock-outline"       }
  const days = Math.floor(hours / 24)
  return { label: `${days}d left`, color: "#0ab39c", icon: "mdi-clock-check-outline" }
}

const AmStatusPill = ({ status }) => {
  const cfg = AM_STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: status || "Unknown" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: 11, border: `1px solid ${cfg.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: cfg.color }} />{cfg.label}
    </span>
  )
}

const AmContractFieldRow = ({ field }) => {
  const meta = AM_FIELD_META[field.field_name] || { icon: "mdi-pencil-outline", label: (field.field_name || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) }
  const oldDisplay = amFmtDisplay(field.old_value)
  const newDisplay = amFmtDisplay(field.new_value)
  const hasOld = field.old_value !== null && field.old_value !== undefined
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 0", borderBottom: "1px dashed #f3f4f8" }}>
      <div style={{ width: 28, height: 28, borderRadius: 6, background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <i className={`mdi ${meta.icon}`} style={{ fontSize: 14, color: "#556ee6" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px" }}>{meta.label}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 3 }}>
          {hasOld && (<><span style={{ fontSize: 12, color: "#f46a6a", background: "#fff0f0", padding: "2px 8px", borderRadius: 5, textDecoration: "line-through" }}>{oldDisplay}</span><i className="mdi mdi-arrow-right" style={{ fontSize: 12, color: "#9ca3af" }} /></>)}
          <span style={{ fontSize: 12, color: "#0ab39c", background: "#e6f9f6", padding: "2px 8px", borderRadius: 5, fontWeight: 600 }}>{newDisplay}</span>
        </div>
      </div>
    </div>
  )
}

const AmCommodityCard = ({ field, detail, loadingDetail }) => {
  const type   = field.field_type
  const oldVal = field.old_value
  const newVal = field.new_value
  const typeCfg = {
    commodity_add:    { color: "#0ab39c", bg: "#f0fdf9", border: "#0ab39c25", label: "Added",   icon: "mdi-plus-circle-outline",  headerBg: "#0ab39c" },
    commodity_update: { color: "#f1b44c", bg: "#fffbf0", border: "#f1b44c25", label: "Updated", icon: "mdi-pencil-circle-outline", headerBg: "#f1b44c" },
    commodity_remove: { color: "#f46a6a", bg: "#fff8f8", border: "#f46a6a25", label: "Removed", icon: "mdi-minus-circle-outline",  headerBg: "#f46a6a" },
  }[type] || { color: "#556ee6", bg: "#f5f6ff", border: "#556ee625", label: type, icon: "mdi-package-variant", headerBg: "#556ee6" }

  let addedData = null
  if (type === "commodity_add" && newVal) {
    try { addedData = typeof newVal === "string" ? JSON.parse(newVal) : newVal } catch { addedData = null }
  }
  const qrsLabel = (t, schedule) => {
    if (!t) return null
    if (t === "As is where is basis") return "As is where is basis"
    if (t === "manual") return schedule?.file_path ? `Document: ${schedule.file_path}` : "Manual document"
    if (t === "QualityAndRebateScheduleList") return schedule?.schedule_name || `Schedule #${schedule?.schedule_id || "—"}`
    return t
  }
  return (
    <div style={{ borderRadius: 10, border: `1.5px solid ${typeCfg.border}`, background: typeCfg.bg, overflow: "hidden", marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", background: `${typeCfg.headerBg}12`, borderBottom: `1px solid ${typeCfg.border}` }}>
        <div style={{ width: 26, height: 26, borderRadius: 6, background: typeCfg.headerBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i className={`mdi ${typeCfg.icon}`} style={{ fontSize: 14, color: "#fff" }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: typeCfg.color, textTransform: "uppercase", letterSpacing: "0.3px" }}>Commodity {typeCfg.label}</span>
      </div>
      <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {type === "commodity_add" ? (
          addedData ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: `${typeCfg.headerBg}10`, borderRadius: 8, border: `1px solid ${typeCfg.border}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${typeCfg.headerBg}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <i className="mdi mdi-grain" style={{ fontSize: 15, color: typeCfg.color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#1a1f36", lineHeight: 1.3 }}>{detail?.commodity_name || `Commodity #${addedData.commodity_id || "—"}`}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#6b7280", marginTop: 2 }}>{[detail?.subcategory_name || (addedData.commodity_subcategory_id ? `Sub #${addedData.commodity_subcategory_id}` : null), detail?.variety_name || (addedData.commodity_variety_id ? `Var #${addedData.commodity_variety_id}` : null)].filter(Boolean).join(" · ") || "—"}</p>
                </div>
                {loadingDetail && <Spinner size="sm" style={{ color: typeCfg.color, flexShrink: 0 }} />}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Quantity</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>{addedData.quantity || detail?.quantity || "—"} <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{addedData.quantity_unit || detail?.quantity_unit || ""}</span></p>
                  {(addedData.quantity_tolerance || detail?.quantity_tolerance) && <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", marginTop: 1 }}>Tolerance: {addedData.quantity_tolerance || detail?.quantity_tolerance}%</p>}
                </div>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Price</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>{addedData.price || detail?.price || "—"} <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{addedData.price_unit || detail?.price_unit || ""}</span></p>
                </div>
              </div>
              {(() => {
                const qrsType = addedData.quality_rebate_schedule_type || detail?.quality_rebate_schedule_type
                const qrsSchedule = detail?.quality_rebate_schedule || null
                const label = qrsLabel(qrsType, qrsSchedule)
                if (!label) return null
                return (
                  <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef", display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <i className="mdi mdi-clipboard-check-outline" style={{ fontSize: 14, color: typeCfg.color, marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Specification &amp; Rebate Schedule</p>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#1a1f36", marginTop: 2 }}>{label}</p>
                      {qrsSchedule?.details?.length > 0 && (
                        <div style={{ marginTop: 6, borderRadius: 6, overflow: "hidden", border: "1px solid #e9ecef" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                            <thead><tr style={{ background: "#f8f9fa" }}><th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Description</th><th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Parameters Limit</th><th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Rebate Schedule</th></tr></thead>
                            <tbody>{qrsSchedule.details.map((row, i) => (<tr key={row.id || i} style={{ borderTop: "1px solid #f3f4f8" }}><td style={{ padding: "4px 8px", color: "#374151" }}>{row.description || "—"}</td><td style={{ padding: "4px 8px", color: "#374151" }}>{row.parameters_limit || "—"}</td><td style={{ padding: "4px 8px", color: "#374151" }}>{row.rebate_schedule || "—"}</td></tr>))}</tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}
            </>
          ) : <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>No commodity data available.</p>
        ) : (
          <>
            {loadingDetail ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Spinner size="sm" style={{ color: typeCfg.color }} /><span style={{ fontSize: 12, color: "#9ca3af" }}>Loading commodity info…</span></div>
            ) : detail ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: `${typeCfg.headerBg}10`, borderRadius: 8, border: `1px solid ${typeCfg.border}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${typeCfg.headerBg}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className="mdi mdi-grain" style={{ fontSize: 15, color: typeCfg.color }} /></div>
                <div><p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#1a1f36", lineHeight: 1.3 }}>{detail.commodity_name || "—"}</p><p style={{ margin: 0, fontSize: 11, color: "#6b7280", marginTop: 2 }}>{[detail.subcategory_name, detail.variety_name].filter(Boolean).join(" · ") || "—"}</p></div>
              </div>
            ) : null}
            {(oldVal != null || newVal != null) && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                <i className="mdi mdi-pencil-outline" style={{ fontSize: 14, color: typeCfg.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.3px", minWidth: 72, flexShrink: 0 }}>Value</span>
                {oldVal != null ? (<><span style={{ fontSize: 13, fontWeight: 700, color: "#f46a6a", background: "#fff0f0", padding: "2px 10px", borderRadius: 5, textDecoration: "line-through" }}>{oldVal}</span>{newVal != null && (<><i className="mdi mdi-arrow-right" style={{ fontSize: 12, color: "#9ca3af" }} /><span style={{ fontSize: 13, fontWeight: 700, color: "#0ab39c", background: "#e6f9f6", padding: "2px 10px", borderRadius: 5 }}>{newVal}</span></>)}</>) : (<span style={{ fontSize: 13, fontWeight: 700, color: typeCfg.color, background: `${typeCfg.headerBg}18`, padding: "2px 10px", borderRadius: 5 }}>{newVal}</span>)}
              </div>
            )}
            {!loadingDetail && !detail && oldVal == null && newVal == null && <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>No details available.</p>}
          </>
        )}
      </div>
    </div>
  )
}

const AmDetailModal = ({ isOpen, req, onClose, onApprove, onReject }) => {
  const [commodityDetails, setCommodityDetails] = useState({})
  const fetchingRef = useRef(new Set())

  useEffect(() => {
    if (!isOpen || !req) return
    ;(req.fields || []).forEach(async f => {
      const id = f.commodity_detail_id
      if (!id || commodityDetails[id] || fetchingRef.current.has(id)) return
      fetchingRef.current.add(id)
      try {
        const res = await getJwtCommodityDetail(id)
        if (res?.data) setCommodityDetails(prev => ({ ...prev, [id]: res.data }))
      } catch { /* silent */ }
      finally { fetchingRef.current.delete(id) }
    })
  }, [isOpen, req]) // eslint-disable-line

  useEffect(() => { if (!isOpen) { setCommodityDetails({}); fetchingRef.current = new Set() } }, [isOpen])

  if (!req) return null
  const fields         = req.fields || []
  const contractFields = fields.filter(f => f.field_type === "contract_field")
  const commodityFields= fields.filter(f => f.field_type?.startsWith("commodity_"))
  const actionNeeded   = req.action_needed === true
  const myStatus       = req.my_status?.toLowerCase() || "pending"
  const dl             = amDeadlineInfo(req.approval_deadline)

  const fmtDT = d => d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }} />
      <div style={{ position: "relative", zIndex: 1, background: "#fff", borderRadius: 14, width: "100%", maxWidth: 720, maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 80px rgba(0,0,0,0.22)" }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#f1b44c,#f9c96e)", borderRadius: "14px 14px 0 0", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}><i className="mdi mdi-file-edit-outline me-2" />Amendment #{req.amendment_number} — {req.contract_number}</span>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: 8, width: 32, height: 32, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✕</button>
        </div>
        {/* Body */}
        <div style={{ overflowY: "auto", padding: "20px 24px", flex: 1 }}>
          {/* Meta */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: "#374151", fontWeight: 700 }}>Requested at: <span style={{ fontWeight: 400, color: "#9ca3af" }}>{fmtDT(req.requested_at)}</span></p>
              {dl && <p style={{ margin: "4px 0 0", fontSize: 12, fontWeight: 700, color: dl.color }}><i className={`mdi ${dl.icon} me-1`} />Deadline: {fmtDT(req.approval_deadline)} <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 10, background: `${dl.color}15`, marginLeft: 4 }}>{dl.label}</span></p>}
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              {[{ label: "Seller", status: req.seller_status }, { label: "Buyer", status: req.buyer_status }].map(({ label, status }) => {
                const cfg = AM_STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: status || "—" }
                return (<div key={label} style={{ textAlign: "center" }}><p style={{ margin: "0 0 3px", fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>{label}</p><span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 10px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: 11, border: `1px solid ${cfg.color}30` }}><span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: cfg.color }} />{cfg.label}</span></div>)
              })}
            </div>
          </div>
          {/* Changes info */}
          <div style={{ background: "#f8f9fa", borderRadius: 10, padding: "10px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", border: "1px solid #e9ecef" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><i className="mdi mdi-account-circle-outline" style={{ color: "#556ee6", fontSize: 16 }} /><span style={{ fontSize: 12, color: "#6b7280" }}>Role:</span><span style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", textTransform: "capitalize" }}>{req.my_role || "—"}</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><i className="mdi mdi-pencil-outline" style={{ color: "#f1b44c", fontSize: 16 }} /><span style={{ fontSize: 12, color: "#6b7280" }}>Changes:</span><span style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>{req.changes_count ?? fields.length}</span></div>
            <div style={{ marginLeft: "auto" }}><AmStatusPill status={myStatus} /></div>
          </div>
          {/* Contract field changes */}
          {contractFields.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="mdi mdi-file-document-edit-outline" style={{ color: "#556ee6" }} />Contract Field Changes
                <span style={{ fontSize: 11, background: "#eef0fb", color: "#556ee6", borderRadius: 10, padding: "1px 7px" }}>{contractFields.length}</span>
              </p>
              <div style={{ background: "#fff", borderRadius: 8, border: "1px solid #e9ecef", padding: "4px 14px" }}>
                {contractFields.map(f => <AmContractFieldRow key={f.id} field={f} />)}
              </div>
            </div>
          )}
          {/* Commodity changes */}
          {commodityFields.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="mdi mdi-package-variant" style={{ color: "#f1b44c" }} />Commodity Changes
                <span style={{ fontSize: 11, background: "#fff8e6", color: "#f1b44c", borderRadius: 10, padding: "1px 7px" }}>{commodityFields.length}</span>
              </p>
              {commodityFields.map(f => (
                <AmCommodityCard key={f.id} field={f} detail={commodityDetails[f.commodity_detail_id]} loadingDetail={!!f.commodity_detail_id && !commodityDetails[f.commodity_detail_id]} />
              ))}
            </div>
          )}
          {fields.length === 0 && <p style={{ textAlign: "center", color: "#9ca3af", fontSize: 13, padding: "20px 0" }}>No field changes recorded.</p>}
        </div>
        {/* Footer */}
        <div style={{ borderTop: "1px solid #e9ecef", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={onClose} style={{ padding: "7px 18px", borderRadius: 8, border: "1px solid #dee2e6", background: "#fff", color: "#495057", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Close</button>
          {actionNeeded && (
            <>
              <button onClick={() => { onClose(); onReject(req) }} style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#f46a6a,#e85555)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}><i className="mdi mdi-close me-1" />Reject</button>
              <button onClick={() => { onClose(); onApprove(req) }} style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#0ab39c,#02a58d)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}><i className="mdi mdi-check me-1" />Approve</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const AmRespondModal = ({ isOpen, req, action, onClose, onSubmit, loading }) => {
  const [remarks, setRemarks] = useState("")
  const isApprove = action === "accepted"
  useEffect(() => { if (isOpen) setRemarks("") }, [isOpen])
  if (!isOpen) return null
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 2100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }} />
      <div style={{ position: "relative", zIndex: 1, background: "#fff", borderRadius: 14, width: "100%", maxWidth: 460, boxShadow: "0 24px 80px rgba(0,0,0,0.22)" }} onClick={e => e.stopPropagation()}>
        <div style={{ background: isApprove ? "linear-gradient(135deg,#0ab39c,#02a58d)" : "linear-gradient(135deg,#f46a6a,#e85555)", borderRadius: "14px 14px 0 0", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}><i className={`mdi ${isApprove ? "mdi-check-circle-outline" : "mdi-close-circle-outline"} me-2`} />{isApprove ? "Approve" : "Reject"} Amendment</span>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: 8, width: 32, height: 32, color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✕</button>
        </div>
        <div style={{ padding: "20px 24px" }}>
          {req && (
            <div style={{ background: "#f8f9fa", borderRadius: 8, padding: "12px 16px", marginBottom: 16, border: "1px solid #e9ecef" }}>
              <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>Amendment #{req.amendment_number}</p>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#1a1f36" }}>{req.contract_number}</p>
            </div>
          )}
          <label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 6 }}>Remarks <span style={{ color: "#9ca3af" }}>(optional)</span></label>
          <textarea rows={4} value={remarks} onChange={e => setRemarks(e.target.value)} placeholder={isApprove ? "Add a note (e.g. approved as requested)" : "State the reason for rejection..."} style={{ width: "100%", padding: "10px 12px", border: "1px solid #e9ecef", borderRadius: 8, fontSize: 13, resize: "vertical", outline: "none", boxSizing: "border-box" }} />
        </div>
        <div style={{ borderTop: "1px solid #e9ecef", padding: "12px 24px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={onClose} disabled={loading} style={{ padding: "7px 18px", borderRadius: 8, border: "1px solid #dee2e6", background: "#fff", color: "#495057", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button disabled={loading} onClick={() => onSubmit(remarks)} style={{ padding: "7px 20px", borderRadius: 8, border: "none", background: isApprove ? "linear-gradient(135deg,#0ab39c,#02a58d)" : "linear-gradient(135deg,#f46a6a,#e85555)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1, minWidth: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            {loading ? <><Spinner size="sm" />Submitting…</> : <><i className={`mdi ${isApprove ? "mdi-check" : "mdi-close"}`} />{isApprove ? "Approve" : "Reject"}</>}
          </button>
        </div>
      </div>
    </div>
  )
}

const AmendSection = ({ c }) => {
  const [requests, setRequests]         = useState([])
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState(null)
  const [detailModal, setDetailModal]   = useState({ open: false, req: null })
  const [respondModal, setRespondModal] = useState({ open: false, req: null, action: null })
  const [respondLoading, setRespondLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")
  const contractId = c.id || c.contract_id

  const fetchRequests = async () => {
    if (!contractId) return
    setLoading(true); setError(null)
    try {
      const res = await axiosApi.get("/contract-amendment/my-pending")
      const all = res?.data || res || []
      const arr = Array.isArray(all) ? all : (all.data ? (Array.isArray(all.data) ? all.data : []) : [])
      setRequests(arr.filter(r => r.contract_id === contractId || r.contract_id === String(contractId)))
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Failed to load")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRequests() }, [contractId]) // eslint-disable-line

  /* Deduplicate by amendment_id (broker takes priority) */
  const deduped = useMemo(() => {
    const byId = {}
    for (const r of requests) {
      const id = r.amendment_id
      if (!byId[id]) byId[id] = []
      byId[id].push(r)
    }
    const result = []
    for (const entries of Object.values(byId)) {
      const broker = entries.find(e => e.my_role?.toLowerCase() === "broker")
      result.push(...(broker ? [broker] : entries))
    }
    return result
  }, [requests])

  const displayed = useMemo(() => {
    if (statusFilter === "all") return deduped
    return deduped.filter(r => {
      const s = (r.my_status || "pending").toLowerCase()
      return statusFilter === "accepted" ? ["accepted", "approved"].includes(s) : s === statusFilter
    })
  }, [deduped, statusFilter])

  const counts = useMemo(() => ({
    all:      deduped.length,
    pending:  deduped.filter(r => (r.my_status || "pending").toLowerCase() === "pending").length,
    accepted: deduped.filter(r => ["accepted", "approved"].includes(r.my_status?.toLowerCase())).length,
    rejected: deduped.filter(r => r.my_status?.toLowerCase() === "rejected").length,
  }), [deduped])

  const handleRespond = async (remarks) => {
    setRespondLoading(true)
    try {
      await putJwtRespondAmendmentRequest({ id: respondModal.req.amendment_id, action: respondModal.action, remarks })
      Swal.fire({ icon: "success", title: "Response Submitted!", text: respondModal.action === "accepted" ? "Amendment has been accepted." : "Amendment has been rejected.", timer: 2500, timerProgressBar: true, confirmButtonColor: "#556ee6" })
      setRespondModal({ open: false, req: null, action: null })
      fetchRequests()
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error!", text: e?.response?.data?.message || e?.message || "Failed to respond", confirmButtonColor: "#556ee6" })
    } finally {
      setRespondLoading(false)
    }
  }

  const FilterBtn = ({ value, label, count, accent }) => {
    const active = statusFilter === value
    return (
      <button onClick={() => setStatusFilter(value)} style={{ padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: active ? `1.5px solid ${accent}` : "1.5px solid #e9ecef", background: active ? accent : "#fff", color: active ? "#fff" : "#6b7280", transition: "all .15s" }}>
        {label} <span style={{ marginLeft: 5, fontSize: 11, background: active ? "rgba(255,255,255,0.25)" : "#f3f4f8", color: active ? "#fff" : "#9ca3af", borderRadius: 10, padding: "0 6px" }}>{count}</span>
      </button>
    )
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 16, borderBottom: "2px solid #fff8e620", paddingBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: "#f1b44c15", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="bx bx-edit font-size-18" style={{ color: "#f1b44c" }} />
          </div>
          <h5 className="mb-0 fw-bold font-size-15" style={{ color: "#2c3e50" }}>Amend Requests <span style={{ fontSize: 13, fontWeight: 400, color: "#9ca3af", marginLeft: 4 }}>({counts.all})</span></h5>
        </div>
        <button onClick={fetchRequests} disabled={loading} style={{ padding: "5px 14px", borderRadius: 8, border: "1px solid #e9ecef", background: "#fff", color: "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <i className={`mdi mdi-refresh${loading ? " mdi-spin" : ""}`} />Refresh
        </button>
      </div>

      {/* Filter bar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <FilterBtn value="all"      label="All"      count={counts.all}      accent="#556ee6" />
        <FilterBtn value="pending"  label="Pending"  count={counts.pending}  accent="#f1b44c" />
        <FilterBtn value="accepted" label="Accepted" count={counts.accepted} accent="#0ab39c" />
        <FilterBtn value="rejected" label="Rejected" count={counts.rejected} accent="#f46a6a" />
      </div>

      {/* States */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "50px 0" }}><Spinner style={{ width: 36, height: 36, color: "#f1b44c" }} /><p style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>Loading amendment requests…</p></div>
      ) : error ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 12 }}>
          <i className="mdi mdi-alert-circle" style={{ fontSize: 24, color: "#f46a6a" }} />
          <div><p style={{ margin: 0, fontWeight: 700, color: "#f46a6a" }}>Failed to load</p><p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>{error}</p></div>
          <button onClick={fetchRequests} style={{ marginLeft: "auto", padding: "5px 14px", borderRadius: 8, border: "1px solid #f46a6a", background: "#fff", color: "#f46a6a", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Retry</button>
        </div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #ffe0a3" }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#fff8e6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}><i className="bx bx-edit" style={{ fontSize: 28, color: "#f1b44c" }} /></div>
          <h6 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 4 }}>{counts.all === 0 ? "No amendment requests found for this contract." : "No requests match the current filter."}</h6>
          <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>{counts.all === 0 ? "" : "Try selecting a different status filter."}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {displayed.map((req, idx) => {
            const myStatus  = req.my_status?.toLowerCase() || "pending"
            const statusCfg = AM_STATUS_CFG[myStatus] || AM_STATUS_CFG.pending
            const actionNeeded = req.action_needed === true
            const isBroker  = req.my_role?.toLowerCase() === "broker"
            const fields    = req.fields || []
            const dl        = amDeadlineInfo(req.approval_deadline)
            const sellerCfg = AM_STATUS_CFG[req.seller_status?.toLowerCase()] || AM_STATUS_CFG.pending
            const buyerCfg  = AM_STATUS_CFG[req.buyer_status?.toLowerCase()]  || AM_STATUS_CFG.pending
            const fmtDt = d => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"
            const role  = req.my_role?.toLowerCase() || ""
            const roleCfg = role === "seller" ? { bg: "#e6f9f6", color: "#0ab39c", border: "#0ab39c30", icon: "mdi-store-outline" } : role === "buyer" ? { bg: "#eef0fb", color: "#556ee6", border: "#556ee625", icon: "mdi-account-cash-outline" } : { bg: "#f3f4f8", color: "#74788d", border: "#74788d25", icon: "mdi-handshake-outline" }

            return (
              <div key={`${req.amendment_id}_${req.my_role || idx}`} style={{ background: "#fff", border: "1px solid #e9ecef", borderLeft: `4px solid ${statusCfg.color}`, borderRadius: 12, padding: "16px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "box-shadow .2s, transform .15s" }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.09)"; e.currentTarget.style.transform = "translateY(-1px)" }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "none" }}
              >
                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  {/* Icon + contract */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 180, flex: "0 0 auto" }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${statusCfg.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><i className="mdi mdi-file-edit-outline" style={{ fontSize: 20, color: statusCfg.color }} /></div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#1a1f36" }}>Amend #{req.amendment_number}<span style={{ fontSize: 11, marginLeft: 5, color: "#9ca3af", fontWeight: 400 }}>{fmtDt(req.requested_at)}</span></p>
                      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{req.changes_count ?? fields.length} change{(req.changes_count ?? fields.length) !== 1 ? "s" : ""}</p>
                    </div>
                  </div>
                  {/* Roles + party statuses */}
                  <div style={{ flex: "1 1 160px", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: roleCfg.bg, color: roleCfg.color, fontSize: 11, fontWeight: 700, border: `1px solid ${roleCfg.border}` }}><i className={`mdi ${roleCfg.icon}`} style={{ fontSize: 12 }} />{role.replace(/\b\w/g, c => c.toUpperCase())}</span>
                    {isBroker && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#f3f4f8", color: "#9ca3af", fontSize: 11, fontWeight: 600, border: "1px solid #e9ecef" }}><i className="mdi mdi-eye-outline" style={{ fontSize: 12 }} />View Only</span>}
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: sellerCfg.bg, color: sellerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${sellerCfg.color}30` }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: sellerCfg.color }} />Seller</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: buyerCfg.bg, color: buyerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${buyerCfg.color}30` }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: buyerCfg.color }} />Buyer</span>
                  </div>
                  {/* Deadline + status + view */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto", marginLeft: "auto" }}>
                    {dl && <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: `${dl.color}12`, color: dl.color, fontSize: 11, fontWeight: 700, border: `1px solid ${dl.color}30` }}><i className={`mdi ${dl.icon}`} style={{ fontSize: 12 }} />{dl.label}</span>}
                    <AmStatusPill status={myStatus} />
                    <button type="button" title="View details" onClick={() => setDetailModal({ open: true, req })} style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #e9ecef", background: "#f3f4f8", color: "#556ee6", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                      onMouseEnter={e => { e.currentTarget.style.background = "#556ee6"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#556ee6" }}
                      onMouseLeave={e => { e.currentTarget.style.background = "#f3f4f8"; e.currentTarget.style.color = "#556ee6"; e.currentTarget.style.borderColor = "#e9ecef" }}>
                      <i className="mdi mdi-eye" style={{ fontSize: 16 }} />
                    </button>
                    {actionNeeded && !isBroker && (
                      <>
                        <button type="button" onClick={() => setRespondModal({ open: true, req, action: "rejected" })} style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #f46a6a30", background: "#fff5f5", color: "#f46a6a", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#f46a6a"; e.currentTarget.style.color = "#fff" }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#fff5f5"; e.currentTarget.style.color = "#f46a6a" }}>
                          <i className="mdi mdi-close" style={{ fontSize: 16 }} />
                        </button>
                        <button type="button" onClick={() => setRespondModal({ open: true, req, action: "accepted" })} style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #0ab39c30", background: "#e6f9f6", color: "#0ab39c", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#0ab39c"; e.currentTarget.style.color = "#fff" }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#e6f9f6"; e.currentTarget.style.color = "#0ab39c" }}>
                          <i className="mdi mdi-check" style={{ fontSize: 16 }} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Detail modal */}
      <AmDetailModal
        isOpen={detailModal.open}
        req={detailModal.req}
        onClose={() => setDetailModal({ open: false, req: null })}
        onApprove={req => setRespondModal({ open: true, req, action: "accepted" })}
        onReject={req => setRespondModal({ open: true, req, action: "rejected" })}
      />

      {/* Respond modal */}
      <AmRespondModal
        isOpen={respondModal.open}
        req={respondModal.req}
        action={respondModal.action}
        onClose={() => { if (!respondLoading) setRespondModal({ open: false, req: null, action: null }) }}
        onSubmit={handleRespond}
        loading={respondLoading}
      />
    </div>
  )
}

const SettlementSection = ({ c }) => {
  const requests = c.settlementRequests || c.settlement_requests || [];
  return (
    <div>
      <SectionTitle icon="bx bx-transfer" title={`Settlement Requests (${requests.length})`} color="#74788d" />
      {requests.length > 0 ? (
        requests.map((req, idx) => (
          <div key={req.id || idx} style={{ border: "1px solid #e9ecef", borderLeft: "4px solid #74788d", borderRadius: 8, padding: "14px 18px", backgroundColor: "#fff", marginBottom: 12 }}>
            <Row>
              <Col md={3}><InfoRow icon="bx bx-hash" label="Request ID" value={fmt(req.id)} color="#74788d" /></Col>
              <Col md={3}><InfoRow icon="bx bx-money" label="Amount" value={req.amount ? fmtMoney(req.amount) : "—"} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-check-shield" label="Status" value={<StatusPill status={req.status} />} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-calendar" label="Date" value={fmtDate(req.created_at)} color="#74788d" /></Col>
            </Row>
          </div>
        ))
      ) : (
        <EmptyState icon="bx bx-transfer" message="No settlement requests found for this contract." />
      )}
    </div>
  );
};

const LoadingSection = ({ c }) => {
  const dispatch = useDispatch()
  const [downloadingKey, setDownloadingKey] = useState(null)
  // Fetch complete loading records (all doc fields) from the dedicated endpoint
  const [loadings, setLoadings]       = useState(c.loadingDetails || c.loadings || [])
  const [fetching, setFetching]       = useState(false)

  useEffect(() => {
    if (!c.id) return
    setFetching(true)
    axiosApi
      .get(url.GET_CONTRACT_LOADING_BY_CONTRACT.replace(":contract_id", c.id))
      .then(res => {
        const body = res.data || res
        // API shape: { success, data: { contract_id, loadings: [...] } }
        if (Array.isArray(body))                                    setLoadings(body)
        else if (Array.isArray(body.loadings))                      setLoadings(body.loadings)
        else if (Array.isArray(body.data))                          setLoadings(body.data)
        else if (body.data && Array.isArray(body.data.loadings))    setLoadings(body.data.loadings)
        else if (body.data && Array.isArray(body.data.data))        setLoadings(body.data.data)
      })
      .catch(() => {}) // keep initial fallback data on error
      .finally(() => setFetching(false))
  }, [c.id])

  const downloadUrlSelector = createSelector(
    (state) => state.UploadDownloadUrl,
    ({ downloadUrl, loading: dlLoading, error: dlError }) => ({ downloadUrl, dlLoading, dlError })
  )
  const { downloadUrl, dlError } = useSelector(downloadUrlSelector)

  useEffect(() => {
    if (downloadUrl) {
      window.open(downloadUrl, "_blank", "noopener,noreferrer")
      dispatch(clearUploadDownloadUrlState())
      setDownloadingKey(null)
    }
  }, [downloadUrl, dispatch])

  useEffect(() => {
    if (dlError) setDownloadingKey(null)
  }, [dlError])

  const handleDownloadFile = (filePath, key) => {
    setDownloadingKey(key)
    dispatch(clearUploadDownloadUrlState())
    dispatch(getUploadDownloadUrl({ key: filePath, sensitive: true }))
  }

  // S3 keys look like "7/contract_loading_invoice/2026/05/<uuid>.ext"
  // Legacy local paths look like "/uploads/loading/weight_ticket_xxx.jpg"
  const isS3Key = (fp) => fp && fp.includes("/") && !fp.startsWith("/")

  const DOC_LABELS = [
    { field: "invoice",             label: "Invoice",             icon: "bx bx-receipt",       color: "#556ee6" },
    { field: "bilti",               label: "Bilty",               icon: "bx bx-file-blank",    color: "#fd7e14" },
    { field: "weight_scale_ticket", label: "Weight Scale Ticket", icon: "bx bx-bar-chart-alt", color: "#0ab39c" },
    { field: "quality_report",      label: "Quality Report",      icon: "bx bx-test-tube",     color: "#f1b44c" },
    { field: "mandi_noc",           label: "Mandi NOC",           icon: "bx bx-shield-check",  color: "#74788d" },
    { field: "e_way_bill",          label: "E-way Bill",          icon: "bx bx-car",           color: "#3b5de7" },
    { field: "insurance",           label: "Insurance",           icon: "bx bx-shield",        color: "#f46a6a" },
    { field: "other_documents",     label: "Other Documents",     icon: "bx bx-paperclip",     color: "#74788d" },
  ]

  return (
    <div>
      <SectionTitle icon="bx bx-upload" title={`Loading Details (${fetching ? "…" : loadings.length})`} color="#556ee6" />
      {fetching ? (
        <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Fetching loading details…</p>
      ) : loadings.length > 0 ? (
        loadings.map((ld, idx) => (
          <div key={ld.id || idx} style={{ border: "1px solid #e9ecef", borderLeft: "4px solid #556ee6", borderRadius: 8, padding: "14px 18px", backgroundColor: "#fff", marginBottom: 12 }}>
            <Row>
              <Col md={3}><InfoRow icon="bx bx-hash"         label="Loading ID"    value={fmt(ld.id)} color="#556ee6" /></Col>
              <Col md={3}><InfoRow icon="bx bx-truck"        label="Truck No."     value={fmt(ld.truck_no || ld.truck_number || ld.vehicle_number)} color="#fd7e14" /></Col>
              <Col md={3}><InfoRow icon="bx bx-weight"       label="Quantity"      value={ld.loaded_quantity || ld.quantity ? `${ld.loaded_quantity || ld.quantity} ${ld.loaded_quantity_unit || ld.quantity_unit || ""}`.trim() : "—"} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-check-shield" label="Status"        value={<StatusPill status={ld.status} />} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-user"         label="Driver"        value={fmt(ld.driver_name)} color="#74788d" /></Col>
              <Col md={3}><InfoRow icon="bx bx-calendar"     label="Loading Date"  value={fmtDate(ld.date_of_loading || ld.loading_date || ld.created_at)} color="#74788d" /></Col>
            </Row>

            {/* Document view/download buttons */}
            {DOC_LABELS.some(doc => ld[doc.field]) ? (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f0f0f0" }}>
                <p className="mb-2 text-muted" style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  <i className="bx bx-folder-open me-1" />Documents
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {DOC_LABELS.map(doc => {
                    const filePath = ld[doc.field]
                    if (!filePath) return null
                    const btnKey = `${ld.id}_${doc.field}`
                    const isDownloading = downloadingKey === btnKey
                    return isS3Key(filePath) ? (
                      <button
                        key={doc.field}
                        type="button"
                        disabled={!!downloadingKey}
                        onClick={() => handleDownloadFile(filePath, btnKey)}
                        style={{
                          border: `1px solid ${doc.color}`, borderRadius: 6, padding: "4px 12px",
                          backgroundColor: "#fff", color: doc.color,
                          fontSize: 12, fontWeight: 600, cursor: downloadingKey ? "not-allowed" : "pointer",
                          display: "inline-flex", alignItems: "center", gap: 4,
                          opacity: isDownloading ? 0.7 : 1,
                        }}
                      >
                        {isDownloading
                          ? <><span className="spinner-border spinner-border-sm" style={{ width: 12, height: 12 }} />&nbsp;Loading…</>
                          : <><i className={`${doc.icon} me-1`} style={{ fontSize: 13 }} />{doc.label}</>}
                      </button>
                    ) : (
                      <span
                        key={doc.field}
                        title={filePath}
                        style={{
                          border: "1px solid #ced4da", borderRadius: 6, padding: "4px 10px",
                          backgroundColor: "#f8f9fa", color: "#74788d",
                          fontSize: 12, fontWeight: 600,
                          display: "inline-flex", alignItems: "center", gap: 4,
                        }}
                      >
                        <i className={`${doc.icon} me-1`} style={{ fontSize: 13 }} />
                        {doc.label}
                        <span style={{ fontSize: 10, color: "#aaa", marginLeft: 2 }}>(legacy)</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #f0f0f0" }}>
                <span className="text-muted" style={{ fontSize: 12 }}>
                  <i className="bx bx-folder me-1" />No documents attached
                </span>
              </div>
            )}
          </div>
        ))
      ) : (
        <EmptyState icon="bx bx-upload" message="No loading details found for this contract." />
      )}
    </div>
  );
};

const UnloadingSection = ({ c }) => {
  const unloadings = c.unloadingDetails || c.unloadings || [];
  return (
    <div>
      <SectionTitle icon="bx bx-download" title={`Unloading Details (${unloadings.length})`} color="#0ab39c" />
      {unloadings.length > 0 ? (
        unloadings.map((ul, idx) => (
          <div key={ul.id || idx} style={{ border: "1px solid #e9ecef", borderLeft: "4px solid #0ab39c", borderRadius: 8, padding: "14px 18px", backgroundColor: "#fff", marginBottom: 12 }}>
            <Row>
              <Col md={3}><InfoRow icon="bx bx-hash" label="Unloading ID" value={fmt(ul.id)} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-weight" label="Received Qty" value={ul.received_quantity ? `${ul.received_quantity} ${ul.quantity_unit || ""}`.trim() : "—"} color="#556ee6" /></Col>
              <Col md={3}><InfoRow icon="bx bx-check-shield" label="Status" value={<StatusPill status={ul.status} />} color="#0ab39c" /></Col>
              <Col md={3}><InfoRow icon="bx bx-calendar" label="Unloading Date" value={fmtDate(ul.unloading_date || ul.created_at)} color="#74788d" /></Col>
            </Row>
          </div>
        ))
      ) : (
        <EmptyState icon="bx bx-download" message="No unloading details found for this contract." />
      )}
    </div>
  );
};

const BiltySection = ({ contractId }) => {
  const dispatch = useDispatch();
  const { contractBilties, contractBiltyLoading, downloadLoading } = useSelector(s => s.Bilty || {});
  const [viewLoadingId, setViewLoadingId] = useState(null);

  useEffect(() => {
    if (contractId && !contractBilties?.[contractId]) {
      dispatch(getBiltyByContract(contractId));
    }
  }, [contractId, dispatch]); // contractBilties intentionally omitted to avoid infinite re-fetches

  const biltyGroup = contractBilties?.[contractId];
  const bilties = biltyGroup?.data || [];
  const count   = biltyGroup?.count || bilties.length;
  const pending = biltyGroup?.pending_approval || bilties.filter(b => !b.transporter_approved).length;

  const handleView = async (bilty) => {
    if (!bilty.pdf_url) {
      Swal.fire({ icon: "info", title: "PDF Not Available", text: "No PDF has been generated for this bilty yet.", confirmButtonColor: "#556ee6" });
      return;
    }
    try {
      setViewLoadingId(bilty.loading_id);
      const endpoint = url.DOWNLOAD_BILTY_PDF.replace(":loadingId", bilty.loading_id);
      const response = await axiosApi.get(endpoint, { responseType: "blob" });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const blobUrl = window.URL.createObjectURL(blob);
      window.open(blobUrl, "_blank");
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed to Open PDF", text: err.response?.data?.message || "Could not load the PDF.", confirmButtonColor: "#556ee6" });
    } finally {
      setViewLoadingId(null);
    }
  };

  const handleDownload = (bilty) => {
    if (!bilty.pdf_url) {
      Swal.fire({ icon: "info", title: "PDF Not Available", text: "No PDF has been generated for this bilty yet.", confirmButtonColor: "#556ee6" });
      return;
    }
    dispatch(downloadBiltyPDF(bilty.loading_id));
  };

  if (contractBiltyLoading && !biltyGroup) return (
    <div style={{ textAlign: "center", padding: 40 }}>
      <Spinner style={{ width: 32, height: 32, color: "#556ee6" }} />
      <p style={{ marginTop: 10, color: "#9ca3af", fontSize: 13 }}>Fetching bilties...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, paddingBottom: 10, borderBottom: "2px solid #556ee615" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="bx bx-receipt font-size-18" style={{ color: "#556ee6" }} />
          </div>
          <h5 className="mb-0 fw-bold font-size-15" style={{ color: "#2c3e50" }}>Bilty ({count})</h5>
        </div>
        {count > 0 && (
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ padding: "3px 12px", borderRadius: 20, backgroundColor: "#e6f9f6", color: "#0ab39c", fontWeight: 600, fontSize: 11, border: "1px solid #0ab39c30" }}>
              <i className="bx bx-check" style={{ marginRight: 4 }} />{count - pending} Approved
            </span>
            {pending > 0 && (
              <span style={{ padding: "3px 12px", borderRadius: 20, backgroundColor: "#fff3e0", color: "#fd7e14", fontWeight: 600, fontSize: 11, border: "1px solid #fd7e1430" }}>
                <i className="bx bx-time" style={{ marginRight: 4 }} />{pending} Pending
              </span>
            )}
          </div>
        )}
      </div>

      {bilties.length === 0 ? (
        <EmptyState icon="bx bx-receipt" message="No bilties found for this contract." />
      ) : (
        <Row className="g-3">
          {bilties.map((b) => (
            <Col key={b.id} md={6} xl={4}>
              <div style={{
                border: "1px solid #e9ecef",
                borderTop: `3px solid ${b.transporter_approved ? "#0ab39c" : "#fd7e14"}`,
                borderRadius: 8, backgroundColor: "#fff", padding: "14px 16px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.04)", height: "100%",
                display: "flex", flexDirection: "column",
              }}>
                {/* Card header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: "#2c3e50" }}>{b.bilty_number || `Bilty #${b.id}`}</span>
                  <span style={{
                    padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 600,
                    backgroundColor: b.transporter_approved ? "#e6f9f6" : "#fff3e0",
                    color: b.transporter_approved ? "#0ab39c" : "#fd7e14",
                    border: `1px solid ${b.transporter_approved ? "#0ab39c30" : "#fd7e1430"}`,
                  }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: b.transporter_approved ? "#0ab39c" : "#fd7e14", display: "inline-block", marginRight: 4 }} />
                    {b.transporter_approved ? "Approved" : "Pending"}
                  </span>
                </div>

                {/* Info rows */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, marginBottom: 12 }}>
                  {[
                    { icon: "mdi mdi-truck-outline",      label: "Truck",   val: b.truck_number || "N/A" },
                    { icon: "mdi mdi-account-outline",    label: "Driver",  val: b.driver_name || "N/A" },
                    { icon: "mdi mdi-map-marker-outline", label: "Route",   val: b.origin && b.destination ? `${b.origin} → ${b.destination}` : b.origin || b.destination || "N/A", truncate: true },
                    { icon: "mdi mdi-currency-inr",       label: "Freight", val: b.total_freight ? `₹${parseFloat(b.total_freight).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "N/A", color: "#556ee6" },
                    { icon: "mdi mdi-calendar-outline",  label: "Date",    val: b.bilty_date ? new Date(b.bilty_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "N/A" },
                  ].map(({ icon, label, val, color, truncate }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <span style={{ color: "#9ca3af", fontSize: 11, display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                        <i className={icon} />{label}
                      </span>
                      <span style={{ fontWeight: 500, fontSize: 12, color: color || "#374151", textAlign: "right", ...(truncate ? { maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } : {}) }}>
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Commodity chips */}
                {b.commodityDetails?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
                    {b.commodityDetails.map((cd, i) => (
                      <span key={i} style={{ padding: "2px 8px", borderRadius: 20, backgroundColor: "#f0f2f5", color: "#495057", fontSize: 10, fontWeight: 500 }}>
                        {cd.commodity_name} · {cd.quantity} {cd.quantity_unit}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    disabled={viewLoadingId === b.loading_id}
                    onClick={() => handleView(b)}
                    title={b.pdf_url ? "View PDF" : "PDF not yet generated"}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      padding: "6px 0", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: b.pdf_url ? "pointer" : "default",
                      backgroundColor: b.pdf_url ? "#0ab39c" : "#f8f9fa",
                      border: `1px solid ${b.pdf_url ? "#0ab39c" : "#ced4da"}`,
                      color: b.pdf_url ? "#fff" : "#74788d",
                    }}
                  >
                    {viewLoadingId === b.loading_id
                      ? <><Spinner size="sm" style={{ marginRight: 4 }} />Loading...</>
                      : <><i className="mdi mdi-eye-outline" />View</>}
                  </button>
                  <button
                    type="button"
                    disabled={!!downloadLoading}
                    onClick={() => handleDownload(b)}
                    title={b.pdf_url ? "Download PDF" : "PDF not yet generated"}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      padding: "6px 0", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: b.pdf_url ? "pointer" : "default",
                      backgroundColor: b.pdf_url ? "#556ee6" : "#f8f9fa",
                      border: `1px solid ${b.pdf_url ? "#556ee6" : "#ced4da"}`,
                      color: b.pdf_url ? "#fff" : "#74788d",
                    }}
                  >
                    {downloadLoading
                      ? <><Spinner size="sm" style={{ marginRight: 4 }} />Downloading...</>
                      : <><i className="mdi mdi-download" />Download</>}
                  </button>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   RESPONSIVE WINDOW WIDTH HOOK
──────────────────────────────────────────────────────────────────── */
const useWindowWidth = () => {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return width;
};

/* ─────────────────────────────────────────────────────────────────
   MAIN COMPONENT
──────────────────────────────────────────────────────────────────── */
const ContractDetailModal = ({ isOpen, onClose, contract, onAction }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("all");
  const contentRef = useRef(null);
  const windowWidth = useWindowWidth();
  const isSmall = windowWidth < 768;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Expanded transport request id
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  // Proposal action modals
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [showAccept, setShowAccept]   = useState(false);
  const [showReject, setShowReject]   = useState(false);
  const [showCounter, setShowCounter] = useState(false);

  // Redux state
  const {
    contractRequests,
    contractRequestsLoading,
    selectedRequest,
    proposals,
    proposalsLoading,
    nomination,
    nominationLoading,
  } = useSelector(state => ({
    contractRequests:        state.TransportRequest?.contractRequests        || [],
    contractRequestsLoading: state.TransportRequest?.contractRequestsLoading || false,
    selectedRequest:         state.TransportRequest?.selectedRequest         || null,
    proposals:               state.TransportRequest?.proposals               || [],
    proposalsLoading:        state.TransportRequest?.proposalsLoading        || false,
    nomination:              state.TransportRequest?.nomination               || null,
    nominationLoading:       state.TransportRequest?.nominationLoading        || false,
  }));

  // Auto-collapse sidebar on small screens when modal opens or screen resizes
  useEffect(() => {
    setSidebarCollapsed(isSmall);
  }, [isSmall]);

  // Reset to "all" tab whenever a new contract is opened
  useEffect(() => {
    if (isOpen) {
      setActiveSection("all");
      setSelectedRequestId(null);
    }
  }, [isOpen, contract?.id]);

  // Fetch transport requests for this contract
  useEffect(() => {
    if (isOpen && contract?.id) {
      dispatch(getTransportRequestsByContract(contract.id));
    }
  }, [isOpen, contract?.id, dispatch]);

  // Fetch proposals + nomination when a request is selected
  useEffect(() => {
    if (selectedRequestId) {
      dispatch(getTransportRequestById(selectedRequestId));
      dispatch(getRequestProposals(selectedRequestId));
      dispatch(getTruckNomination(selectedRequestId));
    }
  }, [selectedRequestId, dispatch]);

  const activeTransportRequest = useMemo(() => {
    const bySelectedId = contractRequests.find(
      r => String(r.id) === String(selectedRequestId)
    ) || null;

    if (selectedRequest && String(selectedRequest.id) === String(selectedRequestId)) {
      return selectedRequest;
    }

    if (selectedProposal?.request_id) {
      return contractRequests.find(r => String(r.id) === String(selectedProposal.request_id)) || bySelectedId;
    }

    return bySelectedId;
  }, [contractRequests, selectedRequest, selectedRequestId, selectedProposal]);

  if (!isOpen || !contract) return null;

  const c = contract;

  const scrollTo = (id) => {
    setActiveSection(id);
    if (id === "all") {
      if (contentRef.current) contentRef.current.scrollTop = 0;
      return;
    }
    // When "all" view: scroll to the section anchor
    if (activeSection === "all") {
      setTimeout(() => {
        const el = document.getElementById(`cdm-section-${id}`);
        if (el && contentRef.current) {
          contentRef.current.scrollTo({ top: el.offsetTop - 16, behavior: "smooth" });
        }
      }, 50);
    }
  };

  const renderSection = (id) => {
    switch (id) {
      case "basic":       return <BasicSection c={c} />;
      case "parties":     return <PartiesSection c={c} />;
      case "delivery":    return <DeliverySection c={c} />;
      case "commodity":   return <CommoditySection c={c} />;
      case "invoice":     return <InvoiceSection c={c} />;
      case "transport":   return <TransportSection
        requests={contractRequests}
        loading={contractRequestsLoading}
        proposals={proposals}
        proposalsLoading={proposalsLoading}
        nomination={nomination}
        nominationLoading={nominationLoading}
        selectedRequestId={selectedRequestId}
        onSelectRequest={setSelectedRequestId}
        onAccept={(p) => {
          if (!selectedRequestId && p?.request_id) setSelectedRequestId(p.request_id);
          setSelectedProposal(p);
          setShowAccept(true);
        }}
        onReject={(p) => {
          if (!selectedRequestId && p?.request_id) setSelectedRequestId(p.request_id);
          setSelectedProposal(p);
          setShowReject(true);
        }}
        onCounter={(p) => {
          if (!selectedRequestId && p?.request_id) setSelectedRequestId(p.request_id);
          setSelectedProposal(p);
          setShowCounter(true);
        }}
      />;
      case "cancel":      return <CancelSection c={c} />;
      case "amend":       return <AmendSection c={c} />;
      case "settlement":  return <SettlementSection c={c} />;
      case "loading":     return <LoadingSection c={c} />;
      case "unloading":   return <UnloadingSection c={c} />;
      case "bilty":       return <BiltySection contractId={c.id || c.contract_id} />;
      default:            return null;
    }
  };

  const handleTopAction = (btn) => {
    if (btn.id === "proforma") {
      onClose();
      navigate(btn.route, {
        state: {
          contractId: c.id || c.contract_id,
          contractNumber: c.contract_number,
          invoiceType: "Proforma Invoice",
        },
      });
      return;
    }
    if (onAction) onAction(btn.id, c);
  };

  return (
    <>
      {/* ── Full-screen overlay ── */}
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 1055,
          backgroundColor: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
        }}
        onClick={onClose}
      />

      {/* ── Modal panel ── */}
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 1056,
          display: "flex", flexDirection: "column",
          margin: "16px", borderRadius: 12,
          overflow: "hidden",
          boxShadow: "0 24px 80px rgba(0,0,0,0.22)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ════════════════════════════════════════════
            STICKY TOPBAR
        ════════════════════════════════════════════ */}
        <div
          style={{
            backgroundColor: "#fff",
            borderBottom: "1px solid #e9ecef",
            padding: "0 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 64,
            flexShrink: 0,
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {/* Left: back + sidebar toggle + title */}
          <div className="d-flex align-items-center gap-3">
            <button
              onClick={onClose}
              style={{
                background: "none", border: "1px solid #dee2e6", borderRadius: 8,
                width: 36, height: 36, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#495057",
              }}
              title="Close"
            >
              <i className="bx bx-arrow-back font-size-16" />
            </button>
            <button
              onClick={() => setSidebarCollapsed(p => !p)}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              style={{
                background: sidebarCollapsed ? "#eef0fb" : "none",
                border: "1px solid #dee2e6", borderRadius: 8,
                width: 36, height: 36, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#556ee6",
                flexShrink: 0,
              }}
            >
              <i className={`bx ${sidebarCollapsed ? "bx-menu" : "bx-menu-alt-left"} font-size-18`} />
            </button>
            <div>
              <p className="mb-0 text-muted font-size-11">Contract Details</p>
              <h5 className="mb-0 fw-bold font-size-15" style={{ color: "#2c3e50" }}>
                {c.contract_number}
                <span className="ms-2">
                  <StatusPill status={c.status} />
                </span>
              </h5>
            </div>
          </div>

          {/* Right: action buttons */}
          <div className="d-flex align-items-center flex-wrap gap-2">
            {ACTION_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                title={btn.label}
                onClick={() => handleTopAction(btn)}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "6px 13px", borderRadius: 8, cursor: "pointer",
                  backgroundColor: btn.bg, border: `1px solid ${btn.color}30`,
                  color: btn.color, fontWeight: 600, fontSize: 12,
                  whiteSpace: "nowrap",
                }}
              >
                <i className={`${btn.icon} font-size-14`} />
                <span className="d-none d-md-inline">{btn.label}</span>
              </button>
            ))}

            {/* Close X */}
            <button
              onClick={onClose}
              style={{
                background: "#fff0f0", border: "1px solid #f46a6a30",
                borderRadius: 8, width: 36, height: 36, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#f46a6a",
              }}
              title="Close"
            >
              <i className="bx bx-x font-size-18" />
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            BODY = SIDEBAR + CONTENT
        ════════════════════════════════════════════ */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden", backgroundColor: "#f4f5f7" }}>

          {/* ── Sidebar ── */}
          <div
            style={{
              width: sidebarCollapsed ? 52 : 210,
              flexShrink: 0,
              backgroundColor: "#fff",
              borderRight: "1px solid #e9ecef",
              overflowY: "auto",
              overflowX: "hidden",
              padding: "12px 0",
              transition: "width 0.2s ease",
            }}
          >
            {/* Contract mini-card in sidebar */}
            <div
              style={{
                padding: sidebarCollapsed ? "10px 8px 14px" : "10px 16px 14px",
                borderBottom: "1px solid #f0f0f0",
                marginBottom: 8,
                display: "flex",
                flexDirection: "column",
                alignItems: sidebarCollapsed ? "center" : "flex-start",
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: sidebarCollapsed ? 0 : 8, flexShrink: 0 }}>
                <i className="bx bx-file font-size-18" style={{ color: "#556ee6" }} />
              </div>
              {!sidebarCollapsed && (
                <>
                  <p className="mb-0 fw-bold font-size-12" style={{ color: "#2c3e50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 170 }}>{c.contract_number}</p>
                  <p className="mb-0 text-muted font-size-11">ID #{c.id || c.contract_id}</p>
                </>
              )}
            </div>

            {/* Nav items */}
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    scrollTo(item.id);
                    // auto-close on small screens after selection
                    if (isSmall) setSidebarCollapsed(true);
                  }}
                  title={sidebarCollapsed ? item.label : undefined}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: sidebarCollapsed ? "center" : "flex-start",
                    gap: sidebarCollapsed ? 0 : 10,
                    padding: sidebarCollapsed ? "10px 0" : "9px 16px",
                    cursor: "pointer",
                    backgroundColor: isActive ? "#eef0fb" : "transparent",
                    borderLeft: isActive ? "3px solid #556ee6" : "3px solid transparent",
                    color: isActive ? "#556ee6" : "#495057",
                    fontWeight: isActive ? 600 : 400,
                    fontSize: 13,
                    transition: "all 0.15s",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  <i
                    className={`${item.icon} font-size-17`}
                    style={{
                      color: isActive ? "#556ee6" : "#adb5bd",
                      flexShrink: 0,
                    }}
                  />
                  {!sidebarCollapsed && item.label}
                </div>
              );
            })}
          </div>

          {/* ── Main Content ── */}
          <div
            ref={contentRef}
            style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}
          >
            {activeSection === "all" ? (
              /* ALL view: render every section with anchors */
              <>
                {SIDEBAR_ITEMS.filter(s => s.id !== "all").map((item) => (
                  <div
                    key={item.id}
                    id={`cdm-section-${item.id}`}
                    style={{
                      backgroundColor: "#fff", borderRadius: 10,
                      padding: "22px 24px", marginBottom: 20,
                      boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                    }}
                  >
                    {renderSection(item.id)}
                  </div>
                ))}
              </>
            ) : (
              /* Single section view */
              <div
                style={{
                  backgroundColor: "#fff", borderRadius: 10,
                  padding: "22px 24px",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                  minHeight: "100%",
                }}
              >
                {renderSection(activeSection)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Proposal action modals */}
      {selectedProposal && (
        <>
          <AcceptProposalModal
          isOpen={showAccept}
          toggle={() => setShowAccept(false)}
          proposal={selectedProposal}
          request={activeTransportRequest}
          onSuccess={() => {
            setShowAccept(false);
            if (selectedRequestId) {
              dispatch(getTransportRequestById(selectedRequestId));
              dispatch(getRequestProposals(selectedRequestId));
              dispatch(getTruckNomination(selectedRequestId));
            }
          }}
        />
        <RejectProposalModal
          isOpen={showReject}
          toggle={() => setShowReject(false)}
          proposal={selectedProposal}
          request={activeTransportRequest}
          onSuccess={() => {
            setShowReject(false);
            if (selectedRequestId) {
              dispatch(getTransportRequestById(selectedRequestId));
              dispatch(getRequestProposals(selectedRequestId));
            }
          }}
        />
        <CounterProposalModal
          isOpen={showCounter}
          toggle={() => setShowCounter(false)}
          proposal={selectedProposal}
          request={activeTransportRequest}
          onSuccess={() => {
              setShowCounter(false);
              if (selectedRequestId) {
                dispatch(getTransportRequestById(selectedRequestId));
                dispatch(getRequestProposals(selectedRequestId));
              }
            }}
          />
        </>
      )}
    </>
  );
};

export default ContractDetailModal;
