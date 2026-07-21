import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import {
    getAllParties,
    deleteParty,
    updatePartyStatus,
    approveParty,
    denyParty,
    inactiveParty,
    reactivateParty,
} from '../../store/actions';

const AllParty = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [activeTab, setActiveTab] = useState('1');
    const [deleteModal, setDeleteModal] = useState(false);
    const [partyToDelete, setPartyToDelete] = useState(null);
    const [statusChangeModal, setStatusChangeModal] = useState(false);
    const [partyToUpdateStatus, setPartyToUpdateStatus] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Select all parties from Redux store
    const AllPartiesProperties = createSelector(
        (state) => state.AllParties,
        (allParties) => ({
            parties: allParties.parties,
            loading: allParties.loading,
            error: allParties.error,
        })
    );

    const { parties, loading, error } = useSelector(AllPartiesProperties);

    // Fetch parties on component mount and when tab changes
    useEffect(() => {
        if (activeTab === '3') {
            // Fetch inactive parties
            console.log('Fetching parties with status=inactive');
            dispatch(getAllParties('inactive'));
        } else if (activeTab === '4') {
            // Fetch pending verification parties
            console.log('Fetching parties with status=pending_verification');
            dispatch(getAllParties('pending_verification'));
        } else if (activeTab === '5') {
            // Fetch pending incoming parties
            console.log('Fetching pending incoming parties');
            dispatch(getAllParties('pending'));
        } else {
            // Fetch all parties
            console.log('Fetching all parties');
            dispatch(getAllParties());
        }
    }, [dispatch, activeTab]);

    // Filter parties based on active tab
    const filteredParties = useMemo(() => {
        if (!parties || parties.length === 0) return [];

        let filtered = [];
        switch (activeTab) {
            case '1': // All Party
                filtered = parties;
                break;
            case '2': // Active Party
                filtered = parties.filter(party => party.status === 'active');
                break;
            case '3': // Inactive Party - already filtered by API
                filtered = parties;
                break;
            case '4': // Send Requests (Pending Verification) - already filtered by API
                filtered = parties;
                break;
            case '5': // Incoming Requests (Pending) - already filtered by API
                filtered = parties;
                break;
            default:
                filtered = parties;
        }

        // Apply search filter
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(party =>
                (party.party_name && party.party_name.toLowerCase().includes(lowerSearch)) ||
                (party.entity?.entity_name && party.entity.entity_name.toLowerCase().includes(lowerSearch)) ||
                (party.pan_number && party.pan_number.toLowerCase().includes(lowerSearch)) ||
                (party.gst_number && party.gst_number.toLowerCase().includes(lowerSearch)) ||
                (party.mobile && party.mobile.includes(lowerSearch)) ||
                (party.entity?.mobile && party.entity.mobile.includes(lowerSearch))
            );
        }

        return filtered;
    }, [parties, activeTab, searchTerm]);

    // Debug log
    useEffect(() => {
        console.log('Active Tab:', activeTab);
        console.log('Parties from Redux:', parties);
        console.log('Filtered Parties:', filteredParties);
    }, [activeTab, parties, filteredParties]);

    // Handle delete click
    const handleDeleteClick = (party) => {
        setPartyToDelete(party);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (partyToDelete) {
            const partyId = partyToDelete.id;
            if (partyId) {
                dispatch(deleteParty({ partyId }));
            } else {
                console.error("Party ID not found:", partyToDelete);
            }
            setDeleteModal(false);
            setPartyToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setPartyToDelete(null);
    };

    // Handle status change
    const handleStatusChange = (partyId, status, currentStatus) => {
        if (status !== currentStatus) {
            setPartyToUpdateStatus(partyId);
            setNewStatus(status);
            setStatusChangeModal(true);
        }
    };

    // Confirm status change
    const handleStatusChangeConfirm = () => {
        if (partyToUpdateStatus && newStatus) {
            dispatch(updatePartyStatus({ partyId: partyToUpdateStatus, status: newStatus }));
            setStatusChangeModal(false);
            setPartyToUpdateStatus(null);
            setNewStatus('');
            // Refresh the table after status update
            setTimeout(() => {
                dispatch(getAllParties());
            }, 500);
        }
    };

    // Close status change modal
    const handleStatusChangeClose = () => {
        setStatusChangeModal(false);
        setPartyToUpdateStatus(null);
        setNewStatus('');
    };

    // Handle approve party
    const handleApprove = (partyId) => {
        dispatch(approveParty({ partyId }));
        // Refresh the table after approval
        setTimeout(() => {
            if (activeTab === '5') {
                dispatch(getAllParties('pending'));
            } else {
                dispatch(getAllParties());
            }
        }, 500);
    };

    // Handle deny party
    const handleDeny = (partyId) => {
        dispatch(denyParty({ partyId }));
        // Refresh the table after denial
        setTimeout(() => {
            if (activeTab === '5') {
                dispatch(getAllParties('pending'));
            } else {
                dispatch(getAllParties());
            }
        }, 500);
    };

    // Handle inactive party
    const handleInactive = (partyId) => {
        dispatch(inactiveParty({ partyId }));
        // Refresh the table after setting inactive
        setTimeout(() => {
            dispatch(getAllParties());
        }, 500);
    };

    // Handle reactivate party
    const handleReactivate = (partyId) => {
        dispatch(reactivateParty({ partyId }));
        // Refresh the table after reactivating
        setTimeout(() => {
            if (activeTab === '3') {
                dispatch(getAllParties('inactive'));
            } else {
                dispatch(getAllParties());
            }
        }, 500);
    };

    // Toggle tab
    const toggleTab = (tab) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };

    // Check if error is access/permission related
    const isAccessDenied = error && (
        typeof error === 'string' && (
            error.toLowerCase().includes('access') ||
            error.toLowerCase().includes('denied') ||
            error.toLowerCase().includes('permission') ||
            error.toLowerCase().includes('forbidden') ||
            error.toLowerCase().includes('unauthorized')
        )
    );

    // Get initials from party name
    const getInitials = (name) => {
        if (!name) return '??';
        const words = name.trim().split(' ');
        if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    };

    // Avatar colors cycling
    const avatarColors = ['#556ee6', '#34c38f', '#f46a6a', '#f1b44c', '#50a5f1', '#74788d'];
    const getAvatarColor = (index) => avatarColors[index % avatarColors.length];

    // Status config
    const statusConfig = {
        active:               { color: '#34c38f', bg: '#e6f9f6', label: 'Active' },
        inactive:             { color: '#74788d', bg: '#f0f0f0', label: 'Inactive' },
        pending_verification: { color: '#f1b44c', bg: '#fff8e6', label: 'Pending Verification' },
        pending:              { color: '#50a5f1', bg: '#e8f4fd', label: 'Pending' },
    };
    const getStatusConfig = (status) =>
        statusConfig[status] || { color: '#74788d', bg: '#f0f0f0', label: status ? status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Unknown' };

    // Tab config
    const tabs = [
        { id: '1', label: 'All',              icon: 'mdi-format-list-bulleted' },
        { id: '2', label: 'Active',           icon: 'mdi-check-circle-outline' },
        { id: '3', label: 'Inactive',         icon: 'mdi-minus-circle-outline' },
        { id: '4', label: 'Send Requests',    icon: 'mdi-send-outline' },
        { id: '5', label: 'Incoming',         icon: 'mdi-inbox-arrow-down-outline' },
    ];

    // Define columns for Active, Pending, and All tabs
    const standardColumns = useMemo(
        () => [
            {
                header: 'S.No',
                accessorKey: 'sno',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return <span>{cell.row.index + 1}</span>;
                },
            },
            {
                header: 'Party Name',
                accessorKey: 'party_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    // Use party_name or fallback to entity.entity_name
                    return row.party_name || row.entity?.entity_name || '-';
                },
            },
            {
                header: 'PAN Number',
                accessorKey: 'pan_number',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'GST Number',
                accessorKey: 'gst_number',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Mobile',
                accessorKey: 'mobile',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    // Use party mobile or fallback to entity.mobile
                    return row.mobile || row.entity?.mobile || '-';
                },
            },
            {
                header: 'Status',
                accessorKey: 'status',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const status = cell.getValue();
                    // Format status for display
                    const displayStatus = status ? status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : '-';
                    const badgeClass = status === 'active' ? 'badge bg-success' : 
                                      status === 'pending_verification' ? 'badge bg-warning' : 
                                      'badge bg-secondary';
                    return <span className={badgeClass}>{displayStatus}</span>;
                },
            },
            {
                header: 'Created At',
                accessorKey: 'created_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = new Date(cell.getValue());
                    return date.toLocaleDateString();
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const partyId = cell.row.original.id;
                    const currentStatus = cell.row.original.status;
                    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
                    
                    return (
                        <div className="d-flex gap-2">
                            <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleDeleteClick(cell.row.original)}
                            >
                                <i className="mdi mdi-delete"></i> Delete
                            </Button>
                            {currentStatus === 'inactive' ? (
                                <Button
                                    color="success"
                                    size="sm"
                                    onClick={() => handleReactivate(partyId)}
                                    title="Reactivate Party"
                                >
                                    <i className="mdi mdi-check-circle"></i> Reactivate
                                </Button>
                            ) : (
                                <Button
                                    color="secondary"
                                    size="sm"
                                    onClick={() => handleInactive(partyId)}
                                    title="Mark as Inactive"
                                    disabled={currentStatus === 'inactive'}
                                >
                                    <i className="mdi mdi-cancel"></i> Inactive
                                </Button>
                            )}
                            <Button
                                color={currentStatus === 'active' ? 'warning' : 'success'}
                                size="sm"
                                onClick={() => handleStatusChange(partyId, newStatus, currentStatus)}
                            >
                                <i className="mdi mdi-sync"></i> Update Status
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Define columns for Pending Incoming tab (show request company and entity info)
    const pendingIncomingColumns = useMemo(
        () => [
            {
                header: 'S.No',
                accessorKey: 'sno',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return <span>{cell.row.index + 1}</span>;
                },
            },
            {
                header: 'Request Company',
                accessorKey: 'creatorCompany.name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    return row.creatorCompany?.name || '-';
                },
            },
            {
                header: 'Requested Entity For',
                accessorKey: 'entity.entity_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    return row.entity?.entity_name || row.party_name || '-';
                },
            },
            {
                header: 'Requested PAN For',
                accessorKey: 'entity.pan_number',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    return row.entity?.pan_number || row.pan_number || '-';
                },
            },
            {
                header: 'Mobile',
                accessorKey: 'mobile',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const row = cell.row.original;
                    return row.entity?.mobile || row.mobile || '-';
                },
            },
            {
                header: 'Status',
                accessorKey: 'status',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const status = cell.getValue();
                    // Format status for display
                    const displayStatus = status ? status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : '-';
                    const badgeClass = status === 'pending_verification' ? 'badge bg-warning' : 
                                      status === 'active' ? 'badge bg-success' : 
                                      'badge bg-info';
                    return <span className={badgeClass}>{displayStatus}</span>;
                },
            },
            {
                header: 'Created At',
                accessorKey: 'created_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = new Date(cell.getValue());
                    return date.toLocaleDateString();
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const partyId = cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Button
                                color="success"
                                size="sm"
                                onClick={() => handleApprove(partyId)}
                            >
                                <i className="mdi mdi-check"></i> Approve
                            </Button>
                            <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleDeny(partyId)}
                            >
                                <i className="mdi mdi-close"></i> Deny
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Select columns based on active tab
    const columns = (activeTab === '4' || activeTab === '5') ? pendingIncomingColumns : standardColumns;
    
    // Debug: Log which columns are being used
    console.log('Active Tab:', activeTab, 'Using pendingIncomingColumns:', (activeTab === '4' || activeTab === '5'));

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("Parties")}
                        breadcrumbItem={t("All Parties")}
                    />

                    {/* ── Main Card ── */}
                    <Row>
                        <Col lg={12}>
                            <Card className="shadow-sm border-0" style={{ borderRadius: 12 }}>
                                <CardBody className="p-4">

                                    {/* ── Header toolbar ── */}
                                    {!isAccessDenied && (
                                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                                            <div>
                                                <h5 className="mb-0 fw-semibold">
                                                    <i className="mdi mdi-account-group-outline me-2 text-primary"></i>
                                                    Parties
                                                </h5>
                                                {!loading && (
                                                    <small className="text-muted">
                                                        {filteredParties.length} {filteredParties.length === 1 ? 'party' : 'parties'}
                                                        {searchTerm && ` matching "${searchTerm}"`}
                                                    </small>
                                                )}
                                            </div>
                                            <div className="d-flex gap-2 align-items-center flex-wrap">
                                                {/* Search */}
                                                <div className="position-relative" style={{ minWidth: 260 }}>
                                                    <i className="mdi mdi-magnify position-absolute text-muted"
                                                        style={{ top: '50%', left: 10, transform: 'translateY(-50%)', fontSize: 16, pointerEvents: 'none' }}></i>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        style={{ borderRadius: 8, paddingLeft: 32 }}
                                                        placeholder="Search by name, PAN, GST, mobile…"
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                    {searchTerm && (
                                                        <i className="mdi mdi-close position-absolute text-muted"
                                                            style={{ top: '50%', right: 10, transform: 'translateY(-50%)', cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')}></i>
                                                    )}
                                                </div>
                                                <Link to="/party/add" className="btn btn-primary d-flex align-items-center gap-1" style={{ borderRadius: 8, whiteSpace: 'nowrap' }}>
                                                    <i className="mdi mdi-plus-circle-outline font-size-16"></i>
                                                    Add Party
                                                </Link>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Pill Tabs ── */}
                                    {!isAccessDenied && (
                                        <div className="d-flex flex-wrap gap-2 mb-4">
                                            {tabs.map(tab => (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => toggleTab(tab.id)}
                                                    className="btn btn-sm d-flex align-items-center gap-1"
                                                    style={{
                                                        borderRadius: 20,
                                                        padding: '5px 14px',
                                                        fontWeight: activeTab === tab.id ? 600 : 400,
                                                        background: activeTab === tab.id ? '#556ee6' : '#f3f4f7',
                                                        color: activeTab === tab.id ? '#fff' : '#495057',
                                                        border: 'none',
                                                        transition: 'all 0.15s',
                                                    }}
                                                >
                                                    <i className={`mdi ${tab.icon}`} style={{ fontSize: 14 }}></i>
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* ── Content states ── */}
                                    {loading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status" style={{ width: 40, height: 40 }}>
                                                <span className="visually-hidden">Loading…</span>
                                            </div>
                                            <p className="text-muted mt-3 mb-0">Loading parties…</p>
                                        </div>

                                    ) : isAccessDenied ? (
                                        <div className="text-center py-5">
                                            <div className="avatar-lg mx-auto mb-4">
                                                <div className="avatar-title rounded-circle" style={{ background: '#fff0f0', color: '#f46a6a', fontSize: 32 }}>
                                                    <i className="mdi mdi-lock-outline"></i>
                                                </div>
                                            </div>
                                            <h5 className="mb-2">Access Denied</h5>
                                            <p className="text-muted mb-4">You don't have permission to view this page.<br />Please contact your administrator.</p>
                                            <Link to="/dashboard" className="btn btn-primary">
                                                <i className="mdi mdi-home me-1"></i> Go to Dashboard
                                            </Link>
                                        </div>

                                    ) : error ? (
                                        <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                                            <i className="mdi mdi-alert-circle-outline font-size-18"></i>
                                            <span>{typeof error === 'string' ? error : 'An error occurred'}</span>
                                        </div>

                                    ) : filteredParties && filteredParties.length > 0 ? (
                                        <div className="d-flex flex-column gap-3">
                                            {filteredParties.map((party, index) => {
                                                const isIncoming = activeTab === '5';
                                                const displayName = party.party_name || party.entity?.entity_name || '—';
                                                const brokerEntities = party.creatorCompany?.broker_entities || [];
                                                const sc = getStatusConfig(party.status);

                                                return (
                                                    <div
                                                        key={party.id || index}
                                                        className="rounded-3 border"
                                                        style={{ background: '#fff', overflow: 'hidden', transition: 'box-shadow 0.15s' }}
                                                        onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
                                                        onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                                                    >
                                                        {/* Colored top accent */}
                                                        <div style={{ height: 3, background: getAvatarColor(index) }}></div>

                                                        <div className="p-3">
                                                            <Row className="align-items-center g-2 flex-md-nowrap">

                                                                {/* Avatar + Name (non-incoming) / Requested Entity By (incoming) */}
                                                                <Col xs={12} md={2}>
                                                                    {isIncoming ? (
                                                                        <div>
                                                                            <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Requested Entity By</div>
                                                                            {brokerEntities.length > 0 ? (
                                                                                <div className="d-flex flex-column gap-1">
                                                                                    {brokerEntities.map((be) => (
                                                                                        <div key={be.id} className="fw-medium text-truncate" style={{ fontSize: 13 }}>
                                                                                            {be.entity_name}
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            ) : (
                                                                                <div className="fw-medium" style={{ fontSize: 13 }}>—</div>
                                                                            )}
                                                                            <small className="text-muted">
                                                                                {party.created_at ? new Date(party.created_at).toLocaleDateString('en-IN') : ''}
                                                                            </small>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="d-flex align-items-center gap-2">
                                                                            <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                                                                                style={{ width: 38, height: 38, background: getAvatarColor(index), fontSize: 14 }}>
                                                                                {getInitials(displayName)}
                                                                            </div>
                                                                            <div style={{ minWidth: 0 }}>
                                                                                <div className="text-muted mb-0" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Party Name</div>
                                                                                <div className="fw-semibold text-dark text-truncate" style={{ fontSize: 14, lineHeight: 1.3 }}>
                                                                                    {displayName}
                                                                                </div>
                                                                                <small className="text-muted">
                                                                                    {party.created_at ? new Date(party.created_at).toLocaleDateString('en-IN') : ''}
                                                                                </small>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </Col>

                                                                {/* Incoming: Requested Entity For */}
                                                                {isIncoming && (
                                                                    <Col xs={6} md={2}>
                                                                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Requested Entity For</div>
                                                                        <div className="fw-medium text-truncate" style={{ fontSize: 13 }}>
                                                                            {party.entity?.entity_name || party.party_name || '—'}
                                                                        </div>
                                                                    </Col>
                                                                )}

                                                                {/* PAN */}
                                                                <Col xs={6} md={2}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                                        {isIncoming ? 'PAN (Requested)' : 'PAN Number'}
                                                                    </div>
                                                                    <div className="fw-medium" style={{ fontSize: 13, fontFamily: 'monospace', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>
                                                                        {isIncoming
                                                                            ? (party.entity?.pan_number || party.pan_number || '—')
                                                                            : (party.pan_number || '—')}
                                                                    </div>
                                                                </Col>

                                                                {/* GST (not for incoming) */}
                                                                {!isIncoming && (
                                                                    <Col xs={6} md={2}>
                                                                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>GST Number</div>
                                                                        <div className="fw-medium" style={{ fontSize: 13, fontFamily: 'monospace', letterSpacing: '0.3px' }}>
                                                                            {party.gst_number || '—'}
                                                                        </div>
                                                                    </Col>
                                                                )}

                                                                {/* Mobile */}
                                                                <Col xs={6} md={1}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mobile</div>
                                                                    <div className="fw-medium" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
                                                                        {isIncoming
                                                                            ? (party.entity?.mobile || party.mobile || '—')
                                                                            : (party.mobile || '—')}
                                                                    </div>
                                                                </Col>

                                                                {/* Address (non-incoming only) */}
                                                                {!isIncoming && (
                                                                    <Col xs={6} md={2}>
                                                                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Address</div>
                                                                        <div className="fw-medium text-truncate" style={{ fontSize: 13, maxWidth: 160 }}>
                                                                            {(party.entity?.address || party.address || '').replace(/^"|"$/g, '') || '—'}
                                                                        </div>
                                                                    </Col>
                                                                )}

                                                                {/* Status */}
                                                                <Col xs={6} md={1}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</div>
                                                                    <span className="badge rounded-pill px-2 py-1"
                                                                        style={{ background: sc.bg, color: sc.color, fontWeight: 600, fontSize: 11 }}>
                                                                        {sc.label}
                                                                    </span>
                                                                </Col>

                                                                {/* Actions */}
                                                                <Col xs={12} md={2} className="text-md-end">
                                                                    {isIncoming ? (
                                                                        <div className="d-flex gap-1 justify-content-md-end justify-content-start">
                                                                            <button
                                                                                className="btn btn-sm d-flex align-items-center gap-1"
                                                                                style={{ background: '#e6f9f6', color: '#34c38f', border: 'none', borderRadius: 6 }}
                                                                                onClick={() => handleApprove(party.id)}
                                                                                title="Approve"
                                                                            >
                                                                                <i className="mdi mdi-check font-size-14"></i> Approve
                                                                            </button>
                                                                            <button
                                                                                className="btn btn-sm d-flex align-items-center gap-1"
                                                                                style={{ background: '#fff0f0', color: '#f46a6a', border: 'none', borderRadius: 6 }}
                                                                                onClick={() => handleDeny(party.id)}
                                                                                title="Deny"
                                                                            >
                                                                                <i className="mdi mdi-close font-size-14"></i> Deny
                                                                            </button>
                                                                        </div>
                                                                    ) : activeTab !== '4' ? (
                                                                        <div className="d-flex gap-1 justify-content-md-end justify-content-start flex-wrap">
                                                                            {party.status === 'inactive' && (
                                                                                <button
                                                                                    className="btn btn-sm d-flex align-items-center gap-1"
                                                                                    style={{ background: '#e6f9f6', color: '#34c38f', border: 'none', borderRadius: 6 }}
                                                                                    onClick={() => handleReactivate(party.id)}
                                                                                    title="Reactivate"
                                                                                >
                                                                                    <i className="mdi mdi-check-circle font-size-14"></i> Reactivate
                                                                                </button>
                                                                            )}
                                                                            <button
                                                                                className="btn btn-sm"
                                                                                style={{ background: '#fff8e6', color: '#f1b44c', border: 'none', borderRadius: 6 }}
                                                                                onClick={() => {
                                                                                    const ns = party.status === 'active' ? 'inactive' : 'active';
                                                                                    handleStatusChange(party.id, ns, party.status);
                                                                                }}
                                                                                title="Update Status"
                                                                            >
                                                                                <i className="mdi mdi-sync font-size-14"></i>
                                                                            </button>
                                                                            <button
                                                                                className="btn btn-sm"
                                                                                style={{ background: '#fff0f0', color: '#f46a6a', border: 'none', borderRadius: 6 }}
                                                                                onClick={() => handleDeleteClick(party)}
                                                                                title="Delete"
                                                                            >
                                                                                <i className="mdi mdi-delete font-size-14"></i>
                                                                            </button>
                                                                        </div>
                                                                    ) : null}
                                                                </Col>
                                                            </Row>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                    ) : (
                                        <div className="text-center py-5">
                                            <div className="mb-3">
                                                <i className="mdi mdi-account-group-outline text-muted" style={{ fontSize: 56, opacity: 0.3 }}></i>
                                            </div>
                                            <h6 className="text-muted mb-1">
                                                {searchTerm ? `No parties match "${searchTerm}"` : 'No parties found'}
                                            </h6>
                                            <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                                                {searchTerm ? 'Try a different search term.' : 'Get started by adding your first party.'}
                                            </p>
                                            {!searchTerm && (
                                                <Link to="/party/add" className="btn btn-primary btn-sm">
                                                    <i className="mdi mdi-plus me-1"></i> Add Party
                                                </Link>
                                            )}
                                        </div>
                                    )}

                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </Container>

                {/* Delete Modal */}
                <DeleteModal
                    show={deleteModal}
                    onDeleteClick={handleDeleteConfirm}
                    onCloseClick={handleDeleteClose}
                    message="Are you sure you want to permanently delete this party?"
                    confirmText="Delete Now"
                    icon="mdi mdi-trash-can-outline"
                />

                {/* Status Change Confirmation Modal */}
                <DeleteModal
                    show={statusChangeModal}
                    onDeleteClick={handleStatusChangeConfirm}
                    onCloseClick={handleStatusChangeClose}
                    message={`Are you sure you want to change the status to "${newStatus}"?`}
                    confirmText="Confirm"
                    icon="mdi mdi-alert-circle-outline"
                />
            </React.Fragment>
        </div>
    );
};

export default AllParty;
