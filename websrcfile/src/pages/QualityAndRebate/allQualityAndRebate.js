import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, ModalFooter, Table } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllQualityRebateSchedules, deleteQualityRebateSchedule, clearAllQualityRebateState, getUploadDownloadUrl, clearUploadDownloadUrlState } from '../../store/actions';

const AllQualityAndRebate = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [scheduleToDelete, setScheduleToDelete] = useState(null);
    const [detailsModal, setDetailsModal] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch schedules on component mount
    useEffect(() => {
        dispatch(clearAllQualityRebateState());
        dispatch(getAllQualityRebateSchedules());
    }, [dispatch]);

    // Select all schedules from Redux store
    const AllQualityRebateProperties = createSelector(
        (state) => state.AllQualityRebateSchedules,
        (allSchedules) => ({
            schedules: allSchedules.schedules,
            loading: allSchedules.loading,
            error: allSchedules.error,
        })
    );

    const { schedules, loading, error } = useSelector(AllQualityRebateProperties);

    // Select download URL state from Redux
    const UploadDownloadUrlProperties = createSelector(
        (state) => state.UploadDownloadUrl,
        ({ downloadUrl, loading: fileViewLoading, error: fileViewError }) => ({ downloadUrl, fileViewLoading, fileViewError })
    );
    const { downloadUrl, fileViewLoading, fileViewError } = useSelector(UploadDownloadUrlProperties);

    // Open file in new tab once Redux has the URL
    useEffect(() => {
        if (downloadUrl) {
            window.open(downloadUrl, '_blank', 'noopener,noreferrer');
            dispatch(clearUploadDownloadUrlState());
        }
    }, [downloadUrl, dispatch]);

    // Filter schedules based on search term
    const filteredSchedules = useMemo(() => {
        if (!schedules || schedules.length === 0) return [];
        if (!searchTerm) return schedules;
        
        const lowerSearch = searchTerm.toLowerCase();
        return schedules.filter(schedule =>
            (schedule.schedule_id && schedule.schedule_id.toLowerCase().includes(lowerSearch)) ||
            (schedule.schedule_name && schedule.schedule_name.toLowerCase().includes(lowerSearch)) ||
            (schedule.party_name && schedule.party_name.toLowerCase().includes(lowerSearch)) ||
            (schedule.category?.category_name && schedule.category.category_name.toLowerCase().includes(lowerSearch))
        );
    }, [schedules, searchTerm]);

    // Handle row click to show details
    const handleRowClick = (schedule) => {
        setSelectedSchedule(schedule);
        setDetailsModal(true);
    };

    // Handle delete click
    const handleDeleteClick = (e, schedule) => {
        e.stopPropagation(); // Prevent row click
        setScheduleToDelete(schedule);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (scheduleToDelete) {
            const filePath = scheduleToDelete.upload_type === 'upload' ? scheduleToDelete.file_path : null;
            dispatch(deleteQualityRebateSchedule(scheduleToDelete.id, filePath));
            setDeleteModal(false);
            setScheduleToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setScheduleToDelete(null);
    };

    // Close details modal
    const handleDetailsClose = () => {
        setDetailsModal(false);
        setSelectedSchedule(null);
        dispatch(clearUploadDownloadUrlState());
    };

    // Dispatch Redux action to fetch presigned download URL
    const handleViewFile = (objectKey) => {
        dispatch(getUploadDownloadUrl({ key: objectKey, sensitive: false }));
    };

    // Define table columns
    const columns = useMemo(
        () => [
            {
                header: 'S.No',
                accessorKey: 'sno',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {cell.row.index + 1}
                        </span>
                    );
                },
            },
            {
                header: 'Schedule ID',
                accessorKey: 'schedule_id',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {cell.getValue()}
                        </span>
                    );
                },
            },
            {
                header: 'Schedule Name',
                accessorKey: 'schedule_name',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {value || <span className="text-muted">-</span>}
                        </span>
                    );
                },
            },
            {
                header: 'Upload Type',
                accessorKey: 'upload_type',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            <span className={`badge ${value === 'manual' ? 'bg-primary' : 'bg-info'}`}>
                                {value === 'manual' ? 'Manual' : 'Upload'}
                            </span>
                        </span>
                    );
                },
            },
            {
                header: 'Details Count',
                accessorKey: 'details',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    const details = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {Array.isArray(details) ? details.length : 0} items
                        </span>
                    );
                },
            },
            {
                header: 'Created Date',
                accessorKey: 'created_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {value ? new Date(value).toLocaleDateString() : '-'}
                        </span>
                    );
                },
            },
            {
                header: 'Updated Date',
                accessorKey: 'updated_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const value = cell.getValue();
                    return (
                        <span 
                            onClick={() => handleRowClick(cell.row.original)}
                            style={{ cursor: 'pointer' }}
                        >
                            {value ? new Date(value).toLocaleDateString() : '-'}
                        </span>
                    );
                },
            },
            {
                header: 'Actions',
                accessorKey: 'actions',
                enableColumnFilter: false,
                enableSorting: false,
                cell: (cell) => {
                    return (
                        <div className="d-flex gap-2">
                            <Button
                                color="danger"
                                size="sm"
                                onClick={(e) => handleDeleteClick(e, cell.row.original)}
                            >
                                <i className="mdi mdi-delete"></i>
                            </Button>
                        </div>
                    );
                },
            },
        ],
        []
    );

    // Derived counts for stats
    const totalCount = schedules ? schedules.length : 0;
    const manualCount = schedules ? schedules.filter(s => s.upload_type === 'manual').length : 0;
    const uploadCount = schedules ? schedules.filter(s => s.upload_type === 'upload').length : 0;

    return (
        <div className="page-content">
            <Container fluid>
                <Breadcrumb title={t("Quality & Rebate")} breadcrumbItem={t("All Quality & Rebate Schedules")} />

                {/* ── Stats Summary Row ── */}
                {!loading && !error && (
                    <Row className="mb-4">
                        <Col xs={12} md={4}>
                            <Card className="border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #4a6cf7', borderRadius: 10 }}>
                                <CardBody className="py-3 d-flex align-items-center gap-3">
                                    <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 48, height: 48, background: '#eef0ff' }}>
                                        <i className="mdi mdi-clipboard-list-outline text-primary font-size-22"></i>
                                    </div>
                                    <div>
                                        <div className="text-muted font-size-12 fw-semibold text-uppercase">Total Schedules</div>
                                        <div className="fw-bold font-size-22 text-dark lh-1 mt-1">{totalCount}</div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                        <Col xs={12} md={4}>
                            <Card className="border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #0ab39c', borderRadius: 10 }}>
                                <CardBody className="py-3 d-flex align-items-center gap-3">
                                    <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 48, height: 48, background: '#e6f9f6' }}>
                                        <i className="mdi mdi-pencil-outline font-size-22" style={{ color: '#0ab39c' }}></i>
                                    </div>
                                    <div>
                                        <div className="text-muted font-size-12 fw-semibold text-uppercase">Manual Entry</div>
                                        <div className="fw-bold font-size-22 lh-1 mt-1" style={{ color: '#0ab39c' }}>{manualCount}</div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                        <Col xs={12} md={4}>
                            <Card className="border-0 shadow-sm h-100" style={{ borderLeft: '4px solid #299cdb', borderRadius: 10 }}>
                                <CardBody className="py-3 d-flex align-items-center gap-3">
                                    <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                        style={{ width: 48, height: 48, background: '#e8f5fd' }}>
                                        <i className="mdi mdi-upload-outline text-info font-size-22"></i>
                                    </div>
                                    <div>
                                        <div className="text-muted font-size-12 fw-semibold text-uppercase">File Upload</div>
                                        <div className="fw-bold font-size-22 text-info lh-1 mt-1">{uploadCount}</div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                )}

                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: 12 }}>
                            <CardBody className="p-4">
                                {/* ── Header Row ── */}
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <div>
                                        <h4 className="card-title mb-1 fw-semibold">Quality &amp; Rebate Schedule List</h4>
                                        <p className="text-muted font-size-13 mb-0">
                                            {filteredSchedules.length} schedule{filteredSchedules.length !== 1 ? 's' : ''} found
                                        </p>
                                    </div>
                                    <Link to="/quality-rebate/add">
                                        <Button color="primary" className="d-flex align-items-center gap-1 px-3"
                                            style={{ borderRadius: 8, fontWeight: 600 }}>
                                            <i className="mdi mdi-plus font-size-16"></i>
                                            Add New Schedule
                                        </Button>
                                    </Link>
                                </div>

                                {/* ── Search Box ── */}
                                <div className="mb-4 position-relative">
                                    <i className="mdi mdi-magnify position-absolute text-muted font-size-18"
                                        style={{ top: '50%', left: 14, transform: 'translateY(-50%)', pointerEvents: 'none' }}></i>
                                    <input
                                        type="text"
                                        className="form-control ps-5"
                                        style={{ borderRadius: 8, border: '1px solid #e2e7f0', background: '#f8f9fc', height: 44 }}
                                        placeholder="Search by schedule ID, name, commodity or party..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                    {searchTerm && (
                                        <button
                                            className="btn btn-link p-0 position-absolute text-muted"
                                            style={{ top: '50%', right: 14, transform: 'translateY(-50%)' }}
                                            onClick={() => setSearchTerm('')}
                                        >
                                            <i className="mdi mdi-close-circle font-size-16"></i>
                                        </button>
                                    )}
                                </div>

                                {/* ── Content ── */}
                                {loading ? (
                                    <div className="text-center py-5">
                                        <div className="spinner-border text-primary" role="status" style={{ width: 40, height: 40 }}>
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                        <p className="text-muted mt-3 font-size-14">Loading schedules…</p>
                                    </div>
                                ) : error ? (
                                    <div className="rounded-3 p-4 d-flex align-items-start gap-3"
                                        style={{ background: '#fff5f5', border: '1px solid #ffc9c9' }}>
                                        <i className="mdi mdi-alert-circle-outline text-danger font-size-22 flex-shrink-0 mt-1"></i>
                                        <div>
                                            <div className="fw-semibold text-danger mb-1">Failed to load schedules</div>
                                            <div className="text-muted font-size-13">{error}</div>
                                        </div>
                                    </div>
                                ) : filteredSchedules && filteredSchedules.length > 0 ? (
                                    <div className="d-flex flex-column gap-3">
                                        {filteredSchedules.map((schedule, index) => (
                                            <div
                                                key={schedule.id || index}
                                                className="rounded-3 p-3"
                                                style={{
                                                    border: '1px solid #e9ecef',
                                                    background: '#fff',
                                                    transition: 'box-shadow 0.15s, border-color 0.15s',
                                                    cursor: 'pointer',
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(74,108,247,0.10)';
                                                    e.currentTarget.style.borderColor = '#c5d0ff';
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.boxShadow = 'none';
                                                    e.currentTarget.style.borderColor = '#e9ecef';
                                                }}
                                                onClick={() => handleRowClick(schedule)}
                                            >
                                                <Row className="align-items-center gy-2">
                                                    {/* Icon + Schedule ID */}
                                                    <Col xs={12} md={3}>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                                                style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#4a6cf7,#2a4dd0)' }}>
                                                                <i className="mdi mdi-clipboard-list text-white font-size-20"></i>
                                                            </div>
                                                            <div className="min-width-0">
                                                                <div className="text-muted font-size-11 fw-semibold text-uppercase mb-1">Schedule ID</div>
                                                                <div className="fw-bold text-dark font-size-13 text-truncate">{schedule.schedule_id || 'N/A'}</div>
                                                                <div className="text-muted font-size-12 text-truncate">{schedule.schedule_name || '—'}</div>
                                                            </div>
                                                        </div>
                                                    </Col>

                                                    {/* Commodity */}
                                                    <Col xs={6} md={2}>
                                                        <div className="text-muted font-size-11 fw-semibold text-uppercase mb-1">Commodity</div>
                                                        <span className="badge rounded-pill px-2 py-1 font-size-12"
                                                            style={{ background: '#eef0ff', color: '#4a6cf7', fontWeight: 600 }}>
                                                            {schedule.category?.category_name || 'N/A'}
                                                        </span>
                                                    </Col>

                                                    {/* Party */}
                                                    <Col xs={6} md={2}>
                                                        <div className="text-muted font-size-11 fw-semibold text-uppercase mb-1">Party Name</div>
                                                        <div className="fw-medium text-dark font-size-13 text-truncate">
                                                            {schedule.party_name || <span className="text-muted fw-normal">—</span>}
                                                        </div>
                                                    </Col>

                                                    {/* Upload Type */}
                                                    <Col xs={6} md={2}>
                                                        <div className="text-muted font-size-11 fw-semibold text-uppercase mb-1">Upload Type</div>
                                                        <span className={`badge rounded-pill px-2 py-1 font-size-12 ${schedule.upload_type === 'manual' ? 'bg-primary' : 'bg-info'}`}>
                                                            {schedule.upload_type === 'manual' ? 'Manual Entry' : 'File Upload'}
                                                        </span>
                                                    </Col>

                                                    {/* Created Date */}
                                                    <Col xs={6} md={2}>
                                                        <div className="text-muted font-size-11 fw-semibold text-uppercase mb-1">Created</div>
                                                        <div className="fw-medium text-dark font-size-13">
                                                            {schedule.created_at
                                                                ? new Date(schedule.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                                                                : '—'}
                                                        </div>
                                                    </Col>

                                                    {/* Actions */}
                                                    <Col xs={12} md={1} className="text-end">
                                                        <div className="d-flex gap-2 justify-content-end" onClick={e => e.stopPropagation()}>
                                                            <button
                                                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34, borderRadius: 8, background: '#e8f5fd', border: 'none', color: '#299cdb' }}
                                                                title="View Details"
                                                                onClick={() => handleRowClick(schedule)}
                                                            >
                                                                <i className="mdi mdi-eye font-size-16"></i>
                                                            </button>
                                                            <button
                                                                className="btn btn-sm d-flex align-items-center justify-content-center"
                                                                style={{ width: 34, height: 34, borderRadius: 8, background: '#fff5f5', border: 'none', color: '#f46a6a' }}
                                                                title="Delete"
                                                                onClick={(e) => handleDeleteClick(e, schedule)}
                                                            >
                                                                <i className="mdi mdi-delete font-size-16"></i>
                                                            </button>
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-5">
                                        <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                            style={{ width: 72, height: 72, background: '#eef0ff' }}>
                                            <i className="mdi mdi-clipboard-search-outline text-primary font-size-36"></i>
                                        </div>
                                        <h5 className="fw-semibold text-dark mb-2">
                                            {searchTerm ? 'No schedules match your search' : 'No schedules yet'}
                                        </h5>
                                        <p className="text-muted font-size-13 mb-4">
                                            {searchTerm
                                                ? 'Try adjusting your search terms or clear the filter.'
                                                : 'Get started by creating your first quality & rebate schedule.'}
                                        </p>
                                        {!searchTerm && (
                                            <Link to="/quality-rebate/add">
                                                <Button color="primary" style={{ borderRadius: 8, fontWeight: 600 }}>
                                                    <i className="mdi mdi-plus me-1"></i>Add New Schedule
                                                </Button>
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>

                {/* Delete Modal */}
                <DeleteModal
                    show={deleteModal}
                    onDeleteClick={handleDeleteConfirm}
                    onCloseClick={handleDeleteClose}
                />

                {/* Details Modal */}
                <Modal isOpen={detailsModal} toggle={handleDetailsClose} size="lg" scrollable>
                    <ModalHeader
                        toggle={handleDetailsClose}
                        className="border-0 pb-0"
                        style={{ background: 'linear-gradient(135deg, #4a6cf7 0%, #2a4dd0 100%)', borderRadius: '0.4rem 0.4rem 0 0' }}
                    >
                        <div className="d-flex align-items-center">
                            <div
                                className="rounded d-flex align-items-center justify-content-center me-3"
                                style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.2)', flexShrink: 0 }}
                            >
                                <i className="mdi mdi-clipboard-check-outline text-white font-size-22"></i>
                            </div>
                            <div>
                                <h5 className="mb-0 text-white fw-semibold">
                                    {selectedSchedule?.schedule_name || 'Schedule Details'}
                                </h5>
                                <span className="text-white-50 font-size-12">
                                    {selectedSchedule?.schedule_id}
                                </span>
                            </div>
                        </div>
                    </ModalHeader>

                    <ModalBody className="p-4">
                        {selectedSchedule && (
                            <>
                                {/* ── Key Info Cards ── */}
                                <Row className="g-3 mb-4">
                                    <Col xs={6} md={3}>
                                        <div className="rounded-3 p-3 h-100" style={{ background: '#f0f4ff', border: '1px solid #dce4ff' }}>
                                            <div className="text-primary font-size-11 fw-semibold text-uppercase mb-1 text-truncate">
                                                <i className="mdi mdi-identifier me-1"></i>Schedule ID
                                            </div>
                                            <div className="fw-bold text-dark font-size-13 text-truncate">
                                                {selectedSchedule.schedule_id || '—'}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col xs={6} md={3}>
                                        <div className="rounded-3 p-3 h-100" style={{ background: '#f0fff8', border: '1px solid #c3f0dc' }}>
                                            <div className="text-success font-size-11 fw-semibold text-uppercase mb-1 text-truncate">
                                                <i className="mdi mdi-leaf me-1"></i>Category
                                            </div>
                                            <div className="fw-bold text-dark font-size-13 text-truncate">
                                                {selectedSchedule.category?.category_name || '—'}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col xs={6} md={3}>
                                        <div className="rounded-3 p-3 h-100" style={{ background: '#fffbf0', border: '1px solid #ffe9a0' }}>
                                            <div className="text-warning font-size-11 fw-semibold text-uppercase mb-1 text-truncate">
                                                <i className="mdi mdi-account-tie me-1"></i>Party
                                            </div>
                                            <div className="fw-bold text-dark font-size-13 text-truncate">
                                                {selectedSchedule.party_name || <span className="text-muted fw-normal">—</span>}
                                            </div>
                                        </div>
                                    </Col>
                                    <Col xs={6} md={3}>
                                        <div className="rounded-3 p-3 h-100" style={{ background: '#fdf0ff', border: '1px solid #e9c8ff' }}>
                                            <div className="font-size-11 fw-semibold text-uppercase mb-1" style={{ color: '#9b59b6' }}>
                                                <i className="mdi mdi-upload me-1"></i>Upload Type
                                            </div>
                                            <div>
                                                <span
                                                    className={`badge rounded-pill px-2 py-1 font-size-12 ${
                                                        selectedSchedule.upload_type === 'manual' ? 'bg-primary' : 'bg-info'
                                                    }`}
                                                >
                                                    {selectedSchedule.upload_type === 'manual' ? 'Manual Entry' : 'File Upload'}
                                                </span>
                                            </div>
                                        </div>
                                    </Col>
                                </Row>

                                {/* ── Uploaded File Card ── */}
                                {selectedSchedule.upload_type === 'upload' && selectedSchedule.file_path && (
                                    <div className="rounded-3 p-3 mb-4 d-flex align-items-center gap-3"
                                        style={{ background: '#f8f9fa', border: '1px dashed #adb5bd' }}>
                                        <div
                                            className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                            style={{ width: 48, height: 48, background: '#e8eeff' }}
                                        >
                                            <i className="mdi mdi-file-document-outline text-primary font-size-22"></i>
                                        </div>
                                        <div className="flex-grow-1 min-width-0">
                                            <div className="fw-semibold text-dark mb-1">Attached Document</div>
                                            <div className="text-muted font-size-12 text-truncate">
                                                {selectedSchedule.file_path.split('/').pop()}
                                            </div>
                                        </div>
                                        <Button
                                            color="primary"
                                            size="sm"
                                            className="flex-shrink-0"
                                            disabled={fileViewLoading}
                                            onClick={() => handleViewFile(selectedSchedule.file_path)}
                                        >
                                            {fileViewLoading
                                                ? <><span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>Loading...</>
                                                : <><i className="mdi mdi-download me-1"></i>View / Download</>}
                                        </Button>
                                        {fileViewError && (
                                            <div className="text-danger small w-100 mt-1">{fileViewError}</div>
                                        )}
                                    </div>
                                )}

                                {/* ── Specification Table ── */}
                                {selectedSchedule.details && selectedSchedule.details.length > 0 && (
                                    <>
                                        <div className="d-flex align-items-center mb-3">
                                            <div
                                                className="rounded d-flex align-items-center justify-content-center me-2"
                                                style={{ width: 28, height: 28, background: '#e8eeff' }}
                                            >
                                                <i className="mdi mdi-table-check text-primary font-size-14"></i>
                                            </div>
                                            <h6 className="mb-0 fw-semibold">Specification &amp; Rebate Details</h6>
                                            <span className="badge bg-soft-primary text-primary ms-2 rounded-pill">
                                                {selectedSchedule.details.length} item{selectedSchedule.details.length !== 1 ? 's' : ''}
                                            </span>
                                        </div>
                                        <div className="table-responsive rounded-3" style={{ border: '1px solid #e9ecef' }}>
                                            <Table className="table-hover align-middle mb-0" style={{ fontSize: 13 }}>
                                                <thead style={{ background: '#f0f4ff' }}>
                                                    <tr>
                                                        <th className="ps-3 py-2 text-primary border-0" style={{ width: 40 }}>#</th>
                                                        <th className="py-2 text-primary border-0">Description</th>
                                                        <th className="py-2 text-primary border-0">Parameters / Limit</th>
                                                        <th className="pe-3 py-2 text-primary border-0">Rebate Schedule</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedSchedule.details
                                                        .sort((a, b) => a.row_order - b.row_order)
                                                        .map((detail, index) => (
                                                            <tr key={detail.id}>
                                                                <td className="ps-3 text-muted">{index + 1}</td>
                                                                <td className="fw-medium">{detail.description}</td>
                                                                <td>
                                                                    <span className="badge bg-soft-warning text-warning rounded-pill px-2">
                                                                        {detail.parameters_limit}
                                                                    </span>
                                                                </td>
                                                                <td className="pe-3">{detail.rebate_schedule}</td>
                                                            </tr>
                                                        ))}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </>
                                )}

                                {/* ── Timestamps ── */}
                                <Row className="g-2 mt-4 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                                    <Col xs={6}>
                                        <div className="d-flex align-items-center gap-2">
                                            <i className="mdi mdi-clock-plus-outline text-muted font-size-16"></i>
                                            <div>
                                                <div className="text-muted font-size-11 text-uppercase fw-semibold">Created</div>
                                                <div className="font-size-12 text-dark">
                                                    {selectedSchedule.created_at
                                                        ? new Date(selectedSchedule.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                                        : '—'}
                                                </div>
                                            </div>
                                        </div>
                                    </Col>
                                    <Col xs={6}>
                                        <div className="d-flex align-items-center gap-2">
                                            <i className="mdi mdi-clock-edit-outline text-muted font-size-16"></i>
                                            <div>
                                                <div className="text-muted font-size-11 text-uppercase fw-semibold">Last Updated</div>
                                                <div className="font-size-12 text-dark">
                                                    {selectedSchedule.updated_at
                                                        ? new Date(selectedSchedule.updated_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                                        : '—'}
                                                </div>
                                            </div>
                                        </div>
                                    </Col>
                                </Row>
                            </>
                        )}
                    </ModalBody>

                    <ModalFooter className="border-0 pt-0">
                        <Button color="secondary" outline onClick={handleDetailsClose}>
                            <i className="mdi mdi-close me-1"></i>Close
                        </Button>
                    </ModalFooter>
                </Modal>
            </Container>
        </div>
    );
};

export default AllQualityAndRebate;
