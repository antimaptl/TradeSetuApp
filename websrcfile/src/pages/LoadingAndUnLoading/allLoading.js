import React, { useEffect, useMemo, useState } from 'react'
import { Container, Row, Col, Spinner, Modal, ModalHeader, ModalBody } from 'reactstrap'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { createSelector } from 'reselect'

import Breadcrumb from 'components/Common/Breadcrumb'
import { getAllLoadings, clearAllLoadingsState } from '../../store/actions'
import { getJwtUploadDownloadUrl } from 'helpers/fakebackend_helper'

/* ─── helpers ──────────────────────────────────────────────────── */
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

const fmtDateTime = d =>
  d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

/* ─── StatCard ─────────────────────────────────────────────────── */
const StatCard = ({ icon, label, value, color, bg }) => (
  <div style={{
    background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
    padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14,
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  }}>
    <div style={{
      width: 46, height: 46, borderRadius: 12, backgroundColor: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <i className={icon} style={{ fontSize: 22, color }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</p>
      <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#1a1f36', lineHeight: 1.2 }}>{value}</p>
    </div>
  </div>
)

/* ─── InfoRow ──────────────────────────────────────────────────── */
const InfoRow = ({ label, value, icon }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
      {icon && <i className={icon} style={{ marginRight: 4 }} />}{label}
    </span>
    <span style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>{value || '—'}</span>
  </div>
)

/* ─── Section ──────────────────────────────────────────────────── */
const Section = ({ title, icon, color = '#556ee6', children }) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      paddingBottom: 10, marginBottom: 14,
      borderBottom: '2px solid #f3f4f8',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <i className={icon} style={{ fontSize: 16, color }} />
      </div>
      <h6 style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36' }}>{title}</h6>
    </div>
    {children}
  </div>
)

/* ─── Main Component ───────────────────────────────────────────── */
const AllLoading = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const [detailsModal, setDetailsModal] = useState(false)
  const [selectedLoading, setSelectedLoading] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedGroups, setExpandedGroups] = useState(new Set())
  const [docActionLoading, setDocActionLoading] = useState({})

  const toggleGroup = contractNo => setExpandedGroups(prev => {
    const next = new Set(prev)
    next.has(contractNo) ? next.delete(contractNo) : next.add(contractNo)
    return next
  })

    // Fetch loadings on component mount
    useEffect(() => {
    dispatch(clearAllLoadingsState())
    dispatch(getAllLoadings())
  }, [dispatch])


  const AllLoadingsProperties = createSelector(
    state => state.AllLoadings,
    allLoadings => ({
      loadings: allLoadings.loadings,
      loading: allLoadings.loading,
      error: allLoadings.error,
    })
  )
  const { loadings, loading, error } = useSelector(AllLoadingsProperties)

  /* ── stats ── */
  const stats = useMemo(() => {
    if (!loadings || loadings.length === 0) return { total: 0, today: 0, trucks: 0, qty: 0 }
    const todayStr = new Date().toDateString()
    const uniqueTrucks = new Set()
    let totalQty = 0, todayCount = 0
    loadings.forEach(rec => {
      if (rec.truck_no) uniqueTrucks.add(rec.truck_no)
      if (rec.date_of_loading && new Date(rec.date_of_loading).toDateString() === todayStr) todayCount++
      if (Array.isArray(rec.loadingCommodityDetails)) {
        rec.loadingCommodityDetails.forEach(c => { totalQty += parseFloat(c.loaded_quantity || 0) })
      }
    })
    return { total: loadings.length, today: todayCount, trucks: uniqueTrucks.size, qty: parseFloat(totalQty.toFixed(2)) }
  }, [loadings])

  /* ── filtered ── */
  const filteredLoadings = useMemo(() => {
    if (!loadings || loadings.length === 0) return []
    if (!searchTerm.trim()) return loadings
    const q = searchTerm.toLowerCase()
    return loadings.filter(rec =>
      (rec.contract_number || '').toLowerCase().includes(q) ||
      (rec.truck_no || '').toLowerCase().includes(q) ||
      (rec.driver_name || '').toLowerCase().includes(q) ||
      (rec.invoice_number || '').toLowerCase().includes(q)
    )
  }, [loadings, searchTerm])

  /* ── grouped by contract number ── */
  const groupedLoadings = useMemo(() => {
    const map = new Map()
    filteredLoadings.forEach(rec => {
      const key = rec.contract_number || '(No Contract)'
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(rec)
    })
    // sort groups: multi-trip first, then by contract number
    return Array.from(map.entries())
      .sort(([a, aRecs], [b, bRecs]) => bRecs.length - aRecs.length || a.localeCompare(b))
  }, [filteredLoadings])

  const handleRowClick = rec => { setSelectedLoading(rec); setDetailsModal(true) }
  const handleDetailsClose = () => { setDetailsModal(false); setSelectedLoading(null) }

  const handleDocumentView = async (path) => {
    if (!path) return
    const key = `view:${path}`
    try {
      setDocActionLoading(prev => ({ ...prev, [key]: true }))
      let finalUrl = path
      if (!/^https?:\/\//i.test(path)) {
        const response = await getJwtUploadDownloadUrl({ key: path, sensitive: true })
        finalUrl = response?.download_url || response?.url || response?.data?.download_url || response?.data?.url
        if (!finalUrl) throw new Error('Could not get document URL')
      }
      window.open(finalUrl, '_blank', 'noopener,noreferrer')
    } catch {
      window.open(path, '_blank', 'noopener,noreferrer')
    } finally {
      setDocActionLoading(prev => ({ ...prev, [key]: false }))
    }
  }

  /* ── Documents config ── */
  const DOCS = [
    { label: 'Bilti',               key: 'bilti',               icon: 'bx bx-file-blank' },
    { label: 'Weight Scale Ticket', key: 'weight_scale_ticket', icon: 'bx bx-purchase-tag' },
    { label: 'Quality Report',      key: 'quality_report',      icon: 'bx bx-clipboard' },
    { label: 'Mandi NOC',           key: 'mandi_noc',           icon: 'bx bx-badge-check' },
    { label: 'E-way Bill',          key: 'e_way_bill',          icon: 'bx bx-receipt' },
    { label: 'Insurance',           key: 'insurance',           icon: 'bx bx-shield-check' },
    { label: 'Other Documents',     key: 'other_documents',     icon: 'bx bx-file' },
  ]

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t('Loading & Unloading')} breadcrumbItem={t('All Loadings')} />

        {/* ── Page Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: 'linear-gradient(135deg,#556ee6,#6f7ff2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(85,110,230,0.3)',
            }}>
              <i className="bx bx-truck" style={{ fontSize: 24, color: '#fff' }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>All Loadings</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
                {loading ? 'Loading...' : `${stats.total} loading record${stats.total !== 1 ? 's' : ''} found`}
              </p>
            </div>
          </div>
          <Link to="/loading/add" style={{ textDecoration: 'none' }}>
            <button style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'linear-gradient(135deg,#556ee6,#6f7ff2)',
              color: '#fff', border: 'none', borderRadius: 10,
              padding: '10px 20px', fontWeight: 700, fontSize: 13,
              cursor: 'pointer', boxShadow: '0 4px 14px rgba(85,110,230,0.35)',
            }}>
              <i className="bx bx-plus" style={{ fontSize: 18 }} />
              Add New Loading
            </button>
          </Link>
        </div>

        {/* ── Stats Row ── */}
        {!loading && stats.total > 0 && (
          <Row className="g-3 mb-4">
            <Col xs={6} sm={3}>
              <StatCard icon="bx bx-truck"          label="Total Loadings" value={stats.total}  color="#556ee6" bg="#eef0fb" />
            </Col>
            <Col xs={6} sm={3}>
              <StatCard icon="bx bx-calendar-check" label="Today"          value={stats.today}  color="#0ab39c" bg="#e6f9f6" />
            </Col>
            <Col xs={6} sm={3}>
              <StatCard icon="bx bx-car"             label="Unique Trucks"  value={stats.trucks} color="#f1b44c" bg="#fdf6e3" />
            </Col>
            <Col xs={6} sm={3}>
              <StatCard icon="bx bx-cube"            label="Total Qty"      value={stats.qty}    color="#6f42c1" bg="#f0ebff" />
            </Col>
          </Row>
        )}

        {/* ── Search Bar ── */}
        <div style={{
          background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
          padding: '14px 18px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}>
          <div style={{ flex: '1 1 260px', position: 'relative', minWidth: 200 }}>
            <i className="bx bx-search" style={{
              position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
              color: '#9ca3af', fontSize: 16,
            }} />
            <input
              type="text"
              placeholder="Search by contract no., truck, driver, invoice..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{
                width: '100%', paddingLeft: 34, paddingRight: 12,
                height: 38, border: '1px solid #e9ecef', borderRadius: 8,
                fontSize: 13, outline: 'none', color: '#374151',
                background: '#f8f9fa',
              }}
            />
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{ padding: '6px 14px', border: '1px solid #e9ecef', borderRadius: 8, background: '#f3f4f8', color: '#6b7280', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
            >
              Clear
            </button>
          )}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {groupedLoadings.length} contract{groupedLoadings.length !== 1 ? 's' : ''} · {filteredLoadings.length} trip{filteredLoadings.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #f46a6a30', borderRadius: 10, padding: '12px 18px', marginBottom: 16, color: '#f46a6a', fontSize: 13, fontWeight: 500 }}>
            <i className="bx bx-error-circle" style={{ marginRight: 8 }} />{error}
          </div>
        )}

        {/* ── Loading State ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Spinner style={{ width: 40, height: 40, color: '#556ee6' }} />
            <p style={{ marginTop: 14, color: '#9ca3af', fontSize: 14 }}>Loading records...</p>
          </div>

        ) : filteredLoadings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #e0e4ff' }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#eef0fb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <i className="bx bx-truck" style={{ fontSize: 34, color: '#556ee6' }} />
            </div>
            <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>
              {searchTerm ? 'No matching records' : 'No loading records yet'}
            </h5>
            <p style={{ color: '#9ca3af', fontSize: 13, marginBottom: 20 }}>
              {searchTerm ? 'Try adjusting your search.' : 'Add the first loading record to get started.'}
            </p>
            {!searchTerm && (
              <Link to="/loading/add" style={{ textDecoration: 'none' }}>
                <button style={{ background: '#556ee6', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 22px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  <i className="bx bx-plus" style={{ marginRight: 6 }} />Add Loading
                </button>
              </Link>
            )}
          </div>

        ) : (
          /* ── Grouped by Contract ── */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {groupedLoadings.map(([contractNo, recs]) => {
              const isExpanded = expandedGroups.has(contractNo) || recs.length > 1
              const isOpen = expandedGroups.has(contractNo) || recs.length === 1
              const groupQty = recs.reduce((sum, rec) => {
                if (!Array.isArray(rec.loadingCommodityDetails)) return sum
                return sum + rec.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0)
              }, 0)
              const uniqueTrucks = [...new Set(recs.map(r => r.truck_no).filter(Boolean))]

              return (
                <div
                  key={contractNo}
                  style={{
                    background: '#fff',
                    border: '1px solid #e9ecef',
                    borderLeft: `4px solid ${recs.length > 1 ? '#0ab39c' : '#556ee6'}`,
                    borderRadius: 14,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    overflow: 'hidden',
                  }}
                >
                  {/* ── Group Header ── */}
                  <div
                    onClick={() => recs.length > 1 && toggleGroup(contractNo)}
                    style={{
                      display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 14,
                      padding: '14px 20px',
                      background: recs.length > 1 ? '#f8fffe' : '#fff',
                      cursor: recs.length > 1 ? 'pointer' : 'default',
                      borderBottom: isOpen ? '1px solid #e9ecef' : 'none',
                    }}
                  >
                    {/* Contract icon + number */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '0 0 auto' }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                        background: recs.length > 1 ? '#e6f9f6' : '#eef0fb',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <i className="bx bx-file" style={{ fontSize: 20, color: recs.length > 1 ? '#0ab39c' : '#556ee6' }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: '#1a1f36' }}>{contractNo}</p>
                        <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>
                          {recs.length} trip{recs.length !== 1 ? 's' : ''}
                          {uniqueTrucks.length > 0 && ` · ${uniqueTrucks.length} truck${uniqueTrucks.length !== 1 ? 's' : ''}`}
                        </p>
                      </div>
                    </div>

                    {/* Summary pills */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 auto' }}>
                      {recs.length > 1 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 11px', borderRadius: 20, background: '#e6f9f6', color: '#0ab39c', fontSize: 11, fontWeight: 700, border: '1px solid #0ab39c20' }}>
                          <i className="bx bx-trip" style={{ fontSize: 12 }} />{recs.length} Trips
                        </span>
                      )}
                      {groupQty > 0 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 11px', borderRadius: 20, background: '#fdf6e3', color: '#f1b44c', fontSize: 11, fontWeight: 700, border: '1px solid #f1b44c20' }}>
                          <i className="bx bx-cube" style={{ fontSize: 12 }} />
                          Total: {groupQty % 1 === 0 ? groupQty.toLocaleString('en-IN') : groupQty.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </span>
                      )}
                      {uniqueTrucks.slice(0, 3).map(t => (
                        <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 11px', borderRadius: 20, background: '#eef0fb', color: '#556ee6', fontSize: 11, fontWeight: 600, border: '1px solid #556ee620' }}>
                          <i className="bx bx-car" style={{ fontSize: 12 }} />{t}
                        </span>
                      ))}
                      {uniqueTrucks.length > 3 && (
                        <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>+{uniqueTrucks.length - 3} more</span>
                      )}
                    </div>

                    {/* Expand toggle (multi-trip only) */}
                    {recs.length > 1 && (
                      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
                        <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>{isOpen ? 'Collapse' : 'Expand'}</span>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%', background: '#f3f4f8',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'transform .2s',
                          transform: isOpen ? 'rotate(180deg)' : 'none',
                        }}>
                          <i className="bx bx-chevron-down" style={{ fontSize: 18, color: '#6b7280' }} />
                        </div>
                      </div>
                    )}
                    {/* Single trip: show view button directly in header */}
                    {recs.length === 1 && (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); handleRowClick(recs[0]) }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          padding: '7px 16px', borderRadius: 8, marginLeft: 'auto',
                          background: '#556ee6', color: '#fff',
                          border: 'none', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', whiteSpace: 'nowrap',
                          boxShadow: '0 2px 8px rgba(85,110,230,0.3)',
                        }}
                      >
                        <i className="bx bx-show" style={{ fontSize: 15 }} />View
                      </button>
                    )}
                  </div>

                  {/* ── Trip Rows (expanded) ── */}
                  {isOpen && recs.length > 1 && (
                    <div style={{ background: '#fafbfc' }}>
                      {recs.map((rec, idx) => {
                        const tripQty = Array.isArray(rec.loadingCommodityDetails)
                          ? rec.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0)
                          : 0
                        const itemCount = Array.isArray(rec.loadingCommodityDetails) ? rec.loadingCommodityDetails.length : 0
                        return (
                          <div
                            key={rec.id || rec._id || idx}
                            style={{
                              display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 14,
                              padding: '12px 20px 12px 28px',
                              borderBottom: idx < recs.length - 1 ? '1px solid #e9ecef' : 'none',
                              cursor: 'pointer',
                              transition: 'background .15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f0f4ff'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            onClick={() => handleRowClick(rec)}
                          >
                            {/* Trip number badge */}
                            <div style={{
                              width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                              background: '#556ee620', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: '#556ee6' }}>#{idx + 1}</span>
                            </div>

                            {/* Truck + Date */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 130, flex: '0 0 auto' }}>
                              <i className="bx bx-truck" style={{ fontSize: 16, color: '#556ee6' }} />
                              <div>
                                <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#1a1f36' }}>{rec.truck_no || '—'}</p>
                                <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{fmtDate(rec.date_of_loading)}</p>
                              </div>
                            </div>

                            {/* Invoice */}
                            <div style={{ minWidth: 100, flex: '0 0 auto' }}>
                              <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Invoice</p>
                              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#374151' }}>{rec.invoice_number || '—'}</p>
                            </div>

                            {/* Driver */}
                            <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                              <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Driver</p>
                              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rec.driver_name || '—'}</p>
                            </div>

                            {/* Qty pill */}
                            {tripQty > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 20, background: '#fdf6e3', color: '#f1b44c', fontSize: 11, fontWeight: 600, border: '1px solid #f1b44c20', flex: '0 0 auto' }}>
                                <i className="bx bx-cube" style={{ fontSize: 11 }} />
                                {tripQty % 1 === 0 ? tripQty.toLocaleString('en-IN') : tripQty.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                              </span>
                            )}
                            {itemCount > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 20, background: '#f3f4f8', color: '#556ee6', fontSize: 11, fontWeight: 600, border: '1px solid #e9ecef', flex: '0 0 auto' }}>
                                <i className="bx bx-package" style={{ fontSize: 11 }} />{itemCount} item{itemCount !== 1 ? 's' : ''}
                              </span>
                            )}

                            {/* View button */}
                            <button
                              type="button"
                              onClick={e => { e.stopPropagation(); handleRowClick(rec) }}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 5,
                                padding: '5px 12px', borderRadius: 7, marginLeft: 'auto',
                                background: '#fff', color: '#556ee6',
                                border: '1px solid #556ee630', fontSize: 11, fontWeight: 700,
                                cursor: 'pointer', whiteSpace: 'nowrap', flex: '0 0 auto',
                              }}
                            >
                              <i className="bx bx-show" style={{ fontSize: 13 }} />View
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* ── Detail Modal ── */}
        <Modal isOpen={detailsModal} toggle={handleDetailsClose} size="xl" scrollable>
          <ModalHeader
            toggle={handleDetailsClose}
            style={{ background: 'linear-gradient(135deg,#556ee6,#6f7ff2)', padding: '18px 24px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="bx bx-truck" style={{ fontSize: 20, color: '#fff' }} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#fff' }}>
                  {selectedLoading?.truck_no || 'Loading Details'}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                  {selectedLoading?.contract_number ? `Contract: ${selectedLoading.contract_number}` : 'Loading Record'}
                </p>
              </div>
            </div>
          </ModalHeader>

          <ModalBody style={{ padding: 24, background: '#f8f9fa' }}>
            {selectedLoading && (
              <>
                {/* ── Summary Banner ── */}
                <div style={{
                  background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
                  padding: '16px 20px', marginBottom: 20,
                  display: 'flex', flexWrap: 'wrap', gap: 24,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}>
                  <InfoRow label="Contract No." value={selectedLoading.contract_number} icon="bx bx-file" />
                  <InfoRow label="Invoice No."  value={selectedLoading.invoice_number}  icon="bx bx-receipt" />
                  <InfoRow label="Loading Date" value={fmtDate(selectedLoading.date_of_loading)} icon="bx bx-calendar" />
                  <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'right' }}>
                    <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Created</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{fmtDateTime(selectedLoading.created_at)}</span>
                  </div>
                </div>

                {/* ── Vehicle & Driver ── */}
                <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 12, padding: '20px 24px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <Section title="Vehicle & Driver" icon="bx bx-car" color="#556ee6">
                    <Row className="g-3">
                      <Col md={3} xs={6}>
                        <div style={{ background: '#eef0fb', borderRadius: 10, padding: '12px 16px', textAlign: 'center' }}>
                          <i className="bx bx-car" style={{ fontSize: 24, color: '#556ee6', display: 'block', marginBottom: 6 }} />
                          <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Truck No.</p>
                          <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#1a1f36' }}>{selectedLoading.truck_no || '—'}</p>
                        </div>
                      </Col>
                      <Col md={3} xs={6}>
                        <InfoRow label="Driver Name"  value={selectedLoading.driver_name}      icon="bx bx-user" />
                      </Col>
                      <Col md={3} xs={6}>
                        <InfoRow label="Mobile No."   value={selectedLoading.driver_mobile_no} icon="bx bx-phone" />
                      </Col>
                      <Col md={3} xs={6}>
                        <InfoRow label="Loading Date" value={fmtDate(selectedLoading.date_of_loading)} icon="bx bx-calendar" />
                      </Col>
                    </Row>
                  </Section>
                </div>

                {/* ── Commodity Details ── */}
                {Array.isArray(selectedLoading.loadingCommodityDetails) && selectedLoading.loadingCommodityDetails.length > 0 && (
                  <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 12, padding: '20px 24px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                    <Section title="Commodity Details" icon="bx bx-package" color="#0ab39c">
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                          <thead>
                            <tr style={{ background: '#f8f9fa' }}>
                              {['#', 'Category', 'Subcategory', 'Variety', 'Loaded Qty', 'Unit'].map(h => (
                                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #e9ecef', whiteSpace: 'nowrap' }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {selectedLoading.loadingCommodityDetails.map((c, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid #f3f4f8' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#f8f9fa'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              >
                                <td style={{ padding: '10px 14px', color: '#9ca3af', fontWeight: 600 }}>{idx + 1}</td>
                                <td style={{ padding: '10px 14px', fontWeight: 600, color: '#374151' }}>{c.category?.category_name || '—'}</td>
                                <td style={{ padding: '10px 14px', color: '#374151' }}>{c.subcategory?.subcategory_name || '—'}</td>
                                <td style={{ padding: '10px 14px', color: '#374151' }}>{c.variety?.variety_name || '—'}</td>
                                <td style={{ padding: '10px 14px' }}>
                                  <span style={{ fontWeight: 800, color: '#556ee6', fontSize: 14 }}>{c.loaded_quantity || '—'}</span>
                                </td>
                                <td style={{ padding: '10px 14px', color: '#6b7280' }}>{c.loaded_quantity_unit || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr style={{ background: '#f8f9fa', borderTop: '2px solid #e9ecef' }}>
                              <td colSpan={4} style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, fontSize: 12, color: '#6b7280' }}>Total Quantity</td>
                              <td style={{ padding: '10px 14px', fontWeight: 800, fontSize: 15, color: '#556ee6' }}>
                                {selectedLoading.loadingCommodityDetails.reduce((s, c) => s + parseFloat(c.loaded_quantity || 0), 0).toFixed(3)}
                              </td>
                              <td style={{ padding: '10px 14px' }}></td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </Section>
                  </div>
                )}

                {/* ── Documents ── */}
                <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 12, padding: '20px 24px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <Section title="Documents" icon="bx bx-folder-open" color="#f1b44c">
                    <Row className="g-3">
                      {DOCS.map((doc, idx) => {
                        const hasFile = !!selectedLoading[doc.key]
                        return (
                          <Col md={4} sm={6} key={idx}>
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 12,
                              padding: '12px 14px', borderRadius: 10,
                              border: `1px solid ${hasFile ? '#0ab39c30' : '#e9ecef'}`,
                              background: hasFile ? '#f0fdf9' : '#f8f9fa',
                            }}>
                              <div style={{
                                width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                                background: hasFile ? '#0ab39c18' : '#e9ecef',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                              }}>
                                <i className={doc.icon} style={{ fontSize: 18, color: hasFile ? '#0ab39c' : '#9ca3af' }} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.label}</p>
                                {hasFile ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDocumentView(selectedLoading[doc.key])}
                                    disabled={!!docActionLoading[`view:${selectedLoading[doc.key]}`]}
                                    className="btn btn-link p-0"
                                    style={{ fontSize: 11, color: '#0ab39c', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}
                                  >
                                    <i className="bx bx-link-external" style={{ fontSize: 12 }} />
                                    {docActionLoading[`view:${selectedLoading[doc.key]}`] ? 'Opening...' : 'View'}
                                  </button>
                                ) : (
                                  <span style={{ fontSize: 11, color: '#9ca3af' }}>Not uploaded</span>
                                )}
                              </div>
                            </div>
                          </Col>
                        )
                      })}
                    </Row>
                  </Section>
                </div>

                {/* ── Timestamps ── */}
                <div style={{
                  background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
                  padding: '14px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  display: 'flex', gap: 32, flexWrap: 'wrap',
                }}>
                  <InfoRow label="Created At" value={fmtDateTime(selectedLoading.created_at)} icon="bx bx-time" />
                  <InfoRow label="Updated At" value={fmtDateTime(selectedLoading.updated_at)} icon="bx bx-revision" />
                </div>
              </>
            )}
          </ModalBody>
        </Modal>

      </Container>
    </div>
  )
}

export default AllLoading
