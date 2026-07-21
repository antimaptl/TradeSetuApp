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
  FormFeedback,
  Input,
  Alert
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Select from "react-select"
import InputMask from "react-input-mask"
import { useSelector, useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { createSelector } from "reselect"

// Formik + Yup
import * as Yup from "yup"
import { useFormik } from "formik"

// Actions
import { getGenericCommodityList, addUserCommodity, clearCommodityState } from "../../store/actions"

const AddCommodity = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Clear state on mount and fetch generic commodity list
  useEffect(() => {
    dispatch(clearCommodityState())
    dispatch(getGenericCommodityList())
  }, [dispatch])

  // Select commodity state from Redux store
  const CommodityProperties = createSelector(
    (state) => state.Commodity,
    (commodity) => ({
      genericCommodities: commodity.genericCommodities,
      loading: commodity.loading,
      error: commodity.error,
      addCommodityError: commodity.addCommodityError,
      success: commodity.success,
    })
  )

  const { genericCommodities, loading, error, addCommodityError, success } = useSelector(CommodityProperties)

  // Convert generic commodities from API to dropdown options
  const commodityOptions = genericCommodities.map(item => ({
    value: item.commodity_name || item.name || item.commodity,
    label: item.commodity_name || item.name || item.commodity
  }))

  const perOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  // Redirect after successful submission
  useEffect(() => {
    if (success) {
      validation.resetForm()
      setTimeout(() => {
        navigate("/commodity/all")
      }, 2000)
    }
  }, [success])

  // --------------------------
  // Validation Schema
  // --------------------------
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      category_name: "",
      subcategory_name: "",
      variety_name: "",
      brokerage_amount: "",
      unit: "",
    },

    validationSchema: Yup.object({
      category_name: Yup.string().required("Please select commodity"),
      subcategory_name: Yup.string().required("Please enter sub-category"),
      variety_name: Yup.string().required("Please enter jins / variety"),
      brokerage_amount: Yup.number().positive("Must be a positive number"),
      unit: Yup.string().when("brokerage_amount", {
        is: (val) => val && val > 0,
        then: (schema) => schema.required("Please select unit when brokerage amount is provided"),
        otherwise: (schema) => schema,
      }),
    }),

    onSubmit: values => {
      // Prepare the data according to API specification
      const cleanedValues = {
        category_name: values.category_name,
        subcategory_name: values.subcategory_name,
        variety_name: values.variety_name,
      };
      
      // Only include brokerage_amount and unit if both are provided
      if (values.brokerage_amount && values.unit) {
        cleanedValues.brokerage_amount = parseFloat(values.brokerage_amount);
        cleanedValues.unit = values.unit;
      }
      
      console.log('Form values:', values);
      console.log('Cleaned values being sent:', cleanedValues);
      
      dispatch(addUserCommodity(cleanedValues))
    },
  })

  return (
    <div className="page-content">
    <React.Fragment>
      <Container fluid>
        <Breadcrumb
          title={t("Add Commodity")}
          breadcrumbItem={t("Add Commodity Page")}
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
                      <i className="mdi mdi-package-variant text-primary font-size-20"></i>
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h5 className="mb-1 font-size-16 fw-semibold text-dark">Add New Commodity</h5>
                    <p className="text-muted mb-0 font-size-13">Please add commodities and jins that you deal with</p>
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
                        <span className="font-size-13">Commodity Added Successfully! Redirecting...</span>
                      </div>
                    </Alert>
                  )}

                  {addCommodityError && (
                    <Alert color="danger" className="border-0 mb-4">
                      <div className="d-flex align-items-center">
                        <i className="mdi mdi-alert-circle me-2 font-size-18"></i>
                        <span className="font-size-13">{addCommodityError}</span>
                      </div>
                    </Alert>
                  )}

                  {error && (
                    <Alert color="warning" className="border-0 mb-4">
                      <div className="d-flex align-items-center">
                        <i className="mdi mdi-alert me-2 font-size-18"></i>
                        <span className="font-size-13">Error loading commodities: {error}</span>
                      </div>
                    </Alert>
                  )}

                  {/* Commodity Selection Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-format-list-bulleted me-1"></i>
                      Commodity Selection
                    </h6>
                    <Row className="g-3">
                      <Col lg={12}>
                        <div className="form-group">
                          <label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-barley text-warning me-1"></i>
                            Commodity <span className="text-danger">*</span>
                          </label>
                          <Select
                            options={commodityOptions}
                            value={commodityOptions.find(
                              option =>
                                option.value === validation.values.category_name
                            )}
                            onChange={val =>
                              validation.setFieldValue("category_name", val.value)
                            }
                            onBlur={() => validation.setFieldTouched("category_name", true)}
                            isLoading={loading && commodityOptions.length === 0}
                            placeholder={loading ? "Loading commodities..." : "Select Commodity"}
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
                          {validation.touched.category_name &&
                          validation.errors.category_name ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.category_name}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Category Details Section */}
                  <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-tag-multiple me-1"></i>
                      Category Details
                    </h6>
                    <Row className="g-3">
                      <Col lg={6}>
                        <div className="form-group">
                          <label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-format-list-group text-info me-1"></i>
                            Sub-Category <span className="text-danger">*</span>
                          </label>
                          <Input
                            type="text"
                            name="subcategory_name"
                            className="form-control"
                            placeholder="Enter sub-category"
                            value={validation.values.subcategory_name}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.subcategory_name && validation.errors.subcategory_name ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.subcategory_name && validation.errors.subcategory_name ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.subcategory_name}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-grain text-success me-1"></i>
                            Jins / Variety <span className="text-danger">*</span>
                          </label>
                          <Input
                            type="text"
                            name="variety_name"
                            className="form-control"
                            placeholder="Enter jins or variety"
                            value={validation.values.variety_name}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.variety_name && validation.errors.variety_name ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.variety_name && validation.errors.variety_name ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.variety_name}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Brokerage Information Section */}
                  {/* <div className="bg-light rounded p-3 mb-4">
                    <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                      <i className="mdi mdi-cash-multiple me-1"></i>
                      Brokerage Information (Optional)
                    </h6>
                    <Row className="g-3">
                      <Col lg={6}>
                        <div className="form-group">
                          <label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-currency-inr text-success me-1"></i>
                            Brokerage Amount
                          </label>
                          <Input
                            type="number"
                            step="0.01"
                            name="brokerage_amount"
                            className="form-control"
                            placeholder="Enter brokerage amount"
                            value={validation.values.brokerage_amount}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            style={{
                              borderColor: validation.touched.brokerage_amount && validation.errors.brokerage_amount ? '#f46a6a' : '#ced4da'
                            }}
                          />
                          {validation.touched.brokerage_amount &&
                          validation.errors.brokerage_amount ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.brokerage_amount}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group">
                          <label className="font-size-13 fw-medium text-dark mb-2">
                            <i className="mdi mdi-weight text-primary me-1"></i>
                            Per Unit
                          </label>
                          <Select
                            options={perOptions}
                            value={perOptions.find(
                              option => option.value === validation.values.unit
                            )}
                            onChange={val =>
                              validation.setFieldValue("unit", val.value)
                            }
                            onBlur={() => validation.setFieldTouched("unit", true)}
                            placeholder="Select unit"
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
                          {validation.touched.unit && validation.errors.unit ? (
                            <div className="text-danger mt-2 font-size-12">
                              <i className="mdi mdi-alert-circle-outline me-1"></i>
                              {validation.errors.unit}
                            </div>
                          ) : null}
                        </div>
                      </Col>
                    </Row>
                  </div> */}

                  {/* Action Buttons */}
                  <div className="d-flex justify-content-end align-items-center gap-2 mt-4 pt-3 border-top">
                    <button
                      className="btn btn-light btn-rounded waves-effect waves-light"
                      type="button"
                      onClick={() => navigate("/commodity/all")}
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
    </React.Fragment>
    </div>
  )
}

export default AddCommodity
