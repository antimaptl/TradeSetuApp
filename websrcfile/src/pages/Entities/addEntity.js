import Breadcrumb from "components/Common/Breadcrumb"
import React, { useEffect, useRef } from "react"
import {
  Card,
  CardBody,
  CardTitle,
  Col,
  Container,
  Form,
  Label,
  Row,
  FormFeedback,
  Input,
  Alert,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Select from "react-select"
import { useSelector, useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { createSelector } from "reselect"

// Formik + Yup
import * as Yup from "yup"
import { useFormik } from "formik"

// Actions
import { addEntity, clearEntityState } from "../../store/actions"

const AddEntity = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Clear entity state on component mount
  useEffect(() => {
    dispatch(clearEntityState())
  }, [])
  const previousSuccess = useRef(false)

  // --------------------
  // Select Options
  // --------------------
  const registerOptions = [
    { value: "Trader", label: "Trader" },
    { value: "Broker", label: "Broker" },
  ]

  const typeofentityOptions = [
    { value: 'proprietorship', label: 'Proprietorship' },
        { value: 'partnership', label: 'Partnership' },
        { value: 'private_limited', label: 'Private Limited' },
        { value: 'public_limited', label: 'Public Limited' },
        { value: 'llp', label: 'LLP' },
        { value: 'Undertaking', label: 'Undertaking' },
        { value: 'Government Department', label: 'Government Department' },
        { value: 'Public', label: 'Public' }
  ]

  // --------------------------
  // Validation Schema
  // --------------------------
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      register_type: "",
      gst_number: "",
      pan_number: "",
      entity_name: "",
      entity_type: "",
      address: "",
    },

    validationSchema: Yup.object({
      register_type: Yup.string().required("Please select Register"),
      pan_number: Yup.string()
        .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g., ABCDE1234F)')
        .required('PAN number is required'),
      gst_number: Yup.string()
        .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST format (e.g., 22ABCDE1234F1Z5)'),
      entity_name: Yup.string().required("Please enter Name Of The Entity/Firm"),
      entity_type: Yup.string().required("Please select Type of Entity/Firm"),
      address: Yup.string().required("Please enter Address"),
    }),

    onSubmit: values => {
      dispatch(addEntity(values))
    },
  })

  // Select add entity state from Redux store
  const AddEntityProperties = createSelector(
    (state) => state.AddEntity,
    (addEntity) => ({
      entity: addEntity.entity,
      addEntityError: addEntity.addEntityError,
      success: addEntity.success,
      loading: addEntity.loading,
    })
  )

  const { entity, addEntityError, success, loading } = useSelector(AddEntityProperties)

  // Redirect to all entities page on success
  useEffect(() => {
    if (success) {
      validation.resetForm()
      const timer = setTimeout(() => {
        navigate("/entity/all")
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [success])

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Add Entity")}
          breadcrumbItem={t("Add Entity Page")}
        />

        <Row>
          <Col lg={12}>
            <Card className="border-0 shadow-lg">
              <div className="border-top border-primary border-3"></div>
              <CardBody className="p-4">
                {/* Header Section */}
                <div className="d-flex align-items-center mb-4">
                  <div className="flex-shrink-0">
                    <div className="avatar-sm bg-soft-primary rounded-circle d-flex align-items-center justify-content-center">
                      <i className="mdi mdi-office-building text-primary font-size-20"></i>
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h5 className="mb-1 font-size-16 fw-semibold text-dark">Add New Entity</h5>
                    <p className="text-muted mb-0 font-size-13">Register a new entity to your organization</p>
                  </div>
                </div>

                <Form
                  onSubmit={e => {
                    e.preventDefault()
                    validation.handleSubmit()
                    return false
                  }}
                >
                  {success && (
                    <Alert color="success" className="border-0 mb-4">
                      <div className="d-flex align-items-center">
                        <i className="mdi mdi-check-circle me-2 font-size-18"></i>
                        <span className="font-size-13">Entity Added Successfully! Redirecting...</span>
                      </div>
                    </Alert>
                  )}

                  {addEntityError && (
                    <Alert color="danger" className="border-0 mb-4">
                      <div className="d-flex align-items-center">
                        <i className="mdi mdi-alert-circle me-2 font-size-18"></i>
                        <span className="font-size-13">{addEntityError}</span>
                      </div>
                    </Alert>
                  )}

                  {/* Registration Type Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-tag-multiple me-1"></i>
                      Registration Information
                    </h6>
                    <Row className="g-3">
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-account-check text-primary me-1"></i>
                            Register AS <span className="text-danger">*</span>
                          </Label>
                          <Select
                            options={registerOptions}
                            value={registerOptions.find(
                              option =>
                                option.value === validation.values.register_type
                            )}
                            onChange={val => {
                              validation.setFieldValue("register_type", val.value)
                              validation.setFieldTouched("register_type", true)
                            }}
                            onBlur={() => validation.setFieldTouched("register_type", true)}
                            placeholder="Select registration type..."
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
                          {validation.touched.register_type &&
                          validation.errors.register_type ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.register_type}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-file-document text-info me-1"></i>
                            GSTIN <span className="text-danger">*</span>
                          </Label>
                          <Input
                            type="text"
                            name="gst_number"
                            className="form-control"
                            placeholder="Enter GST Number"
                            value={validation.values.gst_number}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.gst_number && validation.errors.gst_number ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.gst_number && validation.errors.gst_number ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.gst_number}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Entity Details Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-domain me-1"></i>
                      Entity/Firm Details
                    </h6>
                    <Row className="g-3">
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-card-account-details text-warning me-1"></i>
                            PAN <span className="text-danger">*</span>
                          </Label>
                          <Input
                            type="text"
                            name="pan_number"
                            className="form-control"
                            placeholder="Enter PAN Number"
                            value={validation.values.pan_number}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.pan_number && validation.errors.pan_number ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.pan_number &&
                          validation.errors.pan_number ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.pan_number}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-office-building text-success me-1"></i>
                            Name Of the Entity/Firm <span className="text-danger">*</span>
                          </Label>
                          <Input
                            type="text"
                            name="entity_name"
                            className="form-control"
                            placeholder="Enter Entity Name"
                            value={validation.values.entity_name}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.entity_name && validation.errors.entity_name ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.entity_name &&
                          validation.errors.entity_name ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.entity_name}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-shape text-info me-1"></i>
                            Type Of Entity <span className="text-danger">*</span>
                          </Label>
                          <Select
                            options={typeofentityOptions}
                            value={typeofentityOptions.find(
                              option =>
                                option.value === validation.values.entity_type
                            )}
                            onChange={val => {
                              validation.setFieldValue("entity_type", val.value)
                              validation.setFieldTouched("entity_type", true)
                            }}
                            onBlur={() => validation.setFieldTouched("entity_type", true)}
                            placeholder="Select entity type..."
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
                          {validation.touched.entity_type &&
                          validation.errors.entity_type ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.entity_type}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <Label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-map-marker text-success me-1"></i>
                            Address <span className="text-danger">*</span>
                          </Label>
                          <Input
                            type="text"
                            name="address"
                            className="form-control"
                            placeholder="Enter Address"
                            value={validation.values.address}
                            onChange={(e) => {
                              // Remove surrounding quotes if present
                              let value = e.target.value;
                              value = value.replace(/^["']|["']$/g, '');
                              validation.setFieldValue('address', value);
                            }}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.address && validation.errors.address ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          
                          {validation.touched.address &&
                          validation.errors.address ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.address}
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
                      onClick={() => navigate("/entity/all")}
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
    </div>
  )
}

export default AddEntity
