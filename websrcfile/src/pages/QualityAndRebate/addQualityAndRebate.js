import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState, useEffect } from "react"
import {
  Card,
  CardBody,
  CardTitle,
  Col,
  Container,
  Form,
  Label,
  Row,
  Table,
  Alert,
  Input,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { Link, useNavigate } from "react-router-dom"
import Select from "react-select"
import InputMask from "react-input-mask"
import { useSelector, useDispatch } from "react-redux"
import { createSelector } from "reselect"

// Formik + Yup
import * as Yup from "yup"
import { useFormik } from "formik"

// Actions
import { 
  getCategories, 
  getSubcategories, 
  getVarieties,
  addQualityRebateSchedule,
  clearQualityRebateState,
  getAllParties
} from "../../store/actions"

const QualityAndRebate = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // State for validation modal
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [initialLoadComplete, setInitialLoadComplete] = useState(false)

  // Selected party state
  const [selectedParty, setSelectedParty] = useState(null)

  // File upload state
  const [uploadedFile, setUploadedFile] = useState(null)

  // Get authUser for company_id
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")

  // Clear state and fetch parties on mount (categories loaded after party selection)
  useEffect(() => {
    dispatch(clearQualityRebateState())
    dispatch(getAllParties('active'))
  }, [dispatch])

  // Select Quality and Rebate state from Redux store
  const QualityRebateProperties = createSelector(
    (state) => state.QualityRebate,
    (qualityRebate) => ({
      categories: qualityRebate.categories,
      subcategories: qualityRebate.subcategories,
      varieties: qualityRebate.varieties,
      loading: qualityRebate.loading,
      error: qualityRebate.error,
      success: qualityRebate.success,
      addedSchedule: qualityRebate.addedSchedule,
    })
  )

  const { categories, subcategories, varieties, loading, error, success, addedSchedule } = useSelector(QualityRebateProperties)

  // Parties from Redux
  const { parties, loading: partiesLoading } = useSelector(state => state.AllParties)

  // Build active party options
  const partyOptions = (parties || [])
    .filter(p => p.status === 'active')
    .map(p => ({ value: p.id, label: p.party_name, company_id: p.company_id }))

  // Handle party selection – load commodities for selected party's company
  const handlePartyChange = (option) => {
    setSelectedParty(option)
    validation.setFieldValue('commodity', '')
    if (option && option.company_id) {
      dispatch(getCategories(option.company_id))
    }
  }

  // Track when initial load completes
  useEffect(() => {
    if (!loading && initialLoadComplete === false) {
      setInitialLoadComplete(true)
    }
  }, [loading, initialLoadComplete])

  // Convert categories to dropdown options
  const commodityOptions = (categories || []).map(item => ({
    value: item.id,
    label: item.category_name || item.commodity_name
  }))

  // Convert subcategories to dropdown options
  const subcategoryOptions = (subcategories || []).map(item => ({
    value: item.id,
    label: item.subcategory_name
  }))

  // Convert varieties to dropdown options
  const jinsOptions = (varieties || []).map(item => ({
    value: item.id,
    label: item.variety_name
  }))

  // State for radio button selection
  const [selectedOption, setSelectedOption] = useState("")

  // State for table rows
  const [rows, setRows] = useState([
    { description: "", parameters_limit: "", rebate_schedule: "" }
  ])

  const addRow = () => {
    setRows([...rows, { description: "", parameters_limit: "", rebate_schedule: "" }])
  }

  const removeRow = (index) => {
    const newRows = rows.filter((_, i) => i !== index)
    setRows(newRows)
  }

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...rows]
    updatedRows[index][field] = value
    setRows(updatedRows)
  }

  // --------------------------
  // Formik + Yup Validation
  // --------------------------
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      scheduleName: "",
      commodity: "",
      browseupload:"",
      preparerebate: "",
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select a commodity"),
      scheduleName: Yup.string().required("Please enter schedule name"),
    }),

    onSubmit: (values) => {
      // Validate that a radio option is selected
      if (!selectedOption) {
        alert("Please select how you would like to add Specification and Rebate Schedule")
        return
      }

      // Validate file upload if browseUpload is selected
      if (selectedOption === "browseUpload" && !uploadedFile) {
        alert("Please upload a file")
        return
      }

      // Validate table data if prepareTable is selected
      if (selectedOption === "prepareTable") {
        const hasEmptyRows = rows.some(row => !row.description || !row.parameters_limit || !row.rebate_schedule)
        if (hasEmptyRows) {
          alert("Please fill all table rows or remove empty rows")
          return
        }
      }

      // Build payload for API
      const payload = {
        party_id: selectedParty ? selectedParty.value : undefined,
        commodity_id: parseInt(values.commodity),
        schedule_name: values.scheduleName,
        upload_type: selectedOption === "browseUpload" ? "upload" : "manual",
      }

      // Add file_path or details based on upload_type
      if (selectedOption === "browseUpload") {
        dispatch(addQualityRebateSchedule(payload, uploadedFile))
      } else {
        payload.details = rows.map((row, index) => ({
          description: row.description,
          parameters_limit: row.parameters_limit,
          rebate_schedule: row.rebate_schedule,
          row_order: index
        }))
        dispatch(addQualityRebateSchedule(payload))
      }
    }
  })

  // Handle success - show message and reset form
  useEffect(() => {
    if (success && addedSchedule) {
      // Reset form after short delay to allow user to see success message
      setTimeout(() => {
        validation.resetForm()
        setSelectedOption("")
        setSelectedParty(null)
        setRows([{ description: "", parameters_limit: "", rebate_schedule: "" }])
        setUploadedFile(null)
        
        // Fetch categories again to reset the form completely
        if (authUser.company_id) {
          dispatch(getCategories(authUser.company_id))
        }
        
        dispatch(clearQualityRebateState())
      }, 3000)
    }
  }, [success, addedSchedule, dispatch, authUser.company_id])

  return (
    <div className="page-content">
      <React.Fragment>
        <Container fluid>
          <Breadcrumb title={t("Add Quality & Rebate")} breadcrumbItem={t("Add Quality & Rebate Schedule")} />

          <Row>
            <Col lg={12}>
              <Card className="border-0 shadow-lg">
                <CardBody className="p-4">
                  {/* Header with Icon */}
                  <div className="d-flex align-items-center mb-4 pb-3 border-bottom border-3 border-top-0 border-start-0 border-end-0 border-primary">
                    <div className="avatar-sm bg-soft-primary rounded-circle d-flex align-items-center justify-content-center me-3">
                      <i className="mdi mdi-clipboard-list-outline text-primary font-size-20"></i>
                    </div>
                    <div>
                      <h4 className="mb-1 fw-semibold">Add Quality and Rebate Schedule</h4>
                      <p className="text-muted mb-0 font-size-13">Create new specification and rebate schedule for commodities</p>
                    </div>
                  </div>

                  <Form
                    onSubmit={(e) => {
                      e.preventDefault()
                      validation.handleSubmit()
                      return false
                    }}
                  >
                    {error && (
                      <Alert color="danger" className="d-flex align-items-center">
                        <i className="mdi mdi-alert-circle-outline me-2 font-size-16"></i>
                        <span>Error loading data: {error}</span>
                      </Alert>
                    )}

                    {success && addedSchedule && (
                      <Alert color="success" className="d-flex align-items-center">
                        <i className="mdi mdi-check-circle-outline me-2 font-size-16"></i>
                        <span>Quality and Rebate Schedule added successfully! Schedule ID: {addedSchedule.schedule_id || 'Generated'}</span>
                      </Alert>
                    )}

                    {/* Section 1: Schedule Information */}
                    <div className="bg-light p-3 rounded mb-4">
                      <h5 className="font-size-15 mb-3 text-primary">
                        <i className="mdi mdi-information-outline me-2"></i>
                        Schedule Information
                      </h5>
                      <Row>
                        <Col lg={12}>
                          {/* scheduleName */}
                          <div className="form-group mb-3">
                            <Label className="fw-medium">
                              <i className="mdi mdi-format-title text-info me-2"></i>
                              Quality and Rebate Schedule Name <span className="text-danger">*</span>
                            </Label>
                            <InputMask
                              type="text"
                              name="scheduleName"
                              className="form-control"
                              placeholder="Enter schedule name"
                              value={validation.values.scheduleName}
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                            />
                            {validation.touched.scheduleName && validation.errors.scheduleName ? (
                              <div className="text-danger mt-1">
                                <i className="mdi mdi-alert-circle-outline me-1"></i>
                                {validation.errors.scheduleName}
                              </div>
                            ) : null}
                          </div>
                        </Col>
                      </Row>
                    </div>

                    {/* Section 2: Party Selection */}
                    <div className="bg-light p-3 rounded mb-4">
                      <h5 className="font-size-15 mb-3 text-primary">
                        <i className="mdi mdi-account-group me-2"></i>
                        Party Selection
                      </h5>
                      <Row>
                        <Col lg={12}>
                          <div className="form-group mb-3">
                            <Label className="fw-medium">
                              <i className="mdi mdi-account text-info me-2"></i>
                              Select Party Name <span className="text-danger">*</span>
                            </Label>
                            <Select
                              options={partyOptions}
                              value={selectedParty}
                              onChange={handlePartyChange}
                              isLoading={partiesLoading}
                              placeholder={partiesLoading ? "Loading parties..." : "Select Party"}
                              isClearable
                              styles={{
                                control: (base, state) => ({
                                  ...base,
                                  borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                  boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                  '&:hover': { borderColor: '#556ee6' }
                                }),
                                menu: (base) => ({ ...base, zIndex: 9999 })
                              }}
                              menuPortalTarget={document.body}
                            />
                          </div>
                        </Col>
                      </Row>
                    </div>

                    {/* Section 3: Commodity Selection */}
                    <div className="bg-light p-3 rounded mb-4">
                      <h5 className="font-size-15 mb-3 text-primary">
                        <i className="mdi mdi-package-variant me-2"></i>
                        Commodity Selection
                      </h5>
                      <Row>
                        <Col lg={12}>
                          {/* Commodity */}
                          <div className="form-group mb-3">
                            <Label className="fw-medium">
                              <i className="mdi mdi-barley text-warning me-2"></i>
                              Commodity <span className="text-danger">*</span>
                            </Label>
                            <Select
                              options={commodityOptions}
                              value={validation.values.commodity ? commodityOptions.find(option => option.value === validation.values.commodity) : null}
                              onChange={(val) => validation.setFieldValue("commodity", val ? val.value : "")}
                              onBlur={() => validation.setFieldTouched("commodity", true)}
                              isLoading={loading && commodityOptions.length === 0}
                              isDisabled={!selectedParty}
                              placeholder={!selectedParty ? "Select a party first..." : loading ? "Loading commodities..." : "Select Commodity"}
                              isClearable
                              styles={{
                                control: (base, state) => ({
                                  ...base,
                                  borderColor: state.isFocused ? '#556ee6' : base.borderColor,
                                  boxShadow: state.isFocused ? '0 0 0 0.2rem rgba(85,110,230,.25)' : base.boxShadow,
                                  '&:hover': { borderColor: '#556ee6' }
                                }),
                                menu: (base) => ({ ...base, zIndex: 9999 })
                              }}
                              menuPortalTarget={document.body}
                            />
                            {validation.touched.commodity && validation.errors.commodity ? (
                              <div className="text-danger mt-1">
                                <i className="mdi mdi-alert-circle-outline me-1"></i>
                                {validation.errors.commodity}
                              </div>
                            ) : null}
                          </div>
                        </Col>
                      </Row>
                    </div>

                    {/* Section 3: Specification and Rebate Entry */}
                    <div className="bg-light p-3 rounded mb-4">
                      <h5 className="font-size-15 mb-3 text-primary">
                        <i className="mdi mdi-table-edit me-2"></i>
                        Specification and Rebate Entry
                      </h5>
                      <Row>
                        <Col lg={12}>
                          {/* Label only - How would you like to add */}
                          <div className="form-group mb-4">
                            <Label className="fw-medium">
                              <i className="mdi mdi-help-circle-outline text-warning me-2"></i>
                              How would you like to add Specification and Rebate Schedule <span className="text-danger">*</span>
                            </Label>
                            
                            {/* Radio buttons */}
                            <div className="mt-3">
                              <div className="form-check mb-3 p-3 border rounded bg-white">
                                <input
                                  className="form-check-input"
                                  type="radio"
                                  name="scheduleOption"
                                  id="browseUploadRadio"
                                  value="browseUpload"
                                  checked={selectedOption === "browseUpload"}
                                  onClick={() => setSelectedOption("browseUpload")}
                                  onChange={() => {}}
                                />
                                <label className="form-check-label fw-medium" htmlFor="browseUploadRadio">
                                  <i className="mdi mdi-cloud-upload text-info me-2"></i>
                                  Browse and Upload
                                </label>
                              </div>
                              
                              <div className="form-check p-3 border rounded bg-white">
                                <input
                                  className="form-check-input"
                                  type="radio"
                                  name="scheduleOption"
                                  id="prepareTableRadio"
                                  value="prepareTable"
                                  checked={selectedOption === "prepareTable"}
                                  onClick={() => setSelectedOption("prepareTable")}
                                  onChange={() => {}}
                                />
                                <label className="form-check-label fw-medium" htmlFor="prepareTableRadio">
                                  <i className="mdi mdi-table-large text-success me-2"></i>
                                  Prepare Specification and Rebate Table
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* Browse and Upload - shown when browseUpload is selected */}
                          {selectedOption === "browseUpload" ? (
                            <div className="form-group mb-4">
                              <Label className="fw-medium">
                                <i className="mdi mdi-file-upload text-info me-2"></i>
                                Upload File
                              </Label>
                              <Input
                                type="file"
                                name="browseupload"
                                className="form-control"
                                accept=".pdf,.xls,.xlsx,.png,.jpg,.jpeg"
                                onChange={(e) => {
                                  const file = e.target.files[0]
                                  setUploadedFile(file || null)
                                  validation.setFieldValue("browseupload", file ? file.name : "")
                                }}
                                onBlur={validation.handleBlur}
                              />
                              <div className="form-text">
                                <i className="mdi mdi-information-outline me-1"></i>
                                Accepted formats: PDF, XLS, XLSX, PNG, JPG, JPEG (max 10 MB)
                              </div>
                              {uploadedFile && (
                                <div className="text-success mt-1">
                                  <i className="mdi mdi-check-circle-outline me-1"></i>
                                  {uploadedFile.name} selected
                                </div>
                              )}
                            </div>
                          ) : null}

                          {/* Prepare Specification and Rebate Table - shown when prepareTable is selected */}
                          {selectedOption === "prepareTable" ? (
                            <div className="form-group mb-4">
                              <Label className="fw-medium">
                                <i className="mdi mdi-table text-success me-2"></i>
                                Specification and Rebate Table
                              </Label>

                              <div className="table-responsive">
                                <Table bordered className="mt-2 table-hover">
                                  <thead className="table-light">
                                    <tr>
                                      <th>Description</th>
                                      <th>Parameters (Limit)</th>
                                      <th>Rebate Schedule</th>
                                      <th style={{ width: "80px" }} className="text-center">Action</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {rows.map((row, index) => (
                                      <tr key={index}>
                                        <td>
                                          <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Enter description"
                                            value={row.description}
                                            onChange={(e) => handleRowChange(index, "description", e.target.value)}
                                          />
                                        </td>
                                        <td>
                                          <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Enter parameters"
                                            value={row.parameters_limit}
                                            onChange={(e) => handleRowChange(index, "parameters_limit", e.target.value)}
                                          />
                                        </td>
                                        <td>
                                          <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Enter rebate"
                                            value={row.rebate_schedule}
                                            onChange={(e) => handleRowChange(index, "rebate_schedule", e.target.value)}
                                          />
                                        </td>
                                        <td className="text-center">
                                          <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            onClick={() => removeRow(index)}
                                            disabled={rows.length === 1}
                                            title="Remove row"
                                          >
                                            <i className="mdi mdi-delete"></i>
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </Table>
                              </div>

                              {/* Add Row Button */}
                              <button 
                                type="button" 
                                className="btn btn-success btn-sm waves-effect waves-light" 
                                onClick={addRow}
                              >
                                <i className="mdi mdi-plus me-1"></i>
                                Add Row
                              </button>

                              {/* FORM VALIDATION ERROR */}
                              {validation.touched.preparerebate && validation.errors.preparerebate ? (
                                <div className="text-danger mt-2">
                                  <i className="mdi mdi-alert-circle-outline me-1"></i>
                                  {validation.errors.preparerebate}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </Col>
                      </Row>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <Link to="/quality-rebate/all">
                        <button className="btn btn-secondary waves-effect waves-light" style={{minWidth: '120px'}} type="button">
                          <i className="mdi mdi-close me-1"></i>
                          Cancel
                        </button>
                      </Link>
                      <button 
                        className="btn btn-primary waves-effect waves-light" 
                        style={{minWidth: '120px'}} 
                        type="submit"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="mdi mdi-check me-1"></i>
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
                  <strong>Before adding a Quality & Rebate Schedule, please ensure the following:</strong>
                </div>
              </div>
            </div>
            
            <div className="card border-start border-danger border-3 mb-3 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex align-items-start">
                  <div className="flex-shrink-0 me-3">
                    <div className="avatar-sm rounded-circle bg-danger bg-soft d-flex align-items-center justify-content-center">
                      <i className="mdi mdi-package-variant text-danger font-size-20"></i>
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-2 text-danger">No Commodities Found</h6>
                    <p className="text-muted mb-3">
                      You need at least one commodity to create a quality and rebate schedule. Commodities are required to define specifications and rebate parameters.
                    </p>
                    <Link 
                      to="/commodity/add" 
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setShowValidationModal(false)}
                    >
                      <i className="mdi mdi-arrow-right me-1"></i>
                      Go to Add Commodity
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="alert alert-info border-0 mt-4 mb-0" role="alert">
              <div className="d-flex align-items-center">
                <i className="mdi mdi-lightbulb-outline font-size-18 me-2"></i>
                <small><strong>Tip:</strong> Create at least one commodity before setting up quality specifications and rebate schedules.</small>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => navigate("/quality-rebate/all")}>
              <i className="mdi mdi-arrow-left me-1"></i>
              Back to Quality & Rebate
            </Button>
            <Link to="/commodity/add" className="btn btn-danger" onClick={() => setShowValidationModal(false)}>
              <i className="mdi mdi-plus me-1"></i>
              Add Commodity
            </Link>
          </ModalFooter>
        </Modal>
      </React.Fragment>
    </div>
  )
}

export default QualityAndRebate;

