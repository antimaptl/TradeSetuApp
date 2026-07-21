import React, { useEffect, useMemo, useState } from 'react';
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, Input, Label, FormFeedback } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createSelector } from 'reselect';
import Select from 'react-select';

// Components
import Breadcrumb from 'components/Common/Breadcrumb';
import TableContainer from 'components/Common/TableContainer';
import DeleteModal from 'components/Common/DeleteModal';

// Actions
import { getAllUserCommodities, deleteUserCommodity, updateUserCommodity, clearCommodityState, getGenericCommodityList } from '../../store/actions';

const AllCommodity = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [deleteModal, setDeleteModal] = useState(false);
    const [commodityToDelete, setCommodityToDelete] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editModal, setEditModal] = useState(false);
    const [commodityToEdit, setCommodityToEdit] = useState(null);
    const [editFormData, setEditFormData] = useState({
        category_name: '',
        subcategory_name: '',
        variety_name: ''
    });
    const [editFormErrors, setEditFormErrors] = useState({});

    // Fetch commodities on component mount and clear add commodity state
    useEffect(() => {
        dispatch(clearCommodityState());
        dispatch(getAllUserCommodities());
        dispatch(getGenericCommodityList());
    }, [dispatch]);

    // Select all commodities from Redux store
    const AllCommoditiesProperties = createSelector(
        (state) => state.AllCommodities,
        (allCommodities) => ({
            commodities: allCommodities.commodities,
            loading: allCommodities.loading,
            error: allCommodities.error,
        })
    );

    const { commodities, loading, error } = useSelector(AllCommoditiesProperties);

    // Select generic commodities for dropdown
    const GenericCommodityProperties = createSelector(
        (state) => state.Commodity,
        (commodity) => ({
            genericCommodities: commodity.genericCommodities || [],
        })
    );

    const { genericCommodities } = useSelector(GenericCommodityProperties);

    // Convert generic commodities to dropdown options
    const commodityOptions = useMemo(() => {
        return genericCommodities.map(item => ({
            value: item.commodity_name || item.name || item.commodity,
            label: item.commodity_name || item.name || item.commodity
        }));
    }, [genericCommodities]);

    // Flatten the nested hierarchy structure for the table
    const flattenedCommodities = useMemo(() => {
        if (!commodities || !commodities.hierarchy) return [];
        
        const flattened = [];
        commodities.hierarchy.forEach(category => {
            category.subcategories?.forEach(subcategory => {
                subcategory.varieties?.forEach(variety => {
                    const latestBrokerage = variety.brokerageRates?.[0] || {};
                    flattened.push({
                        id: variety.id,
                        category_id: category.id,
                        subcategory_id: subcategory.id,
                        category_name: category.category_name,
                        subcategory_name: subcategory.subcategory_name,
                        variety_name: variety.variety_name,
                        brokerage_amount: latestBrokerage.brokerage_amount || '',
                        unit: latestBrokerage.unit || '',
                        effective_date: latestBrokerage.effective_date || '',
                        is_active: category.is_active,
                        company_id: category.company_id,
                        created_at: variety.created_at || category.created_at,
                        updated_at: variety.updated_at || category.updated_at,
                    });
                });
            });
        });
        return flattened;
    }, [commodities]);

    // Filter commodities based on search term
    const filteredCommodities = useMemo(() => {
        if (!searchTerm) return flattenedCommodities;
        
        const lowerSearch = searchTerm.toLowerCase();
        return flattenedCommodities.filter(commodity => 
            (commodity.category_name && commodity.category_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.subcategory_name && commodity.subcategory_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.variety_name && commodity.variety_name.toLowerCase().includes(lowerSearch)) ||
            (commodity.unit && commodity.unit.toLowerCase().includes(lowerSearch))
        );
    }, [flattenedCommodities, searchTerm]);

    // Check if error is access/permission related
    const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
    const isAccessDenied = error && errorMessage && (
        errorMessage.toLowerCase().includes('access') ||
        errorMessage.toLowerCase().includes('denied') ||
        errorMessage.toLowerCase().includes('permission') ||
        errorMessage.toLowerCase().includes('forbidden') ||
        errorMessage.toLowerCase().includes('unauthorized')
    );

    // Handle delete click
    const handleDeleteClick = (commodity) => {
        setCommodityToDelete(commodity);
        setDeleteModal(true);
    };

    // Confirm delete
    const handleDeleteConfirm = () => {
        if (commodityToDelete) {
            const commodityId = commodityToDelete.id;
            if (commodityId) {
                dispatch(deleteUserCommodity(commodityId));
            } else {
                console.error("Commodity ID not found:", commodityToDelete);
            }
            setDeleteModal(false);
            setCommodityToDelete(null);
        }
    };

    // Close delete modal
    const handleDeleteClose = () => {
        setDeleteModal(false);
        setCommodityToDelete(null);
    };

    // Handle edit click
    const handleEditClick = (commodity) => {
        setCommodityToEdit(commodity);
        setEditFormData({
            category_name: commodity.category_name || '',
            subcategory_name: commodity.subcategory_name || '',
            variety_name: commodity.variety_name || ''
        });
        setEditFormErrors({});
        setEditModal(true);
    };

    // Handle edit form input change
    const handleEditInputChange = (e) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for this field
        if (editFormErrors[name]) {
            setEditFormErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Validate edit form
    const validateEditForm = () => {
        const errors = {};
        if (!editFormData.category_name?.trim()) {
            errors.category_name = 'Commodity name is required';
        }
        if (!editFormData.subcategory_name?.trim()) {
            errors.subcategory_name = 'Sub-category is required';
        }
        if (!editFormData.variety_name?.trim()) {
            errors.variety_name = 'Variety is required';
        }
        return errors;
    };

    // Confirm edit
    const handleEditConfirm = () => {
        const errors = validateEditForm();
        if (Object.keys(errors).length > 0) {
            setEditFormErrors(errors);
            return;
        }

        if (commodityToEdit) {
            // Pass all IDs so saga can determine which endpoint to use
            dispatch(updateUserCommodity({
                id: commodityToEdit.id, // variety_id
                category_id: commodityToEdit.category_id,
                subcategory_id: commodityToEdit.subcategory_id,
                category_name: editFormData.category_name.trim(),
                subcategory_name: editFormData.subcategory_name.trim(),
                variety_name: editFormData.variety_name.trim()
            }));
            setEditModal(false);
            setCommodityToEdit(null);
            setEditFormData({ category_name: '', subcategory_name: '', variety_name: '' });
            setEditFormErrors({});
            
            // Refresh the list after a short delay
            setTimeout(() => {
                dispatch(getAllUserCommodities());
            }, 500);
        }
    };

    // Close edit modal
    const handleEditClose = () => {
        setEditModal(false);
        setCommodityToEdit(null);
        setEditFormData({ category_name: '', subcategory_name: '', variety_name: '' });
        setEditFormErrors({});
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
                    return <span>{cell.row.index + 1}</span>;
                },
            },
            {
                header: 'Commodity Name',
                accessorKey: 'category_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Sub-Category',
                accessorKey: 'subcategory_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Variety',
                accessorKey: 'variety_name',
                enableColumnFilter: false,
                enableSorting: true,
            },
            {
                header: 'Per Unit',
                accessorKey: 'unit',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    return cell.getValue() || '-';
                },
            },
            {
                header: 'Created At',
                accessorKey: 'created_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = cell.getValue();
                    return date ? new Date(date).toLocaleDateString() : '-';
                },
            },
            {
                header: 'Updated At',
                accessorKey: 'updated_at',
                enableColumnFilter: false,
                enableSorting: true,
                cell: (cell) => {
                    const date = cell.getValue();
                    return date ? new Date(date).toLocaleDateString() : '-';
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
                                color="primary"
                                size="sm"
                                onClick={() => handleEditClick(cell.row.original)}
                            >
                                <i className="mdi mdi-pencil"></i> Edit
                            </Button>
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

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb
                        title={t("All Commodities")}
                        breadcrumbItem={t("All Commodities Page")}
                    />

                    <Row>
                        <Col lg={12}>
                            <Card>
                                <CardBody>
                                    {!isAccessDenied && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h4 className="card-title">Commodities List</h4>
                                                <Link to="/commodity/add" className="btn btn-primary">
                                                    <i className="mdi mdi-plus me-1"></i> Add Commodity
                                                </Link>
                                            </div>
                                            <div className="mb-3">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Search commodities by name, sub-category, variety..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {loading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="sr-only">Loading...</span>
                                            </div>
                                        </div>
                                    ) : isAccessDenied ? (
                                        <div className="text-center py-5">
                                            <div className="avatar-lg mx-auto mb-4">
                                                <div className="avatar-title bg-danger-subtle text-danger display-4 rounded-circle">
                                                    <i className="mdi mdi-lock-outline"></i>
                                                </div>
                                            </div>
                                            <h4 className="mb-3">Access Denied</h4>
                                            <p className="text-muted mb-4">
                                                You don't have permission to access this page. Please contact your administrator.
                                            </p>
                                            <Link to="/dashboard" className="btn btn-primary">
                                                <i className="mdi mdi-home me-1"></i> Go to Dashboard
                                            </Link>
                                        </div>
                                    ) : error ? (
                                        <div className="alert alert-danger" role="alert">
                                            <i className="mdi mdi-alert-circle-outline me-2"></i>
                                            {errorMessage}
                                        </div>
                                    ) : filteredCommodities && filteredCommodities.length > 0 ? (
                                        <div>
                                            {filteredCommodities.map((commodity, index) => (
                                                <Card key={commodity.id || index} className="mb-3 border shadow-sm">
                                                    <CardBody className="p-3">
                                                        <Row className="align-items-center">
                                                            {/* Commodity Badge */}
                                                            <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="avatar-sm bg-warning rounded d-flex align-items-center justify-content-center me-2">
                                                                        <i className="mdi mdi-package-variant text-white font-size-20"></i>
                                                                    </div>
                                                                    <div>
                                                                        <div className="text-muted small mb-1"><strong>Commodity</strong></div>
                                                                        <h6 className="mb-0 font-size-14">{commodity.category_name || 'N/A'}</h6>
                                                                    </div>
                                                                </div>
                                                            </Col>

                                                            {/* Sub-Category */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Sub-Category</strong></div>
                                                                <div className="font-weight-medium font-size-13">{commodity.subcategory_name || 'N/A'}</div>
                                                            </Col>

                                                            {/* Variety */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Variety</strong></div>
                                                                <div className="font-weight-medium font-size-13">{commodity.variety_name || 'N/A'}</div>
                                                            </Col>

                                                            {/* Created At */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Created At</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    {commodity.created_at ? new Date(commodity.created_at).toLocaleDateString('en-IN', { 
                                                                        year: 'numeric', 
                                                                        month: 'short', 
                                                                        day: 'numeric' 
                                                                    }) : '-'}
                                                                </div>
                                                            </Col>

                                                            {/* Updated At */}
                                                            <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                                <div className="text-muted small mb-1"><strong>Updated At</strong></div>
                                                                <div className="font-weight-medium font-size-13">
                                                                    {commodity.updated_at ? new Date(commodity.updated_at).toLocaleDateString('en-IN', { 
                                                                        year: 'numeric', 
                                                                        month: 'short', 
                                                                        day: 'numeric' 
                                                                    }) : '-'}
                                                                </div>
                                                            </Col>

                                                            {/* Action Buttons */}
                                                            <Col xs={12} md={2} className="text-end">
                                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                                    <Button
                                                                        color="primary"
                                                                        size="sm"
                                                                        onClick={() => handleEditClick(commodity)}
                                                                        title="Edit"
                                                                    >
                                                                        <i className="mdi mdi-pencil"></i>
                                                                    </Button>
                                                                    <Button
                                                                        color="danger"
                                                                        size="sm"
                                                                        onClick={() => handleDeleteClick(commodity)}
                                                                        title="Delete"
                                                                    >
                                                                        <i className="mdi mdi-delete"></i>
                                                                    </Button>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </CardBody>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="alert alert-info" role="alert">
                                            <i className="mdi mdi-information-outline me-2"></i>
                                            No commodities found. Click "Add Commodity" to get started.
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

                {/* Edit Modal */}
                <Modal isOpen={editModal} toggle={handleEditClose} size="lg">
                    <ModalHeader toggle={handleEditClose}>
                        <i className="mdi mdi-pencil me-2"></i>
                        Edit Commodity
                    </ModalHeader>
                    <ModalBody>
                        <Form>
                            <Row>
                                <Col md={12} className="mb-3">
                                    <Label for="category_name">
                                        Commodity Name <span className="text-danger">*</span>
                                    </Label>
                                    <Select
                                        id="category_name"
                                        options={commodityOptions}
                                        value={commodityOptions.find(opt => opt.value === editFormData.category_name)}
                                        onChange={(selected) => {
                                            setEditFormData(prev => ({
                                                ...prev,
                                                category_name: selected ? selected.value : ''
                                            }));
                                            if (editFormErrors.category_name) {
                                                setEditFormErrors(prev => ({
                                                    ...prev,
                                                    category_name: ''
                                                }));
                                            }
                                        }}
                                        placeholder="Select commodity..."
                                        isClearable
                                        menuPortalTarget={document.body}
                                        styles={{
                                            control: (base, state) => ({
                                                ...base,
                                                borderColor: editFormErrors.category_name ? '#f46a6a' : (state.isFocused ? '#556ee6' : '#ced4da'),
                                                boxShadow: state.isFocused ? '0 0 0 0.15rem rgba(85,110,230,.25)' : 'none',
                                                '&:hover': {
                                                    borderColor: editFormErrors.category_name ? '#f46a6a' : '#556ee6'
                                                }
                                            }),
                                            menuPortal: (base) => ({
                                                ...base,
                                                zIndex: 9999
                                            }),
                                            menu: (base) => ({
                                                ...base,
                                                backgroundColor: '#ffffff',
                                                zIndex: 9999
                                            }),
                                            menuList: (base) => ({
                                                ...base,
                                                backgroundColor: '#ffffff'
                                            }),
                                            option: (base, state) => ({
                                                ...base,
                                                backgroundColor: state.isSelected ? '#556ee6' : state.isFocused ? '#f8f9fa' : '#ffffff',
                                                color: state.isSelected ? '#ffffff' : '#495057',
                                                cursor: 'pointer'
                                            })
                                        }}
                                    />
                                    {editFormErrors.category_name && (
                                        <div className="text-danger mt-1" style={{ fontSize: '0.875rem' }}>
                                            {editFormErrors.category_name}
                                        </div>
                                    )}
                                </Col>
                                <Col md={6} className="mb-3">
                                    <Label for="subcategory_name">
                                        Sub-Category <span className="text-danger">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="subcategory_name"
                                        name="subcategory_name"
                                        value={editFormData.subcategory_name}
                                        onChange={handleEditInputChange}
                                        invalid={!!editFormErrors.subcategory_name}
                                        placeholder="Enter sub-category"
                                    />
                                    {editFormErrors.subcategory_name && (
                                        <FormFeedback>{editFormErrors.subcategory_name}</FormFeedback>
                                    )}
                                </Col>
                                <Col md={6} className="mb-3">
                                    <Label for="variety_name">
                                        Jins / Variety <span className="text-danger">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="variety_name"
                                        name="variety_name"
                                        value={editFormData.variety_name}
                                        onChange={handleEditInputChange}
                                        invalid={!!editFormErrors.variety_name}
                                        placeholder="Enter jins or variety"
                                    />
                                    {editFormErrors.variety_name && (
                                        <FormFeedback>{editFormErrors.variety_name}</FormFeedback>
                                    )}
                                </Col>
                            </Row>
                        </Form>
                    </ModalBody>
                    <ModalFooter>
                        <Button color="light" onClick={handleEditClose}>
                            <i className="mdi mdi-close me-1"></i>
                            Cancel
                        </Button>
                        <Button color="primary" onClick={handleEditConfirm}>
                            <i className="mdi mdi-check me-1"></i>
                            Update
                        </Button>
                    </ModalFooter>
                </Modal>
            </React.Fragment>
        </div>
    );
};

export default AllCommodity;
