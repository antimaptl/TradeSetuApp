import React, { useEffect } from "react";
import Breadcrumb from "components/Common/Breadcrumb"
import {
  Card,
  CardBody,
  CardTitle,
  Col,
  Container,
  Form,
  Label,
  Row,
  Alert,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Select from "react-select"
import InputMask from "react-input-mask"

// action
import { addCompanyUser, clearUserState, apiError, getAllEntities } from "../../store/actions";
//redux
import { useSelector, useDispatch } from "react-redux";

import { Link, useNavigate } from "react-router-dom";
import { createSelector } from "reselect";

// Formik + Yup
import * as Yup from "yup"
import { useFormik } from "formik"

const AddUser = () => {
  const { t } = useTranslation()

  // --------------------
  // Select Options
  // --------------------
  const roleOptions = [
    { value: "Admin", label: "Admin" },
    { value: "User", label: "User" },
    { value: "Manager", label: "Manager" },
    { value: "HR", label: "Power" },
    { value: "HR", label: "HR" }
  ]

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // State for validation modal
  const [showValidationModal, setShowValidationModal] = React.useState(false);

  // Fetch entities on mount and clear state
  useEffect(() => {
    dispatch(getAllEntities());
    dispatch(clearUserState());
  }, [dispatch]);

  // --------------------------
  // Formik + Yup Validation
  // --------------------------
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      fullname: "",
      email: "",
      password: "",
      role: "",
      associated_entities: [],
    },

    validationSchema: Yup.object({
      fullname: Yup.string().required("Please enter fullname"),
      email: Yup.string()
        .email("Invalid email address")
        .required("Please enter email"),
      password: Yup.string().required("Please enter password"),
      role: Yup.string().required("Please select a role"),
      associated_entities: Yup.array().min(1, "Please select at least one entity"),
    }),

    onSubmit: (values) => {
      // Transform fullname to name for API
      const userData = {
        name: values.fullname,
        email: values.email,
        password: values.password,
        role: values.role,
        associated_entities: values.associated_entities
      };
      dispatch(addCompanyUser(userData));
    }
  })

  
  const CompanyUserProperties = createSelector(
    (state) => state.CompanyUser,
    (companyUser) => ({
      user: companyUser.user,
      addCompanyUserError: companyUser.addCompanyUserError,
      success: companyUser.success,
      loading: companyUser.loading,
    })
  );

  const {
    user,
    addCompanyUserError, 
    success,
    loading
  } = useSelector(CompanyUserProperties);

  // Select entities from store
  const AllEntitiesProperties = createSelector(
    (state) => state.AllEntities,
    (allEntities) => ({
      entities: allEntities.entities,
      entitiesLoading: allEntities.loading,
      entitiesError: allEntities.error,
    })
  );

  const { entities, entitiesLoading, entitiesError } = useSelector(AllEntitiesProperties);

  // Track when initial load completes
  // Validation check for prerequisites - only show modal when entities have truly loaded and are empty
  React.useEffect(() => {
    if (!entitiesLoading && !entitiesError && Array.isArray(entities) && entities.length === 0) {
      setShowValidationModal(true);
    }
  }, [entities, entitiesLoading, entitiesError]);

  // Convert entities to react-select options
  const entityOptions = (entities || []).map(entity => ({
    value: entity.id,
    label: entity.entity_name
  }));

  useEffect(() => {
    dispatch(apiError(""));
  }, []);

  useEffect(() => {
    success && setTimeout(() => navigate("/user/all"), 2000)
  }, [success])

  
  return (
    <div className="page-content">
     <React.Fragment>
      <Container fluid>
        <Breadcrumb title={t("Add User")} breadcrumbItem={t("Add User Page")} />

        <Row>
          <Col lg={12}>
            <Card className="border-0 shadow-lg">
              <div className="border-top border-primary border-3"></div>
              <CardBody className="p-4">
                {/* Header Section */}
                <div className="d-flex align-items-center mb-4">
                  <div className="flex-shrink-0">
                    <div className="avatar-sm bg-soft-primary rounded-circle d-flex align-items-center justify-content-center">
                      <i className="mdi mdi-account-plus text-primary font-size-20"></i>
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h5 className="mb-1 font-size-16 fw-semibold text-dark">Create New User</h5>
                    <p className="text-muted mb-0 font-size-13">Add a new user to your organization</p>
                  </div>
                </div>

                <Form
                  onSubmit={(e) => {
                    e.preventDefault()
                    validation.handleSubmit()
                    return false
                  }}
                >
                {user && user ? (
                        <Alert color="success" className="border-0 mb-4">
                          <div className="d-flex align-items-center">
                            <i className="mdi mdi-check-circle me-2 font-size-18"></i>
                            <span className="font-size-13">Added User Successfully</span>
                          </div>
                        </Alert>
                      ) : null}

                      {addCompanyUserError && addCompanyUserError ? (
                        <Alert color="danger" className="border-0 mb-4">
                          <div className="d-flex align-items-center">
                            <i className="mdi mdi-alert-circle me-2 font-size-18"></i>
                            <span className="font-size-13">{addCompanyUserError}</span>
                          </div>
                        </Alert>
                      ) : null}
                      
                  {/* User Information Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-account-circle me-1"></i>
                      User Information
                    </h6>
                    <Row className="g-3">
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-account text-primary me-1"></i>
                            Full Name <span className="text-danger">*</span>
                          </Label>

                          <InputMask
                            type="text"
                            name="fullname"
                            className="form-control"
                            placeholder="Enter full name"
                            value={validation.values.fullname}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.fullname && validation.errors.fullname ? '#f46a6a' : '#ced4da'
                            }}
                          />

                          {validation.touched.fullname && validation.errors.fullname ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.fullname}
                            </div>
                          ) : null}
                        </div>
                      </Col>

                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-email text-info me-1"></i>
                            Email <span className="text-danger">*</span>
                          </Label>

                          <InputMask
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter email address"
                            value={validation.values.email}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.email && validation.errors.email ? '#f46a6a' : '#ced4da'
                            }}
                          />

                          {validation.touched.email && validation.errors.email ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.email}
                            </div>
                          ) : null}
                        </div>
                      </Col>

                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-lock text-warning me-1"></i>
                            Password <span className="text-danger">*</span>
                          </Label>

                          <InputMask
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Enter password"
                            value={validation.values.password}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.password && validation.errors.password ? '#f46a6a' : '#ced4da'
                            }}
                          />

                          {validation.touched.password && validation.errors.password ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.password}
                            </div>
                          ) : null}
                        </div>
                      </Col>

                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-shield-account text-success me-1"></i>
                            Role <span className="text-danger">*</span>
                          </Label>

                          <Select
                            options={roleOptions}
                            value={roleOptions.find(option => option.value === validation.values.role)}
                            onChange={(val) => validation.setFieldValue("role", val.value)}
                            onBlur={() => validation.setFieldTouched("role", true)}
                            placeholder="Select role..."
                            styles={{
                              control: (base, state) => ({
                                ...base,
                                borderColor: state.isFocused ? '#556ee6' : '#ced4da',
                                boxShadow: state.isFocused ? '0 0 0 0.15rem rgba(85,110,230,.25)' : 'none',
                                '&:hover': {
                                  borderColor: '#556ee6'
                                }
                              })
                            }}
                          />

                          {validation.touched.role && validation.errors.role ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.role}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Entity Association Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-domain me-1"></i>
                      Entity Association
                    </h6>
                    <Row className="g-3">
                      <Col lg={12}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-office-building text-danger me-1"></i>
                            Associated Entities <span className="text-danger">*</span>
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
                                borderColor: state.isFocused ? '#556ee6' : '#ced4da',
                                boxShadow: state.isFocused ? '0 0 0 0.15rem rgba(85,110,230,.25)' : 'none',
                                '&:hover': {
                                  borderColor: '#556ee6'
                                }
                              })
                            }}
                          />

                          {validation.touched.associated_entities && validation.errors.associated_entities ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.associated_entities}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-end align-items-center gap-2 mt-4 pt-3 border-top">
                    <button
                      className="btn btn-light btn-rounded waves-effect waves-light"
                      type="button"
                      onClick={() => navigate("/user/all")}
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
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="mdi mdi-check me-2"></i>
                          Submit
                        </>
                      )}
                    </button>
                  </div>
                </Form>

              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Validation Modal */}
      <Modal isOpen={showValidationModal} toggle={() => {}} size="lg" centered backdrop="static">
        <ModalHeader className="bg-danger text-white">
          <i className="mdi mdi-alert-circle me-2"></i>
          Prerequisite Required
        </ModalHeader>
        <ModalBody className="p-4">
          <div className="alert alert-warning border-0 mb-4" role="alert">
            <div className="d-flex align-items-center">
              <i className="mdi mdi-information-outline font-size-20 me-2"></i>
              <div>
                <strong>Before adding a user, please ensure the following:</strong>
              </div>
            </div>
          </div>
          
          <div className="card border-start border-danger border-3 mb-3 shadow-sm">
            <div className="card-body p-3">
              <div className="d-flex align-items-start">
                <div className="flex-shrink-0 me-3">
                  <div className="avatar-sm rounded-circle bg-danger bg-soft d-flex align-items-center justify-content-center">
                    <i className="mdi mdi-office-building text-danger font-size-20"></i>
                  </div>
                </div>
                <div className="flex-grow-1">
                  <h6 className="mb-2 text-danger">No Entities Found</h6>
                  <p className="text-muted mb-3">
                    You need at least one entity/firm to associate with the user. Users must be linked to entities for proper access control and organization.
                  </p>
                  <Link 
                    to="/entity/add" 
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => setShowValidationModal(false)}
                  >
                    <i className="mdi mdi-arrow-right me-1"></i>
                    Go to Add Entity
                  </Link>
                </div>
              </div>
            </div>
          </div>
          
          <div className="alert alert-info border-0 mt-4 mb-0" role="alert">
            <div className="d-flex align-items-center">
              <i className="mdi mdi-lightbulb-outline font-size-18 me-2"></i>
              <small><strong>Tip:</strong> Create at least one entity before adding users to ensure proper access management.</small>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => navigate("/user/all")}>
            <i className="mdi mdi-arrow-left me-1"></i>
            Back to Users
          </Button>
          <Link to="/entity/add" className="btn btn-danger" onClick={() => setShowValidationModal(false)}>
            <i className="mdi mdi-plus me-1"></i>
            Add Entity
          </Link>
        </ModalFooter>
      </Modal>
     </React.Fragment>
    </div>
  )
}

export default AddUser