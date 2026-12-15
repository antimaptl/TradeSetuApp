import React, { useEffect, useState, useCallback, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  Container, Row, Col, Card, CardBody, Badge, Spinner, Button,
  Modal, ModalHeader, ModalBody, ModalFooter,
  FormGroup, Label, Input,
} from "reactstrap"
import Breadcrumb from "components/Common/Breadcrumb"
import {
  getAllSettlements,
  getSettlementById,
  clearSettlementById,
  respondToSettlement,
  clearRespondToSettlement,
  cancelSettlement,
  clearCancelSettlement,
  uploadSettlementInvoice,
  clearUploadSettlementInvoice,
} from "store/ContractSettlement/actions"
import { getJwtUploadDownloadUrl } from "helpers/fakebackend_helper"
import { get } from "helpers/api_helper"

// ─── helpers ──────────────────────────────────────────────────────────────────
const fmt = v => (v === null || v === undefined || v === "") ? "—" : String(v)

const fmtDate = d => {
  if (!d) return "—"
  return new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

const fmtCurrency = v => {
  const n = parseFloat(v)
  if (isNaN(n)) return "—"
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
}

const fmtNumber = (v, maxFractionDigits = 3) => {
  const n = parseFloat(v)
  if (isNaN(n)) return "—"
  return n.toLocaleString("en-IN", { maximumFractionDigits: maxFractionDigits })
}

const getCommodityDisplayName = commodity => {
  if (!commodity) return "Commodity"
  const parts = [
    commodity.variety?.variety_name || commodity.commodity_variety_name,
    commodity.subcategory?.subcategory_name || commodity.commodity_subcategory_name,
    commodity.category?.category_name || commodity.commodity_name,
  ].filter(Boolean)

  if (parts.length > 0) {
    return parts.reverse().join(" › ")
  }

  return commodity.commodity?.name || `Commodity (cat ${commodity.commodity_category_id || "—"})`
}

const getInitiatingCompanyName = settlement =>
  settlement?.initiatingCompany?.name || settlement?.initiatingCompany?.company_name || ""

const getSellerName = settlement =>
  settlement?.contract?.seller?.entity_name || settlement?.contract?.seller_name || "—"

const getBuyerName = settlement =>
  settlement?.contract?.buyer?.entity_name || settlement?.contract?.buyer_name || "—"

const extractDownloadUrl = response =>
  response?.download_url ||
  response?.downloadUrl ||
  response?.signed_url ||
  response?.signedUrl ||
  response?.presigned_url ||
  response?.presignedUrl ||
  response?.file_url ||
  response?.fileUrl ||
  response?.storage_url ||
  response?.storageUrl ||
  response?.data?.download_url ||
  response?.data?.downloadUrl ||
  response?.data?.signed_url ||
  response?.data?.signedUrl ||
  response?.data?.presigned_url ||
  response?.data?.presignedUrl ||
  response?.data?.file_url ||
  response?.data?.fileUrl ||
  response?.data?.storage_url ||
  response?.data?.storageUrl ||
  response?.url ||
  response?.data?.url

const isDownloadProxyUrl = value =>
  typeof value === "string" && /\/upload\/download-url\b/i.test(value)

const getCommodityNames = commodities => {
  if (!Array.isArray(commodities) || commodities.length === 0) return "—"
  return commodities.map(getCommodityDisplayName).join(", ")
}

const getTotalQuantityOffered = commodities => {
  if (!Array.isArray(commodities) || commodities.length === 0) return "—"
  const total = commodities.reduce((sum, commodity) => sum + (parseFloat(commodity.quantity_offered) || 0), 0)
  const unit = commodities[0]?.quantity_unit || ""
  if (total <= 0) return "—"
  const formattedTotal = total % 1 === 0
    ? total.toLocaleString("en-IN")
    : total.toLocaleString("en-IN", { maximumFractionDigits: 3 })
  return `${formattedTotal}${unit ? ` ${unit}` : ""}`
}

const getSettlementAmount = settlement => {
  const amount = settlement?.final_total_amount
    ?? settlement?.final_amount
    ?? settlement?.proposals?.[settlement.proposals.length - 1]?.total_amount
  return fmtCurrency(amount)
}

const getUnitLabel = unit => {
  if (!unit) return ""
  if (typeof unit === "string") return unit.trim()
  if (typeof unit === "object") {
    return (
      unit.unit_name ||
      unit.name ||
      unit.label ||
      unit.short_name ||
      unit.title ||
      ""
    )
  }
  return String(unit)
}

const findMatchingCommodity = (target, commodities = []) => {
  if (!target || !Array.isArray(commodities) || commodities.length === 0) return null
  return commodities.find(c =>
    (target.commodity_variety_id && c.commodity_variety_id === target.commodity_variety_id) ||
    (target.commodity_subcategory_id && c.commodity_subcategory_id === target.commodity_subcategory_id) ||
    (target.commodity_category_id && c.commodity_category_id === target.commodity_category_id)
  ) || null
}

const getRateUnitLabel = (commodity, settlementCommodities = []) => {
  const direct = getUnitLabel(commodity?.rate_unit)
  if (direct) return direct

  const matched = findMatchingCommodity(commodity, settlementCommodities)
  const matchedRate = getUnitLabel(matched?.rate_unit)
  if (matchedRate) return matchedRate

  const qtyUnit = getUnitLabel(commodity?.quantity_unit) || getUnitLabel(matched?.quantity_unit)
  return qtyUnit || "unit"
}

const getCommodityBreakdownRows = settlement => {
  const commodities = settlement?.commodities || []
  const lastProposal = (settlement?.proposals || []).slice(-1)[0]
  const proposalCommodities = lastProposal?.commodities || []

  return commodities.map((commodity, idx) => {
    const proposalCommodity = proposalCommodities.find(pc =>
      (pc.commodity_variety_id && pc.commodity_variety_id === commodity.commodity_variety_id) ||
      (pc.commodity_subcategory_id && pc.commodity_subcategory_id === commodity.commodity_subcategory_id) ||
      (pc.commodity_category_id && pc.commodity_category_id === commodity.commodity_category_id)
    )

    const quantity = parseFloat(commodity.quantity_offered)
    const rate = parseFloat(
      proposalCommodity?.rate
      ?? commodity.rate
      ?? commodity.offered_rate
      ?? commodity.final_rate
    )
    const rateUnit = proposalCommodity?.rate_unit || commodity.rate_unit || commodity.quantity_unit || "unit"
    const lineTotal = !isNaN(quantity) && !isNaN(rate) ? quantity * rate : null

    return {
      key: commodity.id || `${commodity.commodity_category_id || "cat"}-${idx}`,
      name: getCommodityDisplayName(commodity),
      quantity,
      quantityUnit: commodity.quantity_unit || "",
      rate,
      rateUnit,
      lineTotal,
    }
  })
}

// ─── Status pill ──────────────────────────────────────────────────────────────
const STATUS_CFG = {
  pending:   { color: "#fd7e14", bg: "#fff3e0", label: "Pending" },
  accepted:  { color: "#0ab39c", bg: "#e6f9f6", label: "Accepted" },
  cancelled: { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
}
const StatusPill = ({ status }) => {
  const cfg = STATUS_CFG[status] || { color: "#74788d", bg: "#f8f9fa", label: status || "—" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 600, fontSize: 11, textTransform: "capitalize", border: `1px solid ${cfg.color}30` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: cfg.color, display: "inline-block" }} />
      {cfg.label}
    </span>
  )
}

// ─── Role pill ────────────────────────────────────────────────────────────────
const ROLE_CFG = {
  seller: { color: "#556ee6", label: "Seller" },
  buyer:  { color: "#0ab39c", label: "Buyer" },
}
const RolePill = ({ role }) => {
  const cfg = ROLE_CFG[role] || { color: "#74788d", label: role || "—" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 12, backgroundColor: `${cfg.color}18`, color: cfg.color, fontWeight: 600, fontSize: 11, border: `1px solid ${cfg.color}30` }}>{cfg.label}</span>
  )
}

const SETTLEMENT_TYPE_CFG = {
  demand: { color: "#f1b44c", bg: "#fff8e6", label: "Demand" },
  pay:    { color: "#556ee6", bg: "#eef0fb", label: "Pay" },
}
const SettlementTypePill = ({ value }) => {
  const key = String(value || "").toLowerCase()
  const cfg = SETTLEMENT_TYPE_CFG[key] || { color: "#74788d", bg: "#f8f9fa", label: fmt(value) }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 12, backgroundColor: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: 11, border: `1px solid ${cfg.color}30` }}>
      <i className="bx bx-transfer" style={{ fontSize: 12 }} />
      {cfg.label}
    </span>
  )
}

// ─── Action pill for negotiation history ─────────────────────────────────────
const ACTION_CFG = {
  propose: { color: "#556ee6", label: "Proposed" },
  counter: { color: "#fd7e14", label: "Counter" },
  accept:  { color: "#0ab39c", label: "Accepted" },
}
const ActionPill = ({ action }) => {
  const cfg = ACTION_CFG[action] || { color: "#74788d", label: action }
  return (
    <span style={{ padding: "2px 8px", borderRadius: 12, backgroundColor: `${cfg.color}15`, color: cfg.color, fontWeight: 600, fontSize: 11, border: `1px solid ${cfg.color}25` }}>{cfg.label}</span>
  )
}

// ─── Negotiation timeline ─────────────────────────────────────────────────────
const NegotiationTimeline = ({ proposals, settlementCommodities }) => {
  if (!proposals || proposals.length === 0) {
    return <p className="text-muted" style={{ fontSize: 13 }}>No proposals yet.</p>
  }
  const sorted = [...proposals].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", left: 18, top: 0, bottom: 0, width: 2, backgroundColor: "#e9ecef" }} />
      {sorted.map((p, i) => {
        const cfg = ROLE_CFG[p.proposed_by_role] || { color: "#74788d" }
        return (
          <div key={p.id || i} style={{ display: "flex", gap: 14, marginBottom: 14, position: "relative", paddingLeft: 44 }}>
            <div style={{ position: "absolute", left: 10, top: 4, width: 16, height: 16, borderRadius: "50%", backgroundColor: cfg.color, border: "2px solid #fff", boxShadow: `0 0 0 2px ${cfg.color}40`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontSize: 8, fontWeight: 700 }}>{p.round_number}</span>
            </div>
            <div style={{ flex: 1, border: "1px solid #e9ecef", borderLeft: `3px solid ${cfg.color}`, borderRadius: 8, padding: "10px 14px", backgroundColor: "#fff" }}>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                <RolePill role={p.proposed_by_role} />
                <ActionPill action={p.action} />
                <span style={{ fontSize: 11, color: "#74788d" }}>Round {p.round_number}</span>
                <span style={{ fontSize: 11, color: "#74788d", marginLeft: "auto" }}>{fmtDate(p.created_at)}</span>
              </div>
              <div className="d-flex gap-4 flex-wrap">
                <span style={{ fontSize: 13, fontWeight: 700, color: "#495057" }}>Total: {fmtCurrency(p.total_amount)}</span>
              </div>
              {/* Per-commodity rates */}
              {p.commodities && p.commodities.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {p.commodities.map((pc, pi) => (
                    <span key={pi} style={{ fontSize: 11, background: `${cfg.color}12`, color: cfg.color, borderRadius: 6, padding: "2px 8px", border: `1px solid ${cfg.color}25` }}>
                      {getCommodityDisplayName(pc)}: {fmtCurrency(pc.rate)}/{getRateUnitLabel(pc, settlementCommodities)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Detail view ─────────────────────────────────────────────────────────────
const DetailView = ({
  settlement,
  onAccept,
  onCounter,
  onCancel,
  onUploadInvoice,
  onViewInvoice,
  onDownloadInvoice,
  invoiceActionLoading,
  invoiceActionError,
  respondLoading,
  cancelLoading,
  uploadLoading,
}) => {
  const isPending  = settlement.status === "pending"
  const isAccepted = settlement.status === "accepted"
  const turnInfo   = settlement.turn_info || null
  const proposals  = settlement.proposals || []
  const commodityRows = getCommodityBreakdownRows(settlement)
  const commodityTotal = commodityRows.reduce((sum, row) => sum + (row.lineTotal || 0), 0)

  return (
    <div>
      {/* ── Header summary cards ── */}
      <Row className="mb-3 g-2">
        {[
          { label: "Contract",     value: settlement.contract?.contract_number || fmt(settlement.contract_id) },
          { label: "Seller",       value: getSellerName(settlement) },
          { label: "Buyer",        value: getBuyerName(settlement) },
          { label: "Settlement Type", value: <SettlementTypePill value={settlement.settlement_type} /> },
          { label: "Settlement Amount", value: getSettlementAmount(settlement) },
        ].map(({ label, value }) => (
          <Col key={label} xs={6} md={4} lg={label === "Settlement Type" ? 3 : 3}>
            <div style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e9ecef", backgroundColor: "#f8f9fa", height: "100%" }}>
              <p style={{ fontSize: 10, color: "#74788d", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#495057", margin: "4px 0 0" }}>{value}</div>
            </div>
          </Col>
        ))}
      </Row>

      <div className="mb-3" style={{ border: "1px solid #e9ecef", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "10px 14px", borderBottom: "1px solid #e9ecef", background: "#f8f9fa", fontSize: 12, fontWeight: 700, color: "#495057" }}>
          Commodity Breakdown
        </div>
        {commodityRows.length === 0 ? (
          <div className="p-3 text-muted" style={{ fontSize: 12 }}>No commodity breakup available.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ fontSize: 11, fontWeight: 700, color: "#74788d" }}>Commodity</th>
                  <th style={{ fontSize: 11, fontWeight: 700, color: "#74788d" }}>Quantity</th>
                  <th style={{ fontSize: 11, fontWeight: 700, color: "#74788d" }}>Rate</th>
                  <th style={{ fontSize: 11, fontWeight: 700, color: "#74788d" }}>Rate Unit</th>
                  <th style={{ fontSize: 11, fontWeight: 700, color: "#74788d" }}>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {commodityRows.map(row => (
                  <tr key={row.key}>
                    <td style={{ fontSize: 12, fontWeight: 600, color: "#495057" }}>{row.name}</td>
                    <td style={{ fontSize: 12 }}>
                      {!isNaN(row.quantity)
                        ? `${fmtNumber(row.quantity)}${row.quantityUnit ? ` ${row.quantityUnit}` : ""}`
                        : "—"}
                    </td>
                    <td style={{ fontSize: 12 }}>{fmtCurrency(row.rate)}</td>
                    <td style={{ fontSize: 12 }}>{fmt(row.rateUnit)}</td>
                    <td style={{ fontSize: 12, fontWeight: 700 }}>{fmtCurrency(row.lineTotal)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={4} style={{ fontSize: 12, fontWeight: 700, textAlign: "right", background: "#f8f9fa" }}>Total</td>
                  <td style={{ fontSize: 12, fontWeight: 800, background: "#f8f9fa" }}>{fmtCurrency(commodityTotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Row className="mb-3 g-2">
        {[
          { label: "Payable By",   value: <RolePill role={settlement.payable_by} /> },
          { label: "Initiated By", value: <div className="d-flex align-items-center gap-2"><RolePill role={settlement.initiating_party_role} /><span style={{ fontSize: 11, color: "#74788d" }}>{getInitiatingCompanyName(settlement)}</span></div> },
        ].map(({ label, value }) => (
          <Col key={label} xs={6} md={6}>
            <div style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e9ecef", backgroundColor: "#f8f9fa", height: "100%" }}>
              <p style={{ fontSize: 10, color: "#74788d", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#495057", margin: "4px 0 0" }}>{value}</div>
            </div>
          </Col>
        ))}
      </Row>

      {/* ── Accepted result banner ── */}
      {isAccepted && (
        <div style={{ padding: "14px 18px", borderRadius: 8, backgroundColor: "#e6f9f6", border: "1px solid #0ab39c40", marginBottom: 16 }}>
          <Row>
            <Col xs={6}><p style={{ fontSize: 10, color: "#0ab39c", margin: 0, textTransform: "uppercase", fontWeight: 700 }}>Final Amount</p><p style={{ fontSize: 18, fontWeight: 800, color: "#0ab39c", margin: 0 }}>{fmtCurrency(settlement.final_total_amount ?? settlement.final_amount)}</p></Col>
            <Col xs={6}><p style={{ fontSize: 10, color: "#0ab39c", margin: 0, textTransform: "uppercase", fontWeight: 700 }}>Accepted At</p><p style={{ fontSize: 13, fontWeight: 600, color: "#0ab39c", margin: 0 }}>{fmtDate(settlement.accepted_at)}</p></Col>
          </Row>
        </div>
      )}

      {/* ── Turn info banner ── */}
      {isPending && turnInfo && (
        <div style={{ padding: "10px 14px", borderRadius: 8, backgroundColor: "#fff3e0", border: "1px solid #fd7e1440", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <i className="bx bx-time-five" style={{ fontSize: 18, color: "#fd7e14" }} />
          <span style={{ fontSize: 13, color: "#fd7e14", fontWeight: 600 }}>
            Waiting for <strong>{turnInfo.current_turn}</strong> to respond. &nbsp;
            Last offer: {fmtCurrency(turnInfo.last_total_amount)} @ {fmtCurrency(turnInfo.last_rate)}/{turnInfo.last_rate_unit || turnInfo.rate_unit || "unit"} (Round {turnInfo.round})
          </span>
        </div>
      )}

      {/* ── Action buttons ── */}
      {isPending && (
        <div className="d-flex gap-2 mb-4 flex-wrap">
          <Button color="success" size="sm" onClick={onAccept} disabled={respondLoading || cancelLoading}>
            <i className="bx bx-check me-1" />Accept
          </Button>
          <Button color="primary" size="sm" outline onClick={onCounter} disabled={respondLoading || cancelLoading}>
            <i className="bx bx-transfer me-1" />Counter-Offer
          </Button>
          <Button color="danger" size="sm" outline onClick={onCancel} disabled={respondLoading || cancelLoading}>
            <i className="bx bx-x me-1" />Cancel Settlement
          </Button>
        </div>
      )}

      {/* ── Upload invoice button ── */}
      {isAccepted && !settlement.settlement_invoice && (
        <div className="mb-4">
          <Button color="primary" size="sm" onClick={onUploadInvoice} disabled={uploadLoading}>
            <i className="bx bx-cloud-upload me-1" />Upload Settlement Invoice
          </Button>
          <span className="text-muted ms-2" style={{ fontSize: 12 }}>Non-initiating party must upload the invoice.</span>
        </div>
      )}

      {isAccepted && settlement.settlement_invoice && (
        <div className="mb-4" style={{ padding: "10px 14px", borderRadius: 8, background: "#e6f9f6", border: "1px solid #0ab39c40" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <i className="bx bx-check-circle" style={{ color: "#0ab39c", fontSize: 16 }} />
            <span style={{ fontSize: 12, color: "#0ab39c", fontWeight: 600 }}>Invoice uploaded successfully</span>
            <div className="ms-auto d-flex gap-2">
              <Button color="primary" outline size="sm" onClick={onViewInvoice} disabled={invoiceActionLoading}>
                <i className="bx bx-show me-1" />View Invoice
              </Button>
              <Button color="primary" size="sm" onClick={onDownloadInvoice} disabled={invoiceActionLoading}>
                <i className="bx bx-download me-1" />Download Invoice
              </Button>
            </div>
          </div>
          {invoiceActionError && (
            <div className="alert alert-danger mt-2 mb-0" style={{ fontSize: 12, padding: "6px 10px" }}>{invoiceActionError}</div>
          )}
        </div>
      )}

      {/* ── Negotiation history ── */}
      <h6 style={{ color: "#495057", fontWeight: 700, marginBottom: 12 }}>
        <i className="bx bx-history me-2 text-primary" />Negotiation History ({proposals.length} round{proposals.length !== 1 ? "s" : ""})
      </h6>
      <NegotiationTimeline proposals={proposals} settlementCommodities={settlement.commodities || []} />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
const SettlementRequests = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    settlements, settlementsLoading, settlementsError,
    settlement, settlementLoading, settlementError,
    respondLoading, respondSuccess, respondError,
    cancelLoading, cancelSuccess, cancelError,
    uploadLoading, uploadSuccess, uploadError,
  } = useSelector(s => s.ContractSettlement || {})
  const settlementsList = Array.isArray(settlements) ? settlements : []

  // ── local state ──
  const [statusFilter, setStatusFilter] = useState("")
  const [settlementTypeFilter, setSettlementTypeFilter] = useState("")
  const [detailModal,  setDetailModal]  = useState(false)
  const [respondModal, setRespondModal] = useState({ open: false, action: null })
  const [cancelModal,  setCancelModal]  = useState(false)
  const [uploadModal,  setUploadModal]  = useState(false)

  const [counterRates, setCounterRates] = useState({}) // { [commodity_category_id]: "rate_string" }
  const [respondErr,   setRespondErr]   = useState("")
  const [invoiceFile, setInvoiceFile] = useState(null)
  const [invoiceActionLoading, setInvoiceActionLoading] = useState(false)
  const [invoiceActionError, setInvoiceActionError] = useState("")

  // ── load list ──
  const loadList = useCallback(() => {
    dispatch(getAllSettlements(statusFilter || undefined))
  }, [dispatch, statusFilter])

  const displayedSettlements = useMemo(() => {
    if (!settlementTypeFilter) return settlementsList
    return settlementsList.filter(s =>
      String(s?.settlement_type || "").toLowerCase() === String(settlementTypeFilter).toLowerCase()
    )
  }, [settlementsList, settlementTypeFilter])

  useEffect(() => { loadList() }, [loadList])

  // ── respond success ──
  useEffect(() => {
    if (respondSuccess) {
      setRespondModal({ open: false, action: null })
      setCounterRates({}); setRespondErr("")
      dispatch(clearRespondToSettlement())
      if (settlement) dispatch(getSettlementById(settlement.id))
      loadList()
    }
  }, [respondSuccess, dispatch, settlement, loadList])

  // ── cancel success ──
  useEffect(() => {
    if (cancelSuccess) {
      setCancelModal(false)
      dispatch(clearCancelSettlement())
      if (settlement) dispatch(getSettlementById(settlement.id))
      loadList()
    }
  }, [cancelSuccess, dispatch, settlement, loadList])

  // ── upload success ──
  useEffect(() => {
    if (uploadSuccess) {
      setUploadModal(false)
      setInvoiceFile(null)
      dispatch(clearUploadSettlementInvoice())
      if (settlement) dispatch(getSettlementById(settlement.id))
      loadList()
    }
  }, [uploadSuccess, dispatch, settlement, loadList])

  // ── open / close detail ──
  const openDetail = id => {
    dispatch(clearSettlementById())
    dispatch(getSettlementById(id))
    setDetailModal(true)
  }

  const closeDetail = () => {
    setDetailModal(false)
    dispatch(clearSettlementById())
    dispatch(clearRespondToSettlement())
    dispatch(clearCancelSettlement())
    dispatch(clearUploadSettlementInvoice())
    setCounterRates({}); setRespondErr("")
    setInvoiceFile(null)
    setInvoiceActionError("")
  }

  const handleInvoiceAction = async (action) => {
    if (!settlement?.settlement_invoice) return
    try {
      setInvoiceActionLoading(true)
      setInvoiceActionError("")
      const response = await getJwtUploadDownloadUrl({ key: settlement.settlement_invoice, sensitive: true })
      let url = extractDownloadUrl(response)

      // Some backends return a second API proxy URL in `url`; resolve it once more to the actual storage URL.
      if (isDownloadProxyUrl(url)) {
        const nestedResponse = await get(url)
        url = extractDownloadUrl(nestedResponse)
      }

      if (!url) throw new Error("Could not get invoice download URL")

      if (action === "view") {
        window.open(url, "_blank", "noopener,noreferrer")
      } else {
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", "settlement-invoice")
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      setInvoiceActionError(error?.message || "Failed to open invoice")
    } finally {
      setInvoiceActionLoading(false)
    }
  }

  // ── respond submit ──
  const submitRespond = () => {
    if (!settlement) return
    if (respondModal.action === "counter") {
      const lockedCommodities = settlement.commodities || []
      const allFilled = lockedCommodities.every(c => {
        const r = counterRates[c.commodity_category_id]
        return r && parseFloat(r) > 0
      })
      if (!allFilled || lockedCommodities.length === 0) {
        setRespondErr("Please enter a valid rate for every commodity"); return
      }
      const commodities = lockedCommodities.map(c => ({
        commodity_category_id:    c.commodity_category_id,
        commodity_subcategory_id: c.commodity_subcategory_id || null,
        commodity_variety_id:     c.commodity_variety_id     || null,
        rate:                     parseFloat(counterRates[c.commodity_category_id]),
      }))
      setRespondErr("")
      dispatch(respondToSettlement(settlement.id, "counter", commodities))
      return
    }
    setRespondErr("")
    dispatch(respondToSettlement(settlement.id, respondModal.action, undefined))
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title="Contract Settlement" breadcrumbItem="Settlement Requests" />

        {/* ── Toolbar ── */}
        <Row className="mb-3 align-items-center g-2">
          <Col xs={12} md={4}>
            <Input type="select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ borderRadius: 8, fontSize: 13 }}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="cancelled">Cancelled</option>
            </Input>
          </Col>
          <Col xs={12} md={4}>
            <Input type="select" value={settlementTypeFilter} onChange={e => setSettlementTypeFilter(e.target.value)} style={{ borderRadius: 8, fontSize: 13 }}>
              <option value="">All Settlement Types</option>
              <option value="Demand">Demand</option>
              <option value="Pay">Pay</option>
            </Input>
          </Col>
          <Col xs="auto">
            <Button color="primary" outline size="sm" onClick={loadList} disabled={settlementsLoading}>
              <i className="bx bx-refresh me-1" />Refresh
            </Button>
          </Col>
          <Col xs="auto">
            <Button color="warning" size="sm" onClick={() => navigate("/contract-settlement") }>
              <i className="bx bx-plus-circle me-1" />Raise Settlement
            </Button>
          </Col>
        </Row>

        {/* ── Settlements list ── */}
        <Card>
          <CardBody>
            {settlementsLoading ? (
              <div className="text-center py-5"><Spinner color="primary" /></div>
            ) : settlementsError ? (
              <div className="alert alert-danger">{settlementsError}</div>
            ) : displayedSettlements.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bx bx-file-blank" style={{ fontSize: 40 }} /><br />
                <span style={{ fontSize: 14 }}>No settlement proposals found.</span>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead style={{ backgroundColor: "#f8f9fa" }}>
                    <tr>
                      {["ID", "Contract", "Seller", "Buyer", "Commodity", "Qty Offered", "Settlement Type", "Amount", "Payable By", "Status", "Created", "Action"].map(h => (
                        <th key={h} style={{ fontWeight: 600, fontSize: 12, color: "#495057", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayedSettlements.map(s => (
                      <tr key={s.id} style={{ cursor: "pointer" }}>
                        <td><Badge color="light" className="text-dark" style={{ fontWeight: 600 }}>#{s.id}</Badge></td>
                        <td><span style={{ fontWeight: 600, fontSize: 12 }}>{s.contract?.contract_number || fmt(s.contract_id)}</span></td>
                        <td style={{ fontSize: 12, fontWeight: 600 }}>{getSellerName(s)}</td>
                        <td style={{ fontSize: 12, fontWeight: 600 }}>{getBuyerName(s)}</td>
                        <td style={{ fontSize: 12 }}>{getCommodityNames(s.commodities || [])}</td>
                        <td style={{ fontSize: 12, fontWeight: 600 }}>{getTotalQuantityOffered(s.commodities || [])}</td>
                        <td><SettlementTypePill value={s.settlement_type} /></td>
                        <td style={{ fontSize: 12, fontWeight: 700 }}>{getSettlementAmount(s)}</td>
                        <td><RolePill role={s.payable_by} /></td>
                        <td><StatusPill status={s.status} /></td>
                        <td style={{ fontSize: 11, color: "#74788d", whiteSpace: "nowrap" }}>{fmtDate(s.created_at)}</td>
                        <td>
                          <Button color="primary" size="sm" outline onClick={() => openDetail(s.id)} style={{ whiteSpace: "nowrap" }}>
                            <i className="bx bx-show me-1" />View &amp; Manage
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </Container>

      {/* ══════════════ DETAIL MODAL ══════════════ */}
      <Modal isOpen={detailModal} toggle={closeDetail} size="xl" scrollable>
        <ModalHeader toggle={closeDetail} style={{ borderBottom: "2px solid #fd7e14" }}>
          <div className="d-flex align-items-center gap-2">
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "#fff3e0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bx bx-money" style={{ color: "#fd7e14", fontSize: 15 }} />
            </div>
            <span style={{ fontWeight: 700 }}>Settlement Detail</span>
            {settlement && <StatusPill status={settlement.status} />}
          </div>
        </ModalHeader>
        <ModalBody>
          {settlementLoading ? (
            <div className="text-center py-5"><Spinner color="primary" /></div>
          ) : settlementError ? (
            <div className="alert alert-danger">{settlementError}</div>
          ) : settlement ? (
            <DetailView
              settlement={settlement}
              onAccept={() => setRespondModal({ open: true, action: "accept" })}
              onCounter={() => {
                // Pre-fill rates from the last proposal's commodity rates
                const lastProposal = (settlement.proposals || []).slice(-1)[0]
                const initRates = {}
                if (lastProposal && lastProposal.commodities) {
                  lastProposal.commodities.forEach(c => {
                    if (c.commodity_category_id) initRates[c.commodity_category_id] = String(c.rate || "")
                  })
                }
                setCounterRates(initRates); setRespondErr(""); setRespondModal({ open: true, action: "counter" })
              }}
              onCancel={() => setCancelModal(true)}
              onUploadInvoice={() => setUploadModal(true)}
              onViewInvoice={() => handleInvoiceAction("view")}
              onDownloadInvoice={() => handleInvoiceAction("download")}
              invoiceActionLoading={invoiceActionLoading}
              invoiceActionError={invoiceActionError}
              respondLoading={respondLoading}
              cancelLoading={cancelLoading}
              uploadLoading={uploadLoading}
            />
          ) : null}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" outline size="sm" onClick={closeDetail}>Close</Button>
        </ModalFooter>
      </Modal>

      {/* ══════════════ RESPOND MODAL ══════════════ */}
      <Modal isOpen={respondModal.open} toggle={() => { if (!respondLoading) setRespondModal({ open: false, action: null }) }} size="md">
        <ModalHeader toggle={() => { if (!respondLoading) setRespondModal({ open: false, action: null }) }}>
          {respondModal.action === "accept" ? "Accept Settlement" : "Submit Counter-Offer"}
        </ModalHeader>
        <ModalBody>
          {(respondError || respondErr) && <div className="alert alert-danger">{respondError || respondErr}</div>}
          {respondModal.action === "accept" ? (
            <p className="text-muted" style={{ fontSize: 13 }}>
              Accepting will finalise the settlement. The non-initiating party will then need to upload the settlement invoice.
            </p>
          ) : (
            // Counter-offer: one rate input per locked commodity
            <div>
              {(settlement?.commodities || []).length === 0 ? (
                <p className="text-muted" style={{ fontSize: 13 }}>No commodity data available for counter-offer.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {(settlement?.commodities || []).map((c, idx) => {
                    const catId = c.commodity_category_id
                    const name  = getCommodityDisplayName(c)
                    const qtyDisplay = c.quantity_offered
                      ? `${parseFloat(c.quantity_offered).toLocaleString("en-IN")} ${c.quantity_unit || ""}`.trim()
                      : null
                    return (
                      <div key={catId || idx} style={{ border: "1px solid #e9ecef", borderLeft: "3px solid #fd7e14", borderRadius: 10, padding: "12px 14px", background: "#fffaf6" }}>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                          <span style={{ fontWeight: 700, fontSize: 13, color: "#1a1f36" }}>{name}</span>
                          {qtyDisplay && (
                            <span style={{ fontSize: 11, color: "#74788d", marginLeft: "auto" }}>
                              Locked Qty: <strong>{qtyDisplay}</strong>
                            </span>
                          )}
                        </div>
                        <FormGroup className="mb-0">
                          <Label style={{ fontSize: 12, fontWeight: 600 }}>Counter Rate per Unit (₹) <span className="text-danger">*</span></Label>
                          <Input
                            type="number" min="0.01" step="0.01" placeholder="e.g. 2450.00"
                            value={counterRates[catId] || ""}
                            onChange={e => { setCounterRates(r => ({ ...r, [catId]: e.target.value })); setRespondErr("") }}
                          />
                        </FormGroup>
                      </div>
                    )
                  })}
                </div>
              )}
              <p className="text-muted mt-2 mb-0" style={{ fontSize: 11 }}>
                Quantities are locked. You may only adjust the rate per commodity.
              </p>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" outline size="sm" onClick={() => setRespondModal({ open: false, action: null })} disabled={respondLoading}>Cancel</Button>
          <Button color={respondModal.action === "accept" ? "success" : "primary"} size="sm" onClick={submitRespond} disabled={respondLoading}>
            {respondLoading ? <><Spinner size="sm" className="me-1" />Processing…</> : respondModal.action === "accept" ? <><i className="bx bx-check me-1" />Accept</> : <><i className="bx bx-transfer me-1" />Submit Counter</>}
          </Button>
        </ModalFooter>
      </Modal>

      {/* ══════════════ CANCEL MODAL ══════════════ */}
      <Modal isOpen={cancelModal} toggle={() => { if (!cancelLoading) setCancelModal(false) }} size="sm">
        <ModalHeader toggle={() => { if (!cancelLoading) setCancelModal(false) }}>Cancel Settlement</ModalHeader>
        <ModalBody>
          {cancelError && <div className="alert alert-danger">{cancelError}</div>}
          <p className="text-muted" style={{ fontSize: 13 }}>Cancel this settlement? The locked quantity will be released.</p>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" outline size="sm" onClick={() => setCancelModal(false)} disabled={cancelLoading}>No, Keep</Button>
          <Button color="danger" size="sm" onClick={() => settlement && dispatch(cancelSettlement(settlement.id))} disabled={cancelLoading}>
            {cancelLoading ? <><Spinner size="sm" className="me-1" />Cancelling…</> : <><i className="bx bx-x me-1" />Yes, Cancel</>}
          </Button>
        </ModalFooter>
      </Modal>

      {/* ══════════════ UPLOAD INVOICE MODAL ══════════════ */}
      <Modal isOpen={uploadModal} toggle={() => { if (!uploadLoading) { setUploadModal(false); setInvoiceFile(null) } }} size="md">
        <ModalHeader toggle={() => { if (!uploadLoading) { setUploadModal(false); setInvoiceFile(null) } }}>
          <i className="bx bx-upload me-2 text-primary" />Upload Settlement Invoice
        </ModalHeader>
        <ModalBody>
          {uploadError && <div className="alert alert-danger">{uploadError}</div>}
          <p className="text-muted" style={{ fontSize: 12, marginBottom: 14 }}>The non-initiating party uploads the invoice after the settlement is accepted.</p>
          <FormGroup>
            <Label style={{ fontSize: 13, fontWeight: 600 }}>Invoice File <span className="text-danger">*</span></Label>
            <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setInvoiceFile(e.target.files[0] || null)} />
            {invoiceFile && (
              <p className="text-success mt-1" style={{ fontSize: 12 }}>
                <i className="bx bx-file me-1" />{invoiceFile.name} ({(invoiceFile.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </FormGroup>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" outline size="sm" onClick={() => { setUploadModal(false); setInvoiceFile(null) }} disabled={uploadLoading}>Cancel</Button>
          <Button color="primary" size="sm" disabled={uploadLoading || !invoiceFile} onClick={() => settlement && invoiceFile && dispatch(uploadSettlementInvoice(settlement.id, invoiceFile, settlement.contract_id))}>
            {uploadLoading ? <><Spinner size="sm" className="me-1" />Uploading…</> : <><i className="bx bx-cloud-upload me-1" />Upload</>}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

export default SettlementRequests
