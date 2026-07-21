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
import { getCompanyUsers, deleteCompanyUser, updateCompanyUser, getAllEntities } from '../../store/actions';

const AllUser = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editModal, setEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Role options
    const roleOptions = [
        { value: 'admin', label: 'Admin' },
        { value: 'manager', label: 'Manager' },
        { value: 'user', label: 'User' }
    ];

    // Fetch users and entities on component mount
    useEffect(() => {
        dispatch(getCompanyUsers());
        dispatch(getAllEntities());
    }, [dispatch]);

    // Select company users from Redux store
    const AllUsersProperties = createSelector(
        (state) => state.AllUsers,
        (allUsers) => ({
            users: allUsers.users,
            loading: allUsers.loading,
            error: allUsers.error,
        })
    );

    const { users, loading, error } = useSelector(AllUsersProperties);

    // Select entities from Redux store
    const AllEntitiesProperties = createSelector(
        (state) => state.AllEntities,
        (allEntities) => ({
            entities: allEntities.entities,
            entitiesLoading: allEntities.loading,
            entitiesError: allEntities.error,
        })
    );

    const { entities, entitiesLoading, entitiesError } = useSelector(AllEntitiesProperties);

    // Convert entities to react-select options
    const entityOptions = (entities || []).map(entity => ({
        value: entity.id,
        label: entity.entity_name
    }));

    // Filter users based on search term
    const filteredUsers = useMemo(() => {
        if (!users || users.length === 0) return [];
        if (!searchTerm) return users;
        
        const lowerSearch = searchTerm.toLowerCase();
        return users.filter(user =>
            (user.name && user.name.toLowerCase().includes(lowerSearch)) ||
            (user.email && user.email.toLowerCase().includes(lowerSearch)) ||
            (user.role && user.role.toLowerCase().includes(lowerSearch))
        );
    }, [users, searchTerm]);

    // Check if error is access/permission related
    const isAccessDenied = error && (
        error.toLowerCase().includes('access') ||
        error.toLowerCase().includes('denied') ||
        error.toLowerCase().includes('permission') ||
        error.toLowerCase().includes('forbidden') ||
        error.toLowerCase().includes('unauthorized')
    );

    // Get initials from user name
    const getInitials = (name) => {
        if (!name) return '??';
        const words = name.trim().split(' ');
        if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    };

    // Role config
    const roleConfig = {
        admin:   { color: '#f46a6a', bg: '#fff0f0', label: 'Admin',   icon: 'mdi-shield-account' },
        manager: { color: '#f1b44c', bg: '#fff8e6', label: 'Manager', icon: 'mdi-account-tie' },
        user:    { color: '#556ee6', bg: '#eef0fb', label: 'User',    icon: 'mdi-account' },
    };
    const getRoleConfig = (role) => roleConfig[role?.toLowerCase()] || roleConfig.user;

    // Avatar colors cycling
    const avatarColors = ['#556ee6', '#34c38f', '#f46a6a', '#f1b44c', '#50a5f1', '#74788d'];
    const getAvatarColor = (index) => avatarColors[index % avatarColors.length];

    // Handle delete click
    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (userToDelete) {
            const userId = userToDelete._id || userToDelete.id;
            if (userId) {
                dispatch(deleteCompanyUser(userId));
            } else {
                console.error("User ID not found:", userToDelete);
            }
            setDeleteModal(false);
            setUserToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setUserToDelete(null);
    };

    // Handle edit click
    const handleEditClick = (user) => {
        setSelectedUser(user);
        // Parse associated_entities if it's a string
        let associatedEntityIds = [];
        if (user.associated_entities) {
            try {
                associatedEntityIds = typeof user.associated_entities === 'string' 
                    ? JSON.parse(user.associated_entities) 
                    : user.associated_entities;
            } catch (e) {
                console.error('Error parsing associated_entities:', e);
                associatedEntityIds = [];
            }
        }
        
        // Set values first
        validation.setValues({
            name: user.name || '',
            email: user.email || '',
            role: user.role || 'user',
            associated_entities: associatedEntityIds
        });
        // Then open modal after a brief delay
        setTimeout(() => {
            setEditModal(true);
        }, 50);
    };

    // Close edit modal
    const handleEditClose = () => {
        setEditModal(false);
        setSelectedUser(null);
        validation.resetForm();
    };

    // Formik validation for edit form
    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: '',
            email: '',
            role: 'user',
            associated_entities: []
        },
        validationSchema: Yup.object({
            name: Yup.string().required('Full name is required'),
            email: Yup.string().email('Invalid email format').required('Email is required'),
            role: Yup.string().required('Role is required'),
            associated_entities: Yup.array().min(1, 'Please select at least one entity')
        }),
        onSubmit: (values) => {
            if (selectedUser) {
                const userId = selectedUser.id;
                // Build payload with associated entities
                const payload = {
                    _id: userId,
                    name: values.name,
                    email: values.email,
                    role: values.role,
                    associated_entities: values.associated_entities
                };
                dispatch(updateCompanyUser(payload));
                handleEditClose();
                // Refresh the users list after update
                setTimeout(() => {
                    dispatch(getCompanyUsers());
                }, 500);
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
                header: 'Full Name',
                accessorKey: 'name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Email',
                accessorKey: 'email',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Role',
                accessorKey: 'role',
                enableColumnFilter: false,
                enableSorting: true,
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
                    const userId = cell.row.original._id || cell.row.original.id;
                    return (
                        <div className="d-flex gap-2">
                            <Link
                                to={`/edit-user/${userId}`}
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

    // Stats
    const totalUsers   = users ? users.length : 0;
    const adminCount   = users ? users.filter(u => u.role === 'admin').length : 0;
    const managerCount = users ? users.filter(u => u.role === 'manager').length : 0;
    const userCount    = users ? users.filter(u => u.role === 'user' || !u.role).length : 0;

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("Users")}
                        breadcrumbItem={t("All Users")}
                    />

                    {/* ── Summary Stats ── */}
                    {!isAccessDenied && !loading && (
                        <Row className="mb-4">
                            {[
                                { label: 'Total Users',  value: totalUsers,   icon: 'mdi-account-group',   color: '#556ee6', bg: '#eef0fb' },
                                { label: 'Admins',       value: adminCount,   icon: 'mdi-shield-account',  color: '#f46a6a', bg: '#fff0f0' },
                                { label: 'Managers',     value: managerCount, icon: 'mdi-account-tie',     color: '#f1b44c', bg: '#fff8e6' },
                                { label: 'Regular Users',value: userCount,    icon: 'mdi-account-outline', color: '#34c38f', bg: '#e6f9f6' },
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
                                                    <i className="mdi mdi-account-group-outline me-2 text-primary"></i>
                                                    Company Users
                                                </h5>
                                                {!loading && (
                                                    <small className="text-muted">
                                                        {filteredUsers.length} of {totalUsers} {totalUsers === 1 ? 'user' : 'users'}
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
                                                        placeholder="Search by name, email, role…"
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
                                                <Link to="/user/add" className="btn btn-primary d-flex align-items-center gap-1" style={{ borderRadius: 8, whiteSpace: 'nowrap' }}>
                                                    <i className="mdi mdi-account-plus-outline font-size-16"></i>
                                                    Add User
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
                                            <p className="text-muted mt-3 mb-0">Loading users…</p>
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

                                    ) : filteredUsers && filteredUsers.length > 0 ? (
                                        <div className="d-flex flex-column gap-3">
                                            {filteredUsers.map((user, index) => {
                                                const rc = getRoleConfig(user.role);
                                                return (
                                                    <div
                                                        key={user.id || index}
                                                        className="rounded-3 border"
                                                        style={{ background: '#fff', overflow: 'hidden', transition: 'box-shadow 0.15s' }}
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
                                                                            {getInitials(user.name)}
                                                                        </div>
                                                                        <div style={{ minWidth: 0 }}>
                                                                            <div className="fw-semibold text-dark" style={{ fontSize: 14, lineHeight: 1.3 }}>
                                                                                {user.name || '—'}
                                                                            </div>
                                                                            <small className="text-muted">
                                                                                {user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN') : ''}
                                                                            </small>
                                                                        </div>
                                                                    </div>
                                                                </Col>

                                                                {/* Email */}
                                                                <Col xs={12} md={3}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</div>
                                                                    <div className="d-flex align-items-center gap-1" style={{ fontSize: 13 }}>
                                                                        <i className="mdi mdi-email-outline text-muted" style={{ fontSize: 14 }}></i>
                                                                        <span className="text-truncate" title={user.email} style={{ maxWidth: 200 }}>
                                                                            {user.email || '—'}
                                                                        </span>
                                                                    </div>
                                                                </Col>

                                                                {/* Role */}
                                                                <Col xs={6} md={2}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Role</div>
                                                                    <span className="badge rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1"
                                                                        style={{ background: rc.bg, color: rc.color, fontWeight: 600, fontSize: 12 }}>
                                                                        <i className={`mdi ${rc.icon}`} style={{ fontSize: 13 }}></i>
                                                                        {rc.label}
                                                                    </span>
                                                                </Col>

                                                                {/* Entities */}
                                                                <Col xs={6} md={2}>
                                                                    <div className="text-muted mb-1" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Entities</div>
                                                                    {user.associated_entities_details && user.associated_entities_details.length > 0 ? (
                                                                        <div className="d-flex flex-wrap gap-1">
                                                                            {user.associated_entities_details.slice(0, 2).map((entity) => (
                                                                                <span key={entity.id}
                                                                                    className="badge rounded-pill px-2 py-1"
                                                                                    style={{ background: '#e6f9f6', color: '#34c38f', fontSize: 11 }}
                                                                                    title={entity.entity_name}>
                                                                                    {entity.entity_name}
                                                                                </span>
                                                                            ))}
                                                                            {user.associated_entities_details.length > 2 && (
                                                                                <span className="badge rounded-pill px-2 py-1"
                                                                                    style={{ background: '#f0f0f0', color: '#74788d', fontSize: 11 }}>
                                                                                    +{user.associated_entities_details.length - 2}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-muted" style={{ fontSize: 12 }}>—</span>
                                                                    )}
                                                                </Col>

                                                                {/* Actions */}
                                                                <Col xs={12} md={2} className="text-md-end">
                                                                    <div className="d-flex gap-1 justify-content-md-end justify-content-start flex-wrap">
                                                                        <button
                                                                            className="btn btn-sm"
                                                                            style={{ background: '#eef0fb', color: '#556ee6', border: 'none', borderRadius: 6 }}
                                                                            onClick={() => handleEditClick(user)}
                                                                            title="Edit User"
                                                                        >
                                                                            <i className="mdi mdi-pencil font-size-14"></i>
                                                                        </button>
                                                                        <button
                                                                            className="btn btn-sm"
                                                                            style={{ background: '#fff0f0', color: '#f46a6a', border: 'none', borderRadius: 6 }}
                                                                            onClick={() => handleDeleteClick(user)}
                                                                            title="Delete User"
                                                                        >
                                                                            <i className="mdi mdi-delete font-size-14"></i>
                                                                        </button>
                                                                    </div>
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
                                                {searchTerm ? `No users match "${searchTerm}"` : 'No users yet'}
                                            </h6>
                                            <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                                                {searchTerm ? 'Try a different search term.' : 'Get started by adding your first user.'}
                                            </p>
                                            {!searchTerm && (
                                                <Link to="/user/add" className="btn btn-primary btn-sm">
                                                    <i className="mdi mdi-plus me-1"></i> Add User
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

                {/* Edit User Modal */}
                <Modal isOpen={editModal} toggle={handleEditClose} size="lg" centered>
                    <ModalHeader toggle={handleEditClose} className="border-bottom pb-3">
                        <div className="d-flex align-items-center gap-2">
                            <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                                style={{ width: 36, height: 36, background: '#556ee6', fontSize: 13, flexShrink: 0 }}>
                                {selectedUser ? getInitials(selectedUser.name) : '??'}
                            </div>
                            <div>
                                <div className="fw-semibold" style={{ fontSize: 15 }}>Update User</div>
                                <small className="text-muted fw-normal">{selectedUser?.name || ''}</small>
                            </div>
                        </div>
                    </ModalHeader>
                    <Form onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                        return false;
                    }}>
                        <ModalBody>
                            {/* User Info Card */}
                            {selectedUser && (
                                <div className="rounded-2 p-3 mb-4 d-flex align-items-center justify-content-between flex-wrap gap-2"
                                    style={{ background: '#f8f9fa' }}>
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
                                            style={{ width: 38, height: 38, background: '#556ee6', fontSize: 13, flexShrink: 0 }}>
                                            {getInitials(selectedUser.name)}
                                        </div>
                                        <div>
                                            <div className="fw-semibold" style={{ fontSize: 13 }}>{selectedUser.name}</div>
                                            <div className="text-muted" style={{ fontSize: 12 }}>{selectedUser.email}</div>
                                        </div>
                                    </div>
                                    <div className="text-end">
                                        <div className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Member since</div>
                                        <div style={{ fontSize: 12 }}>
                                            {selectedUser.created_at
                                                ? new Date(selectedUser.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
                                                : '—'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Associated Entities Section */}
                            {selectedUser?.associated_entities_details && selectedUser.associated_entities_details.length > 0 && (
                                <div className="mb-4">
                                    <Label className="fw-medium mb-2">
                                        <i className="mdi mdi-office-building me-1 text-primary"></i>
                                        Current Associated Entities
                                    </Label>
                                    <div className="border rounded p-3 bg-light">
                                        <div className="d-flex flex-wrap gap-2">
                                            {selectedUser.associated_entities_details.map((entity) => (
                                                <span 
                                                    key={entity.id} 
                                                    className="badge bg-info font-size-12 px-3 py-2"
                                                >
                                                    <i className="mdi mdi-domain me-1"></i>
                                                    {entity.entity_name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Entity Association Section */}
                            <div className="mb-4">
                                <Label className="fw-medium mb-2">
                                    <i className="mdi mdi-domain me-1 text-danger"></i>
                                    Update Associated Entities <span className="text-danger">*</span>
                                </Label>
                                <Select
                                    isMulti
                                    options={entityOptions}
                                    value={entityOptions.filter(option => 
                                        validation.values.associated_entities.includes(option.value)
                                    )}
                                    onChange={(selectedOptions) => {
                                        const ids = selectedOptions ? selectedOptions.map(opt => opt.value) : [];
                                        validation.setFieldValue("associated_entities", ids);
                                    }}
                                    onBlur={() => validation.setFieldTouched("associated_entities", true)}
                                    isLoading={entitiesLoading}
                                    placeholder="Select entities to associate..."
                                    styles={{
                                        control: (base, state) => ({
                                            ...base,
                                            borderColor: validation.touched.associated_entities && validation.errors.associated_entities 
                                                ? '#f46a6a' 
                                                : state.isFocused ? '#556ee6' : '#ced4da',
                                            boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                            '&:hover': { borderColor: '#556ee6' }
                                        }),
                                        menu: (base) => ({ ...base, zIndex: 9999 }),
                                        menuPortal: (base) => ({ ...base, zIndex: 9999 })
                                    }}
                                    menuPortalTarget={document.body}
                                />
                                {validation.touched.associated_entities && validation.errors.associated_entities ? (
                                    <div className="text-danger mt-2 font-size-12">
                                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                                        {validation.errors.associated_entities}
                                    </div>
                                ) : null}
                                <div className="text-muted small mt-2">
                                    <i className="mdi mdi-information-outline me-1"></i>
                                    Select one or more entities this user should have access to
                                </div>
                            </div>

                            {/* Edit Form */}
                            <Row>
                                <Col md={12}>
                                    <div className="mb-3">
                                        <Label>Full Name <span className="text-danger">*</span></Label>
                                        <Input
                                            type="text"
                                            name="name"
                                            placeholder="Enter full name"
                                            value={validation.values.name}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.name && validation.errors.name ? true : false}
                                        />
                                        {validation.touched.name && validation.errors.name ? (
                                            <div className="invalid-feedback">{validation.errors.name}</div>
                                        ) : null}
                                    </div>
                                </Col>
                            </Row>
                            <Row>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Email <span className="text-danger">*</span></Label>
                                        <Input
                                            type="email"
                                            name="email"
                                            placeholder="Enter email"
                                            value={validation.values.email}
                                            onChange={validation.handleChange}
                                            onBlur={validation.handleBlur}
                                            invalid={validation.touched.email && validation.errors.email ? true : false}
                                        />
                                        {validation.touched.email && validation.errors.email ? (
                                            <div className="invalid-feedback">{validation.errors.email}</div>
                                        ) : null}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="mb-3">
                                        <Label>Role <span className="text-danger">*</span></Label>
                                        <Select
                                            key={`role-${selectedUser?.id}-${validation.values.role}`}
                                            options={roleOptions}
                                            value={roleOptions.find(opt => opt.value === validation.values.role) || null}
                                            onChange={(opt) => validation.setFieldValue('role', opt ? opt.value : '')}
                                            onBlur={() => validation.setFieldTouched('role', true)}
                                            placeholder="Select role"
                                            isClearable={false}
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
                                        {validation.touched.role && validation.errors.role ? (
                                            <div className="text-danger mt-1 font-size-12">{validation.errors.role}</div>
                                        ) : null}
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
                                Update User
                            </Button>
                        </ModalFooter>
                    </Form>
                </Modal>
            </React.Fragment>
        </div>
    );
};

export default AllUser;
