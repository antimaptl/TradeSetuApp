import PropTypes from "prop-types"
import React, { useState, useEffect, useMemo } from "react"
import { Container, Row, Col, Spinner } from "reactstrap"
import { Link } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { withTranslation } from "react-i18next"
import { Doughnut, Bar } from "react-chartjs-2"
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import {
  getDashboardStats,
  getContractStats,
  getPartyStats,
  clearDashboardState,
} from "store/actions"
import "./Dashboard.css"

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const C = {
  indigo:  "#556ee6",
  teal:    "#0ab39c",
  amber:   "#f1b44c",
  red:     "#f46a6a",
  purple:  "#7b61ff",
  sky:     "#50a5f1",
  emerald: "#34c38f",
  rose:    "#fa709a",
}

const STATUS_CFG = {
  active:                 { color: "#0ab39c", bg: "#e6f9f6", label: "Active"      },
  pending:                { color: "#f1b44c", bg: "#fff8e6", label: "Pending"     },
  completed:              { color: "#556ee6", bg: "#eef0fb", label: "Completed"   },
  cancelled:              { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled"   },
  cancellation_requested: { color: "#f46a6a", bg: "#fff0f0", label: "Cancel Req." },
}

const getStatusCfg = (status) =>
  STATUS_CFG[status?.toLowerCase()] || { color: "#94a3b8", bg: "#f1f5f9", label: status || "N/A" }

const STAT_CARDS = [
  { key: "totalContracts",  label: "Contracts",  icon: "mdi mdi-file-document-outline",    gradient: "linear-gradient(135deg,#556ee6,#764ba2)", link: "/contracts"         },
  { key: "totalParties",    label: "Parties",    icon: "mdi mdi-account-group-outline",     gradient: "linear-gradient(135deg,#0ab39c,#06a763)", link: "/party/all"         },
  { key: "totalLoadings",   label: "Loadings",   icon: "mdi mdi-truck-delivery-outline",    gradient: "linear-gradient(135deg,#50a5f1,#00c6ff)", link: "/loading/all"       },
  { key: "totalUnloadings", label: "Unloadings", icon: "mdi mdi-package-down",              gradient: "linear-gradient(135deg,#f1b44c,#fd7e14)", link: "/all-update-unloading" },
  { key: "totalInvoices",   label: "Invoices",   icon: "mdi mdi-receipt-text-outline",      gradient: "linear-gradient(135deg,#fa709a,#f5576c)", link: "/invoice/new"       },
  { key: "totalBilties",    label: "Bilties",    icon: "mdi mdi-file-document-edit-outline",gradient: "linear-gradient(135deg,#7b61ff,#3949ab)", link: "/bilty/all"         },
]

const QUICK_ACTIONS = [
  { title: "New Contract",      desc: "Create contract",      icon: "mdi mdi-file-plus-outline",      link: "/contract/create"    },
  { title: "Add Party",         desc: "Register party",       icon: "mdi mdi-account-plus-outline",   link: "/party/add"          },
  { title: "Add Transporter",   desc: "Register transporter", icon: "mdi mdi-truck-outline",           link: "/transporter/add"    },
  { title: "Loading Entry",     desc: "Record consignment",   icon: "mdi mdi-truck-delivery-outline", link: "/loading/add"        },
  { title: "Add Commodity",     desc: "Manage commodities",   icon: "mdi mdi-package-variant-closed", link: "/commodity/add"      },
  { title: "Quality & Rebate",  desc: "Manage schedules",     icon: "mdi mdi-clipboard-check-outline",link: "/quality-rebate/add" },
  { title: "Send Invoice",      desc: "Create invoice",       icon: "mdi mdi-receipt-text-outline",   link: "/invoice/new"        },
  { title: "Transport Request", desc: "Post transport job",   icon: "mdi mdi-map-marker-path",        link: "/transport-request"  },
]

const NAV_PAGES = [
  { label: "All Contracts",    icon: "mdi mdi-file-document-multiple",  link: "/contracts"             },
  { label: "All Parties",      icon: "mdi mdi-account-group",           link: "/party/all"             },
  { label: "All Entities",     icon: "mdi mdi-office-building",         link: "/entity/all"            },
  { label: "All Loadings",     icon: "mdi mdi-truck-delivery",          link: "/loading/all"           },
  { label: "Unloading",        icon: "mdi mdi-package-down",            link: "/all-update-unloading"  },
  { label: "All Bilties",      icon: "mdi mdi-file-certificate",        link: "/bilty/all"             },
  { label: "Transporters",     icon: "mdi mdi-truck-outline",              link: "/transporter/all"       },
  { label: "Transport Req.",   icon: "mdi mdi-map-marker-path",            link: "/transport-request/all" },
  { label: "Commodities",      icon: "mdi mdi-package-variant-closed",     link: "/commodity/all"         },
  { label: "Quality & Rebate", icon: "mdi mdi-clipboard-check-outline",    link: "/quality-rebate/all"    },
  { label: "Invoices",         icon: "mdi mdi-receipt-text-outline",       link: "/invoice/new"           },
  { label: "Users",            icon: "mdi mdi-account-supervisor-outline", link: "/user/all"              },
]

const DOUGHNUT_OPTS = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "65%",
  plugins: { legend: { position: "bottom", labels: { boxWidth: 10, padding: 12, font: { size: 11 } } } },
}

const BAR_OPTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 10 } }, grid: { color: "#f1f5f9" } },
    x: { ticks: { font: { size: 10 } }, grid: { display: false } },
  },
}

const CONTRACT_COLORS = ["#0ab39c", "#556ee6", "#f1b44c", "#f46a6a", "#7b61ff"]

/* ════════════════════ COMPONENT ════════════════════ */
const Dashboard = () => {
  document.title = "Dashboard | TradeSetu"
  const dispatch = useDispatch()
  const { dashboardStats, contractStats, partyStats, loading, contractLoading, partyLoading, error } =
    useSelector((s) => s.Dashboard)

  const authUser   = JSON.parse(localStorage.getItem("authUser") || "{}")
  const userName   = authUser.fullname || authUser.name || "User"
  const initials   = userName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    dispatch(getDashboardStats())
    dispatch(getContractStats())
    dispatch(getPartyStats())
    return () => dispatch(clearDashboardState())
  }, [dispatch])

  const handleRefresh = () => {
    dispatch(getDashboardStats())
    dispatch(getContractStats())
    dispatch(getPartyStats())
  }

  const contractStatusData = useMemo(() => {
    if (!contractStats?.byStatus?.length) return null
    return {
      labels: contractStats.byStatus.map((i) => i.status.charAt(0).toUpperCase() + i.status.slice(1)),
      datasets: [{ data: contractStats.byStatus.map((i) => parseInt(i.count)), backgroundColor: CONTRACT_COLORS.map((c) => c + "cc"), borderColor: CONTRACT_COLORS, borderWidth: 2 }],
    }
  }, [contractStats])

  const contractTypeData = useMemo(() => {
    if (!contractStats?.byType?.length) return null
    return {
      labels: contractStats.byType.map((i) => i.type_of_contract.charAt(0).toUpperCase() + i.type_of_contract.slice(1)),
      datasets: [{ data: contractStats.byType.map((i) => parseInt(i.count)), backgroundColor: ["#fa709acc","#50a5f1cc","#34c38fcc"], borderColor: ["#fa709a","#50a5f1","#34c38f"], borderWidth: 2 }],
    }
  }, [contractStats])

  const unloadingBarData = useMemo(() => {
    if (!dashboardStats?.unloadingsByStatus?.length) return null
    return {
      labels: dashboardStats.unloadingsByStatus.map((i) => i.unloading_status.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")),
      datasets: [{ data: dashboardStats.unloadingsByStatus.map((i) => parseInt(i.count)), backgroundColor: "#50a5f199", borderColor: "#50a5f1", borderWidth: 1, borderRadius: 6 }],
    }
  }, [dashboardStats])

  const partyStateData = useMemo(() => {
    if (!partyStats?.byState?.length) return null
    const top5 = [...partyStats.byState].sort((a, b) => parseInt(b.count) - parseInt(a.count)).slice(0, 5)
    return {
      labels: top5.map((i) => i.state),
      datasets: [{ data: top5.map((i) => parseInt(i.count)), backgroundColor: ["#556ee6bb","#7b61ffbb","#34c38fbb","#f1b44cbb","#fa709abb"], borderColor: ["#556ee6","#7b61ff","#34c38f","#f1b44c","#fa709a"], borderWidth: 2 }],
    }
  }, [partyStats])

  const contractProgress = useMemo(() => {
    if (!contractStats?.byStatus?.length) return []
    const total = contractStats.byStatus.reduce((s, i) => s + parseInt(i.count), 0) || 1
    return contractStats.byStatus.map((item) => {
      const cfg = getStatusCfg(item.status)
      const cnt = parseInt(item.count)
      return { label: cfg.label, color: cfg.color, count: cnt, pct: Math.round((cnt / total) * 100) }
    })
  }, [contractStats])

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"

  return (
    <div className="page-content db-page">
      <Container fluid>

        {/* HERO */}
        <div className="db-hero mb-3">
          <div className="db-hero-inner">
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                <div className="db-hero-avatar">{initials}</div>
                <div>
                  <h4 className="db-hero-greeting">Welcome back, <span style={{fontStyle:"italic", fontWeight:800}}>{userName}</span></h4>
                  <p className="db-hero-sub">Here&apos;s your TradeSetu business overview</p>
                  <div style={{ display:"flex", gap:8, marginTop:8, flexWrap:"wrap" }}>
                    <span className="db-hero-badge"><i className="mdi mdi-circle" style={{ color:"#6ee7b7", fontSize:8 }} /> Live Data</span>
                    <span className="db-hero-badge"><i className="mdi mdi-calendar-today" style={{ fontSize:12 }} /> {now.toLocaleDateString("en-IN",{ day:"numeric", month:"short", year:"numeric" })}</span>
                  </div>
                </div>
              </div>
              <div style={{ display:"flex", alignItems:"flex-end", flexDirection:"column", gap:4 }}>
                <div className="db-hero-clock">{now.toLocaleTimeString("en-IN",{ hour:"2-digit", minute:"2-digit", second:"2-digit" })}</div>
                <div className="db-hero-date">{now.toLocaleDateString("en-IN",{ weekday:"long", day:"numeric", month:"long", year:"numeric" })}</div>
                <button className="db-refresh-btn" onClick={handleRefresh}><i className="mdi mdi-refresh me-1" />Refresh Data</button>
              </div>
            </div>
          </div>
        </div>

        {loading && !dashboardStats ? (
          <div style={{ textAlign:"center", padding:"60px 0" }}>
            <Spinner color="primary" style={{ width:40, height:40 }} />
            <p style={{ color:"#94a3b8", marginTop:14, fontSize:14 }}>Loading dashboard…</p>
          </div>
        ) : error && !dashboardStats ? (
          <div className="db-error-card">
            <div className="db-error-icon"><i className="mdi mdi-alert-circle-outline" /></div>
            <h5 style={{ color:"#f46a6a", marginBottom:8 }}>Unable to Load Data</h5>
            <p style={{ color:"#94a3b8", fontSize:13, maxWidth:400, margin:"0 auto 20px" }}>{typeof error==="string" ? error : "An error occurred. Please try again."}</p>
            <button className="db-refresh-btn" onClick={handleRefresh}><i className="mdi mdi-refresh me-1" />Try Again</button>
          </div>
        ) : (
          <>
            {/* STAT CARDS */}
            <div className="db-section-title"><i className="mdi mdi-view-grid-outline" />Overview</div>
            <Row className="g-3 mb-4">
              {STAT_CARDS.map((card) => (
                <Col key={card.key} xs={6} sm={4} md={4} lg={2}>
                  <Link to={card.link} className="db-stat-card">
                    <div className="db-stat-card-top" style={{ background: card.gradient }} />
                    <div className="db-stat-inner">
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div className="db-stat-icon-wrap" style={{ background: card.gradient }}>
                          <i className={card.icon} />
                        </div>
                        <div>
                          <div className="db-stat-label">{card.label}</div>
                          <div className="db-stat-value">
                            {loading
                              ? <div className="db-skeleton" style={{ width:40, height:26, marginTop:2 }} />
                              : (dashboardStats?.summary?.[card.key] ?? 0).toLocaleString("en-IN")}
                          </div>
                          <div className="db-stat-trend neutral"><i className="mdi mdi-chart-line" />All time</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </Col>
              ))}
            </Row>

            {/* QUICK ACTIONS */}
            <div className="db-section-title"><i className="mdi mdi-lightning-bolt" />Quick Actions</div>
            <Row className="g-3 mb-4" style={{ flexWrap:"wrap" }}>
              {QUICK_ACTIONS.map((a, i) => (
                <Col key={i} xs={6} sm={3} md={3} lg={3} xl={3} style={{ maxWidth:160, flex:"1 0 120px" }}>
                  <Link to={a.link} className="db-action-card">
                    <div className="db-action-inner">
                      <div className="db-action-icon"><i className={a.icon} /></div>
                      <div className="db-action-title">{a.title}</div>
                      <div className="db-action-desc">{a.desc}</div>
                    </div>
                  </Link>
                </Col>
              ))}
            </Row>

            {/* ANALYTICS */}
            <div className="db-section-title"><i className="mdi mdi-chart-areaspline" />Analytics & Insights</div>
            <Row className="g-3 mb-4">
              <Col lg={3} md={6}>
                <div className="db-chart-card" style={{ paddingBottom:4 }}>
                  <div className="db-chart-header">
                    <div className="db-chart-title-wrap">
                      <div className="db-chart-icon" style={{ background:"linear-gradient(135deg,#556ee6,#764ba2)" }}><i className="mdi mdi-chart-donut" /></div>
                      <div><p className="db-chart-label">Contract Status</p><p className="db-chart-sub">Distribution by status</p></div>
                    </div>
                  </div>
                  <div className="db-chart-body">
                    {contractLoading ? <div style={{ textAlign:"center", padding:"50px 0" }}><Spinner size="sm" color="primary" /></div>
                    : contractStatusData ? <div style={{ height:200 }}><Doughnut data={contractStatusData} options={DOUGHNUT_OPTS} /></div>
                    : <div className="db-empty"><i className="mdi mdi-chart-donut" /><p>No data yet</p></div>}
                  </div>
                  {contractStats && (
                    <div className="db-chart-footer">
                      <div className="db-chart-footer-stat"><div className="db-chart-footer-val">{contractStats.totalContracts ?? 0}</div><div className="db-chart-footer-lbl">Total</div></div>
                      <div className="db-chart-footer-stat"><div className="db-chart-footer-val" style={{ color:"#0ab39c" }}>+{contractStats.contractsThisMonth ?? 0}</div><div className="db-chart-footer-lbl">This Month</div></div>
                    </div>
                  )}
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="db-chart-card" style={{ paddingBottom:4 }}>
                  <div className="db-chart-header">
                    <div className="db-chart-title-wrap">
                      <div className="db-chart-icon" style={{ background:"linear-gradient(135deg,#fa709a,#f5576c)" }}><i className="mdi mdi-chart-pie" /></div>
                      <div><p className="db-chart-label">Contract Types</p><p className="db-chart-sub">Purchase vs Sale</p></div>
                    </div>
                  </div>
                  <div className="db-chart-body">
                    {contractLoading ? <div style={{ textAlign:"center", padding:"50px 0" }}><Spinner size="sm" color="primary" /></div>
                    : contractTypeData ? <div style={{ height:200 }}><Doughnut data={contractTypeData} options={DOUGHNUT_OPTS} /></div>
                    : <div className="db-empty"><i className="mdi mdi-chart-pie" /><p>No data yet</p></div>}
                  </div>
                  <div className="db-chart-footer">
                    <div className="db-chart-footer-stat"><div className="db-chart-footer-val" style={{ color:"#fa709a" }}>Purchase</div><div className="db-chart-footer-lbl">Type</div></div>
                    <div className="db-chart-footer-stat"><div className="db-chart-footer-val" style={{ color:"#50a5f1" }}>Sale</div><div className="db-chart-footer-lbl">Type</div></div>
                  </div>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="db-chart-card" style={{ paddingBottom:4 }}>
                  <div className="db-chart-header">
                    <div className="db-chart-title-wrap">
                      <div className="db-chart-icon" style={{ background:"linear-gradient(135deg,#50a5f1,#00c6ff)" }}><i className="mdi mdi-chart-bar" /></div>
                      <div><p className="db-chart-label">Unloading Status</p><p className="db-chart-sub">Count by stage</p></div>
                    </div>
                  </div>
                  <div className="db-chart-body">
                    {loading ? <div style={{ textAlign:"center", padding:"50px 0" }}><Spinner size="sm" color="primary" /></div>
                    : unloadingBarData ? <div style={{ height:220 }}><Bar data={unloadingBarData} options={BAR_OPTS} /></div>
                    : <div className="db-empty"><i className="mdi mdi-chart-bar" /><p>No data yet</p></div>}
                  </div>
                </div>
              </Col>

              <Col lg={3} md={6}>
                <div className="db-chart-card" style={{ paddingBottom:4 }}>
                  <div className="db-chart-header">
                    <div className="db-chart-title-wrap">
                      <div className="db-chart-icon" style={{ background:"linear-gradient(135deg,#0ab39c,#06a763)" }}><i className="mdi mdi-map-marker-radius" /></div>
                      <div><p className="db-chart-label">Top States</p><p className="db-chart-sub">Parties by state</p></div>
                    </div>
                  </div>
                  <div className="db-chart-body">
                    {partyLoading ? <div style={{ textAlign:"center", padding:"50px 0" }}><Spinner size="sm" color="primary" /></div>
                    : partyStateData ? <div style={{ height:200 }}><Bar data={partyStateData} options={BAR_OPTS} /></div>
                    : <div className="db-empty"><i className="mdi mdi-map-marker" /><p>No data yet</p></div>}
                  </div>
                  {partyStats && (
                    <div className="db-chart-footer">
                      <div className="db-chart-footer-stat"><div className="db-chart-footer-val">{partyStats.totalParties ?? 0}</div><div className="db-chart-footer-lbl">Total Parties</div></div>
                      <div className="db-chart-footer-stat"><div className="db-chart-footer-val" style={{ color:"#0ab39c" }}>+{partyStats.partiesThisMonth ?? 0}</div><div className="db-chart-footer-lbl">This Month</div></div>
                    </div>
                  )}
                </div>
              </Col>
            </Row>

            {/* CONTRACT PROGRESS + RECENT CONTRACTS */}
            <Row className="g-3 mb-4">
              <Col lg={4}>
                <div className="db-progress-card" style={{ padding:"18px 20px", height:"100%" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:18 }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#556ee6,#764ba2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="mdi mdi-progress-check" style={{ color:"#fff", fontSize:17 }} />
                    </div>
                    <div>
                      <p style={{ margin:0, fontSize:14, fontWeight:700, color:"#1e293b" }}>Contract Progress</p>
                      <p style={{ margin:0, fontSize:11, color:"#94a3b8" }}>Status breakdown at a glance</p>
                    </div>
                    <Link to="/contracts" style={{ marginLeft:"auto", fontSize:12, color:"#556ee6", textDecoration:"none", fontWeight:600 }}>View All →</Link>
                  </div>
                  {contractLoading ? (
                    <div style={{ textAlign:"center", padding:30 }}><Spinner size="sm" color="primary" /></div>
                  ) : contractProgress.length > 0 ? (
                    <div>
                      {contractProgress.map((row) => (
                        <div key={row.label} className="db-progress-row">
                          <div className="db-progress-dot" style={{ background: row.color }} />
                          <div className="db-progress-name">{row.label}</div>
                          <div className="db-progress-bar-wrap">
                            <div className="db-progress-bar-fill" style={{ width:`${row.pct}%`, background: row.color }} />
                          </div>
                          <div className="db-progress-count">{row.count}</div>
                          <div className="db-progress-pct">{row.pct}%</div>
                        </div>
                      ))}
                      <div style={{ marginTop:16, padding:"12px 0 0", borderTop:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between", fontSize:12 }}>
                        <span style={{ color:"#94a3b8" }}>Total Contracts</span>
                        <span style={{ fontWeight:800, color:"#1e293b" }}>{contractProgress.reduce((s,r)=>s+r.count,0).toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="db-empty"><i className="mdi mdi-progress-alert" /><p>No contract data</p></div>
                  )}
                </div>
              </Col>

              <Col lg={8}>
                <div className="db-table-card" style={{ height:"100%" }}>
                  <div className="db-table-header">
                    <div className="db-table-title">
                      <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#556ee6,#764ba2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <i className="mdi mdi-file-document-outline" style={{ color:"#fff", fontSize:15 }} />
                      </div>
                      Recent Contracts
                    </div>
                    <Link to="/contracts" className="db-view-all">View All</Link>
                  </div>
                  <div style={{ overflowX:"auto" }}>
                    {dashboardStats?.recentContracts?.length > 0 ? (
                      <table style={{ width:"100%", borderCollapse:"collapse" }}>
                        <thead>
                          <tr>
                            {["Contract No.","Status","Delivery Period","Incoterm","Created"].map((h) => (
                              <th key={h} style={{ background:"#f8fafc", padding:"10px 20px", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.5px", color:"#8896ab", borderBottom:"1px solid #eef1f8", whiteSpace:"nowrap" }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardStats.recentContracts.slice(0, 6).map((c, i) => {
                            const cfg = getStatusCfg(c.status)
                            return (
                              <tr key={i} onMouseEnter={(e)=>(e.currentTarget.style.background="#f8faff")} onMouseLeave={(e)=>(e.currentTarget.style.background="")}>
                                <td style={{ padding:"11px 20px", fontSize:13, fontWeight:700, color:"#556ee6", borderBottom:"1px solid #f8fafc" }}>{c.contract_number}</td>
                                <td style={{ padding:"11px 20px", borderBottom:"1px solid #f8fafc" }}>
                                  <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, background:cfg.bg, color:cfg.color, fontWeight:700, fontSize:11, border:`1px solid ${cfg.color}30` }}>
                                    <span style={{ width:6, height:6, borderRadius:"50%", background:cfg.color }} />{cfg.label}
                                  </span>
                                </td>
                                <td style={{ padding:"11px 20px", fontSize:12, color:"#64748b", borderBottom:"1px solid #f8fafc", whiteSpace:"nowrap" }}>{fmtDate(c.delivery_period_from)} – {fmtDate(c.delivery_period_to)}</td>
                                <td style={{ padding:"11px 20px", fontSize:12, color:"#64748b", borderBottom:"1px solid #f8fafc" }}>{c.incoterm || "—"}</td>
                                <td style={{ padding:"11px 20px", fontSize:12, color:"#64748b", borderBottom:"1px solid #f8fafc", whiteSpace:"nowrap" }}>{fmtDate(c.created_at)}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <div className="db-empty"><i className="mdi mdi-file-document-outline" /><p>No recent contracts</p></div>
                    )}
                  </div>
                </div>
              </Col>
            </Row>

            {/* RECENT PARTIES + ALL PAGES */}
            <Row className="g-3 mb-4">
              <Col lg={6}>
                <div className="db-table-card">
                  <div className="db-table-header">
                    <div className="db-table-title">
                      <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#0ab39c,#06a763)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <i className="mdi mdi-account-group-outline" style={{ color:"#fff", fontSize:15 }} />
                      </div>
                      Recent Parties
                    </div>
                    <Link to="/party/all" className="db-view-all">View All</Link>
                  </div>
                  <div style={{ overflowX:"auto" }}>
                    {dashboardStats?.recentParties?.length > 0 ? (
                      <table style={{ width:"100%", borderCollapse:"collapse" }}>
                        <thead>
                          <tr>
                            {["Party Name","PAN","Mobile","Added On"].map((h)=>(
                              <th key={h} style={{ background:"#f8fafc", padding:"10px 20px", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.5px", color:"#8896ab", borderBottom:"1px solid #eef1f8" }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardStats.recentParties.slice(0,5).map((p,i)=>(
                            <tr key={i} onMouseEnter={(e)=>(e.currentTarget.style.background="#f0fdf9")} onMouseLeave={(e)=>(e.currentTarget.style.background="")}>
                              <td style={{ padding:"11px 20px", fontSize:13, fontWeight:700, color:"#1e293b", borderBottom:"1px solid #f8fafc" }}>{p.party_name}</td>
                              <td style={{ padding:"11px 20px", fontSize:12, color:"#64748b", borderBottom:"1px solid #f8fafc" }}><span style={{ background:"#f1f5f9", borderRadius:6, padding:"2px 8px", fontFamily:"monospace" }}>{p.pan_number}</span></td>
                              <td style={{ padding:"11px 20px", fontSize:12, color:"#64748b", borderBottom:"1px solid #f8fafc" }}>{p.mobile}</td>
                              <td style={{ padding:"11px 20px", fontSize:12, color:"#94a3b8", borderBottom:"1px solid #f8fafc" }}>{fmtDate(p.created_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="db-empty"><i className="mdi mdi-account-group-outline" /><p>No recent parties</p></div>
                    )}
                  </div>
                </div>
              </Col>

              <Col lg={6}>
                <div className="db-table-card" style={{ padding:"18px 20px" }}>
                  <div className="db-table-title" style={{ marginBottom:16 }}>
                    <div style={{ width:32, height:32, borderRadius:8, background:"linear-gradient(135deg,#7b61ff,#3949ab)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <i className="mdi mdi-apps" style={{ color:"#fff", fontSize:15 }} />
                    </div>
                    All Pages
                  </div>
                  <div className="db-nav-grid">
                    {NAV_PAGES.map((page,i)=>(
                      <Link key={i} to={page.link} className="db-nav-item">
                        <div className="db-nav-item-icon"><i className={page.icon} /></div>
                        <div className="db-nav-item-label">{page.label}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              </Col>
            </Row>
          </>
        )}
      </Container>
    </div>
  )
}

Dashboard.propTypes = { t: PropTypes.any }
export default withTranslation()(Dashboard)
