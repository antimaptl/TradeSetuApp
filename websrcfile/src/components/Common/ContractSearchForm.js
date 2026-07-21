import React, { useState } from "react"
import {
  Card,
  CardBody,
  CardTitle,
  Col,
  Form,
  Input,
  InputGroup,
  Label,
  Row,
  Button,
  Collapse,
} from "reactstrap"
import Select from "react-select"
import PropTypes from "prop-types"

const ContractSearchForm = ({
  title,
  validation,
  sellerOptions,
  buyerOptions,
  commodityOptions,
  onClear,
  showValidationError = true,
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  const toggleAdvancedFilters = () => {
    setShowAdvancedFilters(!showAdvancedFilters)
  }

  return (
    <Card className="border-0 shadow-lg">
      <div className="border-top border-primary border-3"></div>
      <CardBody className="p-3">
        <Form
          onSubmit={e => {
            e.preventDefault()
            validation.handleSubmit()
            return false
          }}
        >
          <div>
            {/* Header Section */}
            <div className="d-flex align-items-center mb-3">
              <div className="flex-shrink-0">
                <div className="avatar-sm bg-soft-primary rounded-circle d-flex align-items-center justify-content-center">
                  <i className="mdi mdi-magnify text-primary font-size-18"></i>
                </div>
              </div>
              <div className="flex-grow-1 ms-3">
                <h5 className="mb-0 font-size-15 fw-semibold text-dark">{title}</h5>
                <p className="text-muted mb-0 font-size-12">Search by contract number or use advanced filters</p>
              </div>
            </div>

            {/* Quick Search Section */}
            <div className="bg-soft-info rounded p-2 mb-2">
              <Row className="align-items-end g-2">
                <Col lg={7}>
                  <div className="form-group mb-0">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-file-document-outline text-info me-1"></i>
                      Quick Search by Contract Number
                    </Label>
                    <InputGroup>
                      <span className="input-group-text bg-white">
                        <i className="mdi mdi-pound"></i>
                      </span>
                      <Input
                        type="text"
                        name="contractno"
                        placeholder="Enter Contract Number (e.g., TSCONT202690001)"
                        className="form-control"
                        value={validation.values.contractno}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        style={{
                          borderColor: validation.touched.contractno && validation.errors.contractno ? '#f46a6a' : '#ced4da'
                        }}
                      />
                    </InputGroup>
                    {validation.touched.contractno &&
                    validation.errors.contractno ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.contractno}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={5}>
                  <div className="d-flex gap-2">
                    <Button 
                      color="primary"
                      type="submit"
                      style={{ minWidth: '100px' }}
                    >
                      <i className="mdi mdi-magnify me-1"></i>
                      Search
                    </Button>
                    <Button
                      color="light"
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        onClear()
                      }}
                    >
                      <i className="mdi mdi-refresh"></i>
                    </Button>
                    <Button
                      color="info"
                      outline
                      type="button"
                      onClick={toggleAdvancedFilters}
                    >
                      <i className={`mdi ${showAdvancedFilters ? 'mdi-chevron-up' : 'mdi-filter-variant'} me-1`}></i>
                      {showAdvancedFilters ? 'Hide' : 'Advance Filters'}
                    </Button>
                  </div>
                </Col>
              </Row>
            </div>

            {/* Validation Alert */}
            {showValidationError && validation.errors["at-least-one"] && validation.touched && (
              <div className="alert alert-warning border-0 mb-2 py-2" role="alert">
                <div className="d-flex align-items-center">
                  <i className="mdi mdi-alert-outline me-2 font-size-16"></i>
                  <span className="font-size-12">Please fill at least one field to search for contracts</span>
                </div>
              </div>
            )}

            {/* Advanced Filters Section (Collapsible) */}
            <Collapse isOpen={showAdvancedFilters}>
            <div className="bg-light rounded p-2 mb-2">
         {/*      <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                <i className="mdi mdi-account-group me-1"></i>
                Party Information
              </h6> */}
              <Row className="g-2">
                <Col lg={4}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-account-arrow-left text-primary me-1"></i>
                      Seller Name
                    </Label>
                    <Select
                      options={sellerOptions}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      placeholder="Select Seller..."
                      value={
                        validation.values.seller
                          ? sellerOptions.find(
                              option => option.value === validation.values.seller
                            )
                          : null
                      }
                      onChange={val =>
                        validation.setFieldValue("seller", val ? val.value : "")
                      }
                      isClearable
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
                    {validation.touched.seller && validation.errors.seller ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.seller}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={4}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-account-arrow-right text-success me-1"></i>
                      Buyer Name
                    </Label>
                    <Select
                      options={buyerOptions}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      placeholder="Select Buyer..."
                      value={
                        validation.values.buyer
                          ? buyerOptions.find(
                              option => option.value === validation.values.buyer
                            )
                          : null
                      }
                      onChange={val =>
                        validation.setFieldValue("buyer", val ? val.value : "")
                      }
                      isClearable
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
                    {validation.touched.buyer && validation.errors.buyer ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.buyer}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={4}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-package-variant text-warning me-1"></i>
                      Commodity
                    </Label>
                    <Select
                      options={commodityOptions}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      placeholder="Select Commodity..."
                      value={
                        validation.values.commodity
                          ? commodityOptions.find(
                              option => option.value === validation.values.commodity
                            )
                          : null
                      }
                      onChange={val =>
                        validation.setFieldValue("commodity", val ? val.value : "")
                      }
                      isClearable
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
                    {validation.touched.commodity &&
                    validation.errors.commodity ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.commodity}
                      </div>
                    ) : null}
                  </div>
                </Col>
              </Row>
            </div>

            {/* Contract Details Section */}
            <div className="bg-light rounded p-2 mb-2">
              {/* <h6 className="text-uppercase font-size-11 fw-medium text-muted mb-3">
                <i className="mdi mdi-file-document-multiple me-1"></i>
                Contract Details
              </h6> */}
              <Row className="g-2">
                <Col lg={3}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-file-document-outline text-info me-1"></i>
                      Contract No
                    </Label>
                    <InputGroup>
                      <Input
                        type="text"
                        name="contractno"
                        placeholder="Enter Contract Number"
                        className="form-control"
                        value={validation.values.contractno}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        style={{
                          borderColor: validation.touched.contractno && validation.errors.contractno ? '#f46a6a' : '#ced4da'
                        }}
                      />
                    </InputGroup>
                    {validation.touched.contractno &&
                    validation.errors.contractno ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.contractno}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={3}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-calendar-start text-success me-1"></i>
                      From Date
                    </Label>
                    <InputGroup>
                      <Input
                        type="date"
                        name="contractDeliveryStartDate"
                        className="form-control"
                        value={validation.values.contractDeliveryStartDate}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        style={{
                          borderColor: validation.touched.contractDeliveryStartDate && validation.errors.contractDeliveryStartDate ? '#f46a6a' : '#ced4da'
                        }}
                      />
                    </InputGroup>
                    {validation.touched.contractDeliveryStartDate &&
                    validation.errors.contractDeliveryStartDate ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.contractDeliveryStartDate}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={3}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-calendar-end text-danger me-1"></i>
                      To Date
                    </Label>
                    <InputGroup>
                      <Input
                        type="date"
                        name="contractDeliveryendDate"
                        className="form-control"
                        value={validation.values.contractDeliveryendDate}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        style={{
                          borderColor: validation.touched.contractDeliveryendDate && validation.errors.contractDeliveryendDate ? '#f46a6a' : '#ced4da'
                        }}
                      />
                    </InputGroup>
                    {validation.touched.contractDeliveryendDate &&
                    validation.errors.contractDeliveryendDate ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.contractDeliveryendDate}
                      </div>
                    ) : null}
                  </div>
                </Col>
                <Col lg={3}>
                  <div className="form-group">
                    <Label className="font-size-12 fw-medium text-dark mb-1">
                      <i className="mdi mdi-currency-inr text-success me-1"></i>
                      Price
                    </Label>
                    <InputGroup>
                      <Input
                        type="number"
                        name="price"
                        placeholder="Enter Price"
                        className="form-control"
                        value={validation.values.price}
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        style={{
                          borderColor: validation.touched.price && validation.errors.price ? '#f46a6a' : '#ced4da'
                        }}
                      />
                    </InputGroup>
                    {validation.touched.price && validation.errors.price ? (
                      <div className="text-danger mt-2 font-size-12">
                        <i className="mdi mdi-alert-circle-outline me-1"></i>
                        {validation.errors.price}
                      </div>
                    ) : null}
                  </div>
                </Col>
              </Row>
            </div>
            </Collapse>

            {/* Action Buttons (Only show in advanced mode) */}
            {showAdvancedFilters && (
            <div className="d-flex justify-content-end align-items-center gap-2 mt-2 pt-2 border-top">
              <button
                className="btn btn-light btn-rounded waves-effect waves-light"
                type="button"
                onClick={onClear}
                style={{ minWidth: '120px' }}
              >
                <i className="mdi mdi-refresh me-2"></i>
                Clear
              </button>
              <button 
                className="btn btn-primary btn-rounded waves-effect waves-light" 
                type="submit"
                style={{ minWidth: '120px' }}
              >
                <i className="mdi mdi-magnify me-2"></i>
                Search
              </button>
            </div>
            )}
          </div>
        </Form>
      </CardBody>
    </Card>
  )
}

ContractSearchForm.propTypes = {
  title: PropTypes.string.isRequired,
  validation: PropTypes.object.isRequired,
  sellerOptions: PropTypes.array.isRequired,
  buyerOptions: PropTypes.array.isRequired,
  commodityOptions: PropTypes.array.isRequired,
  onClear: PropTypes.func.isRequired,
  showValidationError: PropTypes.bool,
}

export default ContractSearchForm
