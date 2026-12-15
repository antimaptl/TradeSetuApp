import React, { useEffect, useState, useRef, useMemo, useCallback } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Container, Spinner, Button,
  Modal, ModalHeader, ModalBody, ModalFooter, Input, Label,
} from "reactstrap"
import Breadcrumb from "components/Common/Breadcrumb"
import Swal from "sweetalert2"
import {
  getAmendRequests,
  respondAmendment,
  clearRespondState,
} from "store/ContractRequest/AmendRequests/actions"
import { getJwtCommodityDetail, getJwtAllContractAmendments } from "helpers/fakebackend_helper"
import { getAllContracts } from "store/Contract/allContracts/actions"

/* ═══════════════════════════════════════════════
   Constants & tiny pure helpers
═══════════════════════════════════════════════ */

const STATUS_CFG = {
  pending:  { color: "#f1b44c", bg: "#fff8e6", label: "Pending"  },
  approved: { color: "#0ab39c", bg: "#e6f9f6", label: "Approved" },
  accepted: { color: "#0ab39c", bg: "#e6f9f6", label: "Accepted" },
  rejected: { color: "#f46a6a", bg: "#fff0f0", label: "Rejected" },
}

/* Human-readable labels + icons for contract field names */
const FIELD_META = {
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
  seller_broker_id:                { icon: "mdi-account-network-outline", label: "Seller Broker"                },
  seller_broker_representative_id: { icon: "mdi-account-outline",         label: "Seller Broker Representative" },
  buyer_representative_id:         { icon: "mdi-account-outline",         label: "Buyer Representative"         },
  buyer_broker_id:                 { icon: "mdi-account-network-outline", label: "Buyer Broker"                 },
  buyer_broker_representative_id:  { icon: "mdi-account-outline",         label: "Buyer Broker Representative"  },
}

/* Safely JSON-parse a value — real API wraps strings in extra quotes */
const parseVal = v => {
  if (v === null || v === undefined) return null
  if (typeof v !== "string") return v
  try { return JSON.parse(v) } catch { return v }
}

/* Format a raw value for display */
const formatDisplayVal = raw => {
  const parsed = parseVal(raw)
  if (parsed === null || parsed === undefined) return "—"
  if (typeof parsed === "object") return JSON.stringify(parsed)
  /* try to render dates nicely */
  const s = String(parsed)
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    try {
      return new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    } catch { return s }
  }
  return s
}

const fmtDate = d => d
  ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  : "—"

const fmtDateTime = d => d
  ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
  : "—"

/* Deadline urgency */
const deadlineInfo = deadline => {
  if (!deadline) return null
  const ms = new Date(deadline) - Date.now()
  const hours = ms / 3_600_000
  if (hours < 0)  return { label: "Overdue",           color: "#f46a6a", icon: "mdi-clock-alert"          }
  if (hours < 6)  return { label: `${Math.floor(hours)}h left`, color: "#f46a6a", icon: "mdi-clock-alert-outline" }
  if (hours < 24) return { label: `${Math.floor(hours)}h left`, color: "#f1b44c", icon: "mdi-clock-outline"       }
  const days = Math.floor(hours / 24)
  return { label: `${days}d left`, color: "#0ab39c", icon: "mdi-clock-check-outline" }
}

/* ═══════════════════════════════════════════════
   Small reusable display components
═══════════════════════════════════════════════ */

const StatusPill = ({ status }) => {
  const cfg = STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: status || "Unknown" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: 11, border: `1px solid ${cfg.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  )
}

/* A single contract-field change row: before → after */
const ContractFieldRow = ({ field }) => {
  const meta = FIELD_META[field.field_name] || {
    icon: "mdi-pencil-outline",
    label: (field.field_name || "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
  }
  const oldDisplay = formatDisplayVal(field.old_value)
  const newDisplay = formatDisplayVal(field.new_value)
  const hasOld = field.old_value !== null && field.old_value !== undefined

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 0", borderBottom: "1px dashed #f3f4f8" }}>
      <div style={{ width: 28, height: 28, borderRadius: 6, background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <i className={`mdi ${meta.icon}`} style={{ fontSize: 14, color: "#556ee6" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px" }}>{meta.label}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 3 }}>
          {hasOld && (
            <>
              <span style={{ fontSize: 12, color: "#f46a6a", background: "#fff0f0", padding: "2px 8px", borderRadius: 5, textDecoration: "line-through" }}>{oldDisplay}</span>
              <i className="mdi mdi-arrow-right" style={{ fontSize: 12, color: "#9ca3af" }} />
            </>
          )}
          <span style={{ fontSize: 12, color: "#0ab39c", background: "#e6f9f6", padding: "2px 8px", borderRadius: 5, fontWeight: 600 }}>{newDisplay}</span>
        </div>
      </div>
    </div>
  )
}

/* A commodity change card (add / update / remove) */
const CommodityChangeCard = ({ field, detail, loadingDetail }) => {
  const type    = field.field_type
  const oldVal  = field.old_value
  const newVal  = field.new_value

  const typeCfg = {
    commodity_add:    { color: "#0ab39c", bg: "#f0fdf9", border: "#0ab39c25", label: "Added",   icon: "mdi-plus-circle-outline",  headerBg: "#0ab39c" },
    commodity_update: { color: "#f1b44c", bg: "#fffbf0", border: "#f1b44c25", label: "Updated", icon: "mdi-pencil-circle-outline", headerBg: "#f1b44c" },
    commodity_remove: { color: "#f46a6a", bg: "#fff8f8", border: "#f46a6a25", label: "Removed", icon: "mdi-minus-circle-outline",  headerBg: "#f46a6a" },
  }[type] || { color: "#556ee6", bg: "#f5f6ff", border: "#556ee625", label: type, icon: "mdi-package-variant", headerBg: "#556ee6" }

  /* For commodity_add: parse new_value JSON to get commodity info directly */
  let addedData = null
  if (type === "commodity_add" && newVal) {
    try { addedData = typeof newVal === "string" ? JSON.parse(newVal) : newVal } catch { addedData = null }
  }

  /* For commodity_remove: old_value already contains the full object — parse it directly, no endpoint needed */
  let removedData = null
  if (type === "commodity_remove" && oldVal) {
    try { removedData = typeof oldVal === "string" ? JSON.parse(oldVal) : oldVal } catch { removedData = null }
  }

  /* Use fetched detail when available (for updates/removes or adds with commodity_detail_id) */
  const displayDetail = detail || null

  /* Quality rebate schedule label resolver */
  const qrsLabel = (type, schedule) => {
    if (!type) return null
    if (type === "As is where is basis") return "As is where is basis"
    if (type === "manual") return schedule?.file_path ? `Document: ${schedule.file_path}` : "Manual document"
    if (type === "QualityAndRebateScheduleList") return schedule?.schedule_name || `Schedule #${schedule?.schedule_id || "—"}`
    return type
  }

  return (
    <div style={{ borderRadius: 10, border: `1.5px solid ${typeCfg.border}`, background: typeCfg.bg, overflow: "hidden", marginBottom: 10 }}>

      {/* Card header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", background: `${typeCfg.headerBg}12`, borderBottom: `1px solid ${typeCfg.border}` }}>
        <div style={{ width: 26, height: 26, borderRadius: 6, background: typeCfg.headerBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i className={`mdi ${typeCfg.icon}`} style={{ fontSize: 14, color: "#fff" }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: typeCfg.color, textTransform: "uppercase", letterSpacing: "0.3px" }}>
          Commodity {typeCfg.label}
        </span>
      </div>

      {/* Card body */}
      <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>

        {/* ── ADDED commodity: render from parsed new_value JSON ── */}
        {type === "commodity_add" && (
          addedData ? (
            <>
              {/* Commodity name row — prefer fetched detail names, fall back to IDs */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: `${typeCfg.headerBg}10`, borderRadius: 8, border: `1px solid ${typeCfg.border}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${typeCfg.headerBg}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <i className="mdi mdi-grain" style={{ fontSize: 15, color: typeCfg.color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#1a1f36", lineHeight: 1.3 }}>
                    {displayDetail?.commodity_name || `Commodity #${addedData.commodity_id || "—"}`}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    {[displayDetail?.subcategory_name || (addedData.commodity_subcategory_id ? `Sub #${addedData.commodity_subcategory_id}` : null),
                      displayDetail?.variety_name    || (addedData.commodity_variety_id     ? `Var #${addedData.commodity_variety_id}`     : null),
                    ].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                {loadingDetail && <Spinner size="sm" style={{ color: typeCfg.color, flexShrink: 0 }} />}
              </div>

              {/* Quantity + Price grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Quantity</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>
                    {addedData.quantity || displayDetail?.quantity || "—"}
                    {" "}
                    <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{addedData.quantity_unit || displayDetail?.quantity_unit || ""}</span>
                  </p>
                  {(addedData.quantity_tolerance || displayDetail?.quantity_tolerance) && (
                    <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", marginTop: 1 }}>Tolerance: {addedData.quantity_tolerance || displayDetail?.quantity_tolerance}%</p>
                  )}
                </div>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Price</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>
                    {addedData.price || displayDetail?.price || "—"}
                    {" "}
                    <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{addedData.price_unit || displayDetail?.price_unit || ""}</span>
                  </p>
                </div>
              </div>

              {/* Quality Rebate Schedule */}
              {(() => {
                const qrsType     = addedData.quality_rebate_schedule_type  || displayDetail?.quality_rebate_schedule_type
                const qrsSchedule = displayDetail?.quality_rebate_schedule || null
                const qrsId       = addedData.quality_rebate_schedule_id    || displayDetail?.quality_rebate_schedule_id
                const label       = qrsLabel(qrsType, qrsSchedule)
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
                            <thead>
                              <tr style={{ background: "#f8f9fa" }}>
                                <th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Description</th>
                                <th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Parameters Limit</th>
                                <th style={{ padding: "4px 8px", textAlign: "left", color: "#6b7280", fontWeight: 700 }}>Rebate Schedule</th>
                              </tr>
                            </thead>
                            <tbody>
                              {qrsSchedule.details.map((row, i) => (
                                <tr key={row.id || i} style={{ borderTop: "1px solid #f3f4f8" }}>
                                  <td style={{ padding: "4px 8px", color: "#374151" }}>{row.description || "—"}</td>
                                  <td style={{ padding: "4px 8px", color: "#374151" }}>{row.parameters_limit || "—"}</td>
                                  <td style={{ padding: "4px 8px", color: "#374151" }}>{row.rebate_schedule || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>No commodity data available.</p>
          )
        )}

        {/* ── REMOVED commodity: parse old_value JSON directly — no endpoint needed ── */}
        {type === "commodity_remove" && (
          removedData ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: `${typeCfg.headerBg}10`, borderRadius: 8, border: `1px solid ${typeCfg.border}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${typeCfg.headerBg}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <i className="mdi mdi-grain" style={{ fontSize: 15, color: typeCfg.color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#1a1f36", lineHeight: 1.3 }}>
                    {displayDetail?.commodity_name || `Commodity #${removedData.commodity_id || "—"}`}
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    {[displayDetail?.subcategory_name || (removedData.commodity_subcategory_id ? `Sub #${removedData.commodity_subcategory_id}` : null),
                      displayDetail?.variety_name    || (removedData.commodity_variety_id     ? `Var #${removedData.commodity_variety_id}`     : null),
                    ].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Quantity</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>
                    {removedData.quantity || "—"}{" "}
                    <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{removedData.quantity_unit || ""}</span>
                  </p>
                  {removedData.quantity_tolerance && (
                    <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", marginTop: 1 }}>Tolerance: {removedData.quantity_tolerance}%</p>
                  )}
                </div>
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Price</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1a1f36", marginTop: 2 }}>
                    {removedData.price || "—"}{" "}
                    <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 500 }}>{removedData.price_unit || ""}</span>
                  </p>
                </div>
              </div>
              {removedData.quality_rebate_schedule_type && (
                <div style={{ padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef", display: "flex", alignItems: "center", gap: 8 }}>
                  <i className="mdi mdi-clipboard-check-outline" style={{ fontSize: 14, color: typeCfg.color, flexShrink: 0 }} />
                  <div>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.4px" }}>Specification &amp; Rebate Schedule</p>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#1a1f36", marginTop: 2 }}>
                      {qrsLabel(removedData.quality_rebate_schedule_type, null)}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>No commodity data available.</p>
          )
        )}

        {/* ── UPDATED commodity: fetched detail header + old→new value ── */}
        {type === "commodity_update" && (
          <>
            {loadingDetail ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Spinner size="sm" style={{ color: typeCfg.color }} />
                <span style={{ fontSize: 12, color: "#9ca3af" }}>Loading commodity info…</span>
              </div>
            ) : displayDetail ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: `${typeCfg.headerBg}10`, borderRadius: 8, border: `1px solid ${typeCfg.border}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${typeCfg.headerBg}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <i className="mdi mdi-grain" style={{ fontSize: 15, color: typeCfg.color }} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#1a1f36", lineHeight: 1.3 }}>{displayDetail.commodity_name || "—"}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                    {[displayDetail.subcategory_name, displayDetail.variety_name].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
              </div>
            ) : null}
            {(oldVal != null || newVal != null) && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", background: "#fff", borderRadius: 7, border: "1px solid #e9ecef" }}>
                <i className="mdi mdi-pencil-outline" style={{ fontSize: 14, color: typeCfg.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.3px", minWidth: 72, flexShrink: 0 }}>Value</span>
                {oldVal != null ? (
                  <>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#f46a6a", background: "#fff0f0", padding: "2px 10px", borderRadius: 5, textDecoration: "line-through" }}>{oldVal}</span>
                    {newVal != null && (
                      <>
                        <i className="mdi mdi-arrow-right" style={{ fontSize: 12, color: "#9ca3af" }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#0ab39c", background: "#e6f9f6", padding: "2px 10px", borderRadius: 5 }}>{newVal}</span>
                      </>
                    )}
                  </>
                ) : (
                  <span style={{ fontSize: 13, fontWeight: 700, color: typeCfg.color, background: `${typeCfg.headerBg}18`, padding: "2px 10px", borderRadius: 5 }}>{newVal}</span>
                )}
              </div>
            )}
            {!loadingDetail && !displayDetail && oldVal == null && newVal == null && (
              <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>No details available.</p>
            )}
          </>
        )}

      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Respond modal (approve / reject with remarks)
═══════════════════════════════════════════════ */

const RespondModal = ({ isOpen, req, action, onClose, onSubmit, loading }) => {
  const [remarks, setRemarks] = useState("")
  const isApprove = action === "accepted"

  useEffect(() => { if (isOpen) setRemarks("") }, [isOpen])

  const canSubmit = true

  return (
    <Modal isOpen={isOpen} toggle={onClose} centered backdrop="static" size="md">
      <ModalHeader
        toggle={onClose}
        style={{
          background: isApprove
            ? "linear-gradient(135deg,#0ab39c,#02a58d)"
            : "linear-gradient(135deg,#f46a6a,#e85555)",
          border: "none", padding: "16px 24px",
        }}
      >
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>
          <i className={`mdi ${isApprove ? "mdi-check-circle-outline" : "mdi-close-circle-outline"} me-2`} />
          {isApprove ? "Approve" : "Reject"} Amendment Request
        </span>
      </ModalHeader>

      <ModalBody style={{ padding: "20px 24px" }}>
        {req && (
          <div style={{ background: "#f8f9fa", borderRadius: 8, padding: "12px 16px", marginBottom: 16, border: "1px solid #e9ecef" }}>
            <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>Contract · Amendment #{req.amendment_number}</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#1a1f36" }}>{req.contract_number}</p>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#9ca3af" }}>
              Requested &nbsp;·&nbsp; {fmtDateTime(req.requested_at)}
            </p>
          </div>
        )}

        <Label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px" }}>
          Remarks <span style={{ color: "#9ca3af", fontWeight: 400 }}>(optional)</span>
        </Label>
        <Input
          type="textarea"
          rows={4}
          placeholder={isApprove ? "Add a note (e.g. approved as requested)" : "State the reason for rejection…"}
          value={remarks}
          onChange={e => setRemarks(e.target.value)}
          style={{ fontSize: 13, borderRadius: 8, border: "1px solid #e9ecef", resize: "vertical" }}
        />

      </ModalBody>

      <ModalFooter style={{ borderTop: "1px solid #e9ecef", padding: "12px 24px", gap: 8 }}>
        <Button color="secondary" outline onClick={onClose} disabled={loading}>Cancel</Button>
        <Button
          disabled={!canSubmit || loading}
          onClick={() => onSubmit(remarks)}
          style={{
            background: isApprove
              ? "linear-gradient(135deg,#0ab39c,#02a58d)"
              : "linear-gradient(135deg,#f46a6a,#e85555)",
            border: "none", fontWeight: 700, minWidth: 130,
          }}
        >
          {loading
            ? <><Spinner size="sm" className="me-1" />Submitting…</>
            : <><i className={`mdi ${isApprove ? "mdi-check" : "mdi-close"} me-1`} />{isApprove ? "Approve" : "Reject"}</>}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

/* ═══════════════════════════════════════════════
   All-fields view — shows every amendable field,
   highlighting changed ones with old→new diff
═══════════════════════════════════════════════ */

const AllContractFieldsView = ({ contractData, changedMap, loadingContract, commodityFields, section = "all" }) => {
  if (loadingContract) return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 14px" }}>
      <Spinner size="sm" style={{ color: "#556ee6" }} />
      <span style={{ fontSize: 12, color: "#9ca3af" }}>Loading contract data…</span>
    </div>
  )

  const toLabel = fieldName => {
    const meta = FIELD_META[fieldName]
    if (meta?.label) return meta.label
    return String(fieldName || "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase())
  }

  const allPrimitiveKeys = Object.keys(contractData || {}).filter(k => {
    const v = contractData?.[k]
    if (Array.isArray(v)) return false
    if (v && typeof v === "object") return false
    return true
  })

  const groupedFieldSets = [
    {
      title: "Basic Information",
      keys: ["contract_number", "status", "entity_name", "incoterm", "transportation_by", "broker_for", "created_at", "updated_at"],
    },
    {
      title: "Parties Information",
      keys: [
        "seller_name", "seller_representative_name", "seller_broker_name", "seller_broker_representative_name", "seller_brokerage_amount", "seller_brokerage_amount_unit",
        "buyer_name", "buyer_representative_name", "buyer_broker_name", "buyer_broker_representative_name", "buyer_brokerage_amount", "buyer_brokerage_amount_unit",
      ],
    },
    {
      title: "Delivery Information",
      keys: ["origin", "destination", "delivery_basis", "delivery_period_from", "delivery_period_to", "quantity_quality_final_at"],
    },
    {
      title: "Commercial Terms",
      keys: ["payment_term", "others_terms"],
    },
  ]

  const groupedKnownKeys = groupedFieldSets.flatMap(g => g.keys)
  const remainingContractKeys = allPrimitiveKeys.filter(k => !groupedKnownKeys.includes(k))
  const extraChangedFieldNames = Object.keys(changedMap || {}).filter(name => !allPrimitiveKeys.includes(name))

  const renderFieldCard = fieldName => {
    const changed = changedMap[fieldName]
    const currentVal = contractData ? formatDisplayVal(contractData[fieldName]) : "—"
    const oldVal = changed ? formatDisplayVal(changed.old_value) : null
    const newVal = changed ? formatDisplayVal(changed.new_value) : currentVal

    return (
      <div
        key={fieldName}
        style={{
          background: changed ? "#fff8e6" : "#fff",
          border: changed ? "1.5px solid #f1b44c55" : "1px solid #e9ecef",
          borderLeft: changed ? "4px solid #f1b44c" : "1px solid #e9ecef",
          borderRadius: 8,
          padding: "10px 12px",
          minHeight: 90,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
          <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px" }}>{toLabel(fieldName)}</p>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: changed ? "#f1b44c" : "#9ca3af",
              background: changed ? "#fff3d6" : "#f3f4f8",
              border: `1px solid ${changed ? "#f1b44c40" : "#e9ecef"}`,
              borderRadius: 10,
              padding: "1px 7px",
              flexShrink: 0,
            }}
          >
            {changed ? "Amended" : "Current"}
          </span>
        </div>

        {changed ? (
          <div>
            <p style={{ margin: "0 0 4px", fontSize: 11, color: "#9ca3af" }}>
              <span style={{ textDecoration: "line-through" }}>{oldVal || "—"}</span>
            </p>
            <p style={{ margin: 0, fontSize: 13, color: "#1a1f36", fontWeight: 700 }}>
              <i className="mdi mdi-arrow-right me-1" style={{ color: "#f1b44c" }} />
              {newVal || "—"}
            </p>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: "#374151", fontWeight: 600 }}>{currentVal || "—"}</p>
        )}
      </div>
    )
  }

  /* Build a map of commodity_detail_id → amendment type for highlighting */
  const commodityChangeMap = {}
  ;(commodityFields || []).forEach(f => {
    let id = f.commodity_detail_id
    if (!id && f.field_type === "commodity_remove" && f.old_value) {
      try { id = (typeof f.old_value === "string" ? JSON.parse(f.old_value) : f.old_value)?.id || null } catch { id = null }
    }
    if (id) commodityChangeMap[id] = f.field_type
  })

  const currentCommodities = contractData?.commodityDetails || contractData?.commodity_details || []

  const visibleGroups = groupedFieldSets.filter(group => {
    if (section === "all") return true
    if (section === "basic") return group.title === "Basic Information"
    if (section === "parties") return group.title === "Parties Information"
    if (section === "delivery") return group.title === "Delivery Information"
    return false
  })

  const showAdditional = section === "all"
  const showCommodities = section === "all" || section === "commodity"

  return (
    <div>
      {/* ── Full Contract Information grouped like contract detail ── */}
      {visibleGroups.map(group => {
        const keysToRender = group.keys.filter(k => allPrimitiveKeys.includes(k) || changedMap?.[k])
        if (keysToRender.length === 0) return null
        return (
          <div key={group.title} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e9ecef", padding: "12px 14px", marginBottom: 12 }}>
            <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>{group.title}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
              {keysToRender.map(renderFieldCard)}
            </div>
          </div>
        )
      })}

      {showAdditional && (remainingContractKeys.length > 0 || extraChangedFieldNames.length > 0) && (
        <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e9ecef", padding: "12px 14px", marginBottom: 12 }}>
          <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>Additional Contract Fields</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
            {remainingContractKeys.map(renderFieldCard)}
            {extraChangedFieldNames.map(renderFieldCard)}
          </div>
        </div>
      )}

      {/* ── Commodities section ── */}
      {showCommodities && (
      <div>
        <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: "#1a1f36", display: "flex", alignItems: "center", gap: 6 }}>
          <i className="mdi mdi-package-variant" style={{ color: "#f1b44c" }} />
          Commodities
          <span style={{ fontSize: 11, background: "#f3f4f8", color: "#6b7280", borderRadius: 10, padding: "1px 7px" }}>
            {currentCommodities.length}
          </span>
        </p>

        {!contractData ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", background: "#fff", borderRadius: 8, border: "1px solid #e9ecef" }}>
            <Spinner size="sm" style={{ color: "#f1b44c" }} />
            <span style={{ fontSize: 12, color: "#9ca3af" }}>Loading commodities…</span>
          </div>
        ) : currentCommodities.length === 0 ? (
          <div style={{ padding: "12px 14px", background: "#fff", borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12, color: "#9ca3af", textAlign: "center" }}>
            No commodities on this contract.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {currentCommodities.map((detail, idx) => {
              const changeType = commodityChangeMap[detail.id]
              const isUpdated = changeType === "commodity_update"
              const isRemoved = changeType === "commodity_remove"
              const accentColor = isRemoved ? "#f46a6a" : isUpdated ? "#f1b44c" : "#0ab39c"
              const accentBg    = isRemoved ? "#fff0f0"  : isUpdated ? "#fff8e6"  : "#f0fdf9"
              const badgeLabel  = isRemoved ? "Being Removed" : isUpdated ? "Being Updated" : "Unchanged"
              const badgeIcon   = isRemoved ? "mdi-minus-circle-outline" : isUpdated ? "mdi-pencil-circle-outline" : "mdi-check-circle-outline"

              return (
                <div key={detail.id || idx} style={{ background: accentBg, border: `1.5px solid ${accentColor}20`, borderLeft: `4px solid ${accentColor}`, borderRadius: 8, padding: "10px 14px" }}>
                  {/* Header row */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 26, height: 26, borderRadius: 6, background: `${accentColor}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="mdi mdi-grain" style={{ fontSize: 14, color: accentColor }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#1a1f36" }}>{detail.commodity_name || `Commodity #${idx + 1}`}</p>
                        <p style={{ margin: 0, fontSize: 11, color: "#6b7280" }}>
                          {[detail.commodity_subcategory_name, detail.commodity_variety_name].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </div>
                    </div>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, color: accentColor, background: `${accentColor}15`, padding: "2px 9px", borderRadius: 10, border: `1px solid ${accentColor}30` }}>
                      <i className={`mdi ${badgeIcon}`} style={{ fontSize: 11 }} />{badgeLabel}
                    </span>
                  </div>
                  {/* Detail grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    <div style={{ background: "#fff", borderRadius: 6, padding: "5px 10px", border: "1px solid #e9ecef" }}>
                      <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 700, textTransform: "uppercase" }}>Price</p>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>
                        {detail.price ? `₹${detail.price}` : "—"}
                        {detail.price_unit ? <span style={{ fontSize: 10, color: "#6b7280", fontWeight: 400 }}> /{detail.price_unit}</span> : null}
                      </p>
                    </div>
                    <div style={{ background: "#fff", borderRadius: 6, padding: "5px 10px", border: "1px solid #e9ecef" }}>
                      <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 700, textTransform: "uppercase" }}>Quantity</p>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>
                        {detail.quantity || "—"}
                        {detail.quantity_unit ? <span style={{ fontSize: 10, color: "#6b7280", fontWeight: 400 }}> {detail.quantity_unit}</span> : null}
                      </p>
                    </div>
                    <div style={{ background: "#fff", borderRadius: 6, padding: "5px 10px", border: "1px solid #e9ecef" }}>
                      <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 700, textTransform: "uppercase" }}>Tolerance</p>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>
                        {detail.quantity_tolerance != null ? `${detail.quantity_tolerance}%` : "—"}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Detail modal — full amendment breakdown
═══════════════════════════════════════════════ */

const DetailModal = ({ isOpen, req, onClose, onApprove, onReject }) => {
  const [commodityDetails, setCommodityDetails] = useState({})  // { [commodity_detail_id]: data }
  const [activeSection, setActiveSection] = useState("all")
  const fetchingRef = useRef(new Set())
  const dispatch = useDispatch()
  const { contracts: allContracts, loading: loadingContract } = useSelector(state => state.AllContracts)

  /* Resolve full contract from Redux store */
  const contractData = useMemo(() => {
    if (!req?.contract_number || !allContracts?.length) return null
    return allContracts.find(c => c.contract_number === req.contract_number) || null
  }, [allContracts, req?.contract_number])

  /* Ensure contracts are loaded when modal opens */
  useEffect(() => {
    if (isOpen && (!allContracts || allContracts.length === 0) && !loadingContract) {
      dispatch(getAllContracts())
    }
  }, [isOpen]) // eslint-disable-line

  /* Fetch commodity details when modal opens */
  useEffect(() => {
    if (!isOpen || !req) return
    ;(req.fields || []).forEach(async f => {
      /* For removes: id is embedded inside old_value JSON since commodity_detail_id is null */
      let id = f.commodity_detail_id
      if (!id && f.field_type === "commodity_remove" && f.old_value) {
        try { id = (typeof f.old_value === "string" ? JSON.parse(f.old_value) : f.old_value)?.id || null } catch { id = null }
      }
      if (!id || commodityDetails[id] || fetchingRef.current.has(id)) return
      fetchingRef.current.add(id)
      try {
        const res = await getJwtCommodityDetail(id)
        if (res?.data) setCommodityDetails(prev => ({ ...prev, [id]: res.data }))
      } catch { /* silent */ }
      finally { fetchingRef.current.delete(id) }
    })
  }, [isOpen, req]) // eslint-disable-line

  /* Reset on close */
  useEffect(() => {
    if (!isOpen) {
      setCommodityDetails({})
      fetchingRef.current = new Set()
      setActiveSection("all")
    }
  }, [isOpen])

  if (!req) return null

  const fields          = req.fields || []
  const contractFields  = fields.filter(f => f.field_type === "contract_field")
  const commodityFields = fields.filter(f => f.field_type?.startsWith("commodity_"))
  const actionNeeded    = req.action_needed === true
  const myStatus        = req.my_status?.toLowerCase() || "pending"

  /* Map of field_name → field record for the "show all" view */
  const changedFieldsMap = {}
  contractFields.forEach(f => { changedFieldsMap[f.field_name] = f })

  const PartyStatus = ({ label, status }) => {
    const cfg = STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: status || "—" }
    return (
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: "0 0 3px", fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>{label}</p>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 10px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: 11, border: `1px solid ${cfg.color}30` }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: cfg.color }} />{cfg.label}
        </span>
      </div>
    )
  }

  const dl = deadlineInfo(req.approval_deadline)
  const sidebarItems = [
    { id: "all", label: "All", icon: "bx bx-grid-alt" },
    { id: "basic", label: "Basic Info", icon: "bx bx-info-circle" },
    { id: "parties", label: "Parties Info", icon: "bx bx-group" },
    { id: "delivery", label: "Delivery Info", icon: "bx bx-map-alt" },
    { id: "commodity", label: "Commodity Details", icon: "bx bx-package" },
  ]

  return (
    <Modal isOpen={isOpen} toggle={onClose} size="xl" backdrop="static" scrollable>
      <ModalHeader
        toggle={onClose}
        style={{ background: "linear-gradient(135deg,#f1b44c,#f9c96e)", border: "none", padding: "16px 24px" }}
      >
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>
          <i className="mdi mdi-file-edit-outline me-2" />
          Amendment #{req.amendment_number} — {req.contract_number}
        </span>
      </ModalHeader>

      <ModalBody style={{ padding: "20px 24px" }}>

        {/* Meta header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>Requested at:</span>
              <span style={{ fontSize: 12, color: "#9ca3af" }}>{fmtDateTime(req.requested_at)}</span>
            </div>
            {dl && (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <i className={`mdi ${dl.icon}`} style={{ color: dl.color, fontSize: 14 }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: dl.color }}>Deadline: {fmtDateTime(req.approval_deadline)}</span>
                <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 10, background: `${dl.color}15`, color: dl.color, fontWeight: 700 }}>{dl.label}</span>
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <PartyStatus label="Seller" status={req.seller_status} />
            <PartyStatus label="Buyer"  status={req.buyer_status} />
          </div>
        </div>

        {/* Role + changes count banner */}
        <div style={{ background: "#f8f9fa", borderRadius: 10, padding: "10px 16px", marginBottom: 18, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", border: "1px solid #e9ecef" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <i className="mdi mdi-account-circle-outline" style={{ color: "#556ee6", fontSize: 16 }} />
            <span style={{ fontSize: 12, color: "#6b7280" }}>Your role:</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", textTransform: "capitalize" }}>{req.my_role || "—"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <i className="mdi mdi-pencil-outline" style={{ color: "#f1b44c", fontSize: 16 }} />
            <span style={{ fontSize: 12, color: "#6b7280" }}>Total changes:</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>{req.changes_count ?? fields.length}</span>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <StatusPill status={myStatus} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
          <div style={{ width: 210, flexShrink: 0, border: "1px solid #e9ecef", borderRadius: 10, background: "#fff", overflow: "hidden", height: "fit-content" }}>
            {sidebarItems.map(item => {
              const isActive = activeSection === item.id
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "10px 12px",
                    cursor: "pointer",
                    borderLeft: isActive ? "3px solid #556ee6" : "3px solid transparent",
                    background: isActive ? "#eef0fb" : "#fff",
                    color: isActive ? "#556ee6" : "#495057",
                    fontWeight: isActive ? 700 : 600,
                    fontSize: 12,
                    borderBottom: "1px solid #f3f4f8",
                  }}
                >
                  <i className={`${item.icon} font-size-16`} />
                  {item.label}
                </div>
              )
            })}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
              <i className="mdi mdi-file-document-edit-outline" style={{ color: "#556ee6" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36" }}>
                {activeSection === "all" ? "All Contract Details" : sidebarItems.find(i => i.id === activeSection)?.label}
              </span>
              {contractFields.length > 0 && (
                <span style={{ fontSize: 11, background: "#fff8e6", color: "#f1b44c", borderRadius: 10, padding: "1px 7px", border: "1px solid #f1b44c30" }}>
                  {contractFields.length} amended field{contractFields.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            <AllContractFieldsView
              contractData={contractData}
              changedMap={changedFieldsMap}
              loadingContract={loadingContract}
              commodityFields={commodityFields}
              section={activeSection}
            />

            {(activeSection === "all" || activeSection === "commodity") && commodityFields.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <i className="mdi mdi-package-variant" style={{ color: "#f1b44c" }} />
                  Commodity Changes
                  <span style={{ fontSize: 11, background: "#fff8e6", color: "#f1b44c", borderRadius: 10, padding: "1px 7px" }}>{commodityFields.length}</span>
                </p>
                {commodityFields.map(f => {
                  let detailKey = f.commodity_detail_id
                  if (!detailKey && f.field_type === "commodity_remove" && f.old_value) {
                    try { detailKey = (typeof f.old_value === "string" ? JSON.parse(f.old_value) : f.old_value)?.id || null } catch { detailKey = null }
                  }
                  return (
                    <CommodityChangeCard
                      key={f.id}
                      field={f}
                      detail={commodityDetails[detailKey]}
                      loadingDetail={!!detailKey && !commodityDetails[detailKey]}
                    />
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {fields.length === 0 && (
          <div style={{ textAlign: "center", padding: "20px", color: "#9ca3af", fontSize: 13 }}>
            No field changes recorded.
          </div>
        )}

      </ModalBody>

      <ModalFooter style={{ borderTop: "1px solid #e9ecef", padding: "12px 24px", gap: 8 }}>
        <Button color="secondary" outline onClick={onClose}>Close</Button>
        {actionNeeded && (
          <>
            <Button
              onClick={() => { onClose(); onReject(req) }}
              style={{ background: "linear-gradient(135deg,#f46a6a,#e85555)", border: "none", fontWeight: 700 }}
            >
              <i className="mdi mdi-close me-1" />Reject
            </Button>
            <Button
              onClick={() => { onClose(); onApprove(req) }}
              style={{ background: "linear-gradient(135deg,#0ab39c,#02a58d)", border: "none", fontWeight: 700 }}
            >
              <i className="mdi mdi-check me-1" />Approve
            </Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  )
}

/* ═══════════════════════════════════════════════
   History Tab — /contract-amendment/contract/all
═══════════════════════════════════════════════ */

const HIST_CONTRACT_STATUS_CFG = {
  active:              { color: "#0ab39c", bg: "#e6f9f6", label: "Active"             },
  amendment_pending:   { color: "#f1b44c", bg: "#fff8e6", label: "Amendment Pending"  },
  cancelled:           { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled"          },
  completed:           { color: "#556ee6", bg: "#eef0fb", label: "Completed"          },
}

const HistoryAmendmentRow = ({ amendment, contractNumber, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen || false)
  const [commodityDetails, setCommodityDetails] = useState({})
  const fetchingRef = useRef(new Set())

  const status    = amendment.status?.toLowerCase() || "pending"
  const statusCfg = STATUS_CFG[status] || { color: "#74788d", bg: "#f3f4f8", label: status }
  const fields         = amendment.fields || []
  const contractFields = fields.filter(f => f.field_type === "contract_field")
  const commodityFields= fields.filter(f => f.field_type?.startsWith("commodity_"))
  const dl             = deadlineInfo(amendment.approval_deadline)

  /* Fetch commodity details when row is opened */
  useEffect(() => {
    if (!open) return
    fields.forEach(async f => {
      let id = f.commodity_detail_id
      if (!id && f.field_type === "commodity_remove" && f.old_value) {
        try { id = (typeof f.old_value === "string" ? JSON.parse(f.old_value) : f.old_value)?.id || null } catch { id = null }
      }
      if (!id || commodityDetails[id] || fetchingRef.current.has(id)) return
      fetchingRef.current.add(id)
      try {
        const res = await getJwtCommodityDetail(id)
        if (res?.data) setCommodityDetails(prev => ({ ...prev, [id]: res.data }))
      } catch { /* silent */ }
      finally { fetchingRef.current.delete(id) }
    })
  }, [open]) // eslint-disable-line

  const sellerCfg = STATUS_CFG[amendment.seller_status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: amendment.seller_status || "—" }
  const buyerCfg  = STATUS_CFG[amendment.buyer_status?.toLowerCase()]  || { color: "#74788d", bg: "#f3f4f8", label: amendment.buyer_status  || "—" }

  return (
    <div style={{ border: `1.5px solid ${statusCfg.color}25`, borderLeft: `4px solid ${statusCfg.color}`, borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
      {/* Row header — always visible */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, padding: "12px 16px", cursor: "pointer", background: open ? `${statusCfg.color}07` : "#fff", transition: "background .15s" }}
      >
        {/* Amendment # + date */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", minWidth: 160 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: `${statusCfg.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <i className="mdi mdi-file-edit-outline" style={{ fontSize: 18, color: statusCfg.color }} />
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#1a1f36" }}>Amend #{amendment.amendment_number}</p>
            <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{fmtDate(amendment.requested_at)}</p>
          </div>
        </div>
        {/* Party statuses */}
        <div style={{ display: "flex", gap: 6, flex: "1 1 auto", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: sellerCfg.bg, color: sellerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${sellerCfg.color}30` }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: sellerCfg.color }} />Seller
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: buyerCfg.bg, color: buyerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${buyerCfg.color}30` }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: buyerCfg.color }} />Buyer
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #556ee615" }}>
            <i className="mdi mdi-pencil-outline" style={{ fontSize: 11 }} />{fields.length} change{fields.length !== 1 ? "s" : ""}
          </span>
          {dl && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: `${dl.color}12`, color: dl.color, fontSize: 11, fontWeight: 700, border: `1px solid ${dl.color}30` }}>
              <i className={`mdi ${dl.icon}`} style={{ fontSize: 11 }} />{dl.label}
            </span>
          )}
        </div>
        {/* Status + chevron */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto", marginLeft: "auto" }}>
          <StatusPill status={status} />
          <i className={`mdi mdi-chevron-${open ? "up" : "down"}`} style={{ fontSize: 18, color: "#9ca3af" }} />
        </div>
      </div>

      {/* Expanded detail */}
      {open && (
        <div style={{ padding: "14px 16px", borderTop: `1px solid ${statusCfg.color}20`, background: "#fafbfc" }}>
          {/* Finalized / deadline info bar */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginBottom: 14, padding: "8px 14px", background: "#fff", borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12 }}>
            <span style={{ color: "#6b7280" }}>Requested: <strong style={{ color: "#1a1f36" }}>{fmtDateTime(amendment.requested_at)}</strong></span>
            {amendment.finalized_at && <span style={{ color: "#6b7280" }}>Finalized: <strong style={{ color: "#1a1f36" }}>{fmtDateTime(amendment.finalized_at)}</strong></span>}
            {amendment.approval_deadline && <span style={{ color: "#6b7280" }}>Deadline: <strong style={{ color: "#1a1f36" }}>{fmtDateTime(amendment.approval_deadline)}</strong></span>}
          </div>

          {/* Seller / Buyer remarks */}
          {(amendment.seller_remarks || amendment.buyer_remarks) && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {[{ label: "Seller", cfg: sellerCfg, remarks: amendment.seller_remarks, respondedAt: amendment.seller_responded_at },
                { label: "Buyer",  cfg: buyerCfg,  remarks: amendment.buyer_remarks,  respondedAt: amendment.buyer_responded_at  },
              ].map(({ label, cfg, remarks, respondedAt }) => remarks ? (
                <div key={label} style={{ padding: "10px 14px", background: cfg.bg, borderRadius: 8, border: `1px solid ${cfg.color}25` }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, color: cfg.color, textTransform: "uppercase", letterSpacing: "0.3px" }}>
                    <i className="mdi mdi-comment-outline me-1" />{label} Remarks
                  </p>
                  <p style={{ margin: 0, fontSize: 12, color: "#374151" }}>{remarks}</p>
                  {respondedAt && <p style={{ margin: "4px 0 0", fontSize: 10, color: "#9ca3af" }}>{fmtDateTime(respondedAt)}</p>}
                </div>
              ) : null)}
            </div>
          )}

          {/* Contract field changes */}
          {contractFields.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="mdi mdi-file-document-edit-outline" style={{ color: "#556ee6" }} />
                Contract Field Changes
                <span style={{ fontSize: 11, background: "#eef0fb", color: "#556ee6", borderRadius: 10, padding: "1px 7px" }}>{contractFields.length}</span>
              </p>
              <div style={{ background: "#fff", borderRadius: 8, border: "1px solid #e9ecef", padding: "4px 14px" }}>
                {contractFields.map(f => <ContractFieldRow key={f.id} field={f} />)}
              </div>
            </div>
          )}

          {/* Commodity changes */}
          {commodityFields.length > 0 && (
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#1a1f36", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="mdi mdi-package-variant" style={{ color: "#f1b44c" }} />
                Commodity Changes
                <span style={{ fontSize: 11, background: "#fff8e6", color: "#f1b44c", borderRadius: 10, padding: "1px 7px" }}>{commodityFields.length}</span>
              </p>
              {commodityFields.map(f => {
                let detailKey = f.commodity_detail_id
                if (!detailKey && f.field_type === "commodity_remove" && f.old_value) {
                  try { detailKey = (typeof f.old_value === "string" ? JSON.parse(f.old_value) : f.old_value)?.id || null } catch { detailKey = null }
                }
                return (
                  <CommodityChangeCard
                    key={f.id}
                    field={f}
                    detail={commodityDetails[detailKey]}
                    loadingDetail={!!detailKey && !commodityDetails[detailKey]}
                  />
                )
              })}
            </div>
          )}

          {fields.length === 0 && (
            <p style={{ textAlign: "center", fontSize: 12, color: "#9ca3af", padding: "12px 0" }}>No field changes recorded.</p>
          )}
        </div>
      )}
    </div>
  )
}

const HistoryTab = ({ onBack }) => {
  const [data,    setData]    = useState([])   // array of { contract_id, contract_number, contract_status, amendments }
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [search,  setSearch]  = useState("")
  const [statusFilter, setStatusFilter] = useState("all") // amendment status filter
  const [expandedContracts, setExpandedContracts] = useState({})

  const fetchHistory = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await getJwtAllContractAmendments()
      const arr = res?.data?.data || res?.data || res || []
      setData(Array.isArray(arr) ? arr : [])
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Failed to load history")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchHistory() }, [fetchHistory])

  /* Flatten all amendments for totals */
  const allAmendments = useMemo(() => data.flatMap(c => (c.amendments || []).map(a => ({ ...a, contract_number: c.contract_number }))), [data])

  /* Filter amendments by status */
  const filteredData = useMemo(() => {
    return data
      .map(contract => {
        let amendments = contract.amendments || []
        if (statusFilter !== "all") {
          amendments = amendments.filter(a => {
            const s = a.status?.toLowerCase() || ""
            return statusFilter === "approved" ? ["approved", "accepted"].includes(s) : s === statusFilter
          })
        }
        if (search.trim()) {
          const q = search.toLowerCase()
          if (!contract.contract_number?.toLowerCase().includes(q)) {
            amendments = []
          }
        }
        return { ...contract, amendments }
      })
      .filter(c => c.amendments.length > 0)
  }, [data, statusFilter, search])

  /* Summary counts across all amendments */
  const counts = useMemo(() => ({
    all:      allAmendments.length,
    pending:  allAmendments.filter(a => a.status?.toLowerCase() === "pending_approval" || a.status?.toLowerCase() === "pending").length,
    approved: allAmendments.filter(a => ["approved", "accepted"].includes(a.status?.toLowerCase())).length,
    rejected: allAmendments.filter(a => a.status?.toLowerCase() === "rejected").length,
  }), [allAmendments])

  const toggleContract = id => setExpandedContracts(prev => ({ ...prev, [id]: !prev[id] }))

  const HistFilterBtn = ({ value, label, count, accent }) => {
    const active = statusFilter === value
    return (
      <button
        onClick={() => setStatusFilter(value)}
        style={{ padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: active ? `1.5px solid ${accent}` : "1.5px solid #e9ecef", background: active ? accent : "#fff", color: active ? "#fff" : "#6b7280", transition: "all .15s" }}
      >
        {label}
        <span style={{ marginLeft: 6, fontSize: 11, background: active ? "rgba(255,255,255,0.25)" : "#f3f4f8", color: active ? "#fff" : "#9ca3af", borderRadius: 10, padding: "0 6px" }}>{count}</span>
      </button>
    )
  }

  if (loading) return (
    <div style={{ textAlign: "center", padding: "70px 20px" }}>
      <Spinner style={{ width: 40, height: 40, color: "#556ee6" }} />
      <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading amendment history…</p>
    </div>
  )

  if (error) return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 24px", background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 12 }}>
      <i className="mdi mdi-alert-circle" style={{ fontSize: 28, color: "#f46a6a" }} />
      <div><p style={{ margin: 0, fontWeight: 700, color: "#f46a6a" }}>Failed to load history</p><p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>{error}</p></div>
      <Button color="danger" outline size="sm" className="ms-auto" onClick={fetchHistory}>Retry</Button>
    </div>
  )

  return (
    <div>
      {/* History header with back button */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <button
          onClick={onBack}
          style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #e9ecef", background: "#fff", color: "#556ee6", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
          onMouseEnter={e => { e.currentTarget.style.background = "#556ee6"; e.currentTarget.style.color = "#fff" }}
          onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#556ee6" }}
        >
          <i className="mdi mdi-arrow-left" style={{ fontSize: 17 }} />
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg,#556ee6,#6b7ff7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="mdi mdi-history" style={{ fontSize: 18, color: "#fff" }} />
          </div>
          <div>
            <h5 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 16 }}>Amendment History</h5>
            <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>{loading ? "Loading…" : `${data.length} contract${data.length !== 1 ? "s" : ""} · ${counts.all} total amendment${counts.all !== 1 ? "s" : ""}`}</p>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total Contracts",   value: data.length,      color: "#556ee6", icon: "mdi-file-multiple-outline"   },
          { label: "Total Amendments",  value: counts.all,       color: "#f1b44c", icon: "mdi-file-edit-outline"       },
          { label: "Approved",          value: counts.approved,  color: "#0ab39c", icon: "mdi-check-circle-outline"    },
          { label: "Rejected",          value: counts.rejected,  color: "#f46a6a", icon: "mdi-close-circle-outline"    },
        ].map(s => (
          <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "14px 18px", border: "1px solid #e9ecef", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className={`mdi ${s.icon}`} style={{ fontSize: 20, color: s.color }} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: s.color, lineHeight: 1.2 }}>{s.value}</p>
              <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.3px" }}>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter + search bar */}
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        <HistFilterBtn value="all"      label="All"      count={counts.all}      accent="#556ee6" />
        <HistFilterBtn value="pending_approval" label="Pending" count={counts.pending}  accent="#f1b44c" />
        <HistFilterBtn value="approved" label="Approved" count={counts.approved} accent="#0ab39c" />
        <HistFilterBtn value="rejected" label="Rejected" count={counts.rejected} accent="#f46a6a" />
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <i className="mdi mdi-magnify" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 15 }} />
          <input type="text" placeholder="Search by contract number…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 32, paddingRight: 12, height: 36, border: "1px solid #e9ecef", borderRadius: 20, fontSize: 13, outline: "none", width: 260, color: "#374151" }}
          />
        </div>
        <button onClick={fetchHistory} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #e9ecef", background: "#fff", color: "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
          <i className="mdi mdi-refresh" />Refresh
        </button>
      </div>

      {/* Contract groups */}
      {filteredData.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #c7d2fe" }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <i className="mdi mdi-history" style={{ fontSize: 34, color: "#556ee6" }} />
          </div>
          <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>No history found</h5>
          <p style={{ color: "#9ca3af", fontSize: 13 }}>Try changing the filter or search query.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filteredData.map(contract => {
            const isExpanded = expandedContracts[contract.contract_id] !== false // default open
            const csCfg = HIST_CONTRACT_STATUS_CFG[contract.contract_status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: contract.contract_status }
            return (
              <div key={contract.contract_id} style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
                {/* Contract header */}
                <div
                  onClick={() => toggleContract(contract.contract_id)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, padding: "14px 20px", cursor: "pointer", background: "linear-gradient(135deg,#f8f9ff,#fff)", borderBottom: isExpanded ? "1px solid #e9ecef" : "none" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${csCfg.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <i className="mdi mdi-file-document-outline" style={{ fontSize: 20, color: csCfg.color }} />
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: "#1a1f36" }}>{contract.contract_number}</p>
                      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{contract.amendments?.length || 0} amendment{(contract.amendments?.length || 0) !== 1 ? "s" : ""}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 12px", borderRadius: 20, background: csCfg.bg, color: csCfg.color, fontSize: 11, fontWeight: 700, border: `1px solid ${csCfg.color}30` }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: csCfg.color }} />{csCfg.label}
                    </span>
                    <i className={`mdi mdi-chevron-${isExpanded ? "up" : "down"}`} style={{ fontSize: 20, color: "#9ca3af" }} />
                  </div>
                </div>

                {/* Amendments list */}
                {isExpanded && (
                  <div style={{ padding: "14px 20px" }}>
                    {contract.amendments.map((amendment, i) => (
                      <HistoryAmendmentRow
                        key={amendment.id}
                        amendment={amendment}
                        contractNumber={contract.contract_number}
                        defaultOpen={i === 0 && contract.amendments.length === 1}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════
   Main page
═══════════════════════════════════════════════ */

const AmendRequests = () => {
  const dispatch = useDispatch()
  const {
    amendRequests, total,
    loading: listLoading,
    error: listError,
    respondLoading, respondSuccess, respondError,
  } = useSelector(state => state.AmendRequests)

  const [mainTab, setMainTab]           = useState("requests") // "requests" | "history"
  const [statusFilter, setStatusFilter] = useState("pending")
  const [search, setSearch]             = useState("")
  const [detailModal, setDetailModal]   = useState({ open: false, req: null })
  const [respondModal, setRespondModal] = useState({ open: false, req: null, action: null })

  /* initial load */
  useEffect(() => {
    dispatch(getAmendRequests())
  }, [dispatch])

  /* respond success → reload */
  useEffect(() => {
    if (respondSuccess) {
      const action = respondModal.action
      Swal.fire({
        icon: "success",
        title: "Response Submitted!",
        text: action === "accepted" ? "Amendment has been accepted." : "Amendment has been rejected.",
        timer: 2500,
        timerProgressBar: true,
        confirmButtonColor: "#556ee6",
      }).then(() => {
        dispatch(clearRespondState())
        dispatch(getAmendRequests())
        setRespondModal({ open: false, req: null, action: null })
      })
    }
  }, [respondSuccess]) // eslint-disable-line

  /* respond error */
  useEffect(() => {
    if (respondError) {
      Swal.fire({ icon: "error", title: "Error!", text: respondError, confirmButtonColor: "#556ee6" })
      dispatch(clearRespondState())
    }
  }, [respondError, dispatch])

  /* Deduplicate: if broker entry exists for an amendment_id, show only that;
     otherwise show all entries (seller / buyer) for that amendment_id.       */
  const deduped = useMemo(() => {
    const byId = {}
    for (const r of amendRequests) {
      const id = r.amendment_id
      if (!byId[id]) byId[id] = []
      byId[id].push(r)
    }
    const result = []
    for (const entries of Object.values(byId)) {
      const brokerEntry = entries.find(e => e.my_role?.toLowerCase() === "broker")
      if (brokerEntry) {
        result.push(brokerEntry)
      } else {
        result.push(...entries)
      }
    }
    return result
  }, [amendRequests])

  /* filtered list — uses my_status from real API */
  const displayed = useMemo(() => {
    let list = deduped
    if (statusFilter !== "all") {
      /* "accepted" tab also catches legacy "approved" values */
      const match = statusFilter === "accepted"
        ? s => ["accepted", "approved"].includes(s)
        : statusFilter === "pending"
        ? s => ["pending", "amendment pending"].includes(s)
        : s => s === statusFilter
      list = list.filter(r => match((r.my_status || "pending").toLowerCase()))
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(r =>
        (r.contract_number || "").toLowerCase().includes(q) ||
        (r.my_role || "").toLowerCase().includes(q)
      )
    }

    // Show latest requested requests first.
    return [...list].sort((a, b) => {
      const aTime = new Date(a.requested_at || a.created_at || a.createdAt || a.updated_at || 0).getTime()
      const bTime = new Date(b.requested_at || b.created_at || b.createdAt || b.updated_at || 0).getTime()
      return bTime - aTime
    })
  }, [amendRequests, statusFilter, search])

  /* counts for filter tabs */
  const counts = useMemo(() => ({
    all:      deduped.length,
    pending:  deduped.filter(r => ["pending", "amendment pending"].includes((r.my_status || "pending").toLowerCase())).length,
    accepted: deduped.filter(r => ["accepted", "approved"].includes(r.my_status?.toLowerCase())).length,
    rejected: deduped.filter(r => r.my_status?.toLowerCase() === "rejected").length,
  }), [amendRequests])

  const openApprove  = useCallback(req => setRespondModal({ open: true, req, action: "accepted" }), [])
  const openReject   = useCallback(req => setRespondModal({ open: true, req, action: "rejected" }), [])
  const openDetail   = useCallback(req => setDetailModal({ open: true, req }), [])
  const closeDetail  = useCallback(() => setDetailModal({ open: false, req: null }), [])
  const closeRespond = useCallback(() => {
    if (respondLoading) return
    setRespondModal({ open: false, req: null, action: null })
  }, [respondLoading])

  const handleRespond = useCallback(remarks => {
    dispatch(respondAmendment({
      id: respondModal.req.amendment_id,
      action: respondModal.action,
      remarks,
    }))
  }, [dispatch, respondModal])

  /* filter tab button */
  const FilterTab = useCallback(({ value, label, count, accent }) => {
    const active = statusFilter === value
    return (
      <button
        onClick={() => setStatusFilter(value)}
        style={{
          padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          border: active ? `1.5px solid ${accent}` : "1.5px solid #e9ecef",
          background: active ? accent : "#fff", color: active ? "#fff" : "#6b7280",
          transition: "all .15s",
        }}
      >
        {label}
        <span style={{ marginLeft: 6, fontSize: 11, background: active ? "rgba(255,255,255,0.25)" : "#f3f4f8", color: active ? "#fff" : "#9ca3af", borderRadius: 10, padding: "0 6px" }}>
          {count}
        </span>
      </button>
    )
  }, [statusFilter])

  /* ─────────────────────────────────── */

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title="Contract Requests" breadcrumbItem="Amendment Requests" />

        {/* Page header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#f1b44c,#f9c96e)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(241,180,76,0.35)" }}>
              <i className="mdi mdi-file-edit-outline" style={{ fontSize: 24, color: "#fff" }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>Amendment Requests</h4>
              <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                {listLoading ? "Loading…" : `${counts.pending} pending · ${counts.all} total`}
              </p>
            </div>
          </div>
          <Button
            color="light"
            size="sm"
            style={{ border: "1px solid #e9ecef", fontWeight: 600, fontSize: 13 }}
            onClick={() => dispatch(getAmendRequests())}
            disabled={listLoading}
          >
            <i className={`mdi mdi-refresh me-1${listLoading ? " mdi-spin" : ""}`} />Refresh
          </Button>
        </div>

        {/* ── History tab ── */}
        {mainTab === "history" && <HistoryTab onBack={() => setMainTab("requests")} />}

        {/* ── My Requests tab ── */}
        {mainTab === "requests" && (<>

        {/* Filter bar */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <FilterTab value="pending"  label="Pending"  count={counts.pending}  accent="#f1b44c" />
          <FilterTab value="accepted" label="Accepted" count={counts.accepted} accent="#0ab39c" />
          <FilterTab value="rejected" label="Rejected" count={counts.rejected} accent="#f46a6a" />
          <FilterTab value="all"      label="All"      count={counts.all}      accent="#556ee6" />

          {/* History pill — inline alongside filter tabs */}
          <button
            onClick={() => setMainTab(mainTab === "history" ? "requests" : "history")}
            style={{ padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "1.5px solid #556ee6", background: "#eef0fb", color: "#556ee6", display: "inline-flex", alignItems: "center", gap: 5, transition: "all .15s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#556ee6"; e.currentTarget.style.color = "#fff" }}
            onMouseLeave={e => { e.currentTarget.style.background = "#eef0fb"; e.currentTarget.style.color = "#556ee6" }}
          >
            <i className="mdi mdi-history" style={{ fontSize: 13 }} />History
          </button>

          <div style={{ marginLeft: "auto", position: "relative" }}>
            <i className="mdi mdi-magnify" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 15 }} />
            <input
              type="text"
              placeholder="Search by contract number…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 32, paddingRight: 12, height: 36, border: "1px solid #e9ecef", borderRadius: 20, fontSize: 13, outline: "none", width: 260, color: "#374151" }}
            />
          </div>
        </div>

        {/* States */}
        {listLoading ? (
          <div style={{ textAlign: "center", padding: "70px 20px" }}>
            <Spinner style={{ width: 40, height: 40, color: "#f1b44c" }} />
            <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading amendment requests…</p>
          </div>

        ) : listError ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 24px", background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 12 }}>
            <i className="mdi mdi-alert-circle" style={{ fontSize: 28, color: "#f46a6a" }} />
            <div>
              <p style={{ margin: 0, fontWeight: 700, color: "#f46a6a" }}>Failed to load requests</p>
              <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>{listError}</p>
            </div>
            <Button color="danger" outline size="sm" className="ms-auto" onClick={() => dispatch(getAmendRequests())}>Retry</Button>
          </div>

        ) : displayed.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #ffe0a3" }}>
            <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#fff8e6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <i className="mdi mdi-file-check-outline" style={{ fontSize: 34, color: "#f1b44c" }} />
            </div>
            <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>
              {statusFilter === "pending" ? "No pending amendments!" : "No requests found"}
            </h5>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>
              {statusFilter === "pending"
                ? "You're all caught up. No amendments waiting for your review."
                : "Try changing the filter or search query."}
            </p>
          </div>

        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {displayed.map((req, idx) => {
              const myStatus     = req.my_status?.toLowerCase() || "pending"
              const statusCfg    = STATUS_CFG[myStatus] || STATUS_CFG.pending
              const actionNeeded = req.action_needed === true
              const isBroker     = req.my_role?.toLowerCase() === "broker"
              const fields       = req.fields || []
              const contractFieldsCount  = fields.filter(f => f.field_type === "contract_field").length
              const commodityFieldsCount = fields.filter(f => f.field_type?.startsWith("commodity_")).length
              const previewFields = fields.filter(f => f.field_type === "contract_field").slice(0, 3)
              const dl = deadlineInfo(req.approval_deadline)

              const sellerCfg = STATUS_CFG[req.seller_status?.toLowerCase()] || STATUS_CFG.pending
              const buyerCfg  = STATUS_CFG[req.buyer_status?.toLowerCase()]  || STATUS_CFG.pending

              return (
                <div
                  key={`${req.amendment_id}_${req.my_role || idx}`}
                  style={{
                    background: "#fff",
                    border: "1px solid #e9ecef",
                    borderLeft: `4px solid ${statusCfg.color}`,
                    borderRadius: 12,
                    padding: "16px 20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    transition: "box-shadow .2s, transform .15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.09)"; e.currentTarget.style.transform = "translateY(-1px)" }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "none" }}
                >
                  {/* Top row */}
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14 }}>

                    {/* Icon + contract number */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 200, flex: "0 0 auto" }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${statusCfg.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <i className="mdi mdi-file-edit-outline" style={{ fontSize: 22, color: statusCfg.color }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: "#1a1f36" }}>
                          {req.contract_number}
                          <span style={{ fontSize: 11, marginLeft: 6, color: "#9ca3af", fontWeight: 400 }}>Amend #{req.amendment_number}</span>
                        </p>
                        <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                          <i className="bx bx-calendar me-1" />{fmtDate(req.requested_at)}
                        </p>
                      </div>
                    </div>

                    {/* Role + party statuses */}
                    <div style={{ flex: "1 1 180px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      {/* Role badge — colour by role */}
                      {(() => {
                        const role = req.my_role?.toLowerCase() || ""
                        const roleCfg = role === "seller"
                          ? { bg: "#e6f9f6", color: "#0ab39c", border: "#0ab39c30", icon: "mdi-store-outline" }
                          : role === "buyer"
                          ? { bg: "#eef0fb", color: "#556ee6", border: "#556ee625", icon: "mdi-account-cash-outline" }
                          : { bg: "#f3f4f8", color: "#74788d", border: "#74788d25", icon: "mdi-handshake-outline" }
                        return (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: roleCfg.bg, color: roleCfg.color, fontSize: 11, fontWeight: 700, border: `1px solid ${roleCfg.border}` }}>
                            <i className={`mdi ${roleCfg.icon}`} style={{ fontSize: 13 }} />
                            {role.replace(/\b\w/g, c => c.toUpperCase())}
                          </span>
                        )
                      })()}
                      {/* Broker view-only badge */}
                      {isBroker && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#f3f4f8", color: "#9ca3af", fontSize: 11, fontWeight: 600, border: "1px solid #e9ecef" }}>
                          <i className="mdi mdi-eye-outline" style={{ fontSize: 12 }} />View Only
                        </span>
                      )}
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: sellerCfg.bg, color: sellerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${sellerCfg.color}30` }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: sellerCfg.color }} />Seller
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: buyerCfg.bg, color: buyerCfg.color, fontSize: 11, fontWeight: 600, border: `1px solid ${buyerCfg.color}30` }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: buyerCfg.color }} />Buyer
                      </span>
                    </div>

                    {/* Deadline + changes count */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
                      {dl && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, background: `${dl.color}12`, color: dl.color, fontSize: 11, fontWeight: 700, border: `1px solid ${dl.color}30` }}>
                          <i className={`mdi ${dl.icon}`} style={{ fontSize: 12 }} />{dl.label}
                        </span>
                      )}
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #556ee610" }}>
                        <i className="mdi mdi-pencil-outline" style={{ fontSize: 12 }} />
                        {req.changes_count ?? fields.length} change{(req.changes_count ?? fields.length) !== 1 ? "s" : ""}
                      </span>
                    </div>

                    {/* Status + action buttons */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", marginLeft: "auto" }}>
                      <StatusPill status={myStatus} />

                      <button
                        type="button"
                        title="View details"
                        onClick={() => openDetail(req)}
                        style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #e9ecef", background: "#f3f4f8", color: "#556ee6", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                        onMouseEnter={e => { e.currentTarget.style.background = "#556ee6"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#556ee6" }}
                        onMouseLeave={e => { e.currentTarget.style.background = "#f3f4f8"; e.currentTarget.style.color = "#556ee6"; e.currentTarget.style.borderColor = "#e9ecef" }}
                      >
                        <i className="mdi mdi-eye" style={{ fontSize: 17 }} />
                      </button>

                      {actionNeeded && (
                        <>
                          <button
                            type="button"
                            title="Accept"
                            onClick={() => openApprove(req)}
                            style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #0ab39c30", background: "#e6f9f6", color: "#0ab39c", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#0ab39c"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#0ab39c" }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#e6f9f6"; e.currentTarget.style.color = "#0ab39c"; e.currentTarget.style.borderColor = "#0ab39c30" }}
                          >
                            <i className="mdi mdi-check" style={{ fontSize: 17 }} />
                          </button>
                          <button
                            type="button"
                            title="Reject"
                            onClick={() => openReject(req)}
                            style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #f46a6a30", background: "#fff0f0", color: "#f46a6a", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#f46a6a"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#f46a6a" }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#fff0f0"; e.currentTarget.style.color = "#f46a6a"; e.currentTarget.style.borderColor = "#f46a6a30" }}
                          >
                            <i className="mdi mdi-close" style={{ fontSize: 17 }} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Inline field chips preview */}
                  {fields.length > 0 && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed #e9ecef", display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                      {previewFields.map(f => {
                        const meta = FIELD_META[f.field_name] || { icon: "mdi-pencil-outline", label: (f.field_name || "").replace(/_/g, " ") }
                        return (
                          <span key={f.id} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#f3f4f8", color: "#374151", fontSize: 11, border: "1px solid #e9ecef" }}>
                            <i className={`mdi ${meta.icon}`} style={{ fontSize: 11, color: "#556ee6" }} />
                            {meta.label}
                          </span>
                        )
                      })}
                      {contractFieldsCount > 3 && (
                        <span style={{ fontSize: 11, color: "#9ca3af" }}>+{contractFieldsCount - 3} more</span>
                      )}
                      {commodityFieldsCount > 0 && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#fff8e6", color: "#f1b44c", fontSize: 11, border: "1px solid #f1b44c25" }}>
                          <i className="mdi mdi-package-variant" style={{ fontSize: 11 }} />
                          {commodityFieldsCount} commodity change{commodityFieldsCount !== 1 ? "s" : ""}
                        </span>
                      )}
                      {actionNeeded && (
                        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#fff8e6", color: "#f1b44c", fontSize: 11, fontWeight: 700, border: "1px solid #f1b44c30" }}>
                          <i className="mdi mdi-bell-ring-outline" style={{ fontSize: 12 }} />
                          Action Required
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Summary footer */}
        {!listLoading && !listError && deduped.length > 0 && (
          <div style={{ marginTop: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            {[
              { label: "Total",    count: counts.all,      color: "#556ee6" },
              { label: "Pending",  count: counts.pending,  color: "#f1b44c" },
              { label: "Accepted", count: counts.accepted, color: "#0ab39c" },
              { label: "Rejected", count: counts.rejected, color: "#f46a6a" },
            ].map(s => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: s.color }}>{s.count}</p>
                <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* End My Requests tab */}
        </>)}

        {/* Detail modal */}
        <DetailModal
          isOpen={detailModal.open}
          req={detailModal.req}
          onClose={closeDetail}
          onApprove={req => openApprove(req)}
          onReject={req => openReject(req)}
        />

        {/* Respond modal */}
        <RespondModal
          isOpen={respondModal.open}
          req={respondModal.req}
          action={respondModal.action}
          onClose={closeRespond}
          onSubmit={handleRespond}
          loading={respondLoading}
        />

      </Container>
    </div>
  )
}

export default AmendRequests
