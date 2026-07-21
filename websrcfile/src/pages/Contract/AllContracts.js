import React, { useEffect, useState, useMemo } from 'react';
import { Container, Row, Col, Spinner } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import ContractDetailModal from './ContractDetailModal';

// Actions
import { getAllContracts, clearAllContractsState } from '../../store/actions';

/* ─── helpers ─────────────────────────────────────────────────── */
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/* Convert any quantity unit → MT (Metric Tonne)
   1 MT = 1000 kg | 1 Quintal = 100 kg = 0.1 MT | 1 Ton (short) ≈ 0.907185 MT
   1 Tonne = 1 MT | 1 kg = 0.001 MT | 1 g = 0.000001 MT
   1 Maund (40 kg) = 0.04 MT | 1 Bag (50 kg approx) = 0.05 MT */
const TO_MT = {
  mt: 1, "metric tonne": 1, "metric ton": 1, tonne: 1, t: 1,
  ton: 0.907185, "short ton": 0.907185,
  quintal: 0.1, qtl: 0.1, q: 0.1,
  kg: 0.001, kilogram: 0.001, kgs: 0.001,
  g: 0.000001, gram: 0.000001,
  maund: 0.04, md: 0.04,
  bag: 0.05,
};
const toMT = (qty, unit) => {
  const q = parseFloat(qty) || 0;
  if (!q) return 0;
  const key = (unit || "mt").toString().toLowerCase().trim();
  const factor = TO_MT[key] ?? 1; // unknown unit → assume MT
  return q * factor;
};

const STATUS_CFG = {
  active:                 { color: '#0ab39c', bg: '#e6f9f6', label: 'Active' },
  pending:                { color: '#fd7e14', bg: '#fff3e0', label: 'Pending' },
  completed:              { color: '#556ee6', bg: '#eef0fb', label: 'Completed' },
  cancelled:              { color: '#f46a6a', bg: '#fff0f0', label: 'Cancelled' },
  cancellation_requested: { color: '#f46a6a', bg: '#fff5f5', label: 'Cancel Req.' },
};

const StatusPill = ({ status }) => {
  const s = STATUS_CFG[status?.toLowerCase()] || { color: '#74788d', bg: '#f3f4f8', label: status || 'Unknown' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 11px', borderRadius: 20,
      backgroundColor: s.bg, color: s.color,
      fontWeight: 700, fontSize: 11,
      border: `1px solid ${s.color}30`,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: s.color, flexShrink: 0 }} />
      {s.label}
    </span>
  );
};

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
);

/* ─── main component ─────────────────────────────────────────── */
const AllContracts = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [detailsModal, setDetailsModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  const authUser = JSON.parse(localStorage.getItem('authUser')) || {};
  const loggedInCompanyId = authUser.company_id;

  useEffect(() => {
    dispatch(clearAllContractsState());
    dispatch(getAllContracts());
  }, [dispatch]);

  const AllContractsProperties = createSelector(
    (state) => state.AllContracts,
    (allContracts) => ({
      contracts: allContracts.contracts,
      loading: allContracts.loading,
      error: allContracts.error,
    })
  );
  const { contracts, loading, error } = useSelector(AllContractsProperties);

  const handleRowClick = (contract) => { setSelectedContract(contract); setDetailsModal(true); };
  const handleDetailsClose = () => { setDetailsModal(false); setSelectedContract(null); };

  const handleModalAction = (actionId) => {
    const routes = {
      invoice: '/invoice/new', loading: '/loading/add',
      transport: '/transport-request', amend: '/contract/amend',
      cancel: '/contract/cancel', settlement: '/contract-requests/settlement',
    };
    if (routes[actionId]) { handleDetailsClose(); navigate(routes[actionId]); }
  };

  /* stats */
  const stats = useMemo(() => {
    if (!contracts) return { total: 0, active: 0, pending: 0, completed: 0, cancelled: 0 };
    return contracts.reduce((acc, c) => {
      acc.total++;
      const s = c.status?.toLowerCase();
      if (s === 'active') acc.active++;
      else if (s === 'pending') acc.pending++;
      else if (s === 'completed') acc.completed++;
      else if (s === 'cancelled' || s === 'cancellation_requested') acc.cancelled++;
      return acc;
    }, { total: 0, active: 0, pending: 0, completed: 0, cancelled: 0 });
  }, [contracts]);

  /* filtered list */
  const filtered = useMemo(() => {
    if (!contracts) return [];
    let list = [...contracts];
    if (statusFilter !== 'all') list = list.filter(c => c.status?.toLowerCase() === statusFilter);
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(c =>
        (c.contract_number || '').toLowerCase().includes(q) ||
        (c.seller_name || '').toLowerCase().includes(q) ||
        (c.buyer_name || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [contracts, statusFilter, searchTerm]);

  return (
    <div className="page-content">
      <Container fluid>
        

        {/* ── Page Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#556ee6,#6f7ff2)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(85,110,230,0.3)' }}>
              <i className="bx bx-file" style={{ fontSize: 24, color: '#fff' }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>All Contracts</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
                {loading ? 'Loading...' : `${stats.total} contract${stats.total !== 1 ? 's' : ''} found`}
              </p>
            </div>
          </div>
          <Link to="/contract/create" style={{ textDecoration: 'none' }}>
            <button style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'linear-gradient(135deg,#556ee6,#6f7ff2)',
              color: '#fff', border: 'none', borderRadius: 10,
              padding: '10px 20px', fontWeight: 700, fontSize: 13,
              cursor: 'pointer', boxShadow: '0 4px 14px rgba(85,110,230,0.35)',
            }}>
              <i className="bx bx-plus" style={{ fontSize: 18 }} />
              Create New Contract
            </button>
          </Link>
        </div>

        {/* ── Stats Row ── */}
        {!loading && stats.total > 0 && (
          <Row className="g-3 mb-4">
            <Col xs={6} sm={4} md={2}><StatCard icon="bx bx-file"        label="Total"     value={stats.total}     color="#556ee6" bg="#eef0fb" /></Col>
            <Col xs={6} sm={4} md={2}><StatCard icon="bx bx-check-circle" label="Active"    value={stats.active}    color="#0ab39c" bg="#e6f9f6" /></Col>
            <Col xs={6} sm={4} md={2}><StatCard icon="bx bx-time"         label="Pending"   value={stats.pending}   color="#fd7e14" bg="#fff3e0" /></Col>
            <Col xs={6} sm={4} md={2}><StatCard icon="bx bx-badge-check"  label="Completed" value={stats.completed} color="#6f42c1" bg="#f0ebff" /></Col>
            <Col xs={6} sm={4} md={2}><StatCard icon="bx bx-x-circle"     label="Cancelled" value={stats.cancelled} color="#f46a6a" bg="#fff0f0" /></Col>
          </Row>
        )}

        {/* ── Search & Filter Bar ── */}
        <div style={{
          background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
          padding: '14px 18px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}>
          {/* Search */}
          <div style={{ flex: '1 1 220px', position: 'relative', minWidth: 180 }}>
            <i className="bx bx-search" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 16 }} />
            <input
              type="text"
              placeholder="Search by contract no., seller, buyer…"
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

          {/* Status filter pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { key: 'all',       label: 'All',       color: '#556ee6', bg: '#eef0fb' },
              { key: 'active',    label: 'Active',    color: '#0ab39c', bg: '#e6f9f6' },
              { key: 'pending',   label: 'Pending',   color: '#fd7e14', bg: '#fff3e0' },
              { key: 'completed', label: 'Completed', color: '#6f42c1', bg: '#f0ebff' },
              { key: 'cancelled', label: 'Cancelled', color: '#f46a6a', bg: '#fff0f0' },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                style={{
                  padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', transition: 'all .15s',
                  backgroundColor: statusFilter === f.key ? f.color : '#f3f4f8',
                  color: statusFilter === f.key ? '#fff' : '#6b7280',
                  border: statusFilter === f.key ? `1px solid ${f.color}` : '1px solid #e9ecef',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Result count */}
          <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #f46a6a30', borderRadius: 10, padding: '12px 18px', marginBottom: 16, color: '#f46a6a', fontSize: 13, fontWeight: 500 }}>
            <i className="bx bx-error-circle" style={{ marginRight: 8 }} />{error}
          </div>
        )}

        {/* ── Loading ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Spinner style={{ width: 40, height: 40, color: '#556ee6' }} />
            <p style={{ marginTop: 14, color: '#9ca3af', fontSize: 14 }}>Loading contracts...</p>
          </div>

        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #e0e4ff' }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#eef0fb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <i className="bx bx-file" style={{ fontSize: 34, color: '#556ee6' }} />
            </div>
            <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>
              {searchTerm || statusFilter !== 'all' ? 'No matching contracts' : 'No contracts yet'}
            </h5>
            <p style={{ color: '#9ca3af', fontSize: 13, marginBottom: 20 }}>
              {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filter.' : 'Create your first contract to get started.'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Link to="/contract/create" style={{ textDecoration: 'none' }}>
                <button style={{ background: '#556ee6', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 22px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  <i className="bx bx-plus" style={{ marginRight: 6 }} />Create Contract
                </button>
              </Link>
            )}
          </div>

        ) : (
          /* ── Contract Cards ── */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((contract, index) => {
              const commodityCount = Array.isArray(contract.commodityDetails) ? contract.commodityDetails.length : 0;
              const totalQty = Array.isArray(contract.commodityDetails)
                ? contract.commodityDetails.reduce((sum, c) => sum + toMT(c.quantity ?? c.qty, c.quantity_unit), 0)
                : 0;
              const s = STATUS_CFG[contract.status?.toLowerCase()] || { color: '#74788d', bg: '#f3f4f8', label: contract.status || 'Unknown' };

              return (
                <div
                  key={contract.id || contract._id || index}
                  style={{
                    background: '#fff',
                    border: '1px solid #e9ecef',
                    borderLeft: `4px solid ${s.color}`,
                    borderRadius: 12,
                    padding: '16px 20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    transition: 'box-shadow .2s, transform .15s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'none'; }}
                  onClick={() => handleRowClick(contract)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>

                    {/* Icon + Contract No. */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 180, flex: '0 0 auto' }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                        background: `${s.color}18`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <i className="bx bx-file" style={{ fontSize: 22, color: s.color }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36' }}>
                          {contract.contract_number || `#${contract.id}`}
                        </p>
                        <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>
                          <i className="bx bx-calendar" style={{ marginRight: 3 }} />
                          {fmtDate(contract.created_at)}
                        </p>
                      </div>
                    </div>

                    {/* Seller → Buyer */}
                    <div style={{ flex: '1 1 220px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Seller</p>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {contract.seller_name || '—'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#d1d5db', flexShrink: 0 }}>
                        <div style={{ width: 16, height: 1, background: '#d1d5db' }} />
                        <i className="bx bx-right-arrow-alt" style={{ fontSize: 18 }} />
                        <div style={{ width: 16, height: 1, background: '#d1d5db' }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Buyer</p>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {contract.buyer_name || '—'}
                        </p>
                      </div>
                    </div>

                    {/* Commodity list */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '0 0 auto' }}>
                      {Array.isArray(contract.commodityDetails) && contract.commodityDetails.map((c, ci) => (
                        <span key={ci} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: '#f3f4f8', color: '#556ee6', fontSize: 11, fontWeight: 600, border: '1px solid #e9ecef' }}>
                          <i className="bx bx-package" style={{ fontSize: 12 }} />
                          {c.commodity_name || 'Commodity'}
                          {c.price ? <span style={{ color: '#374151', fontWeight: 500 }}>&nbsp;·&nbsp;₹{c.price}{c.price_unit ? `/${c.price_unit}` : ''}</span> : null}
                        </span>
                      ))}
                    </div>

                    {/* Total Qty */}
                    {totalQty > 0 && (
                      <div style={{ flex: '0 0 auto' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: '#fdf6e3', color: '#f1b44c', fontSize: 11, fontWeight: 600, border: '1px solid #f1b44c20' }}>
                          <i className="bx bx-cube" style={{ fontSize: 12 }} />
                          {totalQty % 1 === 0 ? totalQty.toLocaleString('en-IN') : totalQty.toLocaleString('en-IN', { maximumFractionDigits: 2 })} MT
                        </span>
                      </div>
                    )}

                    {/* Status + View btn */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '0 0 auto', marginLeft: 'auto' }}>
                      <StatusPill status={contract.status} />
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); handleRowClick(contract); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          padding: '7px 16px', borderRadius: 8,
                          background: '#556ee6', color: '#fff',
                          border: 'none', fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', whiteSpace: 'nowrap',
                          boxShadow: '0 2px 8px rgba(85,110,230,0.3)',
                        }}
                      >
                        <i className="bx bx-show" style={{ fontSize: 15 }} />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Contract Detail Modal */}
        <ContractDetailModal
          isOpen={detailsModal}
          onClose={handleDetailsClose}
          contract={selectedContract}
          onAction={handleModalAction}
        />
      </Container>
    </div>
  );
};

export default AllContracts;
