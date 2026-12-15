import React, { useEffect, useState, useMemo } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useLocation } from "react-router-dom"
import { Container, Row, Col, Card, CardBody, Spinner, Input } from "reactstrap"
import { getAllContractsForLoading } from "../../store/actions"
import CreateTransportRequestModal from "./CreateTransportRequestModal"
import ContractDetailModal from "../Contract/ContractDetailModal"

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtQty = (commodities) => {
  const total = commodities.reduce((s, c) => s + (parseFloat(c.quantity) || 0), 0)
  const unit  = commodities[0]?.quantity_unit || ""
  return total > 0 ? `${total.toLocaleString("en-IN")} ${unit}`.trim() : "—"
}

const fmtPrice = (commodities) => {
  if (!commodities.length) return "—"
  if (commodities.length === 1) {
    const p = commodities[0]?.price
    const u = commodities[0]?.price_unit || ""
    return p ? `₹${parseFloat(p).toLocaleString("en-IN")}${u ? `/${u}` : ""}` : "—"
  }
  const avg = commodities.reduce((s, c) => s + (parseFloat(c.price) || 0), 0) / commodities.length
  return `₹${avg.toLocaleString("en-IN", { maximumFractionDigits: 0 })} avg`
}

const STATUS_CFG = {
  active:    { color: "#0ab39c", bg: "#e6f9f6", label: "Active" },
  pending:   { color: "#f1b44c", bg: "#fdf6e3", label: "Pending" },
  completed: { color: "#556ee6", bg: "#eef0fb", label: "Completed" },
  cancelled: { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
}
const getStatus = (s) => STATUS_CFG[(s || "").toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: s || "N/A" }

// ─── Sub-components ───────────────────────────────────────────────────────────

const InfoChip = ({ icon, label, value, color = "#556ee6" }) => (
  <div style={{ display: "flex", alignItems: "flex-start", gap: 6, minWidth: 0 }}>
    <div style={{ width: 24, height: 24, borderRadius: 6, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
      <i className={icon} style={{ color, fontSize: 11 }} />
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</div>
      <div style={{ fontSize: 13, color: "#374151", fontWeight: 600, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {value || <span style={{ color: "#d1d5db" }}>—</span>}
      </div>
    </div>
  </div>
)

const ActionBtn = ({ color, bg, onClick, children, title }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    style={{ display: "inline-flex", alignItems: "center", gap: 5, background: bg, color, border: `1px solid ${color}40`, borderRadius: 7, padding: "6px 13px", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
  >
    {children}
  </button>
)

const EmptyState = ({ filtered }) => (
  <div style={{ textAlign: "center", padding: "60px 20px" }}>
    <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#f3f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
      <i className="bx bx-file-blank" style={{ fontSize: 36, color: "#d1d5db" }} />
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, color: "#6b7280", marginBottom: 6 }}>
      {filtered ? "No contracts match your search" : "No contracts available"}
    </div>
    <div style={{ fontSize: 13, color: "#9ca3af" }}>
      {filtered ? "Try clearing the search to see all contracts." : "Contracts will appear here once created."}
    </div>
  </div>
)

const ContractCard = ({ contract, loggedInCompanyId, onViewDetails, onCreateRequest }) => {
  const isOwner     = contract.company_id === loggedInCompanyId
  const commodities = contract.commodityDetails || contract.commodity_details || []
  const invoices    = contract.invoices || contract.invoice_details || []
  const loadings    = contract.loadings  || contract.loading_details  || []
  const sc          = getStatus(contract.status)

  const commodityNames = commodities.map(c => c.commodity_name || "N/A").join(", ")
  const contractNo     = contract.contract_no || contract.contract_number || "—"
  const seller         = contract.seller_name || contract.seller?.party_name || "—"
  const buyer          = contract.buyer_name  || contract.buyer?.party_name  || "—"

  return (
    <Card style={{ borderRadius: 10, border: "1px solid #e9ecef", borderLeft: `4px solid ${sc.color}`, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: 10, overflow: "hidden" }}>
      <CardBody style={{ padding: "11px 16px" }}>

        {/* Header row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 9, flexWrap: "wrap", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: sc.color + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <i className="bx bx-file-blank" style={{ fontSize: 16, color: sc.color }} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1f36" }}>{contractNo}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2, flexWrap: "wrap" }}>
                <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}30`, borderRadius: 20, padding: "1px 8px", fontSize: 10, fontWeight: 600 }}>
                  {sc.label}
                </span>
                {isOwner && (
                  <span style={{ background: "#e6f9f6", color: "#0ab39c", border: "1px solid #0ab39c30", borderRadius: 20, padding: "1px 8px", fontSize: 10, fontWeight: 600 }}>
                    <i className="bx bx-check-circle" style={{ marginRight: 3 }} />Your Contract
                  </span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <ActionBtn color="#74788d" bg="#f3f4f8" onClick={() => onViewDetails(contract)} title="View Contract Details">
              <i className="bx bx-show" style={{ fontSize: 14 }} /> View
            </ActionBtn>
            <ActionBtn color="#556ee6" bg="#f0f2ff" onClick={() => onCreateRequest(contract)} title="Create Transport Request">
              <i className="bx bx-plus" style={{ fontSize: 14 }} /> Create Request
            </ActionBtn>
          </div>
        </div>

        {/* Route banner */}
        <div style={{ background: "linear-gradient(135deg,#f8f9ff,#f0f4ff)", border: "1px solid #e8ecff", borderRadius: 7, padding: "7px 12px", marginBottom: 9, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0 }}>
            <i className="bx bxs-user" style={{ fontSize: 13, color: "#556ee6", flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Seller</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seller}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#d1d5db", flexShrink: 0 }}>
            <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
            <i className="bx bx-transfer-alt" style={{ fontSize: 16, color: "#9ca3af" }} />
            <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0, justifyContent: "flex-end" }}>
            <div style={{ minWidth: 0, textAlign: "right" }}>
              <div style={{ fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Buyer</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{buyer}</div>
            </div>
            <i className="bx bxs-user-check" style={{ fontSize: 13, color: "#0ab39c", flexShrink: 0 }} />
          </div>
        </div>

        {/* Info chips */}
        <Row style={{ marginBottom: 8 }}>
          <Col xs={6} sm={3}><InfoChip icon="bx bx-package"    label="Commodity" value={commodityNames} color="#f1b44c" /></Col>
          <Col xs={6} sm={3}><InfoChip icon="bx bx-layer"      label="Quantity"  value={fmtQty(commodities)} color="#0ab39c" /></Col>
          <Col xs={6} sm={3}><InfoChip icon="bx bx-rupee"      label="Price"     value={fmtPrice(commodities)} color="#556ee6" /></Col>
          <Col xs={6} sm={3}><InfoChip icon="bx bx-world"      label="Incoterm"  value={contract.incoterm || "—"} color="#fd7e14" /></Col>
        </Row>

        {/* Footer stats */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 7, borderTop: "1px solid #f3f4f6", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, background: invoices.length ? "#eef0fb" : "#f3f4f8", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: invoices.length ? "#556ee6" : "#9ca3af", border: `1px solid ${invoices.length ? "#556ee630" : "#e5e7eb"}` }}>
            <i className="bx bx-receipt" />
            <span>{invoices.length} Invoice{invoices.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, background: loadings.length ? "#e6f9f6" : "#f3f4f8", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: loadings.length ? "#0ab39c" : "#9ca3af", border: `1px solid ${loadings.length ? "#0ab39c30" : "#e5e7eb"}` }}>
            <i className="bx bxs-truck" />
            <span>{loadings.length} Loading{loadings.length !== 1 ? "s" : ""}</span>
          </div>
          {commodities.length > 1 && (
            <div style={{ background: "#fff3e0", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: "#fd7e14", border: "1px solid #fd7e1430" }}>
              {commodities.length} Commodities
            </div>
          )}
          <div style={{ marginLeft: "auto", fontSize: 11, color: "#9ca3af" }}>
            {contract.contract_date && (
              <span><i className="bx bx-calendar" style={{ marginRight: 4 }} />{new Date(contract.contract_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const ContractList = () => {
  const dispatch  = useDispatch()
  const location  = useLocation()

  const { contracts, contractsLoading, contractsError } = useSelector(state => ({
    contracts:        state.UpdateNewLoading?.contracts        || [],
    contractsLoading: state.UpdateNewLoading?.contractsLoading || false,
    contractsError:   state.UpdateNewLoading?.contractsError   || null,
  }))

  const loggedInCompanyId = useSelector(state => state.Login?.user?.company_id)

  const [searchTerm,             setSearchTerm]             = useState("")
  const [selectedContract,       setSelectedContract]       = useState(null)
  const [showDetailsModal,       setShowDetailsModal]       = useState(false)
  const [showCreateRequestModal, setShowCreateRequestModal] = useState(false)
  const [preSelectedContract,    setPreSelectedContract]    = useState(null)

  useEffect(() => {
    dispatch(getAllContractsForLoading())
  }, [dispatch])

  useEffect(() => {
    if (location.state?.fromLoading && location.state?.preSelectedContract) {
      const c = location.state.preSelectedContract
      setPreSelectedContract(c)
      setSelectedContract(c)
      setTimeout(() => setShowCreateRequestModal(true), 300)
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return contracts
    const term = searchTerm.toLowerCase()
    return contracts.filter(c => {
      const no         = (c.contract_no || c.contract_number || "").toLowerCase()
      const seller     = (c.seller_name || c.seller?.party_name || "").toLowerCase()
      const buyer      = (c.buyer_name  || c.buyer?.party_name  || "").toLowerCase()
      const coms       = (c.commodityDetails || c.commodity_details || [])
        .map(x => (x.commodity_name || "").toLowerCase()).join(" ")
      return no.includes(term) || seller.includes(term) || buyer.includes(term) || coms.includes(term)
    })
  }, [contracts, searchTerm])

  const statusCounts = useMemo(() => contracts.reduce((acc, c) => {
    const s = (c.status || "unknown").toLowerCase()
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, {}), [contracts])

  const handleViewDetails = (contract) => {
    setSelectedContract(contract)
    setShowDetailsModal(true)
  }

  const handleCreateRequest = (contract) => {
    setSelectedContract(contract)
    setShowCreateRequestModal(true)
  }

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>

          {/* Page Header */}
          <div style={{ background: "linear-gradient(135deg,#1a1f36,#2d3561)", borderRadius: 14, padding: "22px 28px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="bx bx-file-blank" style={{ fontSize: 26, color: "#fff" }} />
              </div>
              <div>
                <h4 style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: 18 }}>Select Contract</h4>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Choose a contract to create a new transport request</p>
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

          {/* Pre-selected contract banner */}
          {preSelectedContract && (
            <div style={{ background: "#e6f9f6", border: "1px solid #0ab39c40", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <i className="bx bx-info-circle" style={{ fontSize: 18, color: "#0ab39c" }} />
                <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>
                  Creating transport request for contract: <strong>{preSelectedContract.contract_number || preSelectedContract.contract_no}</strong>
                </span>
              </div>
              <button type="button" onClick={() => setPreSelectedContract(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 20, lineHeight: 1, padding: 0 }}>×</button>
            </div>
          )}

          {/* Search bar */}
          <Card style={{ borderRadius: 12, border: "1px solid #e9ecef", boxShadow: "0 1px 4px rgba(0,0,0,0.05)", marginBottom: 20 }}>
            <CardBody style={{ padding: "14px 20px" }}>
              <Row className="g-2 align-items-center">
                <Col xs={12} md={6} lg={5}>
                  <div style={{ position: "relative" }}>
                    <i className="bx bx-search" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }} />
                    <Input
                      type="text"
                      placeholder="Search by contract no., seller, buyer, commodity..."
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
                    <div style={{ background: "#f0f2ff", color: "#556ee6", border: "1px solid #556ee630", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700 }}>
                      {filtered.length} {filtered.length === 1 ? "Contract" : "Contracts"}
                    </div>
                  </div>
                </Col>
              </Row>

              {/* Status quick-filter pills */}
              {!searchTerm && Object.keys(statusCounts).length > 0 && (
                <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                  {Object.entries(statusCounts).map(([key, count]) => {
                    const cfg = getStatus(key)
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

          {/* Content */}
          {contractsLoading ? (
            <div style={{ textAlign: "center", padding: "70px 20px" }}>
              <Spinner style={{ width: 44, height: 44, color: "#556ee6" }} />
              <p style={{ marginTop: 16, color: "#9ca3af", fontSize: 14 }}>Loading contracts...</p>
            </div>
          ) : contractsError ? (
            <div style={{ background: "#fff0f0", border: "1px solid #f46a6a40", borderRadius: 12, padding: "18px 22px", display: "flex", alignItems: "center", gap: 12, color: "#f46a6a" }}>
              <i className="bx bx-error-circle" style={{ fontSize: 22 }} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>{contractsError}</span>
            </div>
          ) : filtered.length === 0 ? (
            <Card style={{ borderRadius: 12, border: "1px solid #e9ecef" }}>
              <CardBody><EmptyState filtered={!!searchTerm} /></CardBody>
            </Card>
          ) : (
            filtered.map((contract, i) => (
              <ContractCard
                key={contract.id || contract.contract_no || i}
                contract={contract}
                loggedInCompanyId={loggedInCompanyId}
                onViewDetails={handleViewDetails}
                onCreateRequest={handleCreateRequest}
              />
            ))
          )}

          {/* Contract Details Modal */}
          <ContractDetailModal
            isOpen={showDetailsModal}
            onClose={() => setShowDetailsModal(false)}
            contract={selectedContract}
            onAction={() => {}}
          />

          {/* Create Request Modal */}
          <CreateTransportRequestModal
            isOpen={showCreateRequestModal}
            toggle={() => { setShowCreateRequestModal(false); setPreSelectedContract(null) }}
            selectedContract={selectedContract}
            preSelectedContract={preSelectedContract}
          />
        </Container>
      </div>
    </React.Fragment>
  )
}

export default ContractList
