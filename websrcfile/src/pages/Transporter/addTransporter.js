import React, { useEffect, useState } from "react";
import { Container, Row, Col, Spinner } from "reactstrap";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import Swal from "sweetalert2";

import { getTransporterSearch, addTransporter, clearTransporterState } from "../../store/actions";

const AddTransporter = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedTransporter, setSelectedTransporter] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        dispatch(clearTransporterState());
        return () => { dispatch(clearTransporterState()); };
    }, [dispatch]);

    const TransporterProperties = createSelector(
        (state) => state.Transporter,
        (transporter) => ({
            searchResults: transporter.searchResults,
            loading: transporter.loading,
            error: transporter.error,
            addError: transporter.addError,
            addSuccess: transporter.addSuccess,
            addLoading: transporter.addLoading,
        })
    );
    const { searchResults, loading, error, addError, addSuccess, addLoading } = useSelector(TransporterProperties);

    useEffect(() => {
        if (addSuccess) {
            Swal.fire({ icon: 'success', title: 'Added!', text: 'Transporter added successfully.', confirmButtonColor: '#0ab39c', timer: 3000, timerProgressBar: true });
            setSelectedTransporter(null);
            setSearchTerm("");
            dispatch(clearTransporterState());
        }
    }, [addSuccess, dispatch]);

    useEffect(() => {
        if (addError) {
            Swal.fire({ icon: 'error', title: 'Error!', text: addError || 'Failed to add transporter', confirmButtonColor: '#556ee6' });
        }
    }, [addError]);

    const handleSearch = () => {
        if (!searchTerm.trim()) {
            Swal.fire({ icon: 'warning', title: 'Empty Search', text: 'Please enter a Company Code, Name, PAN, or Mobile Number', confirmButtonColor: '#556ee6' });
            return;
        }
        dispatch(clearTransporterState());
        dispatch(getTransporterSearch(searchTerm.trim()));
    };

    const handleKeyPress = (e) => { if (e.key === 'Enter') handleSearch(); };

    const handleViewDetails = (company) => { setSelectedTransporter(company); setIsModalOpen(true); };

    const handleAddTransporter = (company) => {
        dispatch(addTransporter({
            company: {
                id: company.id,
                company_code: company.company_code || company.companyCode,
                company_name: company.company_name || company.companyName,
                email: company.email,
                phone: company.phone,
                address: company.address || null,
                panNumber: company.panNumber || company.pan_number || company.pan,
                gstNumber: company.gstNumber || company.gst_number || company.gstin || null,
                companyType: company.companyType || company.company_type || "TRANSPORTER",
            }
        }));
    };

    /* ── shared field row ── */
    const Field = ({ icon, label, value, mono }) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eef0fb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <i className={icon} style={{ fontSize: 15, color: '#556ee6' }} />
            </div>
            <div>
                <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{label}</p>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#1a1f36', fontFamily: mono ? 'monospace' : undefined }}>
                    {value || <span style={{ color: '#d1d5db' }}>—</span>}
                </p>
            </div>
        </div>
    );

    return (
        <div className="page-content">
            <Container fluid>

                {/* ── Page Header ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#556ee6,#6f7ff2)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(85,110,230,0.3)' }}>
                        <i className="bx bx-search-alt" style={{ fontSize: 24, color: '#fff' }} />
                    </div>
                    <div>
                        <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>Add Transporter</h4>
                        <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>Search the registry and add a transporter to your network</p>
                    </div>
                </div>

                {/* ── Search Panel ── */}
                <div style={{
                    background: '#fff', border: '1px solid #e9ecef', borderRadius: 16,
                    padding: '28px 28px 24px', marginBottom: 24,
                    boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                }}>
                    <p style={{ margin: '0 0 16px', fontSize: 13, fontWeight: 700, color: '#374151', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <i className="bx bx-building-house" style={{ fontSize: 16, color: '#556ee6' }} />
                        Search by Company Code, Name, PAN, or Mobile Number
                    </p>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ flex: '1 1 300px', position: 'relative' }}>
                            <i className="bx bx-search" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 17 }} />
                            <input
                                type="text"
                                placeholder="e.g. ABCDE1235F, Company Name, PAN, Mobile…"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={loading}
                                style={{
                                    width: '100%', height: 44,
                                    paddingLeft: 40, paddingRight: 16,
                                    border: '1.5px solid #e9ecef', borderRadius: 10,
                                    fontSize: 13, outline: 'none', color: '#374151',
                                    background: '#f8f9fa',
                                    transition: 'border-color .2s',
                                }}
                                onFocus={e => e.target.style.borderColor = '#556ee6'}
                                onBlur={e => e.target.style.borderColor = '#e9ecef'}
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            disabled={loading || !searchTerm.trim()}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                height: 44, padding: '0 24px', borderRadius: 10,
                                background: loading || !searchTerm.trim() ? '#e9ecef' : 'linear-gradient(135deg,#556ee6,#6f7ff2)',
                                color: loading || !searchTerm.trim() ? '#9ca3af' : '#fff',
                                border: 'none', fontSize: 13, fontWeight: 700,
                                cursor: loading || !searchTerm.trim() ? 'not-allowed' : 'pointer',
                                whiteSpace: 'nowrap',
                                boxShadow: loading || !searchTerm.trim() ? 'none' : '0 4px 14px rgba(85,110,230,0.35)',
                            }}
                        >
                            {loading ? (
                                <><Spinner size="sm" style={{ width: 16, height: 16, borderWidth: 2 }} /> Searching…</>
                            ) : (
                                <><i className="bx bx-search" style={{ fontSize: 17 }} /> Search</>
                            )}
                        </button>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: 11, color: '#9ca3af' }}>
                        <i className="bx bx-info-circle" style={{ marginRight: 5 }} />
                        Queries the external transporter registry database
                    </p>

                    {/* Error */}
                    {error && (
                        <div style={{ marginTop: 14, background: '#fff0f0', border: '1px solid #f46a6a30', borderRadius: 10, padding: '10px 16px', color: '#f46a6a', fontSize: 13 }}>
                            <i className="bx bx-error-circle" style={{ marginRight: 8 }} />{error}
                        </div>
                    )}
                </div>

                {/* ── No Results ── */}
                {searchResults && searchResults.length === 0 && !loading && !error && (
                    <div style={{ textAlign: 'center', padding: '50px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #e0e4ff' }}>
                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eef0fb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                            <i className="bx bx-search-alt" style={{ fontSize: 30, color: '#556ee6' }} />
                        </div>
                        <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>No Results Found</h5>
                        <p style={{ color: '#9ca3af', fontSize: 13 }}>
                            No transporter companies matched your search. Try a different keyword.
                        </p>
                    </div>
                )}

                {/* ── Search Results ── */}
                {searchResults && searchResults.length > 0 && (
                    <div>
                        {/* Results header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <i className="bx bx-buildings" style={{ fontSize: 20, color: '#0ab39c' }} />
                                <span style={{ fontWeight: 800, fontSize: 16, color: '#1a1f36' }}>Search Results</span>
                            </div>
                            <span style={{ padding: '4px 14px', borderRadius: 20, background: '#e6f9f6', color: '#0ab39c', fontSize: 12, fontWeight: 700, border: '1px solid #0ab39c20' }}>
                                {searchResults.length} {searchResults.length === 1 ? 'company' : 'companies'} found
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {searchResults.map((result, index) => {
                                const company = result.company || result;
                                const name    = company.company_name || company.companyName || 'Unknown';
                                const code    = company.company_code || company.companyCode || '—';
                                const pan     = company.panNumber || company.pan_number || company.pan || '—';
                                const phone   = company.phone || company.mobile || '—';
                                const email   = company.email || '—';
                                const type    = company.companyType || company.company_type || 'TRANSPORTER';
                                const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

                                return (
                                    <div key={company.id || index} style={{
                                        background: '#fff', border: '1px solid #e9ecef',
                                        borderLeft: '4px solid #0ab39c',
                                        borderRadius: 12, padding: '16px 20px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16,
                                        transition: 'box-shadow .2s',
                                    }}
                                        onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.09)'}
                                        onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'}
                                    >
                                        {/* Avatar */}
                                        <div style={{ width: 44, height: 44, borderRadius: 10, background: '#e6f9f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15, color: '#0ab39c', flexShrink: 0 }}>
                                            {initials}
                                        </div>

                                        {/* Name + Code */}
                                        <div style={{ flex: '1 1 160px', minWidth: 0 }}>
                                            <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</p>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 20, background: '#eef0fb', color: '#556ee6', fontSize: 11, fontWeight: 600, marginTop: 3 }}>
                                                <i className="bx bx-barcode" style={{ fontSize: 11 }} />{code}
                                            </span>
                                        </div>

                                        {/* PAN */}
                                        <div style={{ flex: '0 0 auto', minWidth: 120 }}>
                                            <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>PAN</p>
                                            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#374151', fontFamily: 'monospace' }}>{pan}</p>
                                        </div>

                                        {/* Phone */}
                                        <div style={{ flex: '0 0 auto', minWidth: 110 }}>
                                            <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase' }}>Phone</p>
                                            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#374151' }}>{phone}</p>
                                        </div>

                                        {/* Type */}
                                        <span style={{ padding: '4px 12px', borderRadius: 20, background: '#fdf6e3', color: '#f1b44c', fontSize: 11, fontWeight: 700, border: '1px solid #f1b44c20', whiteSpace: 'nowrap' }}>
                                            {type}
                                        </span>

                                        {/* Actions */}
                                        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', flexShrink: 0 }}>
                                            <button
                                                onClick={() => handleViewDetails(company)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 5,
                                                    padding: '7px 14px', borderRadius: 8,
                                                    background: '#eef0fb', color: '#556ee6',
                                                    border: '1px solid #556ee620', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                                                }}
                                            >
                                                <i className="bx bx-show" style={{ fontSize: 14 }} /> View
                                            </button>
                                            <button
                                                onClick={() => handleAddTransporter(company)}
                                                disabled={addLoading}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 5,
                                                    padding: '7px 14px', borderRadius: 8,
                                                    background: addLoading ? '#e9ecef' : 'linear-gradient(135deg,#0ab39c,#02a68e)',
                                                    color: addLoading ? '#9ca3af' : '#fff',
                                                    border: 'none', fontSize: 12, fontWeight: 700,
                                                    cursor: addLoading ? 'not-allowed' : 'pointer',
                                                    boxShadow: addLoading ? 'none' : '0 3px 10px rgba(10,179,156,0.3)',
                                                }}
                                            >
                                                {addLoading ? <Spinner size="sm" style={{ width: 14, height: 14, borderWidth: 2 }} /> : <i className="bx bx-plus" style={{ fontSize: 14 }} />}
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── Details Modal ── */}
                {isModalOpen && selectedTransporter && (
                    <div style={{
                        position: 'fixed', inset: 0, zIndex: 9999,
                        background: 'rgba(0,0,0,0.45)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        padding: 16,
                    }}
                        onClick={() => setIsModalOpen(false)}
                    >
                        <div style={{
                            background: '#fff', borderRadius: 20, width: '100%', maxWidth: 560,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                            overflow: 'hidden',
                        }}
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div style={{ background: 'linear-gradient(135deg,#556ee6,#6f7ff2)', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <i className="bx bx-buildings" style={{ fontSize: 22, color: '#fff' }} />
                                    </div>
                                    <div>
                                        <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: '#fff' }}>
                                            {selectedTransporter.company_name || selectedTransporter.companyName}
                                        </p>
                                        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
                                            {selectedTransporter.companyType || selectedTransporter.company_type || 'TRANSPORTER'}
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontSize: 18 }}>
                                    ×
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div style={{ padding: '24px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <Field icon="bx bx-barcode"    label="Company Code" value={selectedTransporter.company_code || selectedTransporter.companyCode} />
                                    <Field icon="bx bx-id-card"   label="PAN Number"   value={selectedTransporter.panNumber || selectedTransporter.pan_number || selectedTransporter.pan} mono />
                                    <Field icon="bx bx-envelope"  label="Email"        value={selectedTransporter.email} />
                                    <Field icon="bx bx-phone"     label="Phone"        value={selectedTransporter.phone || selectedTransporter.mobile} />
                                    {(selectedTransporter.gstNumber || selectedTransporter.gst_number || selectedTransporter.gstin) && (
                                        <Field icon="bx bx-receipt" label="GST Number" value={selectedTransporter.gstNumber || selectedTransporter.gst_number || selectedTransporter.gstin} mono />
                                    )}
                                    {selectedTransporter.address && (
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <Field icon="bx bx-map" label="Address" value={selectedTransporter.address} />
                                        </div>
                                    )}
                                </div>

                                <div style={{ borderTop: '1px solid #f3f4f8', marginTop: 22, paddingTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                    <button
                                        onClick={() => setIsModalOpen(false)}
                                        style={{ padding: '9px 20px', borderRadius: 8, background: '#f3f4f8', color: '#6b7280', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        Close
                                    </button>
                                    <button
                                        onClick={() => { setIsModalOpen(false); handleAddTransporter(selectedTransporter); }}
                                        disabled={addLoading}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: 7,
                                            padding: '9px 22px', borderRadius: 8,
                                            background: addLoading ? '#e9ecef' : 'linear-gradient(135deg,#0ab39c,#02a68e)',
                                            color: addLoading ? '#9ca3af' : '#fff',
                                            border: 'none', fontSize: 13, fontWeight: 700,
                                            cursor: addLoading ? 'not-allowed' : 'pointer',
                                            boxShadow: addLoading ? 'none' : '0 4px 14px rgba(10,179,156,0.35)',
                                        }}
                                    >
                                        {addLoading ? <><Spinner size="sm" style={{ width: 15, height: 15 }} /> Adding…</> : <><i className="bx bx-plus" style={{ fontSize: 16 }} /> Add to Network</>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </Container>
        </div>
    );
};

export default AddTransporter;
