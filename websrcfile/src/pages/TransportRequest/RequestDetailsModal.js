import React, { useState, useMemo } from "react"
import { Modal, ModalBody, Row, Col, Spinner, Table } from "reactstrap"
import AcceptProposalModal from "./AcceptProposalModal"
import RejectProposalModal from "./RejectProposalModal"
import CounterProposalModal from "./CounterProposalModal"
import "./TransportRequest.scss"

/* ─── Sidebar items ──────────────────────────────────────────────────────── */
const SIDEBAR_ITEMS = [
  { id: "overview",     label: "Overview",            icon: "bx bx-grid-alt" },
  { id: "route",        label: "Route & Schedule",    icon: "bx bx-map-alt" },
  { id: "commodity",    label: "Commodity Details",   icon: "bx bx-package" },
  { id: "transporters", label: "Transporters",        icon: "bx bxs-truck" },
  { id: "proposals",    label: "Proposals",           icon: "bx bx-file-blank" },
  { id: "trucks",       label: "Truck Nomination",    icon: "bx bx-car" },
  { id: "bilty",        label: "Bilty",               icon: "bx bx-receipt" },
  { id: "timeline",     label: "Timeline",            icon: "bx bx-time-five" },
]

/* ─── Status config ─────────────────────────────────────────────────────── */
const STATUS_CFG = {
  draft:             { color: "#74788d", bg: "#f3f4f8",  label: "Draft" },
  pending:           { color: "#556ee6", bg: "#eef0fb",  label: "Pending" },
  proposal_received: { color: "#f1b44c", bg: "#fdf6e3",  label: "Proposals Received" },
  negotiating:       { color: "#fd7e14", bg: "#fff3e0",  label: "Negotiating" },
  accepted:          { color: "#0ab39c", bg: "#e6f9f6",  label: "Accepted" },
  completed:         { color: "#2c3e50", bg: "#f0f2f5",  label: "Completed" },
  cancelled:         { color: "#f46a6a", bg: "#fff0f0",  label: "Cancelled" },
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmt = v => (v !== undefined && v !== null && v !== "")
  ? v
  : <span style={{ color: "#d1d5db" }}>—</span>

const fmtDate = d =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null

const fmtDateTime = d =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : null

const StatusPill = ({ status }) => {
  const s = STATUS_CFG[status] || { color: "#74788d", bg: "#f3f4f8", label: status || "Unknown" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 12px", borderRadius: 20, background: s.bg, color: s.color, fontWeight: 700, fontSize: 11, border: `1px solid ${s.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.color }} />
      {s.label}
    </span>
  )
}

const InfoRow = ({ icon, label, value, color = "#556ee6" }) => (
  <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 14 }}>
    <div style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10, marginTop: 2 }}>
      <i className={icon} style={{ color, fontSize: 15 }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#374151", marginTop: 2 }}>{value ?? fmt(null)}</p>
    </div>
  </div>
)

const SectionTitle = ({ icon, title, color = "#556ee6" }) => (
  <div style={{ display: "flex", alignItems: "center", marginBottom: 18, paddingBottom: 10, borderBottom: `2px solid ${color}20` }}>
    <div style={{ width: 36, height: 36, borderRadius: 8, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10 }}>
      <i className={icon} style={{ color, fontSize: 18 }} />
    </div>
    <h5 style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#2c3e50" }}>{title}</h5>
  </div>
)

/* ─── Section: Overview ─────────────────────────────────────────────────── */
const OverviewSection = ({ r }) => (
  <div>
    <SectionTitle icon="bx bx-grid-alt" title="Overview" color="#556ee6" />
    <Row>
      <Col md={4}><InfoRow icon="bx bx-hash"              label="Request Number"   value={fmt(r.request_number)}    color="#556ee6" /></Col>
      <Col md={4}><InfoRow icon="bx bx-file-blank"        label="Contract Number"  value={fmt(r.contract_number)}   color="#0ab39c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-check-shield"      label="Status"           value={<StatusPill status={r.status} />} color="#0ab39c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-money"             label="Freight Payable By" value={fmt(r.freight_payable_by ? r.freight_payable_by.charAt(0).toUpperCase() + r.freight_payable_by.slice(1) : null)} color="#fd7e14" /></Col>
      <Col md={4}><InfoRow icon="bx bx-package"           label="Total Quantity"   value={r.total_quantity ? `${r.total_quantity} ${r.quantity_unit || ""}`.trim() : null} color="#f1b44c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-calendar-plus"     label="Created At"       value={fmt(fmtDateTime(r.created_at))} color="#74788d" /></Col>
    </Row>
    {r.notes && (
      <div style={{ background: "#f8f9ff", border: "1px solid #556ee620", borderRadius: 8, padding: "12px 16px", marginTop: 4 }}>
        <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 4 }}>Notes</p>
        <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>{r.notes}</p>
      </div>
    )}
    {r.special_instructions && (
      <div style={{ background: "#fffdf0", border: "1px solid #f1b44c30", borderRadius: 8, padding: "12px 16px", marginTop: 10 }}>
        <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 4 }}>Special Instructions</p>
        <p style={{ margin: 0, fontSize: 13, color: "#374151" }}>{r.special_instructions}</p>
      </div>
    )}
    <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
      <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>
        <i className="bx bx-bus" style={{ marginRight: 5 }} />{r.transporters_invited || r.transporter_count || 0} Transporters Invited
      </div>
      <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>
        <i className="bx bx-file" style={{ marginRight: 5 }} />{r.proposals_received || r.proposal_count || 0} Proposals Received
      </div>
    </div>
  </div>
)

/* ─── Section: Route & Schedule ─────────────────────────────────────────── */
const RouteSection = ({ r }) => (
  <div>
    <SectionTitle icon="bx bx-map-alt" title="Route & Schedule" color="#fd7e14" />
    {/* Route visual */}
    <div style={{ background: "linear-gradient(135deg,#f8f9ff,#f0f4ff)", border: "1px solid #e8ecff", borderRadius: 10, padding: "16px 20px", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Origin</p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#0ab39c", flexShrink: 0 }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36" }}>{r.origin || r.loading_point || r.source || "—"}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#9ca3af" }}>
          <div style={{ width: 24, height: 1, background: "#9ca3af" }} />
          <i className="bx bx-right-arrow-alt" style={{ fontSize: 20 }} />
          <div style={{ width: 24, height: 1, background: "#9ca3af" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
          <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Destination</p>
          <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end", marginTop: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36" }}>{r.destination || r.unloading_point || r.dest || "—"}</span>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#f46a6a", flexShrink: 0 }} />
          </div>
        </div>
      </div>
    </div>
    <Row>
      <Col md={4}><InfoRow icon="bx bx-calendar-event"  label="Loading Date"        value={fmt(fmtDate(r.loading_date))}       color="#556ee6" /></Col>
      <Col md={4}><InfoRow icon="bx bx-time"             label="Loading Time"        value={fmt(r.loading_time)}                color="#0ab39c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-bus"              label="Vehicle Type"        value={fmt(r.vehicle_type)}                color="#fd7e14" /></Col>
      <Col md={4}><InfoRow icon="bx bxs-truck"           label="No. of Trucks"       value={fmt(r.number_of_trucks)}            color="#f1b44c" /></Col>
      <Col md={4}><InfoRow icon="bx bx-layer"            label="Material Type"       value={fmt(r.material_type)}               color="#74788d" /></Col>
      <Col md={4}><InfoRow icon="bx bx-shield-alt-2"     label="Insurance Required"  value={r.insurance_required !== undefined ? (r.insurance_required ? "Yes" : "No") : null} color="#0ab39c" /></Col>
    </Row>
  </div>
)

/* ─── Section: Commodity ─────────────────────────────────────────────────── */
const CommoditySection = ({ r }) => {
  const commodities = (() => {
    try {
      if (Array.isArray(r.commodity_details)) return r.commodity_details
      if (typeof r.commodity_details === "string") return JSON.parse(r.commodity_details)
    } catch {}
    return []
  })()
  return (
    <div>
      <SectionTitle icon="bx bx-package" title="Commodity Details" color="#0ab39c" />
      <Row style={{ marginBottom: 14 }}>
        <Col md={4}><InfoRow icon="bx bx-package"    label="Total Quantity"  value={r.total_quantity ? `${r.total_quantity} ${r.quantity_unit || ""}`.trim() : null} color="#0ab39c" /></Col>
        <Col md={4}><InfoRow icon="bx bx-layer"      label="Commodity"       value={fmt(r.commodity_name || (commodities[0] && commodities[0].commodity_name))} color="#556ee6" /></Col>
        <Col md={4}><InfoRow icon="bx bx-box"        label="Packaging"       value={fmt(r.packaging_type || r.packing_type)}  color="#fd7e14" /></Col>
      </Row>
      {commodities.length > 0 && (
        <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8f9ff" }}>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Commodity</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Variety</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Quantity</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Unit</th>
              </tr>
            </thead>
            <tbody>
              {commodities.map((c, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafbff" }}>
                  <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}>{c.commodity_name || "—"}</td>
                  <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>{c.variety || c.variety_name || "—"}</td>
                  <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", textAlign: "right", fontWeight: 600 }}>{c.quantity || 0}</td>
                  <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>{c.quantity_unit || "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: "#f0f4ff" }}>
                <td colSpan={2} style={{ padding: "10px 14px", fontWeight: 700, color: "#374151" }}>Total</td>
                <td style={{ padding: "10px 14px", fontWeight: 800, color: "#556ee6", textAlign: "right" }}>{r.total_quantity || 0}</td>
                <td style={{ padding: "10px 14px", fontWeight: 700, color: "#556ee6" }}>{r.quantity_unit || ""}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}

/* ─── Section: Transporters ──────────────────────────────────────────────── */
const TRANSPORTER_STATUS = {
  invited:            { color: "#556ee6", bg: "#eef0fb",  label: "Invited" },
  proposal_submitted: { color: "#f1b44c", bg: "#fdf6e3",  label: "Proposal Submitted" },
  accepted:           { color: "#0ab39c", bg: "#e6f9f6",  label: "Accepted" },
  rejected:           { color: "#f46a6a", bg: "#fff0f0",  label: "Rejected" },
}
const TransportersSection = ({ r }) => {
  const transporters = r.transporters || []
  return (
    <div>
      <SectionTitle icon="bx bxs-truck" title="Invited Transporters" color="#f1b44c" />
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>
          {r.transporters_invited || r.transporter_count || transporters.length} Invited
        </div>
        <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>
          {r.proposals_received || r.proposal_count || 0} Proposals
        </div>
      </div>
      {transporters.length > 0 ? (
        <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8f9ff" }}>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Company Name</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Code</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Status</th>
                <th style={{ padding: "10px 14px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Invited At</th>
              </tr>
            </thead>
            <tbody>
              {transporters.map((t, i) => {
                const sc = TRANSPORTER_STATUS[t.status] || { color: "#74788d", bg: "#f3f4f8", label: t.status || "Unknown" }
                return (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fafbff" }}>
                    <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", fontWeight: 500 }}>{t.company_name || t.party_name || "—"}</td>
                    <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>{t.company_code || "—"}</td>
                    <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0" }}>
                      <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}30`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>{sc.label}</span>
                    </td>
                    <td style={{ padding: "9px 14px", borderBottom: "1px solid #f0f0f0", color: "#6b7280", fontSize: 12 }}>
                      {t.invited_at ? new Date(t.invited_at).toLocaleString("en-IN") : "—"}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "40px 20px", background: "#f8f9ff", borderRadius: 10, border: "1px dashed #e0e4ff" }}>
          <i className="bx bxs-truck" style={{ fontSize: 36, color: "#d1d5db", display: "block", marginBottom: 8 }} />
          <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>No transporters invited yet</p>
        </div>
      )}
    </div>
  )
}

/* ─── Section: Proposals ────────────────────────────────────────────────── */
const PROPOSAL_STATUS_CFG = {
  submitted:  { color: "#556ee6", bg: "#eef0fb",  label: "Submitted" },
  accepted:   { color: "#0ab39c", bg: "#e6f9f6",  label: "Accepted" },
  rejected:   { color: "#f46a6a", bg: "#fff0f0",  label: "Rejected" },
  countered:  { color: "#f1b44c", bg: "#fdf6e3",  label: "Countered" },
  withdrawn:  { color: "#74788d", bg: "#f3f4f8",  label: "Withdrawn" },
}

const ProposalsSection = ({ r, proposals, proposalsLoading, onAccept, onReject, onCounter }) => {
  const flatProposals = useMemo(() => {
    if (!proposals || !Array.isArray(proposals)) return []
    // Handle grouped structure: [{transporter, proposals:[]}] OR flat array
    if (proposals[0] && proposals[0].proposals) {
      return proposals.flatMap(group =>
        (group.proposals || []).map(p => ({ ...p, transporter: group.transporter }))
      )
    }
    return proposals
  }, [proposals])

  const lowestRateProposal = flatProposals.length
    ? flatProposals.reduce((minP, p) => {
        const cur = parseFloat(p.transport_rate)
        const min = parseFloat(minP.transport_rate)
        if (isNaN(cur)) return minP
        if (isNaN(min)) return p
        return cur < min ? p : minP
      }, flatProposals[0])
    : null
  const lowestRate = lowestRateProposal ? parseFloat(lowestRateProposal.transport_rate) || 0 : null

  if (proposalsLoading) {
    return (
      <div>
        <SectionTitle icon="bx bx-file-blank" title="Proposals" color="#556ee6" />
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <Spinner style={{ width: 36, height: 36, color: "#556ee6" }} />
          <p style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>Loading proposals...</p>
        </div>
      </div>
    )
  }

  if (!flatProposals.length) {
    return (
      <div>
        <SectionTitle icon="bx bx-file-blank" title="Proposals" color="#556ee6" />
        <div style={{ textAlign: "center", padding: "40px 20px", background: "#f8f9ff", borderRadius: 10, border: "1px dashed #e0e4ff" }}>
          <i className="bx bx-file-blank" style={{ fontSize: 40, color: "#d1d5db", display: "block", marginBottom: 10 }} />
          <p style={{ color: "#6b7280", fontWeight: 600, fontSize: 14, margin: 0 }}>No proposals received yet</p>
          <p style={{ color: "#9ca3af", fontSize: 12, margin: "4px 0 0" }}>Transporters will submit proposals after the request is sent.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <SectionTitle icon="bx bx-file-blank" title="Proposals" color="#556ee6" />

      {/* Stats pills */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ background: "#eef0fb", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#556ee6" }}>
          {flatProposals.length} Total
        </div>
        <div style={{ background: "#e6f9f6", border: "1px solid #0ab39c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#0ab39c" }}>
          {flatProposals.filter(p => p.status === "submitted").length} Pending Review
        </div>
        {lowestRate !== null && (
          <div style={{ background: "#fdf6e3", border: "1px solid #f1b44c30", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#f1b44c" }}>
            Best: ₹{lowestRate.toLocaleString("en-IN")} / {lowestRateProposal?.rate_unit || r.quantity_unit || "unit"}
          </div>
        )}
      </div>

      {/* Proposals table */}
      <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8f9ff" }}>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Transporter</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Rate</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Total Cost</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Advance</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Status</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {flatProposals.map((p, i) => {
              const isBest = lowestRate !== null && parseFloat(p.transport_rate) === lowestRate
              const sc = PROPOSAL_STATUS_CFG[p.status] || { color: "#74788d", bg: "#f3f4f8", label: p.status }
              const totalCost = parseFloat(p.total_freight_cost)
              const fallbackTotalCost = (parseFloat(p.transport_rate) || 0) * (parseFloat(r.total_quantity) || 0)
              const shownTotalCost = !isNaN(totalCost) ? totalCost : fallbackTotalCost
              const advanceAmt = parseFloat(p.advance_amount)
              const fallbackAdvanceAmt = (shownTotalCost * (parseFloat(p.advance_percentage) || 0)) / 100
              const shownAdvanceAmt = !isNaN(advanceAmt) ? advanceAmt : fallbackAdvanceAmt
              const rateUnit = p.rate_unit || r.quantity_unit || "unit"
              return (
                <tr key={p.id || i} style={{ background: isBest ? "#f0fdf9" : i % 2 === 0 ? "#fff" : "#fafbff" }}>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                    <p style={{ margin: 0, fontWeight: 600, color: "#374151" }}>
                      {p.transporter?.company_name || p.transporter_name || p.company_name || "—"}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                      {p.transporter?.company_code || p.company_code || ""}
                    </p>
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "right" }}>
                    <span style={{ fontWeight: 800, color: isBest ? "#0ab39c" : "#556ee6", fontSize: 14 }}>
                      ₹{parseFloat(p.transport_rate || 0).toLocaleString("en-IN")}
                    </span>
                    {isBest && <i className="bx bxs-star" style={{ color: "#f1b44c", fontSize: 12, marginLeft: 4 }} />}
                    <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>/{rateUnit}</p>
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "right", fontWeight: 700, color: "#374151" }}>
                    ₹{parseFloat(shownTotalCost || 0).toLocaleString("en-IN")}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                    <span style={{ fontWeight: 600, color: "#556ee6" }}>{parseFloat(p.advance_percentage || 0).toFixed(2)}%</span>
                    <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>₹{parseFloat(shownAdvanceAmt || 0).toLocaleString("en-IN")}</p>
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                    <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      {sc.label}
                    </span>
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                    {p.status === "submitted" ? (
                      <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
                        <button type="button" onClick={() => onAccept(p)}
                          style={{ background: "#0ab39c", color: "#fff", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          <i className="bx bx-check" /> Accept
                        </button>
                        <button type="button" onClick={() => onCounter(p)}
                          style={{ background: "#556ee6", color: "#fff", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          <i className="bx bx-refresh" /> Counter
                        </button>
                        <button type="button" onClick={() => onReject(p)}
                          style={{ background: "#f46a6a", color: "#fff", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          <i className="bx bx-x" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: "#9ca3af" }}>—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ─── Section: Truck Nomination ─────────────────────────────────────────── */
const NOMINATION_STATUS_CFG = {
  nominated:  { color: "#0ab39c", bg: "#e6f9f6", label: "Nominated" },
  cancelled:  { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
  on_route:   { color: "#556ee6", bg: "#eef0fb", label: "On Route" },
  delivered:  { color: "#2c3e50", bg: "#f0f2f5", label: "Delivered" },
}

const TruckNominationSection = ({ nomination, nominationLoading }) => {
  const payload = nomination?.data?.data || nomination?.data || nomination || null
  const nominations = Array.isArray(payload?.nominations)
    ? payload.nominations
    : Array.isArray(payload)
      ? payload
      : payload?.nomination
        ? [payload.nomination]
        : payload && (payload.id || payload.truck_number)
          ? [payload]
          : []

  const getNominatedAt = item => item?.nominated_at || item?.created_at || item?.createdAt

  const n = nominations[0] || null

  if (nominationLoading) {
    return (
      <div>
        <SectionTitle icon="bx bx-car" title="Truck Nomination" color="#0ab39c" />
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <Spinner style={{ width: 36, height: 36, color: "#0ab39c" }} />
          <p style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>Loading truck nominations...</p>
        </div>
      </div>
    )
  }
  if (!nominations.length) {
    return (
      <div>
        <SectionTitle icon="bx bx-car" title="Truck Nomination" color="#0ab39c" />
        <div style={{ textAlign: "center", padding: "40px 20px", background: "#fff9f0", borderRadius: 10, border: "1px dashed #f1b44c50" }}>
          <i className="bx bxs-truck" style={{ fontSize: 40, color: "#f1b44c", display: "block", marginBottom: 10 }} />
          <p style={{ color: "#6b7280", fontWeight: 600, fontSize: 14, margin: 0 }}>No truck nominated yet</p>
          <p style={{ color: "#9ca3af", fontSize: 12, margin: "4px 0 0" }}>Waiting for the transporter to nominate a truck.</p>
        </div>
      </div>
    )
  }

  const statusKey = (n.status || "").toLowerCase().replace(" ", "_")
  const sc = NOMINATION_STATUS_CFG[statusKey] || { color: "#0ab39c", bg: "#e6f9f6", label: n.status || "Nominated" }

  return (
    <div>
      <SectionTitle icon="bx bx-car" title="Truck Nomination" color="#0ab39c" />

      {/* Nominations list */}
      <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8f9ff" }}>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Truck No.</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Driver</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Driver Phone</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "right" }}>Capacity</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Proposal</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Nominated At</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {nominations.map((item, index) => {
              const itemStatusKey = (item.status || "").toLowerCase().replace(" ", "_")
              const itemStatus = NOMINATION_STATUS_CFG[itemStatusKey] || { color: "#0ab39c", bg: "#e6f9f6", label: item.status || "Nominated" }
              const capacity = item.loading_capacity || item.truck_capacity
              const driverPhone = item.driver_phone || item.driver?.mobile
              return (
                <tr key={item.id || index} style={{ background: index % 2 === 0 ? "#fff" : "#fafbff" }}>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: 700, letterSpacing: 1 }}>
                    {item.truck_number || item.truck?.truckNumber || "—"}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>{item.driver_name || item.driver?.name || "—"}</p>
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>
                    {driverPhone ? <a href={`tel:${driverPhone}`} style={{ color: "#556ee6", fontWeight: 600 }}>{driverPhone}</a> : "—"}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "right", fontWeight: 600 }}>
                    {capacity ? parseFloat(capacity).toLocaleString("en-IN") : "—"}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                    {item.proposal?.proposal_number || "—"}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280", fontSize: 12 }}>
                    {fmtDateTime(getNominatedAt(item))}
                  </td>
                  <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                    <span style={{ background: itemStatus.bg, color: itemStatus.color, border: `1px solid ${itemStatus.color}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                      {itemStatus.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Status banner */}
      <div style={{ background: sc.bg, border: `1px solid ${sc.color}30`, borderRadius: 8, padding: "10px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <i className="bx bx-check-circle" style={{ fontSize: 20, color: sc.color }} />
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: sc.color, textTransform: "capitalize" }}>{sc.label}</p>
          {getNominatedAt(n) && <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>Nominated on {fmtDateTime(getNominatedAt(n))}</p>}
        </div>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#9ca3af" }}>
          {nominations.length} {nominations.length === 1 ? "Nomination" : "Nominations"}
        </span>
      </div>

      {nominations.map((item, index) => {
        const truckNo = item.truck_number || item.truck?.truckNumber
        const driverName = item.driver_name || item.driver?.name
        const driverPhone = item.driver_phone || item.driver?.mobile
        const capacity = item.loading_capacity || item.truck_capacity
        const cardStatusKey = (item.status || "").toLowerCase().replace(" ", "_")
        const cardStatus = NOMINATION_STATUS_CFG[cardStatusKey] || { color: "#0ab39c", bg: "#e6f9f6", label: item.status || "Nominated" }

        return (
          <div key={item.id || `${truckNo || "truck"}_${index}`} style={{ border: "1px solid #e9ecef", borderTop: "3px solid #556ee6", borderRadius: 8, padding: "16px", marginBottom: 16, background: index % 2 === 0 ? "#fff" : "#fafbff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#2c3e50", display: "flex", alignItems: "center", gap: 6 }}>
                <i className="bx bxs-truck" style={{ color: "#0ab39c" }} />
                {truckNo || "Truck Number Not Available"}
              </p>
              <span style={{ background: cardStatus.bg, color: cardStatus.color, border: `1px solid ${cardStatus.color}30`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                {cardStatus.label}
              </span>
            </div>

            <Row>
              <Col md={6}>
                <InfoRow icon="bx bx-buildings" label="Transporter" value={fmt(item.truck?.company?.company_name || item.transporter?.company_name)} color="#0ab39c" />
                <InfoRow icon="bx bx-hash" label="Company Code" value={fmt(item.truck?.company?.company_code || item.transporter?.company_code)} color="#74788d" />
                <InfoRow icon="bx bx-wrench" label="Chassis No." value={fmt(item.truck?.chasisNumber)} color="#556ee6" />
                <InfoRow icon="bx bx-cog" label="Engine No." value={fmt(item.truck?.engineNumber)} color="#74788d" />
                <InfoRow icon="bx bx-git-branch" label="Capacity" value={capacity ? parseFloat(capacity).toLocaleString("en-IN") : null} color="#fd7e14" />
              </Col>
              <Col md={6}>
                <InfoRow icon="bx bx-user-circle" label="Driver Name" value={fmt(driverName)} color="#556ee6" />
                <InfoRow icon="bx bx-phone" label="Driver Phone" value={driverPhone ? <a href={`tel:${driverPhone}`} style={{ color: "#556ee6", fontWeight: 600 }}>{driverPhone}</a> : fmt(null)} color="#0ab39c" />
                <InfoRow icon="bx bx-id-card" label="License No." value={fmt(item.driver?.drivingLicenseNumber)} color="#74788d" />
                <InfoRow icon="bx bx-file-blank" label="Proposal" value={fmt(item.proposal?.proposal_number)} color="#f1b44c" />
                <InfoRow icon="bx bx-calendar" label="Nominated At" value={fmt(fmtDateTime(getNominatedAt(item)))} color="#74788d" />
              </Col>
            </Row>

            {item.proposal && (
              <div style={{ marginTop: 8, background: "#fffdf0", border: "1px solid #f1b44c30", borderRadius: 8, padding: "10px 12px" }}>
                <Row>
                  <Col md={4}><InfoRow icon="bx bx-money" label="Transport Rate" value={item.proposal.transport_rate ? `₹${parseFloat(item.proposal.transport_rate).toLocaleString("en-IN")}` : null} color="#fd7e14" /></Col>
                  <Col md={4}><InfoRow icon="bx bx-receipt" label="Total Freight" value={item.proposal.total_freight_cost ? `₹${parseFloat(item.proposal.total_freight_cost).toLocaleString("en-IN")}` : null} color="#556ee6" /></Col>
                  <Col md={4}><InfoRow icon="bx bx-check-circle" label="Proposal Status" value={fmt(item.proposal.status)} color="#0ab39c" /></Col>
                </Row>
              </div>
            )}

            {item.nominator && (
              <div style={{ marginTop: 8, background: "#f8f9ff", border: "1px solid #556ee620", borderRadius: 8, padding: "10px 12px" }}>
                <Row>
                  <Col md={6}><InfoRow icon="bx bx-user-check" label="Nominated By" value={fmt(item.nominator.name)} color="#74788d" /></Col>
                  <Col md={6}><InfoRow icon="bx bx-envelope" label="Nominator Email" value={item.nominator.email ? <a href={`mailto:${item.nominator.email}`} style={{ color: "#556ee6" }}>{item.nominator.email}</a> : fmt(null)} color="#74788d" /></Col>
                </Row>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ─── Section: Timeline ──────────────────────────────────────────────────── */
const TIMELINE_STEPS = [
  { key: null,               label: "Request Created",      icon: "bx bx-plus-circle",       color: "#556ee6", always: true },
  { key: "pending",          label: "Sent to Transporters", icon: "bx bx-send",               color: "#0ab39c" },
  { key: "proposal_received",label: "Proposals Received",   icon: "bx bx-file-blank",         color: "#f1b44c" },
  { key: "negotiating",      label: "Negotiating",          icon: "bx bx-conversation",       color: "#fd7e14" },
  { key: "accepted",         label: "Proposal Accepted",    icon: "bx bx-check-circle",       color: "#0ab39c" },
  { key: "completed",        label: "Completed",            icon: "bx bx-check-double",       color: "#2c3e50" },
  { key: "cancelled",        label: "Cancelled",            icon: "bx bx-x-circle",           color: "#f46a6a" },
]
const STATUS_ORDER = ["draft", "pending", "proposal_received", "negotiating", "accepted", "completed"]

const TimelineSection = ({ r }) => {
  const currentIdx = STATUS_ORDER.indexOf(r.status)
  return (
    <div>
      <SectionTitle icon="bx bx-time-five" title="Activity Timeline" color="#74788d" />
      <div style={{ position: "relative", paddingLeft: 36 }}>
        {/* vertical line */}
        <div style={{ position: "absolute", left: 15, top: 0, bottom: 0, width: 2, background: "#e9ecef" }} />
        {TIMELINE_STEPS.map((step, i) => {
          const isCancelled = r.status === "cancelled" && step.key === "cancelled"
          const isCompleted = step.always || STATUS_ORDER.indexOf(step.key) <= currentIdx || isCancelled
          if (!isCompleted && !step.always) {
            if (step.key === "cancelled" && r.status !== "cancelled") return null
            if (!isCancelled && step.key && STATUS_ORDER.indexOf(step.key) > currentIdx) return null
          }
          return (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", marginBottom: 20, position: "relative" }}>
              <div style={{ position: "absolute", left: -36, width: 30, height: 30, borderRadius: "50%", background: isCompleted ? step.color + "20" : "#f3f4f8", border: `2px solid ${isCompleted ? step.color : "#e9ecef"}`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1 }}>
                <i className={step.icon} style={{ fontSize: 13, color: isCompleted ? step.color : "#d1d5db" }} />
              </div>
              <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 8, padding: "10px 14px", flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: isCompleted ? "#374151" : "#9ca3af" }}>{step.label}</p>
                {step.always && r.created_at && (
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", marginTop: 2 }}>{fmtDateTime(r.created_at)}</p>
                )}
                {step.key === "pending" && r.status !== "draft" && (
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                    Sent to {r.transporters_invited || r.transporter_count || 0} transporter(s)
                  </p>
                )}
                {step.key === "proposal_received" && (r.proposals_received || r.proposal_count) > 0 && (
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                    {r.proposals_received || r.proposal_count} proposal(s) received
                  </p>
                )}
                {step.key === "cancelled" && r.cancellation_reason && (
                  <p style={{ margin: 0, fontSize: 11, color: "#f46a6a", marginTop: 2 }}>
                    Reason: {r.cancellation_reason}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Section: Bilty ────────────────────────────────────────────────────── */
const BiltySection = ({ bilties, biltyLoading, onDownload }) => {
  if (biltyLoading) {
    return (
      <div>
        <SectionTitle icon="bx bx-receipt" title="Bilty" color="#fd7e14" />
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <Spinner style={{ width: 36, height: 36, color: "#fd7e14" }} />
          <p style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>Loading bilties...</p>
        </div>
      </div>
    )
  }

  // Unwrap: could be array, { data: [] }, or single object
  const list = Array.isArray(bilties)
    ? bilties
    : Array.isArray(bilties?.data)
      ? bilties.data
      : (bilties ? [bilties] : [])

  if (!list.length) {
    return (
      <div>
        <SectionTitle icon="bx bx-receipt" title="Bilty" color="#fd7e14" />
        <div style={{ textAlign: "center", padding: "40px 20px", background: "#fff8f0", borderRadius: 10, border: "1px dashed #fd7e1460" }}>
          <i className="bx bx-receipt" style={{ fontSize: 40, color: "#d1d5db", display: "block", marginBottom: 10 }} />
          <p style={{ color: "#6b7280", fontWeight: 600, fontSize: 14, margin: 0 }}>No bilties found</p>
          <p style={{ color: "#9ca3af", fontSize: 12, margin: "4px 0 0" }}>Bilties will appear here once loadings are recorded against this contract.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <SectionTitle icon="bx bx-receipt" title="Bilty" color="#fd7e14" />
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <div style={{ background: "#fff3e0", border: "1px solid #fd7e1430", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#fd7e14" }}>
          {list.length} {list.length === 1 ? "Bilty" : "Bilties"}
        </div>
      </div>
      <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#fff8f0" }}>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Bilty No.</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Date</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Truck</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>Driver</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef" }}>From → To</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>Type</th>
              <th style={{ padding: "10px 12px", fontWeight: 700, color: "#374151", borderBottom: "1px solid #e9ecef", textAlign: "center" }}>PDF</th>
            </tr>
          </thead>
          <tbody>
            {list.map((b, i) => (
              <tr key={b.id || b.bilty_number || i} style={{ background: i % 2 === 0 ? "#fff" : "#fafbff" }}>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: 700, color: "#374151" }}>
                  {b.bilty_number || "—"}
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", color: "#6b7280" }}>
                  {b.bilty_date ? new Date(b.bilty_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                  <p style={{ margin: 0, fontWeight: 600, color: "#374151" }}>{b.truck_number || "—"}</p>
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                  <p style={{ margin: 0, color: "#374151" }}>{b.driver_name || "—"}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{b.driver_license_no || ""}</p>
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                  <p style={{ margin: 0, fontSize: 12 }}>
                    <span style={{ color: "#0ab39c", fontWeight: 600 }}>{b.origin || "—"}</span>
                    <span style={{ color: "#9ca3af", margin: "0 6px" }}>→</span>
                    <span style={{ color: "#f46a6a", fontWeight: 600 }}>{b.destination || "—"}</span>
                  </p>
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                  <span style={{ background: b.bilty_type === "online" ? "#e0f2ff" : "#f3f4f8", color: b.bilty_type === "online" ? "#0984e3" : "#74788d", border: "1px solid " + (b.bilty_type === "online" ? "#0984e330" : "#74788d30"), borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>
                    {b.bilty_type || "—"}
                  </span>
                </td>
                <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", textAlign: "center" }}>
                  {(b.loading_id || b.id) ? (
                    <button type="button" onClick={() => onDownload(b.loading_id || b.id)}
                      style={{ background: "#fd7e14", color: "#fff", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <i className="bx bx-download" /> PDF
                    </button>
                  ) : <span style={{ fontSize: 11, color: "#9ca3af" }}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ─── Main Modal ─────────────────────────────────────────────────────────── */
const RequestDetailsModal = ({ isOpen, toggle, request, loading, nomination, nominationLoading, proposals, proposalsLoading, onProposalAction, initialSection, bilties, biltyLoading, onDownloadBilty }) => {
  const [activeSection, setActiveSection] = useState(initialSection || "overview")
  const [selectedProposal, setSelectedProposal] = useState(null)
  const [showAccept, setShowAccept]   = useState(false)
  const [showReject, setShowReject]   = useState(false)
  const [showCounter, setShowCounter] = useState(false)

  // Sync initialSection when it changes (e.g. opening via Proposals button)
  React.useEffect(() => {
    if (isOpen && initialSection) setActiveSection(initialSection)
  }, [isOpen, initialSection])

  const r = request

  const handleAccept  = (p) => { setSelectedProposal(p); setShowAccept(true)  }
  const handleReject  = (p) => { setSelectedProposal(p); setShowReject(true)  }
  const handleCounter = (p) => { setSelectedProposal(p); setShowCounter(true) }

  const renderSection = () => {
    if (!r) return null
    switch (activeSection) {
      case "overview":     return <OverviewSection r={r} />
      case "route":        return <RouteSection r={r} />
      case "commodity":    return <CommoditySection r={r} />
      case "transporters": return <TransportersSection r={r} />
      case "proposals":    return <ProposalsSection r={r} proposals={proposals} proposalsLoading={proposalsLoading} onAccept={handleAccept} onReject={handleReject} onCounter={handleCounter} />
      case "trucks":       return <TruckNominationSection nomination={nomination} nominationLoading={nominationLoading} />
      case "bilty":        return <BiltySection bilties={bilties} biltyLoading={biltyLoading} onDownload={onDownloadBilty || (() => {})} />
      case "timeline":     return <TimelineSection r={r} />
      default:             return <OverviewSection r={r} />
    }
  }

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="xl" style={{ maxWidth: 1000 }}>
      <ModalBody style={{ padding: 0 }}>
        {/* ── Header ── */}
        <div style={{ background: "linear-gradient(135deg,#1a1f36,#2d3561)", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: "4px 4px 0 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bx bx-transfer-alt" style={{ fontSize: 22, color: "#fff" }} />
            </div>
            <div>
              <h5 style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: 16 }}>
                {loading ? "Loading..." : (r ? (r.request_number || ("REQ-" + r.id)) : "Transport Request")}
              </h5>
              {!loading && r && (
                <p style={{ margin: 0, color: "rgba(255,255,255,0.55)", fontSize: 12, marginTop: 2 }}>
                  {r.origin || r.loading_point || "—"} → {r.destination || r.unloading_point || "—"}
                </p>
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {!loading && r && <StatusPill status={r.status} />}
            <button onClick={toggle} type="button" style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <i className="bx bx-x" style={{ fontSize: 18, color: "#fff" }} />
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "70px 20px" }}>
            <Spinner style={{ width: 40, height: 40, color: "#556ee6" }} />
            <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading request details...</p>
          </div>
        ) : !r ? null : (
          <div style={{ display: "flex", minHeight: 480 }}>
            {/* ── Sidebar ── */}
            <div style={{ width: 190, flexShrink: 0, background: "#f8f9fc", borderRight: "1px solid #e9ecef", padding: "16px 0" }}>
              {SIDEBAR_ITEMS.map(item => {
                const active = activeSection === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 16px", border: "none", cursor: "pointer", textAlign: "left",
                      background: active ? "#fff" : "transparent",
                      borderRight: active ? "3px solid #556ee6" : "3px solid transparent",
                      color: active ? "#556ee6" : "#6b7280",
                      fontWeight: active ? 700 : 500,
                      fontSize: 13,
                    }}
                  >
                    <i className={item.icon} style={{ fontSize: 16, flexShrink: 0 }} />
                    {item.label}
                  </button>
                )
              })}
            </div>

            {/* ── Content ── */}
            <div style={{ flex: 1, overflowY: "auto", padding: "22px 24px", maxHeight: "75vh" }}>
              {renderSection()}
            </div>
          </div>
        )}
      </ModalBody>

      {/* Proposal action modals — mounted inside the main modal */}
      <AcceptProposalModal
        isOpen={showAccept}
        toggle={() => setShowAccept(false)}
        proposal={selectedProposal}
        request={r}
        onSuccess={() => { setShowAccept(false); onProposalAction && onProposalAction() }}
      />
      <RejectProposalModal
        isOpen={showReject}
        toggle={() => setShowReject(false)}
        proposal={selectedProposal}
        request={r}
        onSuccess={() => { setShowReject(false); onProposalAction && onProposalAction() }}
      />
      <CounterProposalModal
        isOpen={showCounter}
        toggle={() => setShowCounter(false)}
        proposal={selectedProposal}
        request={r}
        onSuccess={() => { setShowCounter(false); onProposalAction && onProposalAction() }}
      />
    </Modal>
  )
}

export default RequestDetailsModal
