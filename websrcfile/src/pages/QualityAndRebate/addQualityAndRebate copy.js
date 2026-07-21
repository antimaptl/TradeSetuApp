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
} from "reactstrap"
import { useTranslation } from "react-i18next"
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
  clearQualityRebateState 
} from "../../store/actions"

const QualityAndRebate = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Get authUser for company_id
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")

  // Clear state and fetch categories on mount
  useEffect(() => {
    dispatch(clearQualityRebateState())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch, authUser.company_id])

  // Select Quality and Rebate state from Redux store
  const QualityRebateProperties = createSelector(
    (state) => state.QualityRebate,
    (qualityRebate) => ({
      categories: qualityRebate.categories,
      subcategories: qualityRebate.subcategories,
      varieties: qualityRebate.varieties,
      loading: qualityRebate.loading,
      error: qualityRebate.error,
    })
  )

  const { categories, subcategories, varieties, loading, error } = useSelector(QualityRebateProperties)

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
    { description: "", parameter: "", rebate: "" }
  ])

  const addRow = () => {
    setRows([...rows, { description: "", parameter: "", rebate: "" }])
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
      jins: "",
      commodity: "",
      subcategory: "",
      browseupload:"",
      preparerebate: "",
    },

    validationSchema: Yup.object({
      scheduleName: Yup.string().required("Please enter schedule name"),
      jins: Yup.string().required("Please select Variety / Jins"),
      commodity: Yup.string().required("Please select a commodity"),
      subcategory: Yup.string().required("Please select a subcategory"),
    }),

    onSubmit: (values) => {
      // Validate that a radio option is selected
      if (!selectedOption) {
        alert("Please select how you would like to add Specification and Rebate Schedule")
        return
      }

      // Validate file upload if browseUpload is selected
      if (selectedOption === "browseUpload" && !values.browseupload) {
        alert("Please upload a file")
        return
      }

      // Validate table data if prepareTable is selected
      if (selectedOption === "prepareTable") {
        const hasEmptyRows = rows.some(row => !row.description || !row.parameter || !row.rebate)
        if (hasEmptyRows) {
          alert("Please fill all table rows or remove empty rows")
          return
        }
      }

      console.log("Form Submitted:", values)
      console.log("Selected Option:", selectedOption)
      console.log("Table Rows:", rows)
      alert("Quality and Rebate Schedule Added Successfully!")
    }
  })

  // Fetch subcategories when commodity changes
  useEffect(() => {
    if (validation.values.commodity) {
      dispatch(getSubcategories(validation.values.commodity))
      // Reset subcategory and variety when commodity changes
      validation.setFieldValue("subcategory", "")
      validation.setFieldValue("jins", "")
    }
  }, [validation.values.commodity, dispatch])

  // Fetch varieties when subcategory changes
  useEffect(() => {
    if (validation.values.subcategory) {
      dispatch(getVarieties(validation.values.subcategory))
      // Reset variety when subcategory changes
      validation.setFieldValue("jins", "")
    }
  }, [validation.values.subcategory, dispatch])

  return (
    <div className="page-content">
      <React.Fragment>
        <Container fluid>
          <Breadcrumb title={t("Add User")} breadcrumbItem={t("Add User Page")} />

          <Row>
            <Col lg={12}>
              <Card>
                <CardBody>
                  <CardTitle className="mb-4">
                  Add Quality and Rebate Schedule :
                  </CardTitle>

                  <Form
                    onSubmit={(e) => {
                      e.preventDefault()
                      validation.handleSubmit()
                      return false
                    }}
                  >
                    {error && (
                      <Alert color="danger">
                        Error loading data: {error}
                      </Alert>
                    )}

                    <Row>
                      <Col lg={6}>
                        <div>

                          {/* scheduleName */}
                          <div className="form-group mb-4">
                            <Label>Quality and Rebate Schedule Name :</Label>

                            <InputMask
                              type="text"
                              name="scheduleName"
                              className="form-control"
                              value={validation.values.scheduleName}
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                            />

                            {validation.touched.scheduleName && validation.errors.scheduleName ? (
                              <div className="text-danger mt-1">{validation.errors.scheduleName}</div>
                            ) : null}
                          </div>

                          {/* Commodity */}
                          <div className="form-group mb-4">
                            <Label>Commodity :</Label>

                            <Select
                              options={commodityOptions}
                              value={commodityOptions.find(option => option.value === validation.values.commodity)}
                              onChange={(val) => validation.setFieldValue("commodity", val.value)}
                              onBlur={() => validation.setFieldTouched("commodity", true)}
                              isLoading={loading && commodityOptions.length === 0}
                              placeholder={loading ? "Loading commodities..." : "Select Commodity"}
                            />

                            {validation.touched.commodity && validation.errors.commodity ? (
                              <div className="text-danger mt-1">{validation.errors.commodity}</div>
                            ) : null}
                          </div>

                          {/* Subcategory */}
                          <div className="form-group mb-4">
                            <Label>Subcategory :</Label>

                            <Select
                              options={subcategoryOptions}
                              value={subcategoryOptions.find(option => option.value === validation.values.subcategory)}
                              onChange={(val) => validation.setFieldValue("subcategory", val.value)}
                              onBlur={() => validation.setFieldTouched("subcategory", true)}
                              isDisabled={!validation.values.commodity}
                              isLoading={loading && validation.values.commodity && subcategoryOptions.length === 0}
                              placeholder={!validation.values.commodity ? "Select commodity first" : loading ? "Loading subcategories..." : "Select Subcategory"}
                            />

                            {validation.touched.subcategory && validation.errors.subcategory ? (
                              <div className="text-danger mt-1">{validation.errors.subcategory}</div>
                            ) : null}
                          </div>

                          {/* Veriety / Jins */}
                          <div className="form-group mb-4">
                            <Label>Variety / Jins :</Label>

                            <Select
                              options={jinsOptions}
                              value={jinsOptions.find(option => option.value === validation.values.jins)}
                              onChange={(val) => validation.setFieldValue("jins", val.value)}
                              onBlur={() => validation.setFieldTouched("jins", true)}
                              isDisabled={!validation.values.subcategory}
                              isLoading={loading && validation.values.subcategory && jinsOptions.length === 0}
                              placeholder={!validation.values.subcategory ? "Select subcategory first" : loading ? "Loading varieties..." : "Select Variety / Jins"}
                            />

                            {validation.touched.jins && validation.errors.jins ? (
                              <div className="text-danger mt-1">{validation.errors.jins}</div>
                            ) : null}
                          </div>

                          {/* Label only - How would you like to add */}
                          <div className="form-group mb-4">
                            <Label>How would you like to add Specification and Rebate Schedule : <span className="text-danger">*</span></Label>
                            
                            {/* Radio buttons */}
                            <div className="mt-3">
                              <div className="form-check mb-2">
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
                                <label className="form-check-label" htmlFor="browseUploadRadio">
                                  Browse and Upload
                                </label>
                              </div>
                              
                              <div className="form-check">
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
                                <label className="form-check-label" htmlFor="prepareTableRadio">
                                  Prepare Specification and Rebate Table
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* Browse and Upload - shown when browseUpload is selected */}
                          {selectedOption === "browseUpload" ? (
                            <div className="form-group mb-4">
                              <Label>Browse and Upload :</Label>

                              <Input
                                type="file"
                                name="browseupload"
                                className="form-control"
                                onChange={(e) => {
                                  const file = e.target.files[0]
                                  validation.setFieldValue("browseupload", file ? file.name : "")
                                }}
                                onBlur={validation.handleBlur}
                              />

                              {validation.touched.browseupload && validation.errors.browseupload ? (
                                <div className="text-danger mt-1">{validation.errors.browseupload}</div>
                              ) : null}
                            </div>
                          ) : null}

                          {/* Prepare Specification and Rebate Table - shown when prepareTable is selected */}
                          {selectedOption === "prepareTable" ? (
                            <div className="form-group mb-4">
                              <Label>Prepare Specification and Rebate Table :</Label>

                              <Table bordered className="mt-2">
                                <thead>
                                  <tr>
                                    <th>Description</th>
                                    <th>Parameters (Limit)</th>
                                    <th>Rebate Schedule</th>
                                    <th style={{ width: "50px" }}></th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {rows.map((row, index) => (
                                    <tr key={index}>
                                      <td>
                                        <input
                                          type="text"
                                          className="form-control"
                                          value={row.description}
                                          onChange={(e) => handleRowChange(index, "description", e.target.value)}
                                        />
                                      </td>

                                      <td>
                                        <input
                                          type="text"
                                          className="form-control"
                                          value={row.parameter}
                                          onChange={(e) => handleRowChange(index, "parameter", e.target.value)}
                                        />
                                      </td>

                                      <td>
                                        <input
                                          type="text"
                                          className="form-control"
                                          value={row.rebate}
                                          onChange={(e) => handleRowChange(index, "rebate", e.target.value)}
                                        />
                                      </td>

                                      <td className="text-center">
                                        <button
                                          type="button"
                                          className="btn btn-danger btn-sm"
                                          onClick={() => removeRow(index)}
                                        >
                                          ✕
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>

                              {/* Add Row Button */}
                              <button type="button" className="btn btn-primary btn-sm" onClick={addRow}>
                                Add Row
                              </button>

                              {/* FORM VALIDATION ERROR */}
                              {validation.touched.preparerebate &&
                              validation.errors.preparerebate ? (
                                <div className="text-danger mt-1">{validation.errors.preparerebate}</div>
                              ) : null}
                            </div>
                          ) : null}


                        

                          <div className="form-group text-end mt-4">
                            <button className="btn btn-primary w-md" type="submit">Submit</button>
                          </div>

                        </div>
                      </Col>
                    </Row>
                  </Form>

                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </React.Fragment>
    </div>
  )
}

export default QualityAndRebate;

