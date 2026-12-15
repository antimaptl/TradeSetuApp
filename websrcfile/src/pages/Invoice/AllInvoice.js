import React, { useEffect, useMemo, useState } from "react"
import { Container, Row, Col, Spinner } from "reactstrap"
import { useDispatch, useSelector } from "react-redux"
import { createSelector } from "reselect"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"

import Breadcrumb from "components/Common/Breadcrumb"
import { getAllInvoices, clearAllInvoicesState } from "store/actions"

const StatCard = ({ icon, label, value, color, bg }) => (
  <div
    style={{
      background: "#fff",
      border: "1px solid #e9ecef",
      borderRadius: 12,
      padding: "16px 20px",
      display: "flex",
      alignItems: "center",
      gap: 14,
      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    }}
  >
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: 12,
        backgroundColor: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <i className={icon} style={{ fontSize: 22, color }} />
    </div>
    <div>
      <p
        style={{
          margin: 0,
          fontSize: 11,
          color: "#9ca3af",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.4px",
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: 0,
          fontSize: 24,
          fontWeight: 800,
          color: "#1a1f36",
          lineHeight: 1.2,
        }}
      >
        {value}
      </p>
    </div>
  </div>
)

const fmtDate = d =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-"

const money = v => `₹${(parseFloat(v) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`

const statusStyle = status => {
  const key = (status || "").toLowerCase()
  if (key === "paid") return { color: "#0ab39c", bg: "#e6f9f6" }
  if (key === "pending") return { color: "#f1b44c", bg: "#fdf6e3" }
  if (key === "overdue") return { color: "#f46a6a", bg: "#fff0f0" }
  return { color: "#74788d", bg: "#f3f4f8" }
}

const AllInvoice = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const [searchTerm, setSearchTerm] = useState("")

  const allInvoiceSelector = createSelector(
    state => state.AllInvoice,
    allInvoice => ({
      invoices: allInvoice?.invoices || [],
      loading: allInvoice?.loading || false,
      error: allInvoice?.error || null,
    })
  )

  const { invoices, loading, error } = useSelector(allInvoiceSelector)

  useEffect(() => {
    dispatch(clearAllInvoicesState())
    dispatch(getAllInvoices())

    return () => {
      dispatch(clearAllInvoicesState())
    }
  }, [dispatch])

  const filteredInvoices = useMemo(() => {
    if (!searchTerm.trim()) return invoices
    const q = searchTerm.toLowerCase()
    return invoices.filter(inv =>
      (inv.invoice_no || "").toLowerCase().includes(q) ||
      (inv.contract_number || "").toLowerCase().includes(q) ||
      (inv.invoice_type || "").toLowerCase().includes(q) ||
      (inv.status || "").toLowerCase().includes(q)
    )
  }, [invoices, searchTerm])

  const stats = useMemo(() => {
    const total = invoices.length
    const pending = invoices.filter(i => (i.status || "").toLowerCase() === "pending").length
    const paid = invoices.filter(i => (i.status || "").toLowerCase() === "paid").length
    const multi = invoices.filter(i => !!i.is_multi_commodity).length
    return { total, pending, paid, multi }
  }, [invoices])

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Invoice")} breadcrumbItem={t("All Invoice")} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg,#0ab39c,#2dc9a8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(10,179,156,0.3)",
              }}
            >
              <i className="bx bx-receipt" style={{ fontSize: 24, color: "#fff" }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>All Invoices</h4>
              <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                {loading ? "Loading..." : `${stats.total} invoice${stats.total !== 1 ? "s" : ""} found`}
              </p>
            </div>
          </div>

          <Link to="/invoice/new" style={{ textDecoration: "none" }}>
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "linear-gradient(135deg,#556ee6,#6f7ff2)",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "10px 20px",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(85,110,230,0.35)",
              }}
            >
              <i className="bx bx-plus" style={{ fontSize: 18 }} />
              Create Invoice
            </button>
          </Link>
        </div>

        {!loading && (
          <Row className="g-3 mb-4">
            <Col xs={6} sm={3}><StatCard icon="bx bx-receipt" label="Total Invoices" value={stats.total} color="#556ee6" bg="#eef0fb" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-time" label="Pending" value={stats.pending} color="#f1b44c" bg="#fdf6e3" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-check-circle" label="Paid" value={stats.paid} color="#0ab39c" bg="#e6f9f6" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-layer" label="Multi Commodity" value={stats.multi} color="#6f42c1" bg="#f0ebff" /></Col>
          </Row>
        )}

        <div
          style={{
            background: "#fff",
            border: "1px solid #e9ecef",
            borderRadius: 12,
            padding: "14px 18px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ flex: "1 1 260px", position: "relative", minWidth: 200 }}>
            <i
              className="bx bx-search"
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#9ca3af",
                fontSize: 16,
              }}
            />
            <input
              type="text"
              placeholder="Search by invoice no., contract no., type, status"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                paddingLeft: 34,
                paddingRight: 12,
                height: 38,
                border: "1px solid #e9ecef",
                borderRadius: 8,
                fontSize: 13,
                outline: "none",
                color: "#374151",
                background: "#f8f9fa",
              }}
            />
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              style={{
                padding: "6px 14px",
                border: "1px solid #e9ecef",
                borderRadius: 8,
                background: "#f3f4f8",
                color: "#6b7280",
                fontSize: 12,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Clear
            </button>
          )}
          <span
            style={{
              marginLeft: "auto",
              fontSize: 12,
              color: "#9ca3af",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            {filteredInvoices.length} result{filteredInvoices.length !== 1 ? "s" : ""}
          </span>
        </div>

        {error && (
          <div
            style={{
              background: "#fff0f0",
              border: "1px solid #f46a6a30",
              borderRadius: 10,
              padding: "12px 18px",
              marginBottom: 16,
              color: "#f46a6a",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <i className="bx bx-error-circle" style={{ marginRight: 8 }} />
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <Spinner style={{ width: 40, height: 40, color: "#556ee6" }} />
            <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading invoices...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "#fff",
              borderRadius: 16,
              border: "1px dashed #e0e4ff",
            }}
          >
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: "50%",
                background: "#eef0fb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <i className="bx bx-receipt" style={{ fontSize: 34, color: "#556ee6" }} />
            </div>
            <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>
              {searchTerm ? "No matching invoices" : "No invoices yet"}
            </h5>
            <p style={{ color: "#9ca3af", fontSize: 13, marginBottom: 20 }}>
              {searchTerm ? "Try adjusting your search." : "Create your first invoice to get started."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {filteredInvoices.map((invoice, index) => {
              const status = statusStyle(invoice.status)
              const commodityDetails = invoice.commodityDetails || []
              return (
                <div
                  key={invoice.id || index}
                  style={{
                    background: "#fff",
                    border: "1px solid #e9ecef",
                    borderLeft: `4px solid ${status.color}`,
                    borderRadius: 12,
                    padding: "16px 20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                    <div>
                      <h6 style={{ margin: 0, fontWeight: 800, color: "#1a1f36" }}>{invoice.invoice_no || `INV-${invoice.id}`}</h6>
                      <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>
                        Contract: {invoice.contract_number || "-"} · Type: {invoice.invoice_type || "-"}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span
                        style={{
                          background: status.bg,
                          color: status.color,
                          border: `1px solid ${status.color}30`,
                          borderRadius: 20,
                          padding: "3px 10px",
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "capitalize",
                        }}
                      >
                        {invoice.status || "unknown"}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#0ab39c" }}>{money(invoice.invoiced_amount)}</span>
                    </div>
                  </div>

                  <Row className="g-3" style={{ marginBottom: 12 }}>
                    <Col xs={6} md={3}>
                      <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>Invoice Date</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>{fmtDate(invoice.invoice_date)}</div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>Due Date</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>{fmtDate(invoice.payment_due_date)}</div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>Multi Commodity</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>{invoice.is_multi_commodity ? "Yes" : "No"}</div>
                    </Col>
                    <Col xs={6} md={3}>
                      <div style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>Balance Amount</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#374151" }}>{invoice.balance_amount ? money(invoice.balance_amount) : "-"}</div>
                    </Col>
                  </Row>

                  {commodityDetails.length > 0 && (
                    <div style={{ border: "1px solid #e9ecef", borderRadius: 8, overflow: "hidden" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                        <thead>
                          <tr style={{ background: "#f8f9ff" }}>
                            <th style={{ padding: "8px 10px", textAlign: "left", borderBottom: "1px solid #e9ecef" }}>Commodity ID</th>
                            <th style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #e9ecef" }}>Qty</th>
                            <th style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #e9ecef" }}>Unit Price</th>
                            <th style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #e9ecef" }}>Line Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {commodityDetails.map((c, cIdx) => (
                            <tr key={c.id || cIdx} style={{ background: cIdx % 2 ? "#fafbff" : "#fff" }}>
                              <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0" }}>{c.contract_commodity_detail_id || "-"}</td>
                              <td style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>
                                {(parseFloat(c.quantity) || 0).toLocaleString("en-IN", { maximumFractionDigits: 3 })} {c.quantity_unit || ""}
                              </td>
                              <td style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #f0f0f0" }}>{money(c.unit_price)}</td>
                              <td style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #f0f0f0", fontWeight: 700 }}>{money(c.line_amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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

export default AllInvoice
