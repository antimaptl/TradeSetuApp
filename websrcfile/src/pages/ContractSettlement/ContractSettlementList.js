import React, { useEffect, useState, useMemo } from "react"
import { useSelector, useDispatch } from "react-redux"
import {
  Container, Row, Col, Card, CardBody, Spinner, Input,
  Modal, ModalHeader, ModalBody, ModalFooter,
  FormGroup, Label, Button,
} from "reactstrap"
import Breadcrumb from "components/Common/Breadcrumb"
import ContractDetailModal from "pages/Contract/ContractDetailModal"
import { getAllContractsForLoading, proposeSettlement, clearProposeSettlement } from "store/actions"
import { getJwtContractLoadingBalance } from "helpers/fakebackend_helper"

// ─── helpers ──────────────────────────────────────────────────────────────────
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"

const fmtCurrency = v => {
  const n = parseFloat(v)
  return isNaN(n) ? "—" : "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
}

const fmtQty = commodities => {
  const total = (commodities || []).reduce((s, c) => s + (parseFloat(c.quantity) || 0), 0)
  const unit  = (commodities || [])[0]?.quantity_unit || ""
  return total > 0 ? `${total.toLocaleString("en-IN")} ${unit}`.trim() : "—"
}

const STATUS_CFG = {
  active:    { color: "#0ab39c", bg: "#e6f9f6", label: "Active" },
  pending:   { color: "#f1b44c", bg: "#fdf6e3", label: "Pending" },
  completed: { color: "#556ee6", bg: "#eef0fb", label: "Completed" },
  cancelled: { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
}
const getStatusCfg = s => STATUS_CFG[(s || "").toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: s || "N/A" }

const ContractCard = ({ contract, loggedInCompanyId, onViewDetails, onRaiseSettlement }) => {
  const commodities = contract.commodityDetails || contract.commodity_details || []
  const loadings    = contract.loadings || contract.loading_details || []
  const sc          = getStatusCfg(contract.status)
  const isOwner     = contract.company_id === loggedInCompanyId
  const contractNo  = contract.contract_no || contract.contract_number || "—"
  const seller      = contract.seller_name || contract.seller?.party_name || "—"
  const buyer       = contract.buyer_name  || contract.buyer?.party_name  || "—"
  const totalQty    = commodities.reduce((sum, c) => sum + parseFloat(c.quantity ?? c.qty ?? 0), 0)

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e9ecef",
        borderLeft: `4px solid ${sc.color}`,
        borderRadius: 12,
        padding: "16px 20px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        transition: "box-shadow .2s, transform .15s",
        cursor: "default",
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.10)"; e.currentTarget.style.transform = "translateY(-1px)" }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "none" }}
    >
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 16 }}>

        {/* ── Icon + Contract No ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 180, flex: "0 0 auto" }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: `${sc.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="bx bx-file" style={{ fontSize: 22, color: sc.color }} />
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: "#1a1f36" }}>{contractNo}</p>
            <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
              <i className="bx bx-calendar" style={{ marginRight: 3 }} />{fmtDate(contract.contract_date || contract.created_at)}
            </p>
            {isOwner && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 7px", borderRadius: 10, background: "#e6f9f6", color: "#0ab39c", fontSize: 10, fontWeight: 600, border: "1px solid #0ab39c30", marginTop: 3 }}>
                <i className="bx bx-check-circle" style={{ fontSize: 10 }} />Shared
              </span>
            )}
          </div>
        </div>

        {/* ── Seller → Buyer ── */}
        <div style={{ flex: "1 1 220px", display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Seller</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seller}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#d1d5db", flexShrink: 0 }}>
            <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
            <i className="bx bx-right-arrow-alt" style={{ fontSize: 18 }} />
            <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Buyer</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{buyer}</p>
          </div>
        </div>

        {/* ── Commodity list (stacked) ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "0 0 auto" }}>
          {commodities.map((c, ci) => {
            const qty  = parseFloat(c.quantity ?? c.qty ?? 0)
            const unit = c.quantity_unit || ""
            return (
              <span key={ci} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#f3f4f8", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #e9ecef" }}>
                <i className="bx bx-package" style={{ fontSize: 12 }} />
                {c.commodity_name || "Commodity"}
                {qty > 0 && (
                  <span style={{ color: "#374151", fontWeight: 500 }}>
                    &nbsp;·&nbsp;{qty % 1 === 0 ? qty.toLocaleString("en-IN") : qty.toLocaleString("en-IN", { maximumFractionDigits: 3 })}{unit ? ` ${unit}` : ""}
                  </span>
                )}
                {c.price ? (
                  <span style={{ color: "#374151", fontWeight: 500 }}>
                    &nbsp;·&nbsp;₹{parseFloat(c.price).toLocaleString("en-IN", { maximumFractionDigits: 2 })}{c.price_unit ? `/${c.price_unit}` : ""}
                  </span>
                ) : null}
              </span>
            )
          })}
        </div>

        {/* ── Total qty ── */}
        {totalQty > 0 && (
          <div style={{ flex: "0 0 auto" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 600, border: "1px solid #f1b44c20" }}>
              <i className="bx bx-cube" style={{ fontSize: 12 }} />
              {totalQty % 1 === 0 ? totalQty.toLocaleString("en-IN") : totalQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
            </span>
          </div>
        )}

        {/* ── Loading count + Status + Buttons ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", marginLeft: "auto" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: loadings.length ? "#e6f9f6" : "#f3f4f8", color: loadings.length ? "#0ab39c" : "#9ca3af", fontSize: 11, fontWeight: 600, border: `1px solid ${loadings.length ? "#0ab39c30" : "#e5e7eb"}` }}>
            <i className="bx bxs-truck" style={{ fontSize: 12 }} />
            {loadings.length ? `${loadings.length} Loading${loadings.length !== 1 ? "s" : ""}` : "No Loading"}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: sc.bg, color: sc.color, fontSize: 11, fontWeight: 700, border: `1px solid ${sc.color}30` }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc.color, display: "inline-block" }} />
            {sc.label}
          </span>
          <button
            type="button"
            onClick={() => onViewDetails(contract)}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, background: "#fff", color: "#556ee6", border: "1px solid #556ee630", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}
          >
            <i className="bx bx-show" style={{ fontSize: 15 }} />View
          </button>
          <button
            type="button"
            onClick={() => onRaiseSettlement(contract)}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, background: "#fd7e14", color: "#fff", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(253,126,20,0.35)" }}
          >
            <i className="bx bx-money" style={{ fontSize: 15 }} />Raise Settlement
          </button>
        </div>

      </div>
    </div>
  )
}

// ─── Propose Settlement Modal ─────────────────────────────────────────────────
const ProposeSettlementModal = ({ isOpen, toggle, contract, proposeLoading, proposeError, onSubmit }) => {
  const allCommodities = contract ? (contract.commodityDetails || contract.commodity_details || []) : []
  const [balanceReport, setBalanceReport] = useState(null)
  const [balanceLoading, setBalanceLoading] = useState(false)
  const [settlementType, setSettlementType] = useState("Demand")

  const normId = v => (v === null || v === undefined || v === "" ? null : parseInt(v, 10))

  const getCommodityBalance = c => {
    if (!balanceReport || !Array.isArray(balanceReport.balance_report)) return null
    const catId = normId(c.commodity_id || c.category_id || c.commodity_category_id)
    const subId = normId(c.commodity_subcategory_id || c.subcategory_id)
    const varId = normId(c.commodity_variety_id || c.variety_id)
    return balanceReport.balance_report.find(item => (
      normId(item.commodity_category_id) === catId &&
      normId(item.commodity_subcategory_id) === subId &&
      normId(item.commodity_variety_id) === varId
    )) || null
  }

  useEffect(() => {
    let mounted = true
    const fetchBalance = async () => {
      if (!isOpen || !contract?.id) return
      try {
        setBalanceLoading(true)
        const response = await getJwtContractLoadingBalance(contract.id)
        if (mounted) setBalanceReport(response)
      } catch (error) {
        if (mounted) setBalanceReport(null)
      } finally {
        if (mounted) setBalanceLoading(false)
      }
    }
    fetchBalance()
    return () => { mounted = false }
  }, [isOpen, contract?.id])

  // Build option objects once from contract commodities
  const commodityOptions = allCommodities.map((c, idx) => {
    const commodityBalance = getCommodityBalance(c)
    const catId = String(c.commodity_id || c.category_id || c.commodity_category_id || "")
    const subId = String(c.commodity_subcategory_id || c.subcategory_id || "")
    const varId = String(c.commodity_variety_id || c.variety_id || "")
    const name  = [c.commodity_name, c.commodity_subcategory_name, c.commodity_variety_name].filter(Boolean).join(" › ")
    const qty   = parseFloat(commodityBalance?.contract_quantity ?? c.quantity ?? c.qty ?? 0)
    const unit  = commodityBalance?.quantity_unit || c.quantity_unit || ""
    const balanceQty = parseFloat(commodityBalance?.balance_quantity)
    const maxAllowed = parseFloat(commodityBalance?.max_allowed)
    const totalLoaded = parseFloat(commodityBalance?.total_loaded)
    const rawMaxQty = parseFloat(
      commodityBalance?.balance_quantity ??
      c.open_quantity ??
      c.balance_quantity ??
      c.available_quantity ??
      c.remaining_quantity ??
      commodityBalance?.max_allowed ??
      c.max_allowed ??
      c.quantity ??
      c.qty ??
      0
    )
    const maxQty = (!isNaN(rawMaxQty) && rawMaxQty > 0) ? rawMaxQty : qty
    const label = name + (qty > 0 ? ` (${qty.toLocaleString("en-IN")} ${unit})` : "")
    return {
      idx, label, name, catId, subId, varId,
      qty, maxQty, unit,
      maxAllowed: !isNaN(maxAllowed) ? maxAllowed : null,
      totalLoaded: !isNaN(totalLoaded) ? totalLoaded : null,
      openQty: !isNaN(balanceQty) ? balanceQty : null,
      price: c.price,
      priceUnit: c.price_unit,
    }
  })

  // rows: each is { optIdx: "" | "0" | "1"…, quantity_offered: "", rate: "" }
  const [rows,   setRows]   = useState([{ optIdx: "", quantity_offered: "", rate: "" }])
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isOpen) {
      setRows([{ optIdx: allCommodities.length === 1 ? "0" : "", quantity_offered: "", rate: "" }])
      setSettlementType("Demand")
      setErrors({})
    } else {
      setRows([{ optIdx: "", quantity_offered: "", rate: "" }])
      setSettlementType("Demand")
      setErrors({})
    }
  }, [isOpen]) // eslint-disable-line

  const usedIdxes    = rows.map(r => r.optIdx).filter(v => v !== "")
  const availableFor = rowIdx =>
    commodityOptions.filter(opt =>
      !usedIdxes.includes(String(opt.idx)) || String(opt.idx) === rows[rowIdx]?.optIdx
    )

  const handleSelectCommodity = (rowIdx, optIdxStr) => {
    setRows(r => r.map((row, i) => i === rowIdx
      ? { ...row, optIdx: optIdxStr, rate: "" }
      : row
    ))
    setErrors(e => { const n = { ...e }; delete n[`commodity_${rowIdx}`]; return n })
  }

  const updateRow = (rowIdx, field, value) => {
    setRows(r => r.map((row, i) => i === rowIdx ? { ...row, [field]: value } : row))
    setErrors(e => { const n = { ...e }; delete n[`${field}_${rowIdx}`]; return n })
  }

  const addRow    = () => setRows(r => [...r, { optIdx: "", quantity_offered: "", rate: "" }])
  const removeRow = rowIdx => { setRows(r => r.filter((_, i) => i !== rowIdx)); setErrors({}) }

  const canAddMore = usedIdxes.length < commodityOptions.length && rows.length < commodityOptions.length

  const validate = () => {
    const e = {}
    rows.forEach((row, idx) => {
      const opt = row.optIdx !== "" ? commodityOptions[parseInt(row.optIdx)] : null
      const offeredQty = parseFloat(String(row.quantity_offered || "").trim())
      const rateValue = parseFloat(String(row.rate || "").trim())
      if (row.optIdx === "")                                               e[`commodity_${idx}`]        = "Please select a commodity"
      if (!Number.isFinite(offeredQty) || offeredQty <= 0)                  e[`quantity_offered_${idx}`] = "Required"
      if (opt && !isNaN(offeredQty) && opt.maxQty > 0 && offeredQty > opt.maxQty) {
        e[`quantity_offered_${idx}`] = `Cannot exceed open quantity ${opt.maxQty.toLocaleString("en-IN")} ${opt.unit}`.trim()
      }
      if (!Number.isFinite(rateValue) || rateValue <= 0)                    e[`rate_${idx}`]             = "Required"
      if (row.optIdx !== "" && !String(opt?.unit || "").trim())            e[`quantity_offered_${idx}`] = "Quantity unit missing for selected commodity"
    })
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSubmit({
      contract_id: contract.id,
      settlement_type: settlementType,
      commodities: rows.map(r => {
        const opt = commodityOptions[parseInt(r.optIdx)] || {}
        const quantityOffered = parseFloat(String(r.quantity_offered || "").trim())
        const rateValue = parseFloat(String(r.rate || "").trim())
        const quantityUnit = String(opt.unit || "").trim()
        return {
          commodity_category_id:    opt.catId ? parseInt(opt.catId) : null,
          commodity_subcategory_id: opt.subId ? parseInt(opt.subId) : null,
          commodity_variety_id:     opt.varId ? parseInt(opt.varId) : null,
          quantity_offered:         quantityOffered,
          quantity_unit:            quantityUnit,
          rate_unit:                String(opt.priceUnit || quantityUnit || "").trim(),
          rate:                     rateValue,
        }
      }),
    })
  }

  const estimatedTotal = rows.reduce((sum, r) => {
    const q = parseFloat(r.quantity_offered), rt = parseFloat(r.rate)
    return (!isNaN(q) && !isNaN(rt) && q > 0 && rt > 0) ? sum + q * rt : sum
  }, 0)

  if (!contract) return null

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle} style={{ borderBottom: "2px solid #fd7e14" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "#fff3e0", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <i className="bx bx-money" style={{ color: "#fd7e14", fontSize: 16 }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#1a1f36" }}>Raise Settlement Proposal</div>
            <div style={{ fontSize: 12, color: "#74788d", fontWeight: 400 }}>
              Contract: <strong>{contract.contract_no || contract.contract_number}</strong>
            </div>
          </div>
        </div>
      </ModalHeader>

      <ModalBody>
        {proposeError && (
          <div style={{ background: "#fff0f0", border: "1px solid #f46a6a40", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "#f46a6a", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <i className="bx bx-error-circle" style={{ fontSize: 16 }} />{proposeError}
          </div>
        )}

        {/* Contract summary strip */}
        <div style={{ background: "#f8f9fa", border: "1px solid #e9ecef", borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
          <Row>
            <Col xs={6} sm={4}>
              <p style={{ fontSize: 10, color: "#74788d", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Seller</p>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#495057", margin: 0 }}>{contract.seller_name || contract.seller?.party_name || "—"}</p>
            </Col>
            <Col xs={6} sm={4}>
              <p style={{ fontSize: 10, color: "#74788d", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Buyer</p>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#495057", margin: 0 }}>{contract.buyer_name || contract.buyer?.party_name || "—"}</p>
            </Col>
            <Col xs={6} sm={4}>
              <p style={{ fontSize: 10, color: "#74788d", margin: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>Total Commodities</p>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#495057", margin: 0 }}>{allCommodities.length}</p>
            </Col>
          </Row>
        </div>

        {/* Settlement type */}
        <div style={{ border: "1px solid #e9ecef", borderRadius: 8, padding: "10px 14px", marginBottom: 16, background: "#fff" }}>
          <FormGroup className="mb-0">
            <Label style={{ fontSize: 13, fontWeight: 700, color: "#495057" }}>
              Settlement Type <span className="text-danger">*</span>
            </Label>
            <Input
              type="select"
              value={settlementType}
              onChange={e => setSettlementType(e.target.value)}
              style={{ borderRadius: 8, fontSize: 13, maxWidth: 240 }}
            >
              <option value="Demand">Demand</option>
              <option value="Pay">Pay</option>
            </Input>
            <small style={{ color: "#74788d", fontSize: 11 }}>
              This will be submitted as <strong>{settlementType}</strong> in settlement request.
            </small>
          </FormGroup>
        </div>

        {/* Commodity rows – select → balance card → qty + rate */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {rows.map((row, rowIdx) => {
            const opt       = row.optIdx !== "" ? commodityOptions[parseInt(row.optIdx)] : null
            const available = availableFor(rowIdx)
            return (
              <div key={rowIdx} style={{ border: "1px solid #dee2e6", borderRadius: 10, padding: "14px 16px", background: "#fff" }}>

                {/* Row header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: "#495057" }}>Commodity {rowIdx + 1}</span>
                  {rows.length > 1 && (
                    <button type="button" onClick={() => removeRow(rowIdx)}
                      style={{ background: "none", border: "none", color: "#f46a6a", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
                      <i className="bx bx-trash" style={{ fontSize: 14 }} />Remove
                    </button>
                  )}
                </div>

                {/* Commodity dropdown */}
                <FormGroup>
                  <Label style={{ fontSize: 13, fontWeight: 600 }}>
                    Select Commodity <span className="text-danger">*</span>
                  </Label>
                  <Input
                    type="select"
                    value={row.optIdx}
                    onChange={e => handleSelectCommodity(rowIdx, e.target.value)}
                    invalid={!!errors[`commodity_${rowIdx}`]}
                    style={{ borderRadius: 8, fontSize: 13 }}
                  >
                    <option value="">— Choose a commodity —</option>
                    {available.map(o => (
                      <option key={o.idx} value={String(o.idx)}>{o.label}</option>
                    ))}
                  </Input>
                  {errors[`commodity_${rowIdx}`] && (
                    <div className="invalid-feedback d-block">{errors[`commodity_${rowIdx}`]}</div>
                  )}
                </FormGroup>

                {/* Balance info card — visible after commodity is selected */}
                {opt && (
                  <div style={{ background: "#e6f9f6", border: "1px solid #0ab39c40", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                      <i className="bx bx-info-circle" style={{ color: "#0ab39c", fontSize: 16, marginTop: 1, flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        {balanceLoading && (
                          <div style={{ fontSize: 12, color: "#495057", marginBottom: 4 }}>
                            <Spinner size="sm" className="me-1" />Loading open quantity...
                          </div>
                        )}
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
                          <span style={{ fontSize: 12, color: "#495057" }}>
                            Contract Qty:&nbsp;<strong style={{ color: "#1a1f36" }}>
                              {opt.qty > 0 ? `${opt.qty.toLocaleString("en-IN")} ${opt.unit}` : "—"}
                            </strong>
                          </span>
                          {opt.openQty !== null && (
                            <span style={{ fontSize: 12, color: "#495057" }}>
                              Open Qty:&nbsp;<strong style={{ color: "#0ab39c" }}>
                                {`${opt.openQty.toLocaleString("en-IN")} ${opt.unit}`}
                              </strong>
                            </span>
                          )}
                          <span style={{ fontSize: 12, color: "#495057" }}>
                            Max Allowed:&nbsp;<strong style={{ color: "#1a1f36" }}>
                              {opt.maxAllowed !== null ? `${opt.maxAllowed.toLocaleString("en-IN")} ${opt.unit}` : (opt.maxQty > 0 ? `${opt.maxQty.toLocaleString("en-IN")} ${opt.unit}` : "—")}
                            </strong>
                          </span>
                          {opt.totalLoaded !== null && (
                            <span style={{ fontSize: 12, color: "#495057" }}>
                              Already Loaded:&nbsp;<strong style={{ color: "#1a1f36" }}>
                                {`${opt.totalLoaded.toLocaleString("en-IN")} ${opt.unit}`}
                              </strong>
                            </span>
                          )}
                          {opt.price && (
                            <span style={{ fontSize: 12, color: "#495057" }}>
                              Contract Rate:&nbsp;<strong style={{ color: "#1a1f36" }}>
                                ₹{parseFloat(opt.price).toLocaleString("en-IN")}{opt.priceUnit ? `/${opt.priceUnit}` : ""}
                              </strong>
                            </span>
                          )}
                        </div>
                        <div style={{ marginTop: 4, fontSize: 13, fontWeight: 700, color: "#0ab39c" }}>
                          {opt.name}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quantity + Rate inputs */}
                <Row>
                  <Col md={6}>
                    <FormGroup className="mb-0">
                      <Label style={{ fontSize: 13, fontWeight: 600 }}>
                        Quantity Offered <span className="text-danger">*</span>
                      </Label>
                      <Input
                        type="number" min="0.001" step="0.001" placeholder="Enter quantity"
                        value={row.quantity_offered}
                        onChange={e => updateRow(rowIdx, "quantity_offered", e.target.value)}
                        invalid={!!errors[`quantity_offered_${rowIdx}`]}
                      />
                      {opt?.unit && <small style={{ color: "#74788d", fontSize: 11 }}>Unit: {opt.unit}</small>}
                      {opt?.maxQty > 0 && (
                        <small style={{ color: "#74788d", fontSize: 11, display: "block" }}>
                          Max you can offer: {opt.maxQty.toLocaleString("en-IN")} {opt.unit}
                        </small>
                      )}
                      {errors[`quantity_offered_${rowIdx}`] && (
                        <div className="invalid-feedback d-block">{errors[`quantity_offered_${rowIdx}`]}</div>
                      )}
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mb-0">
                      <Label style={{ fontSize: 13, fontWeight: 600 }}>
                        Rate per Unit (₹) <span className="text-danger">*</span>
                      </Label>
                      <Input
                        type="number" min="0.01" step="0.01" placeholder="e.g. 2500.00"
                        value={row.rate}
                        onChange={e => updateRow(rowIdx, "rate", e.target.value)}
                        invalid={!!errors[`rate_${rowIdx}`]}
                      />
                      {(opt?.priceUnit || opt?.unit) && (
                        <small style={{ color: "#74788d", fontSize: 11 }}>
                          Rate Unit: {opt.priceUnit || opt.unit}
                        </small>
                      )}
                      {errors[`rate_${rowIdx}`] && (
                        <div className="invalid-feedback d-block">{errors[`rate_${rowIdx}`]}</div>
                      )}
                    </FormGroup>
                  </Col>
                </Row>

              </div>
            )
          })}
        </div>

        {/* Add Commodity button */}
        {canAddMore && (
          <button
            type="button"
            onClick={addRow}
            style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 8, background: "#fff", color: "#556ee6", border: "1px dashed #556ee6", fontSize: 13, fontWeight: 600, cursor: "pointer", width: "100%", justifyContent: "center" }}
          >
            <i className="bx bx-plus-circle" style={{ fontSize: 16 }} />+ Add Commodity
          </button>
        )}

        {/* Estimated total */}
        {estimatedTotal > 0 && (
          <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 8, background: "linear-gradient(135deg,#fff3e0,#fff8f0)", border: "1px solid #fd7e1430", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ fontSize: 10, color: "#fd7e14", margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>Estimated Total Settlement Value</p>
              <p style={{ fontSize: 20, fontWeight: 800, color: "#fd7e14", margin: 0 }}>₹{estimatedTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
            </div>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "#fd7e1418", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bx bx-calculator" style={{ fontSize: 22, color: "#fd7e14" }} />
            </div>
          </div>
        )}

        <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 12, marginBottom: 0 }}>
          <i className="bx bx-lock me-1" />Offered quantities will be locked until the settlement is accepted or cancelled.
        </p>
      </ModalBody>

      <ModalFooter>
        <Button color="secondary" outline size="sm" onClick={toggle} disabled={proposeLoading}>Cancel</Button>
        <Button
          size="sm"
          disabled={proposeLoading}
          onClick={handleSubmit}
          style={{ background: "#fd7e14", border: "none", fontWeight: 600 }}
        >
          {proposeLoading
            ? <><Spinner size="sm" className="me-1" />Submitting…</>
            : <><i className="bx bx-send me-1" />Submit Proposal</>
          }
        </Button>
      </ModalFooter>
    </Modal>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
const ContractSettlementList = () => {
  const dispatch = useDispatch()

  const { contracts, contractsLoading, contractsError } = useSelector(state => ({
    contracts:        state.UpdateNewLoading?.contracts        || [],
    contractsLoading: state.UpdateNewLoading?.contractsLoading || false,
    contractsError:   state.UpdateNewLoading?.contractsError   || null,
  }))

  const { proposeLoading, proposeSuccess, proposeError } = useSelector(s => s.ContractSettlement || {})
  const loggedInCompanyId = useSelector(state => state.Login?.user?.company_id)

  const [searchTerm,       setSearchTerm]       = useState("")
  const [selectedContract, setSelectedContract] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showProposeModal, setShowProposeModal] = useState(false)

  useEffect(() => {
    dispatch(getAllContractsForLoading())
  }, [dispatch])

  // Close modal on success
  useEffect(() => {
    if (proposeSuccess) {
      setShowProposeModal(false)
      setSelectedContract(null)
      dispatch(clearProposeSettlement())
    }
  }, [proposeSuccess, dispatch])

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return contracts
    const term = searchTerm.toLowerCase()
    return contracts.filter(c => {
      const no    = (c.contract_no || c.contract_number || "").toLowerCase()
      const sel   = (c.seller_name || c.seller?.party_name || "").toLowerCase()
      const buy   = (c.buyer_name  || c.buyer?.party_name  || "").toLowerCase()
      const coms  = (c.commodityDetails || c.commodity_details || []).map(x => (x.commodity_name || "").toLowerCase()).join(" ")
      return no.includes(term) || sel.includes(term) || buy.includes(term) || coms.includes(term)
    })
  }, [contracts, searchTerm])

  const statusCounts = useMemo(() => contracts.reduce((acc, c) => {
    const s = (c.status || "unknown").toLowerCase()
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, {}), [contracts])

  const handleRaiseSettlement = contract => {
    dispatch(clearProposeSettlement())
    setSelectedContract(contract)
    setShowProposeModal(true)
  }

  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowDetailsModal(true)
  }

  const handleSubmitProposal = data => {
    dispatch(proposeSettlement(data, null))
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title="Contract Settlement" breadcrumbItem="Raise Settlement" />

        {/* ── Page Header ── */}
        <div style={{ background: "linear-gradient(135deg,#1a1f36,#2d3561)", borderRadius: 14, padding: "22px 28px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 50, height: 50, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bx bx-money-withdraw" style={{ fontSize: 26, color: "#fff" }} />
            </div>
            <div>
              <h4 style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: 18 }}>Contract Settlement</h4>
              <p style={{ margin: 0, color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Select a contract to raise a settlement proposal</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {[
              { key: null,        label: "Total",     color: "#a78bfa" },
              { key: "active",    label: "Active",    color: "#34d399" },
              { key: "pending",   label: "Pending",   color: "#fbbf24" },
              { key: "completed", label: "Completed", color: "#818cf8" },
            ].map(({ key, label, color }) => {
              const count = key === null ? contracts.length : (statusCounts[key] || 0)
              if (key !== null && count === 0) return null
              return (
                <div key={key || "total"} style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 20, padding: "4px 14px", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color }}>{count}</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Search bar ── */}
        <Card style={{ borderRadius: 12, border: "1px solid #e9ecef", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", marginBottom: 20 }}>
          <CardBody style={{ padding: "14px 20px" }}>
            <Row className="g-2 align-items-center">
              <Col xs={12} md={6} lg={5}>
                <div style={{ position: "relative" }}>
                  <i className="bx bx-search" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }} />
                  <Input
                    type="text"
                    placeholder="Search by contract no., seller, buyer, commodity…"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ paddingLeft: 34, borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 13 }}
                  />
                </div>
              </Col>
              <Col xs={12} md="auto" className="ms-auto">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {searchTerm && (
                    <button type="button" onClick={() => setSearchTerm("")} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#f3f4f8", color: "#6b7280", border: "1px solid #e5e7eb", borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <i className="bx bx-x" /> Clear
                    </button>
                  )}
                  <div style={{ background: "#fff3e0", color: "#fd7e14", border: "1px solid #fd7e1430", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700 }}>
                    {filtered.length} {filtered.length === 1 ? "Contract" : "Contracts"}
                  </div>
                </div>
              </Col>
            </Row>

            {!searchTerm && Object.keys(statusCounts).length > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                {Object.entries(statusCounts).map(([key, count]) => {
                  const cfg = getStatusCfg(key)
                  return (
                    <button key={key} type="button" onClick={() => setSearchTerm(key)}
                      style={{ display: "inline-flex", alignItems: "center", gap: 5, background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40`, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                      <span style={{ fontWeight: 800 }}>{count}</span> {cfg.label}
                    </button>
                  )
                })}
              </div>
            )}
          </CardBody>
        </Card>

        {/* ── Content ── */}
        {contractsLoading ? (
          <div style={{ textAlign: "center", padding: "70px 20px" }}>
            <Spinner style={{ width: 44, height: 44, color: "#fd7e14" }} />
            <p style={{ marginTop: 16, color: "#9ca3af", fontSize: 14 }}>Loading contracts…</p>
          </div>
        ) : contractsError ? (
          <div style={{ background: "#fff0f0", border: "1px solid #f46a6a40", borderRadius: 12, padding: "18px 22px", display: "flex", alignItems: "center", gap: 12, color: "#f46a6a" }}>
            <i className="bx bx-error-circle" style={{ fontSize: 22 }} />
            <span style={{ fontSize: 14, fontWeight: 500 }}>{contractsError}</span>
          </div>
        ) : filtered.length === 0 ? (
          <Card style={{ borderRadius: 12, border: "1px solid #e9ecef" }}>
            <CardBody>
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#fff3e0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <i className="bx bx-file-blank" style={{ fontSize: 36, color: "#fd7e14" }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#6b7280", marginBottom: 6 }}>
                  {searchTerm ? "No contracts match your search" : "No contracts available"}
                </div>
              </div>
            </CardBody>
          </Card>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map((contract, i) => (
              <ContractCard
                key={contract.id || contract.contract_no || i}
                contract={contract}
                loggedInCompanyId={loggedInCompanyId}
                onViewDetails={handleViewDetails}
                onRaiseSettlement={handleRaiseSettlement}
              />
            ))}
          </div>
        )}

        {/* Contract Detail Modal */}
        <ContractDetailModal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          contract={selectedContract}
          onAction={() => {}}
        />

        {/* Propose Settlement Modal */}
        <ProposeSettlementModal
          isOpen={showProposeModal}
          toggle={() => { setShowProposeModal(false); setSelectedContract(null) }}
          contract={selectedContract}
          proposeLoading={proposeLoading}
          proposeError={proposeError}
          onSubmit={handleSubmitProposal}
        />
      </Container>
    </div>
  )
}

export default ContractSettlementList
