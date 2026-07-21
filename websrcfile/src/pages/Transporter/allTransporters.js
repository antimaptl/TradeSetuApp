import React, { useEffect, useState, useMemo } from "react";
import { Container, Row, Col, Spinner, UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem } from "reactstrap";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";

import { getAllTransporters, updateTransporterStatus, clearTransporterState } from "../../store/actions";

/* ─── helpers ────────────────────────────────────────────────── */
const STATUS_CFG = {
    active:   { color: '#0ab39c', bg: '#e6f9f6', label: 'Active',   icon: 'bx bx-check-circle' },
    inactive: { color: '#f1b44c', bg: '#fdf6e3', label: 'Inactive', icon: 'bx bx-pause-circle' },
    blocked:  { color: '#f46a6a', bg: '#fff0f0', label: 'Blocked',  icon: 'bx bx-block'        },
    pending:  { color: '#556ee6', bg: '#eef0fb', label: 'Pending',  icon: 'bx bx-time'         },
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
            whiteSpace: 'nowrap',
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

const Avatar = ({ name, color }) => {
    const initials = (name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
    return (
        <div style={{
            width: 44, height: 44, borderRadius: 10, flexShrink: 0,
            background: `${color}20`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: 15, color,
        }}>
            {initials}
        </div>
    );
};

/* ─── main component ─────────────────────────────────────────── */
const AllTransporters = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        dispatch(getAllTransporters());
        return () => { dispatch(clearTransporterState()); };
    }, [dispatch]);

    const TransporterProperties = createSelector(
        (state) => state.Transporter,
        (transporter) => ({
            transporters: transporter.transporters,
            loading: transporter.loading,
            error: transporter.error,
            updateSuccess: transporter.updateSuccess,
            updateError: transporter.updateError,
        })
    );
    const { transporters, loading, error, updateSuccess, updateError } = useSelector(TransporterProperties);

    useEffect(() => {
        if (updateSuccess) {
            Swal.fire({ icon: 'success', title: 'Status Updated!', text: 'Transporter status updated successfully.', confirmButtonColor: '#556ee6', timer: 2000, timerProgressBar: true });
            dispatch(clearTransporterState());
            dispatch(getAllTransporters());
        }
    }, [updateSuccess, dispatch]);

    useEffect(() => {
        if (updateError) {
            Swal.fire({ icon: 'error', title: 'Error!', text: updateError || 'Failed to update status', confirmButtonColor: '#556ee6' });
        }
    }, [updateError]);

    const handleStatusChange = (transporterId, newStatus) => {
        const cfg = STATUS_CFG[newStatus] || {};
        Swal.fire({
            title: 'Confirm Status Change',
            html: `Set status to <strong style="color:${cfg.color}">${cfg.label || newStatus}</strong>?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: cfg.color || '#556ee6',
            cancelButtonColor: '#74788d',
            confirmButtonText: 'Yes, update!',
        }).then(r => { if (r.isConfirmed) dispatch(updateTransporterStatus(transporterId, newStatus)); });
    };

    const stats = useMemo(() => {
        const list = transporters || [];
        return {
            total:    list.length,
            active:   list.filter(t => t.status === 'active').length,
            inactive: list.filter(t => t.status === 'inactive').length,
            pending:  list.filter(t => t.status === 'pending').length,
            blocked:  list.filter(t => t.status === 'blocked').length,
        };
    }, [transporters]);

    const filtered = useMemo(() => {
        let list = transporters || [];
        if (filterStatus !== 'all') list = list.filter(t => t.status === filterStatus);
        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase();
            list = list.filter(t => {
                const c = t.company || t;
                return (c.company_name || c.companyName || '').toLowerCase().includes(q)
                    || (c.company_code || c.companyCode || '').toLowerCase().includes(q)
                    || (c.panNumber || c.pan_number || '').toLowerCase().includes(q)
                    || (c.phone || '').includes(q);
            });
        }
        return list;
    }, [transporters, filterStatus, searchTerm]);

    return (
        <div className="page-content">
            <Container fluid>

                {/* ── Page Header ── */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#0ab39c,#02a68e)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(10,179,156,0.3)' }}>
                            <i className="bx bx-car" style={{ fontSize: 24, color: '#fff' }} />
                        </div>
                        <div>
                            <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>All Transporters</h4>
                            <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
                                {loading ? 'Loading...' : `${stats.total} transporter${stats.total !== 1 ? 's' : ''} registered`}
                            </p>
                        </div>
                    </div>
                    <Link to="/transporter/add" style={{ textDecoration: 'none' }}>
                        <button style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            background: 'linear-gradient(135deg,#0ab39c,#02a68e)',
                            color: '#fff', border: 'none', borderRadius: 10,
                            padding: '10px 20px', fontWeight: 700, fontSize: 13,
                            cursor: 'pointer', boxShadow: '0 4px 14px rgba(10,179,156,0.35)',
                        }}>
                            <i className="bx bx-plus" style={{ fontSize: 18 }} />
                            Add Transporter
                        </button>
                    </Link>
                </div>

                {/* ── Stats Row ── */}
                {!loading && stats.total > 0 && (
                    <Row className="g-3 mb-4">
                        <Col xs={6} md={4} xl={2}><StatCard icon="bx bx-car"          label="Total"    value={stats.total}    color="#556ee6" bg="#eef0fb" /></Col>
                        <Col xs={6} md={4} xl={2}><StatCard icon="bx bx-check-circle" label="Active"   value={stats.active}   color="#0ab39c" bg="#e6f9f6" /></Col>
                        <Col xs={6} md={4} xl={2}><StatCard icon="bx bx-pause-circle" label="Inactive" value={stats.inactive} color="#f1b44c" bg="#fdf6e3" /></Col>
                        <Col xs={6} md={4} xl={2}><StatCard icon="bx bx-time"         label="Pending"  value={stats.pending}  color="#556ee6" bg="#eef0fb" /></Col>
                        <Col xs={6} md={4} xl={2}><StatCard icon="bx bx-block"        label="Blocked"  value={stats.blocked}  color="#f46a6a" bg="#fff0f0" /></Col>
                    </Row>
                )}

                {/* ── Search & Filter Bar ── */}
                <div style={{
                    background: '#fff', border: '1px solid #e9ecef', borderRadius: 12,
                    padding: '14px 18px', marginBottom: 20,
                    display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}>
                    <div style={{ flex: '1 1 220px', position: 'relative', minWidth: 180 }}>
                        <i className="bx bx-search" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 16 }} />
                        <input
                            type="text"
                            placeholder="Search by name, code, PAN, phone…"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%', paddingLeft: 34, paddingRight: 12,
                                height: 38, border: '1px solid #e9ecef', borderRadius: 8,
                                fontSize: 13, outline: 'none', color: '#374151', background: '#f8f9fa',
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {[
                            { key: 'all',      label: 'All',      color: '#556ee6' },
                            { key: 'active',   label: 'Active',   color: '#0ab39c' },
                            { key: 'inactive', label: 'Inactive', color: '#f1b44c' },
                            { key: 'pending',  label: 'Pending',  color: '#556ee6' },
                            { key: 'blocked',  label: 'Blocked',  color: '#f46a6a' },
                        ].map(f => (
                            <button key={f.key} onClick={() => setFilterStatus(f.key)} style={{
                                padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                cursor: 'pointer', transition: 'all .15s',
                                backgroundColor: filterStatus === f.key ? f.color : '#f3f4f8',
                                color: filterStatus === f.key ? '#fff' : '#6b7280',
                                border: filterStatus === f.key ? `1px solid ${f.color}` : '1px solid #e9ecef',
                            }}>
                                {f.label}
                            </button>
                        ))}
                    </div>
                    <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* ── Error ── */}
                {error && (
                    <div style={{ background: '#fff0f0', border: '1px solid #f46a6a30', borderRadius: 10, padding: '12px 18px', marginBottom: 16, color: '#f46a6a', fontSize: 13 }}>
                        <i className="bx bx-error-circle" style={{ marginRight: 8 }} />{error}
                    </div>
                )}

                {/* ── Loading ── */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <Spinner style={{ width: 40, height: 40, color: '#0ab39c' }} />
                        <p style={{ marginTop: 14, color: '#9ca3af', fontSize: 14 }}>Loading transporters...</p>
                    </div>

                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #b2f0e8' }}>
                        <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#e6f9f6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <i className="bx bx-car" style={{ fontSize: 34, color: '#0ab39c' }} />
                        </div>
                        <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>
                            {searchTerm || filterStatus !== 'all' ? 'No matching transporters' : 'No transporters yet'}
                        </h5>
                        <p style={{ color: '#9ca3af', fontSize: 13, marginBottom: 20 }}>
                            {searchTerm || filterStatus !== 'all' ? 'Try adjusting your search or filter.' : 'Add your first transporter to get started.'}
                        </p>
                        {!searchTerm && filterStatus === 'all' && (
                            <Link to="/transporter/add" style={{ textDecoration: 'none' }}>
                                <button style={{ background: '#0ab39c', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 22px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                                    <i className="bx bx-plus" style={{ marginRight: 6 }} />Add Transporter
                                </button>
                            </Link>
                        )}
                    </div>

                ) : (
                    /* ── Transporter Cards ── */
                    <Row className="g-3">
                        {filtered.map((transporter, index) => {
                            const company = transporter.company || transporter;
                            const cfg = STATUS_CFG[transporter.status?.toLowerCase()] || { color: '#74788d', bg: '#f3f4f8', label: transporter.status || 'Unknown' };
                            const name  = company.company_name || company.companyName || 'Unknown';
                            const code  = company.company_code || company.companyCode || '—';
                            const pan   = company.panNumber || company.pan_number || '—';
                            const phone = company.phone || company.mobile || '—';
                            const email = company.email || '—';
                            const gst   = company.gstNumber || company.gst_number || company.gstin || null;

                            return (
                                <Col xs={12} sm={6} xl={4} key={transporter.id || index}>
                                    <div style={{
                                        background: '#fff',
                                        border: '1px solid #e9ecef',
                                        borderTop: `3px solid ${cfg.color}`,
                                        borderRadius: 12,
                                        padding: '18px 20px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                        height: '100%',
                                        display: 'flex', flexDirection: 'column',
                                        transition: 'box-shadow .2s, transform .15s',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'none'; }}
                                    >
                                        {/* Card Header */}
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                                            <Avatar name={name} color={cfg.color} />
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {name}
                                                </p>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 20, background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 600, marginTop: 3 }}>
                                                    <i className="bx bx-barcode" style={{ fontSize: 11 }} />{code}
                                                </span>
                                            </div>
                                            <StatusPill status={transporter.status} />
                                        </div>

                                        <div style={{ borderTop: '1px solid #f3f4f8', marginBottom: 12 }} />

                                        {/* Info rows */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                                            {[
                                                { icon: 'bx bx-id-card',    label: 'PAN',   value: pan,   mono: true },
                                                { icon: 'bx bx-phone',      label: 'Phone', value: phone            },
                                                { icon: 'bx bx-envelope',   label: 'Email', value: email            },
                                                gst && { icon: 'bx bx-receipt', label: 'GST', value: gst, mono: true },
                                            ].filter(Boolean).map(row => (
                                                <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <i className={row.icon} style={{ fontSize: 15, color: '#9ca3af', flexShrink: 0 }} />
                                                    <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, minWidth: 38 }}>{row.label}</span>
                                                    <span style={{
                                                        fontSize: 12, fontWeight: 600, color: '#374151',
                                                        fontFamily: row.mono ? 'monospace' : undefined,
                                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
                                                    }}>
                                                        {row.value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Footer */}
                                        <div style={{ borderTop: '1px solid #f3f4f8', marginTop: 14, paddingTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                                            <UncontrolledDropdown>
                                                <DropdownToggle tag="button" style={{
                                                    display: 'flex', alignItems: 'center', gap: 6,
                                                    padding: '6px 14px', borderRadius: 8,
                                                    background: `${cfg.color}15`, color: cfg.color,
                                                    border: `1px solid ${cfg.color}30`,
                                                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                                                }}>
                                                    <i className="bx bx-cog" style={{ fontSize: 14 }} />
                                                    Manage
                                                    <i className="bx bx-chevron-down" style={{ fontSize: 14 }} />
                                                </DropdownToggle>
                                                <DropdownMenu end>
                                                    <DropdownItem onClick={() => handleStatusChange(transporter.id, 'active')} disabled={transporter.status === 'active'}>
                                                        <i className="bx bx-check-circle text-success me-2" />Set Active
                                                    </DropdownItem>
                                                    <DropdownItem onClick={() => handleStatusChange(transporter.id, 'inactive')} disabled={transporter.status === 'inactive'}>
                                                        <i className="bx bx-pause-circle" style={{ color: '#f1b44c', marginRight: 8 }} />Set Inactive
                                                    </DropdownItem>
                                                    <DropdownItem divider />
                                                    <DropdownItem onClick={() => handleStatusChange(transporter.id, 'blocked')} disabled={transporter.status === 'blocked'} style={{ color: '#f46a6a' }}>
                                                        <i className="bx bx-block me-2" />Block
                                                    </DropdownItem>
                                                </DropdownMenu>
                                            </UncontrolledDropdown>
                                        </div>
                                    </div>
                                </Col>
                            );
                        })}
                    </Row>
                )}
            </Container>
        </div>
    );
};

export default AllTransporters;
