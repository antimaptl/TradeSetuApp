import React, { useEffect, useState, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Container, Row, Col, Spinner } from "reactstrap"
import { getAllContracts, clearAllContractsState, getBiltyByContract, downloadBiltyPDF } from "../../store/actions"
import { axiosApi } from "../../helpers/api_helper"
import * as url from "../../helpers/url_helper"
import Swal from "sweetalert2"

/* ─── helpers ─────────────────────────────────── */
const fmt = (n) =>
  n !== undefined && n !== null
    ? `₹${parseFloat(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
    : "N/A"

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "N/A"

const STATUS_CFG = {
  active:                 { color: "#0ab39c", bg: "#e6f9f6", label: "Active"     },
  pending:                { color: "#fd7e14", bg: "#fff3e0", label: "Pending"    },
  completed:              { color: "#556ee6", bg: "#eef0fb", label: "Completed"  },
  cancelled:              { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled"  },
  cancellation_requested: { color: "#f46a6a", bg: "#fff0f0", label: "Cancel Req."},
}

const StatusPill = ({ status }) => {
  const cfg = STATUS_CFG[status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: status || "N/A" }
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 11px", borderRadius: 20,
      backgroundColor: cfg.bg, color: cfg.color,
      fontWeight: 700, fontSize: 11,
      border: `1px solid ${cfg.color}30`, whiteSpace: "nowrap",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: cfg.color, flexShrink: 0 }} />
      {cfg.label}
    </span>
  )
}

const StatCard = ({ icon, label, value, color, bg }) => (
  <div style={{
    background: "#fff", border: "1px solid #e9ecef", borderRadius: 12,
    padding: "14px 18px", display: "flex", alignItems: "center", gap: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  }}>
    <div style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <i className={icon} style={{ fontSize: 20, color }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1a1f36", lineHeight: 1.2 }}>{value}</p>
    </div>
  </div>
)

/* ─── main component ───────────────────────────── */
const AllBilty = () => {
  const dispatch = useDispatch()

  const { contracts, loading: contractsLoading } = useSelector(s => s.AllContracts || {})
  const { contractBilties, contractBiltyLoading, downloadLoading } = useSelector(s => s.Bilty || {})

  const [expanded, setExpanded] = useState({})
  const [searchTerm, setSearchTerm] = useState("")
  const [viewLoading, setViewLoading] = useState(null)

  useEffect(() => {
    dispatch(clearAllContractsState())
    dispatch(getAllContracts())
  }, [dispatch])

  const toggleContract = (contractId) => {
    setExpanded(prev => {
      const isOpen = !!prev[contractId]
      if (!isOpen && !contractBilties?.[contractId]) {
        dispatch(getBiltyByContract(contractId))
      }
      return { ...prev, [contractId]: !isOpen }
    })
  }

  const handleDownload = (bilty) => {
    if (!bilty.pdf_url) {
      Swal.fire({ icon: "info", title: "PDF Not Available", text: "No PDF has been generated for this bilty yet.", confirmButtonColor: "#556ee6" })
      return
    }
    dispatch(downloadBiltyPDF(bilty.loading_id))
  }

  const handleView = async (bilty) => {
    if (!bilty.pdf_url) {
      Swal.fire({ icon: "info", title: "PDF Not Available", text: "No PDF has been generated for this bilty yet.", confirmButtonColor: "#556ee6" })
      return
    }
    try {
      setViewLoading(bilty.loading_id)
      const endpoint = url.DOWNLOAD_BILTY_PDF.replace(":loadingId", bilty.loading_id)
      const response = await axiosApi.get(endpoint, { responseType: "blob" })
      const blob = new Blob([response.data], { type: "application/pdf" })
      const blobUrl = window.URL.createObjectURL(blob)
      window.open(blobUrl, "_blank")
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000)
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed to Open PDF", text: err.response?.data?.message || "Could not load the PDF.", confirmButtonColor: "#556ee6" })
    } finally {
      setViewLoading(null)
    }
  }

  const contractList = contracts || []

  /* stats across all fetched bilties */
  const allFetched = Object.values(contractBilties || {})
  const totalBilties  = allFetched.reduce((s, c) => s + (c.count || 0), 0)
  const totalPending  = allFetched.reduce((s, c) => s + (c.pending_approval || 0), 0)
  const totalApproved = totalBilties - totalPending

  /* search filter */
  const filteredContracts = useMemo(() => {
    if (!searchTerm.trim()) return contractList
    const q = searchTerm.toLowerCase()
    return contractList.filter(c =>
      (c.contract_number || "").toLowerCase().includes(q) ||
      (c.seller_name || c.seller_entity || "").toLowerCase().includes(q) ||
      (c.buyer_name || c.buyer_entity || "").toLowerCase().includes(q)
    )
  }, [contractList, searchTerm])

  return (
    <div className="page-content">
      <Container fluid>

        {/* ── Page Header ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#556ee6,#6f7ff2)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(85,110,230,0.3)" }}>
              <i className="mdi mdi-file-document-multiple" style={{ fontSize: 24, color: "#fff" }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>Bilty Management</h4>
              <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                {contractsLoading ? "Loading contracts…" : `${contractList.length} contract${contractList.length !== 1 ? "s" : ""} • click to expand bilties`}
              </p>
            </div>
          </div>
        </div>

        {/* ── Stats Row ── */}
        {!contractsLoading && totalBilties > 0 && (
          <Row className="g-3 mb-4">
            <Col xs={6} md={3}><StatCard icon="mdi mdi-file-document-multiple" label="Total Bilties"  value={totalBilties}          color="#556ee6" bg="#eef0fb" /></Col>
            <Col xs={6} md={3}><StatCard icon="mdi mdi-check-circle-outline"   label="Approved"       value={totalApproved}         color="#0ab39c" bg="#e6f9f6" /></Col>
            <Col xs={6} md={3}><StatCard icon="mdi mdi-clock-outline"          label="Pending"        value={totalPending}          color="#fd7e14" bg="#fff3e0" /></Col>
            <Col xs={6} md={3}><StatCard icon="mdi mdi-file-multiple-outline"  label="Contracts"      value={contractList.length}   color="#6f42c1" bg="#f0ebff" /></Col>
          </Row>
        )}

        {/* ── Search bar ── */}
        {!contractsLoading && contractList.length > 0 && (
          <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <i className="bx bx-search" style={{ fontSize: 16, color: "#9ca3af", flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search contracts by number, seller, buyer…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ flex: 1, border: "none", outline: "none", fontSize: 13, color: "#374151", background: "transparent" }}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} style={{ border: "none", background: "none", cursor: "pointer", color: "#9ca3af", fontSize: 16, padding: 0, lineHeight: 1 }}>×</button>
            )}
            <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600, whiteSpace: "nowrap" }}>{filteredContracts.length} result{filteredContracts.length !== 1 ? "s" : ""}</span>
          </div>
        )}

        {/* ── Loading ── */}
        {contractsLoading ? (
          <div style={{ textAlign: "center", padding: "70px 20px" }}>
            <Spinner style={{ width: 40, height: 40, color: "#556ee6" }} />
            <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading contracts…</p>
          </div>

        ) : contractList.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #e0e4ff" }}>
            <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <i className="mdi mdi-file-document-outline" style={{ fontSize: 34, color: "#556ee6" }} />
            </div>
            <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>No Contracts Found</h5>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>Create a contract first to start managing bilties.</p>
          </div>

        ) : filteredContracts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #e0e4ff" }}>
            <i className="bx bx-search" style={{ fontSize: 36, color: "#9ca3af" }} />
            <h5 style={{ fontWeight: 700, color: "#2c3e50", margin: "12px 0 6px" }}>No Matching Contracts</h5>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>Try a different search term.</p>
          </div>

        ) : (
          /* ── Contract Accordion List ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filteredContracts.map((contract) => {
              const contractId  = contract.id || contract.contract_id
              const isOpen      = !!expanded[contractId]
              const biltyGroup  = contractBilties?.[contractId]
              const bilties     = biltyGroup?.data || []
              const scfg        = STATUS_CFG[(contract.status || contract.contract_status)?.toLowerCase()] || { color: "#74788d" }

              return (
                <div
                  key={contractId}
                  style={{
                    background: "#fff",
                    border: "1px solid #e9ecef",
                    borderLeft: `4px solid ${isOpen ? scfg.color : "#e9ecef"}`,
                    borderRadius: 12,
                    boxShadow: isOpen ? `0 6px 24px rgba(0,0,0,0.08)` : "0 2px 8px rgba(0,0,0,0.04)",
                    overflow: "hidden",
                    transition: "box-shadow .2s, border-left-color .2s",
                  }}
                >
                  {/* ── Contract Header Row ── */}
                  <div
                    onClick={() => toggleContract(contractId)}
                    style={{ cursor: "pointer", padding: "14px 20px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}
                    onMouseEnter={e => { if (!isOpen) e.currentTarget.parentElement.style.borderLeftColor = scfg.color }}
                    onMouseLeave={e => { if (!isOpen) e.currentTarget.parentElement.style.borderLeftColor = "#e9ecef" }}
                  >
                    {/* Icon + contract number */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", minWidth: 180 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 9, background: `${scfg.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <i className="bx bx-file" style={{ fontSize: 20, color: scfg.color }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#1a1f36" }}>
                          {contract.contract_number || `#${contractId}`}
                        </p>
                        <p style={{ margin: 0, fontSize: 10, color: "#9ca3af" }}>ID #{contractId}</p>
                      </div>
                    </div>

                    {/* Seller → Buyer */}
                    <div style={{ flex: "1 1 200px", display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Seller</p>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {contract.seller_entity || contract.seller_name || "—"}
                        </p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 3, color: "#d1d5db", flexShrink: 0 }}>
                        <div style={{ width: 12, height: 1, background: "#d1d5db" }} />
                        <i className="bx bx-right-arrow-alt" style={{ fontSize: 16 }} />
                        <div style={{ width: 12, height: 1, background: "#d1d5db" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
                        <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Buyer</p>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {contract.buyer_entity || contract.buyer_name || "—"}
                        </p>
                      </div>
                    </div>

                    {/* Right: status + bilty count badge + chevron */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, marginLeft: "auto" }}>
                      <StatusPill status={contract.status || contract.contract_status} />

                      {biltyGroup && (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ padding: "3px 10px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 11, fontWeight: 700, border: "1px solid #556ee620" }}>
                            <i className="mdi mdi-file-document-outline me-1" />
                            {biltyGroup.count} Bilties
                          </span>
                          {biltyGroup.pending_approval > 0 && (
                            <span style={{ padding: "3px 9px", borderRadius: 20, background: "#fff3e0", color: "#fd7e14", fontSize: 10, fontWeight: 700, border: "1px solid #fd7e1420" }}>
                              {biltyGroup.pending_approval} pending
                            </span>
                          )}
                        </div>
                      )}

                      <div style={{ width: 30, height: 30, borderRadius: "50%", background: isOpen ? "#eef0fb" : "#f3f4f8", display: "flex", alignItems: "center", justifyContent: "center", transition: "background .2s" }}>
                        <i className={`mdi mdi-chevron-${isOpen ? "up" : "down"}`} style={{ fontSize: 18, color: isOpen ? "#556ee6" : "#9ca3af" }} />
                      </div>
                    </div>
                  </div>

                  {/* ── Bilty Panel (expand) ── */}
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #f0f2f7", background: "#f8f9ff" }}>
                      {contractBiltyLoading && !biltyGroup ? (
                        <div style={{ textAlign: "center", padding: "28px 20px" }}>
                          <Spinner size="sm" style={{ color: "#556ee6" }} />
                          <span style={{ marginLeft: 10, color: "#9ca3af", fontSize: 13 }}>Fetching bilties…</span>
                        </div>

                      ) : bilties.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "36px 20px" }}>
                          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                            <i className="mdi mdi-file-document-outline" style={{ fontSize: 26, color: "#556ee6" }} />
                          </div>
                          <p style={{ color: "#9ca3af", fontSize: 13, margin: 0 }}>No bilties found for this contract.</p>
                        </div>

                      ) : (
                        <div style={{ padding: "16px 20px 20px" }}>
                          {/* Panel sub-header */}
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                              {bilties.length} Bilties
                            </span>
                            <div style={{ flex: 1, height: 1, background: "#e9ecef" }} />
                            <span style={{ fontSize: 11, color: "#9ca3af" }}>{contract.contract_number}</span>
                          </div>

                          <Row className="g-3">
                            {bilties.map((bilty) => {
                              const approved = !!bilty.transporter_approved
                              const hasPdf   = !!bilty.pdf_url
                              const isViewing    = viewLoading === bilty.loading_id

                              return (
                                <Col key={bilty.id} xs={12} md={6} xl={4}>
                                  <div style={{
                                    background: "#fff",
                                    border: "1px solid #e9ecef",
                                    borderTop: `3px solid ${approved ? "#0ab39c" : "#fd7e14"}`,
                                    borderRadius: 12,
                                    padding: "16px",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                                    height: "100%",
                                    display: "flex", flexDirection: "column",
                                    transition: "box-shadow .2s",
                                  }}
                                    onMouseEnter={e => e.currentTarget.style.boxShadow = "0 6px 18px rgba(0,0,0,0.09)"}
                                    onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"}
                                  >
                                    {/* Bilty card header */}
                                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <div style={{ width: 34, height: 34, borderRadius: 8, background: approved ? "#e6f9f6" : "#fff3e0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                          <i className="mdi mdi-file-document" style={{ fontSize: 18, color: approved ? "#0ab39c" : "#fd7e14" }} />
                                        </div>
                                        <div>
                                          <p style={{ margin: 0, fontWeight: 800, fontSize: 13, color: "#1a1f36" }}>{bilty.bilty_number || "—"}</p>
                                          <p style={{ margin: 0, fontSize: 10, color: "#9ca3af" }}>{fmtDate(bilty.bilty_date)}</p>
                                        </div>
                                      </div>
                                      <span style={{
                                        display: "inline-flex", alignItems: "center", gap: 4,
                                        padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700,
                                        background: approved ? "#e6f9f6" : "#fff3e0",
                                        color: approved ? "#0ab39c" : "#fd7e14",
                                        border: `1px solid ${approved ? "#0ab39c30" : "#fd7e1430"}`,
                                        whiteSpace: "nowrap",
                                      }}>
                                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: approved ? "#0ab39c" : "#fd7e14" }} />
                                        {approved ? "Approved" : "Pending"}
                                      </span>
                                    </div>

                                    {/* Divider */}
                                    <div style={{ borderTop: "1px solid #f3f4f8", marginBottom: 12 }} />

                                    {/* Info rows */}
                                    <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                                      {[
                                        { icon: "mdi mdi-truck-outline",      label: "Truck",    value: bilty.truck_number },
                                        { icon: "mdi mdi-account-outline",    label: "Driver",   value: bilty.driver_name  },
                                        { icon: "mdi mdi-map-marker-path",    label: "Route",    value: bilty.origin && bilty.destination ? `${bilty.origin} → ${bilty.destination}` : null, truncate: true },
                                        { icon: "mdi mdi-currency-inr",       label: "Freight",  value: fmt(bilty.total_freight), highlight: true },
                                      ].map(row => (
                                        <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                          <i className={row.icon} style={{ fontSize: 14, color: "#9ca3af", flexShrink: 0 }} />
                                          <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600, minWidth: 42 }}>{row.label}</span>
                                          <span style={{
                                            fontSize: 12, fontWeight: 700,
                                            color: row.highlight ? "#556ee6" : "#374151",
                                            flex: 1, textAlign: "right",
                                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                                          }}>
                                            {row.value || "—"}
                                          </span>
                                        </div>
                                      ))}
                                    </div>

                                    {/* Commodity chips */}
                                    {bilty.commodityDetails?.length > 0 && (
                                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 10 }}>
                                        {bilty.commodityDetails.map((c, i) => (
                                          <span key={i} style={{ padding: "2px 9px", borderRadius: 20, background: "#f3f4f8", color: "#556ee6", fontSize: 10, fontWeight: 600, border: "1px solid #e9ecef" }}>
                                            <i className="bx bx-package" style={{ marginRight: 3, fontSize: 10 }} />
                                            {c.commodity_name} · {c.quantity} {c.quantity_unit}
                                          </span>
                                        ))}
                                      </div>
                                    )}

                                    {/* Action buttons */}
                                    <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                                      <button
                                        onClick={() => handleView(bilty)}
                                        disabled={isViewing}
                                        title={hasPdf ? "Open PDF in new tab" : "PDF not generated yet"}
                                        style={{
                                          flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                                          height: 34, borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: isViewing ? "wait" : "pointer",
                                          background: hasPdf ? "#e6f9f6" : "#f3f4f8",
                                          color: hasPdf ? "#0ab39c" : "#9ca3af",
                                          border: `1px solid ${hasPdf ? "#0ab39c30" : "#e9ecef"}`,
                                        }}
                                      >
                                        {isViewing
                                          ? <><Spinner size="sm" style={{ width: 13, height: 13 }} /> Loading…</>
                                          : <><i className="mdi mdi-eye-outline" style={{ fontSize: 15 }} /> View</>
                                        }
                                      </button>
                                      <button
                                        onClick={() => handleDownload(bilty)}
                                        disabled={!!downloadLoading}
                                        title={hasPdf ? "Download PDF" : "PDF not generated yet"}
                                        style={{
                                          flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                                          height: 34, borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: downloadLoading ? "wait" : "pointer",
                                          background: hasPdf ? "linear-gradient(135deg,#556ee6,#6f7ff2)" : "#f3f4f8",
                                          color: hasPdf ? "#fff" : "#9ca3af",
                                          border: hasPdf ? "none" : "1px solid #e9ecef",
                                          boxShadow: hasPdf ? "0 3px 10px rgba(85,110,230,0.25)" : "none",
                                        }}
                                      >
                                        {downloadLoading
                                          ? <><Spinner size="sm" style={{ width: 13, height: 13 }} /> Downloading…</>
                                          : <><i className="mdi mdi-download" style={{ fontSize: 15 }} /> Download</>
                                        }
                                      </button>
                                    </div>
                                  </div>
                                </Col>
                              )
                            })}
                          </Row>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Container>
    </div>
  )
}

export default AllBilty
