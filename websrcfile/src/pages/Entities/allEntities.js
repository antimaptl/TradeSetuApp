import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, ModalFooter, Label, Input, Form } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';
import Select from 'react-select';
import * as Yup from 'yup';
import { useFormik } from 'formik';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllEntities, deleteEntity, updateEntity } from '../../store/actions';

const AllEntities = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [entityToDelete, setEntityToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewModal, setViewModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);

    // Register type options
    const registerTypeOptions = [
        { value: 'Trader', label: 'Trader' },
        { value: 'Broker', label: 'Broker' },
        { value: 'Both Trader and Broker ', label: 'Both Trader and Broker ' }
    ];

    // Entity type options
    const entityTypeOptions = [
        { value: 'proprietorship', label: 'Proprietorship' },
        { value: 'partnership', label: 'Partnership' },
        { value: 'private_limited', label: 'Private Limited' },
        { value: 'public_limited', label: 'Public Limited' },
        { value: 'llp', label: 'LLP' },
        { value: 'Undertaking', label: 'Undertaking' },
        { value: 'Government Department', label: 'Government Department' },
        { value: 'Public', label: 'Public' }
    ];

    // Helper functions to get label from value
    const getRegisterTypeLabel = (value) => {
        const option = registerTypeOptions.find(opt => opt.value === value);
        return option ? option.label : value;
    };

    const getEntityTypeLabel = (value) => {
        const option = entityTypeOptions.find(opt => opt.value === value);
        return option ? option.label : value;
    };

    // Fetch entities on component mount
    useEffect(() => {
        dispatch(getAllEntities());
    }, [dispatch]);

    // Select all entities from Redux store
    const AllEntitiesProperties = createSelector(
        (state) => state.AllEntities,
        (allEntities) => ({
            entities: allEntities.entities,
            loading: allEntities.loading,
            error: allEntities.error,
        })
    );

    const { entities, loading, error } = useSelector(AllEntitiesProperties);

    // Filter entities based on search term
    const filteredEntities = useMemo(() => {
        if (!entities || entities.length === 0) return [];
        if (!searchTerm) return entities;
        
        const lowerSearch = searchTerm.toLowerCase();
        return entities.filter(entity =>
            (entity.entity_name && entity.entity_name.toLowerCase().includes(lowerSearch)) ||
            (entity.register_type && entity.register_type.toLowerCase().includes(lowerSearch)) ||
            (entity.entity_type && entity.entity_type.toLowerCase().includes(lowerSearch)) ||
            (entity.gst_number && entity.gst_number.toLowerCase().includes(lowerSearch)) ||
            (entity.pan_number && entity.pan_number.toLowerCase().includes(lowerSearch))
        );
    }, [entities, searchTerm]);

    // Check if error is access/permission related
    const isAccessDenied = error && (
        error.toLowerCase().includes('access') ||
        error.toLowerCase().includes('denied') ||
        error.toLowerCase().includes('permission') ||
        error.toLowerCase().includes('forbidden') ||
        error.toLowerCase().includes('unauthorized')
    );

    // Get initials from entity name for avatar
    const getInitials = (name) => {
        if (!name) return '??';
        const words = name.trim().split(' ');
        if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    };

    // Assign a consistent color per entity based on index
    const avatarColors = ['#556ee6', '#34c38f', '#f46a6a', '#f1b44c', '#50a5f1', '#74788d'];
    const getAvatarColor = (index) => avatarColors[index % avatarColors.length];

    // Handle delete click
    const handleDeleteClick = (entity) => {
        setEntityToDelete(entity);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (entityToDelete) {
            const entityId = entityToDelete.id;
            if (entityId) {
                dispatch(deleteEntity(entityId));
            } else {
                console.error("Entity ID not found:", entityToDelete);
            }
            setDeleteModal(false);
            setEntityToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setEntityToDelete(null);
    };

    // Handle view click
    const handleViewClick = (entity) => {
        setSelectedEntity(entity);
        setViewModal(true);
    };

    // Close view modal
    const handleViewClose = () => {
        setViewModal(false);
        setSelectedEntity(null);
    };

    // Handle edit click
    const handleEditClick = (entity) => {
        setSelectedEntity(entity);
        // Set values first
        validation.setValues({
            entity_name: entity.entity_name || '',
            register_type: entity.register_type || '',
            entity_type: entity.entity_type || '',
            gst_number: entity.gst_number || '',
            pan_number: entity.pan_number || '',
            address: entity.address || ''
        });
        // Then open modal after a brief delay
        setTimeout(() => {
            setEditModal(true);
        }, 50);
    };

    // Close edit modal
    const handleEditClose = () => {
        setEditModal(false);
        setSelectedEntity(null);
        validation.resetForm();
    };

    // Formik validation for edit form
    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            entity_name: '',
            register_type: '',
            entity_type: '',
            gst_number: '',
            pan_number: '',
            address: ''
        },
        validationSchema: Yup.object({
            entity_name: Yup.string().required('Entity name is required'),
            register_type: Yup.string().required('Register type is required'),
            entity_type: Yup.string().required('Entity type is required'),
            pan_number: Yup.string()
                .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format')
                .required('PAN number is required'),
            gst_number: Yup.string()
                .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST format'),
        }),
        onSubmit: (values) => {
            if (selectedEntity) {
                const payload = {
                    id: selectedEntity.id,
                    ...values
                };
                dispatch(updateEntity(payload));
                handleEditClose();
            }
        }
    });

    // Define table columns
    const columns = useMemo(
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
                header: 'Entity Name',
                accessorKey: 'entity_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Register Type',
                accessorKey: 'register_type',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Entity Type',
                accessorKey: 'entity_type',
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
                header: 'PAN Number',
                accessorKey: 'pan_number',
                enableColumnFilter: false,
                enableSorting: true,
            },

            {
                header: 'Address',
                accessorKey: 'address',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const address = cell.getValue();
                    return address && address.length > 30 
                        ? `${address.substring(0, 30)}...` 
                        : address;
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
                    const entityId = cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-entity/${entityId}`}
                                className="btn btn-sm btn-primary"
                            >
                                <i className="mdi mdi-pencil"></i> Edit
                            </Link>
                            <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleDeleteClick(cell.row.original)}
                            >
                                <i className="mdi mdi-delete"></i> Delete
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Stats for summary bar
    const totalEntities = entities ? entities.length : 0;
    const traderCount = entities ? entities.filter(e => e.register_type === 'Trader').length : 0;
    const brokerCount = entities ? entities.filter(e => e.register_type === 'Broker').length : 0;
    const bothCount   = entities ? entities.filter(e => e.register_type && e.register_type.toLowerCase().includes('both')).length : 0;

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("Entities")}
                        breadcrumbItem={t("All Entities")}
                    />

                    {/* ── Summary Stats ── */}
                    {!isAccessDenied && !loading && (
                        <Row className="mb-4">
                            {[
                                { label: 'Total Entities', value: totalEntities, icon: 'mdi-office-building', color: '#556ee6', bg: '#eef0fb' },
                                { label: 'Traders',        value: traderCount,   icon: 'mdi-store',           color: '#34c38f', bg: '#e6f9f6' },
                                { label: 'Brokers',        value: brokerCount,   icon: 'mdi-handshake',       color: '#f1b44c', bg: '#fff8e6' },
                                { label: 'Trader & Broker',value: bothCount,     icon: 'mdi-account-group',   color: '#50a5f1', bg: '#e8f4fd' },
                            ].map((stat, i) => (
                                <Col xs={6} md={3} key={i}>
                                    <Card className="mb-3 shadow-sm border-0" style={{ borderRadius: 12 }}>
                                        <CardBody className="p-3">
                                            <div className="d-flex align-items-center">
                                                <div className="me-3 rounded-circle d-flex align-items-center justify-content-center"
                                                    style={{ width: 48, height: 48, background: stat.bg, flexShrink: 0 }}>
                                                    <i className={`mdi ${stat.icon} font-size-22`} style={{ color: stat.color }}></i>
                                                </div>
                                                <div>
                                                    <p className="text-muted mb-1" style={{ fontSize: 12 }}>{stat.label}</p>
                                                    <h4 className="mb-0 fw-bold" style={{ color: stat.color }}>{stat.value}</h4>
                                                </div>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}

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
                                                    <i className="mdi mdi-office-building-outline me-2 text-primary"></i>
                                                    Entities
                                                </h5>
                                                {!loading && (
                                                    <small className="text-muted">
                                                        {filteredEntities.length} of {totalEntities} {totalEntities === 1 ? 'entity' : 'entities'}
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
                                                        className="form-control ps-4"
                                                        style={{ borderRadius: 8, paddingLeft: 32 }}
                                                        placeholder="Search by name, GST, PAN…"
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                    {searchTerm && (
                                                        <i className="mdi mdi-close position-absolute text-muted"
                                                            style={{ top: '50%', right: 10, transform: 'translateY(-50%)', cursor: 'pointer' }}
                                                            onClick={() => setSearchTerm('')}></i>
                                                    )}
                                                </div>
                                                {/* Add button */}
                                                <Link to="/entity/add" className="btn btn-primary d-flex align-items-center gap-1" style={{ borderRadius: 8, whiteSpace: 'nowrap' }}>
                                                    <i className="mdi mdi-plus-circle-outline font-size-16"></i>
                                                    Add Entity
                                                </Link>
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Content states ── */}
                                    {loading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status" style={{ width: 40, height: 40 }}>
                                                <span className="visually-hidden">Loading…</span>
                                            </div>
                                            <p className="text-muted mt-3 mb-0">Loading entities…</p>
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
                                            <span>{error}</span>
                                        </div>

                                    ) : filteredEntities && filteredEntities.length > 0 ? (
                                        <div className="d-flex flex-column gap-3">
                                            {filteredEntities.map((entity, index) => (
                                                <div
                                                    key={entity.id || index}
                                                    className="rounded-3 border"
                                                    style={{
                                                        borderLeft: `4px solid ${getAvatarColor(index)} !important`,
                                                        background: '#fff',
                                                        overflow: 'hidden',
                                                        transition: 'box-shadow 0.15s',
                                                    }}
                                                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
                                                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                                                >
                                                    {/* Colored top accent */}
                                                    <div style={{ height: 3, background: getAvatarColor(index) }}></div>

                                                    <div className="p-3">
                                                        <Row className="align-items-center g-2">

                                                            {/* Avatar + Name */}
                                                            <Col xs={12} md={3}>
                                                                <div className="d-flex align-items-center gap-3">
                                                                    <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                                                                        style={{ width: 44, height: 44, background: getAvatarColor(index), fontSize: 15 }}>
                                                                        {getInitials(entity.entity_name)}
                                                                    </div>
                                                                    <div style={{ minWidth: 0 }}>
                                                                        <div className="fw-semibold text-dark" style={{ fontSize: 14, lineHeight: 1.3 }}>
                                                                            {entity.entity_name || '—'}
                                                                        </div>
                                                                        <small className="text-muted">
                                                                            {entity.created_at ? new Date(entity.created_at).toLocaleDateString('en-IN') : ''}
                                                                        </small>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* Register Type */}
                                                            <Col xs={6} md={2}>
                                                                <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Register Type</div>
                                                                <span className="badge rounded-pill px-2 py-1"
                                                                    style={{
                                                                        background: '#eef0fb',
                                                                        color: '#556ee6',
                                                                        fontWeight: 600,
                                                                        fontSize: 12,
                                                                    }}>
                                                                    {entity.register_type || '—'}
                                                                </span>
                                                            </Col>

                                                            {/* Entity Type */}
                                                            <Col xs={6} md={2}>
                                                                <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Entity Type</div>
                                                                <span className="badge rounded-pill px-2 py-1"
                                                                    style={{
                                                                        background: '#e6f9f6',
                                                                        color: '#34c38f',
                                                                        fontWeight: 600,
                                                                        fontSize: 12,
                                                                    }}>
                                                                    {entity.entity_type ? getEntityTypeLabel(entity.entity_type) : '—'}
                                                                </span>
                                                            </Col>

                                                            {/* GST */}
                                                            <Col xs={6} md={2}>
                                                                <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>GST Number</div>
                                                                <div className="fw-medium" style={{ fontSize: 13, fontFamily: 'monospace', letterSpacing: '0.3px' }}>
                                                                    {entity.gst_number || <span className="text-muted">—</span>}
                                                                </div>
                                                            </Col>

                                                            {/* PAN */}
                                                            <Col xs={6} md={1}>
                                                                <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>PAN</div>
                                                                <div className="fw-medium" style={{ fontSize: 13, fontFamily: 'monospace', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>
                                                                    {entity.pan_number || <span className="text-muted">—</span>}
                                                                </div>
                                                            </Col>

                                                            {/* Actions */}
                                                            <Col xs={12} md={2} className="text-md-end">
                                                                <div className="d-flex gap-1 justify-content-md-end justify-content-start flex-wrap">
                                                                    <button
                                                                        className="btn btn-sm"
                                                                        style={{ background: '#e8f4fd', color: '#50a5f1', border: 'none', borderRadius: 6 }}
                                                                        onClick={() => handleViewClick(entity)}
                                                                        title="View Details"
                                                                    >
                                                                        <i className="mdi mdi-eye font-size-14"></i>
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-sm"
                                                                        style={{ background: '#eef0fb', color: '#556ee6', border: 'none', borderRadius: 6 }}
                                                                        onClick={() => handleEditClick(entity)}
                                                                        title="Edit"
                                                                    >
                                                                        <i className="mdi mdi-pencil font-size-14"></i>
                                                                    </button>
                                                                    <button
                                                                        className="btn btn-sm"
                                                                        style={{ background: '#fff0f0', color: '#f46a6a', border: 'none', borderRadius: 6 }}
                                                                        onClick={() => handleDeleteClick(entity)}
                                                                        title="Delete"
                                                                    >
                                                                        <i className="mdi mdi-delete font-size-14"></i>
                                                                    </button>
                                                                </div>
                                                            </Col>
                                                        </Row>

                                                        {/* Address row (optional, subtle) */}
                                                        {entity.address && (
                                                            <div className="mt-2 pt-2 border-top d-flex align-items-start gap-1 text-muted" style={{ fontSize: 12 }}>
                                                                <i className="mdi mdi-map-marker-outline mt-1"></i>
                                                                <span>{entity.address}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                    ) : (
                                        <div className="text-center py-5">
                                            <div className="mb-3">
                                                <i className="mdi mdi-office-building-outline text-muted" style={{ fontSize: 56, opacity: 0.3 }}></i>
                                            </div>
                                            <h6 className="text-muted mb-1">
                                                {searchTerm ? `No entities match "${searchTerm}"` : 'No entities yet'}
                                            </h6>
                                            <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                                                {searchTerm ? 'Try a different search term.' : 'Get started by adding your first entity.'}
                                            </p>
                                            {!searchTerm && (
                                                <Link to="/entity/add" className="btn btn-primary btn-sm">
                                                    <i className="mdi mdi-plus me-1"></i> Add Entity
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
                />

                {/* View Entity Modal */}
                <Modal isOpen={viewModal} toggle={handleViewClose} size="lg" centered>
                    <ModalHeader toggle={handleViewClose} className="border-bottom pb-3">
                        <div className="d-flex align-items-center gap-2">
                            <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                                style={{ width: 36, height: 36, background: '#556ee6', fontSize: 13, flexShrink: 0 }}>
                                {selectedEntity ? getInitials(selectedEntity.entity_name) : '??'}
                            </div>
                            <div>
                                <div className="fw-semibold" style={{ fontSize: 15 }}>{selectedEntity?.entity_name || 'Entity Details'}</div>
                                <small className="text-muted fw-normal">Entity Overview</small>
                            </div>
                        </div>
                    </ModalHeader>
                    <ModalBody className="p-4">
                        {selectedEntity && (
                            <div>
                                {/* Badges row */}
                                <div className="d-flex gap-2 flex-wrap mb-4">
                                    <span className="badge rounded-pill px-3 py-1" style={{ background: '#eef0fb', color: '#556ee6', fontSize: 13 }}>
                                        <i className="mdi mdi-tag-outline me-1"></i>{selectedEntity.register_type || '—'}
                                    </span>
                                    <span className="badge rounded-pill px-3 py-1" style={{ background: '#e6f9f6', color: '#34c38f', fontSize: 13 }}>
                                        <i className="mdi mdi-domain me-1"></i>{selectedEntity.entity_type ? getEntityTypeLabel(selectedEntity.entity_type) : '—'}
                                    </span>
                                </div>

                                {/* Details grid */}
                                <Row className="g-3 mb-3">
                                    <Col md={6}>
                                        <div className="rounded-2 p-3" style={{ background: '#f8f9fa' }}>
                                            <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>GST Number</div>
                                            <div className="fw-semibold" style={{ fontFamily: 'monospace', fontSize: 14, letterSpacing: '0.5px' }}>
                                                {selectedEntity.gst_number || <span className="text-muted fw-normal">Not provided</span>}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col md={6}>
                                        <div className="rounded-2 p-3" style={{ background: '#f8f9fa' }}>
                                            <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>PAN Number</div>
                                            <div className="fw-semibold" style={{ fontFamily: 'monospace', fontSize: 14, letterSpacing: '0.8px' }}>
                                                {selectedEntity.pan_number || <span className="text-muted fw-normal">Not provided</span>}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col md={12}>
                                        <div className="rounded-2 p-3" style={{ background: '#f8f9fa' }}>
                                            <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Address</div>
                                            <div className="fw-medium" style={{ fontSize: 14 }}>
                                                {selectedEntity.address || <span className="text-muted fw-normal">Not provided</span>}
                                            </div>
                                        </div>
                                    </Col>
                                </Row>

                                {/* Timestamps */}
                                <div className="d-flex gap-3 flex-wrap pt-3 border-top">
                                    <div>
                                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Created</div>
                                        <div style={{ fontSize: 13 }}>
                                            {selectedEntity.created_at ? new Date(selectedEntity.created_at).toLocaleString('en-IN') : '—'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Last Updated</div>
                                        <div style={{ fontSize: 13 }}>
                                            {selectedEntity.updated_at ? new Date(selectedEntity.updated_at).toLocaleString('en-IN') : '—'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </ModalBody>
                    <ModalFooter className="border-top pt-3">
                        <Button
                            color="primary"
                            size="sm"
                            onClick={() => { handleViewClose(); handleEditClick(selectedEntity); }}
                            className="me-2"
                        >
                            <i className="mdi mdi-pencil me-1"></i> Edit
                        </Button>
                        <Button color="light" onClick={handleViewClose}>
                            Close
                        </Button>
                    </ModalFooter>
                </Modal>

                {/* Edit Entity Modal */}
                <Modal isOpen={editModal} toggle={handleEditClose} size="lg" centered>
                    <ModalHeader toggle={handleEditClose} className="border-bottom pb-3">
                        <div className="d-flex align-items-center gap-2">
                            <div className="rounded-circle d-flex align-items-center justify-content-center"
                                style={{ width: 34, height: 34, background: '#eef0fb', flexShrink: 0 }}>
                                <i className="mdi mdi-pencil text-primary" style={{ fontSize: 16 }}></i>
                            </div>
                            <div>
                                <div className="fw-semibold" style={{ fontSize: 15 }}>Update Entity</div>
                                <small className="text-muted fw-normal">{selectedEntity?.entity_name || ''}</small>
                            </div>
                        </div>
                    </ModalHeader>
                    <Form onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                        return false;
                    }}>
                        <ModalBody>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Entity Name <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="entity_name"
                                            placeholder="Enter entity name"
                                            value={validation.values.entity_name}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.entity_name && validation.errors.entity_name ? true : false}
                                        />
                                        {validation.touched.entity_name && validation.errors.entity_name ? (
                                            <div className="invalid-feedback">{validation.errors.entity_name}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Register Type <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`register-${selectedEntity?.id}-${validation.values.register_type}`}
                                            options={registerTypeOptions}
                                            value={registerTypeOptions.find(opt => opt.value === validation.values.register_type) || null}
                                            onChange={(opt) => validation.setFieldValue('register_type', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('register_type', true)}
                                            placeholder="Select register type"
                                            isClearable
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                                    boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                                    '&:hover': { borderColor: '#556ee6' }
                                                }),
                                                menu: (base) => ({ ...base, zIndex: 9999 }),
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                                            }}
                                            menuPortalTarget={document.body}
                                        />
                                        {validation.touched.register_type && validation.errors.register_type ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.register_type}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Entity Type <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`entity-type-${selectedEntity?.id}-${validation.values.entity_type}`}
                                            options={entityTypeOptions}
                                            value={entityTypeOptions.find(opt => opt.value === validation.values.entity_type) || null}
                                            onChange={(opt) => validation.setFieldValue('entity_type', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('entity_type', true)}
                                            placeholder="Select entity type"
                                            isClearable
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                                    boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                                    '&:hover': { borderColor: '#556ee6' }
                                                }),
                                                menu: (base) => ({ ...base, zIndex: 9999 }),
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 })
                                            }}
                                            menuPortalTarget={document.body}
                                        />
                                        {validation.touched.entity_type && validation.errors.entity_type ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.entity_type}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>PAN Number <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="pan_number"
                                            placeholder="ABCDE1234F"
                                            value={validation.values.pan_number}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.pan_number && validation.errors.pan_number ? true : false}
                                        />
                                        {validation.touched.pan_number && validation.errors.pan_number ? (
                                            <div className="invalid-feedback">{validation.errors.pan_number}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>GST Number</Label>
                                        <Input
                                            type="text"
                                            name="gst_number"
                                            placeholder="22ABCDE1234F1Z5"
                                            value={validation.values.gst_number}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.gst_number && validation.errors.gst_number ? true : false}
                                        />
                                        {validation.touched.gst_number && validation.errors.gst_number ? (
                                            <div className="invalid-feedback">{validation.errors.gst_number}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={12}>
                                    <div className="mb-3">
                                        <Label>Address</Label>
                                        <Input
                                            type="textarea"
                                            name="address"
                                            rows="3"
                                            placeholder="Enter full address"
                                            value={validation.values.address}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                        />
                                    </div>
                                </Col>
                            </Row>
                        </ModalBody>
                        <ModalFooter className="border-top pt-3">
                            <Button color="light" onClick={handleEditClose}>
                                Cancel
                            </Button>
                            <Button color="primary" type="submit">
                                <i className="mdi mdi-check me-1"></i>
                                Update Entity
                            </Button>
                        </ModalFooter>
                    </Form>
                </Modal>
            </React.Fragment>
        </div>
    );
};

export default AllEntities;
