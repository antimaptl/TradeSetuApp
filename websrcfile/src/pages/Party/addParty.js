import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, CardBody, CardTitle, Button, Input, Alert, Badge, Modal, ModalHeader, ModalBody } from "reactstrap";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useFormik } from "formik";
import * as Yup from "yup";
import Breadcrumb from "components/Common/Breadcrumb";

import { getPartySearch, addParty, clearPartyState } from "../../store/actions";

// Utility functions to mask sensitive data
const maskGSTNumber = (gst) => {
    if (!gst || gst === "N/A" || gst.length < 5) return gst;
    const middle = gst.substring(2, gst.length - 3);
    const firstMask = '*'.repeat(2);
    const lastMask = '*'.repeat(3);
    return `${firstMask}${middle}${lastMask}`;
};

const maskMobileNumber = (mobile) => {
    if (!mobile || mobile === "N/A" || mobile.length < 10) return mobile;
    const last2 = mobile.substring(mobile.length - 2);
    const masked = '*'.repeat(8);
    return `${masked}${last2}`;
};

const AddParty = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const [query, setQuery] = useState("");
    const [selectedPartyId, setSelectedPartyId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showSuccessMsg, setShowSuccessMsg] = useState(false);
    const [showErrorMsg, setShowErrorMsg] = useState(false);

    useEffect(() => {
        // Clear any previous state on mount
        dispatch(clearPartyState());
        // Also clear when unmounting so search results don't persist
        return () => {
            dispatch(clearPartyState());
        };
    }, [dispatch]);

    const PartyProperties = createSelector(
        (state) => state.Party,
        (party) => ({
            searchResults: party.searchResults,
            loading: party.loading,
            error: party.error,
            addError: party.addError,
            success: party.success,
            addedParty: party.addedParty,
        })
    );

    const { searchResults, loading, error, addError, success } = useSelector(PartyProperties);

    // Sync Redux success/error with local state for display control
    useEffect(() => {
        if (success) {
            setShowSuccessMsg(true);
        }
    }, [success]);

    useEffect(() => {
        if (addError) {
            setShowErrorMsg(true);
        }
    }, [addError]);

    const formik = useFormik({
        initialValues: {
            party_name: "",
            pan_number: "",
            gst_number: "",
            mobile: "",
            entity_id: "",
        },
        validationSchema: Yup.object({
            party_name: Yup.string().required("Please enter party name"),
            pan_number: Yup.string().required("Please enter PAN number"),
            gst_number: Yup.string(),
            mobile: Yup.string(),
            entity_id: Yup.string(),
        }),
        onSubmit: (values) => {
            // Send all form values including entity_id
            dispatch(addParty(values));
        },
    });

    // Search handler
    const handleSearch = () => {
        if (!query || query.trim().length === 0) return;
        // Clear any previous success/error messages before searching
        dispatch(clearPartyState());
        dispatch(getPartySearch(query.trim()));
    };

    // When user selects a result, populate the form (try several possible field names)
    const handleSelect = (item) => {
        const name = item.entity_name || item.entry_name || item.entryName || item.party_name || item.name || item.company_name || item.display_name || "";
        const pan = item.pan_number || item.pan || item.panNo || item.pan_no || "";
        const gst = item.gst_number || item.gstin || item.gst || "";
        const mobile = item.mobile || item.phone || item.contact || "";
        // set selected party id if present in the item
        const id = item.id || item.entity_id || item.party_id || null;
        setSelectedPartyId(id);

        formik.setFieldValue('party_name', name);
        formik.setFieldValue('pan_number', pan);
        formik.setFieldValue('gst_number', gst);
        formik.setFieldValue('mobile', mobile);
        formik.setFieldValue('entity_id', id || "");
        
        // Open the modal
        setIsModalOpen(true);
    };

    const handleClearSelection = () => {
        setSelectedPartyId(null);
        // reset form to initial values
        formik.resetForm();
        // keep search input and results intact per user preference
    };

    const handleClearResults = () => {
        dispatch(clearPartyState());
        setQuery("");
        setSelectedPartyId(null);
        formik.resetForm();
    };

    const toggleModal = () => {
        if (isModalOpen) {
            // Clear selection and local message flags when closing modal
            handleClearSelection();
            setShowSuccessMsg(false);
            setShowErrorMsg(false);
        }
        setIsModalOpen(!isModalOpen);
    };

    return (
        <div className="page-content">
            <React.Fragment>
                <Container fluid>
                    <Breadcrumb title={t("Add Party")} breadcrumbItem={t("Add Party Page")} />

                    <Row>
                        <Col lg={12}>
                            {/* Search Party Card */}
                            <Card className="border-0 shadow-lg mb-4">
                                <div className="border-top border-info border-3"></div>
                                <CardBody className="p-4">
                                    {/* Header Section */}
                                    <div className="d-flex align-items-center mb-4">
                                        <div className="flex-shrink-0">
                                            <div className="avatar-sm bg-soft-info rounded-circle d-flex align-items-center justify-content-center">
                                                <i className="mdi mdi-magnify text-info font-size-20"></i>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1 ms-3">
                                            <h5 className="mb-1 font-size-16 fw-semibold text-dark">Search Party to Add</h5>
                                            <p className="text-muted mb-0 font-size-13">Search Entity/Firm by Complete PAN Number only to add as party</p>
                                        </div>
                                    </div>

                                    <div className="bg-light rounded p-3 mb-3">
                                        <Row className="g-2 align-items-center">
                                            <Col lg={10}>
                                                <Input
                                                    placeholder="Enter PAN Number to search..."
                                                    value={query}
                                                    onChange={(e) => setQuery(e.target.value)}
                                                    className="form-control"
                                                />
                                            </Col>
                                            <Col lg={2}>
                                                <Button 
                                                    color="info" 
                                                    onClick={handleSearch} 
                                                    disabled={loading}
                                                    className="w-100 btn-rounded waves-effect waves-light"
                                                >
                                                    {loading ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                                            Searching...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="mdi mdi-magnify me-1"></i>
                                                            Search
                                                        </>
                                                    )}
                                                </Button>
                                            </Col>
                                        </Row>
                                    </div>

                                    {error && (
                                        <Alert color="danger" className="border-0">
                                            <div className="d-flex align-items-center">
                                                <i className="mdi mdi-alert-circle me-2 font-size-18"></i>
                                                <span className="font-size-13">{typeof error === 'string' ? error : (error?.message || JSON.stringify(error))}</span>
                                            </div>
                                        </Alert>
                                    )}

                                    {searchResults && searchResults.length > 0 ? (
                                        <div className="mt-3">
                                            <div className="mb-3 d-flex align-items-center justify-content-between">
                                                <h6 className="mb-0 font-size-14 text-muted">
                                                    <i className="mdi mdi-database-search me-1"></i>
                                                    Found {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
                                                </h6>
                                                <Button 
                                                    color="light" 
                                                    size="sm"
                                                    onClick={handleClearResults}
                                                    className="btn-rounded"
                                                >
                                                    <i className="mdi mdi-close-circle me-1"></i>
                                                    Clear Results
                                                </Button>
                                            </div>
                                            <Row className="g-3">
                                                {searchResults.map((item, index) => {
                                                    const name = item.entity_name || item.entry_name || item.entryName || item.party_name || item.name || item.company_name || item.display_name || "N/A";
                                                    const pan = item.pan_number || item.pan || item.panNo || item.pan_no || "N/A";
                                                    const gstRaw = item.gst_number || item.gstin || item.gst || "N/A";
                                                    const mobileRaw = item.mobile || item.phone || item.contact || "N/A";
                                                    const gst = maskGSTNumber(gstRaw);
                                                    const mobile = maskMobileNumber(mobileRaw);
                                                    const address = (item.address || '').replace(/^"|"$/g, '') || null;

                                                    return (
                                                        <Col lg={4} md={6} key={index}>
                                                            <Card 
                                                                className="border mb-0 h-100" 
                                                                style={{ 
                                                                    transition: 'all 0.2s ease',
                                                                    cursor: 'pointer',
                                                                    borderColor: '#e3e6f0'
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.borderColor = '#4A00E0';
                                                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(74, 0, 224, 0.15)';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.borderColor = '#e3e6f0';
                                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                                    e.currentTarget.style.boxShadow = 'none';
                                                                }}
                                                            >
                                                                <CardBody className="p-3">
                                                                    <div className="d-flex align-items-center mb-2 pb-2 border-bottom">
                                                                        <div 
                                                                            className="rounded-circle d-flex align-items-center justify-content-center me-2"
                                                                            style={{ 
                                                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                                                width: '32px',
                                                                                height: '32px',
                                                                                minWidth: '32px'
                                                                            }}
                                                                        >
                                                                            <i className="mdi mdi-account text-white font-size-16"></i>
                                                                        </div>
                                                                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                                            <h6 className="mb-0 font-size-13 fw-semibold text-dark text-truncate" title={name}>
                                                                                {name}
                                                                            </h6>
                                                                        </div>
                                                                    </div>

                                                                    <div className="mb-2">
                                                                        <div className="d-flex align-items-center mb-1">
                                                                            <i className="mdi mdi-card-account-details text-warning me-2 font-size-14"></i>
                                                                            <span className="font-size-11 text-muted me-2">PAN:</span>
                                                                            <span className="font-size-12 fw-medium text-dark">{pan}</span>
                                                                        </div>
                                                                        <div className="d-flex align-items-center mb-1">
                                                                            <i className="mdi mdi-file-document text-info me-2 font-size-14"></i>
                                                                            <span className="font-size-11 text-muted me-2">GST:</span>
                                                                            <span className="font-size-12 fw-medium text-dark text-truncate" title={gst}>{gst}</span>
                                                                        </div>
                                                                        <div className="d-flex align-items-center mb-1">
                                                                            <i className="mdi mdi-phone text-success me-2 font-size-14"></i>
                                                                            <span className="font-size-11 text-muted me-2">Mobile:</span>
                                                                            <span className="font-size-12 fw-medium text-dark">{mobile}</span>
                                                                        </div>
                                                                        {address && (
                                                                            <div className="d-flex align-items-start">
                                                                                <i className="mdi mdi-map-marker text-danger me-2 font-size-14 mt-1 flex-shrink-0"></i>
                                                                                <span className="font-size-11 text-muted me-2 flex-shrink-0">Address:</span>
                                                                                <span className="font-size-12 fw-medium text-dark" style={{ wordBreak: 'break-word' }}>{address}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <Button 
                                                                        color="primary" 
                                                                        size="sm" 
                                                                        className="w-100 mt-2"
                                                                        style={{ 
                                                                            fontSize: '0.75rem',
                                                                            padding: '0.35rem 0.75rem'
                                                                        }}
                                                                        onClick={() => handleSelect(item)}
                                                                    >
                                                                        <i className="mdi mdi-check-circle me-1"></i>
                                                                        Select
                                                                    </Button>
                                                                </CardBody>
                                                            </Card>
                                                        </Col>
                                                    );
                                                })}
                                            </Row>
                                        </div>
                                    ) : (
                                        !loading && query && (
                                            <div className="alert alert-info border-0 mb-0">
                                                <i className="mdi mdi-information-outline me-2"></i>
                                                No search results found
                                            </div>
                                        )
                                    )}
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>

                    {/* Add Party Modal */}
                    <Modal isOpen={isModalOpen} toggle={toggleModal} size="lg" centered>
                        <ModalHeader toggle={toggleModal} className="bg-primary text-white">
                            <i className="mdi mdi-account-plus me-2"></i>
                            Add Party
                        </ModalHeader>
                        <ModalBody className="p-4">
                            {selectedPartyId && (
                                <Alert color="info" className="border-0 mb-3">
                                    <div className="d-flex align-items-center">
                                        <i className="mdi mdi-check-circle me-2 font-size-18"></i>
                                        <span className="font-size-13">Selected party: <strong>{formik.values.party_name || 'Selected'}</strong></span>
                                    </div>
                                </Alert>
                            )}

                            {showSuccessMsg && success && (
                                <Alert color="success" className="border-0 mb-3">
                                    <div className="d-flex align-items-center">
                                        <i className="mdi mdi-check-circle me-2 font-size-18"></i>
                                        <span className="font-size-13">Party saved successfully.</span>
                                    </div>
                                </Alert>
                            )}
                            
                            {showErrorMsg && addError && (
                                <Alert color="danger" className="border-0 mb-3">
                                    <div className="d-flex align-items-center">
                                        <i className="mdi mdi-alert-circle me-2 font-size-18"></i>
                                        <span className="font-size-13">{addError}</span>
                                    </div>
                                </Alert>
                            )}

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    formik.handleSubmit();
                                }}
                            >
                                {/* Party Details Section */}
                                <div className="bg-light rounded p-3 mb-4">
                                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                                        <i className="mdi mdi-account-circle me-1"></i>
                                        Party Details
                                    </h6>
                                    <Row className="g-3">
                                        <Col lg={6}>
                                            <div className="form-group">
                                                <label className="font-size-13 fw-medium text-dark mb-2">
                                                    <i className="mdi mdi-account text-primary me-1"></i>
                                                    Party Name <span className="text-danger">*</span>
                                                </label>
                                                <Input
                                                    name="party_name"
                                                    placeholder="Enter party name"
                                                    value={formik.values.party_name}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    readOnly={!!selectedPartyId}
                                                    style={{
                                                        borderColor: formik.touched.party_name && formik.errors.party_name ? '#f46a6a' : '#ced4da',
                                                        backgroundColor: selectedPartyId ? '#f8f9fa' : 'white'
                                                    }}
                                                />
                                                {formik.touched.party_name && formik.errors.party_name ? (
                                                    <div className="text-danger mt-2 font-size-12">
                                                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                                                        {formik.errors.party_name}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </Col>

                                        <Col lg={6}>
                                            <div className="form-group">
                                                <label className="font-size-13 fw-medium text-dark mb-2">
                                                    <i className="mdi mdi-card-account-details text-warning me-1"></i>
                                                    PAN Number <span className="text-danger">*</span>
                                                </label>
                                                <Input
                                                    name="pan_number"
                                                    placeholder="Enter PAN number"
                                                    value={formik.values.pan_number}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    readOnly={!!selectedPartyId}
                                                    style={{
                                                        borderColor: formik.touched.pan_number && formik.errors.pan_number ? '#f46a6a' : '#ced4da',
                                                        backgroundColor: selectedPartyId ? '#f8f9fa' : 'white'
                                                    }}
                                                />
                                                {formik.touched.pan_number && formik.errors.pan_number ? (
                                                    <div className="text-danger mt-2 font-size-12">
                                                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                                                        {formik.errors.pan_number}
                                                    </div>
                                                ) : null}
                                            </div>
                                        </Col>
                                    </Row>
                                </div>

                                {/* Additional Information Section */}
                                <div className="bg-light rounded p-3 mb-4">
                                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                                        <i className="mdi mdi-information me-1"></i>
                                        Additional Information
                                    </h6>
                                    <Row className="g-3">
                                        <Col lg={6}>
                                            <div className="form-group">
                                                <label className="font-size-13 fw-medium text-dark mb-2">
                                                    <i className="mdi mdi-file-document text-info me-1"></i>
                                                    GST Number
                                                </label>
                                                <Input
                                                    name="gst_number"
                                                    placeholder="Enter GST number"
                                                    value={selectedPartyId ? maskGSTNumber(formik.values.gst_number) : formik.values.gst_number}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    readOnly={!!selectedPartyId}
                                                    style={{
                                                        backgroundColor: selectedPartyId ? '#f8f9fa' : 'white'
                                                    }}
                                                />
                                            </div>
                                        </Col>

                                        <Col lg={6}>
                                            <div className="form-group">
                                                <label className="font-size-13 fw-medium text-dark mb-2">
                                                    <i className="mdi mdi-phone text-success me-1"></i>
                                                    Mobile
                                                </label>
                                                <Input
                                                    name="mobile"
                                                    placeholder="Enter mobile number"
                                                    value={selectedPartyId ? maskMobileNumber(formik.values.mobile) : formik.values.mobile}
                                                    onChange={formik.handleChange}
                                                    onBlur={formik.handleBlur}
                                                    readOnly={!!selectedPartyId}
                                                    style={{
                                                        backgroundColor: selectedPartyId ? '#f8f9fa' : 'white'
                                                    }}
                                                />
                                            </div>
                                        </Col>
                                    </Row>
                                </div>

                                {/* Action Buttons */}
                                <div className="d-flex justify-content-end align-items-center gap-2 mt-4 pt-3 border-top">
                                    <button
                                        type="button"
                                        className="btn btn-light btn-rounded waves-effect waves-light"
                                        onClick={toggleModal}
                                        style={{ minWidth: '120px' }}
                                    >
                                        <i className="mdi mdi-close me-2"></i>
                                        Cancel
                                    </button>
                                    <button
                                        className="btn btn-primary btn-rounded waves-effect waves-light"
                                        type="submit"
                                        disabled={loading}
                                        style={{ minWidth: '120px' }}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                {selectedPartyId ? "Submitting..." : "Saving..."}
                                            </>
                                        ) : (
                                            <>
                                                <i className="mdi mdi-check me-2"></i>
                                                {selectedPartyId ? "Submit" : "Save"}
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </ModalBody>
                    </Modal>
                </Container>
            </React.Fragment>
        </div>
    );
};

export default AddParty;

