import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormGroup, Label, Input, Button, Row, Col,
  Spinner, Table, Alert, FormFeedback, Badge
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import Select from "react-select"
import Swal from "sweetalert2"
import {
  createTransportRequest,
  sendRequestToTransporters,
  clearCreateTransportRequestState,
  getAllTransporters
} from "../../store/actions"
import { getJwtContractLoadingBalance } from "../../helpers/fakebackend_helper"

const CreateTransportRequestModal = ({ isOpen, toggle, selectedContract, preSelectedContract }) => {
  const dispatch = useDispatch()

  // Redux state
  const { 
    createLoading, 
    createError, 
    createSuccess, 
    createdRequest 
  } = useSelector(state => state.TransportRequest || {})

  const { transporters, transportersLoading } = useSelector(state => ({
    transporters: state.Transporter?.transporters || [],
    transportersLoading: state.Transporter?.transportersLoading
  }))

  // Local state
  const [isContractPreSelected, setIsContractPreSelected] = useState(false)
  // Tracks which commodity row indices are selected (checked) for the request
  const [selectedIndices, setSelectedIndices] = useState(new Set())
  // Balance report state
  const [balanceReport, setBalanceReport] = useState(null)
  const [balanceLoading, setBalanceLoading] = useState(false)

  // Fetch transporters on mount
  useEffect(() => {
    if (isOpen) {
      console.log("🚀 Fetching transporters for selection...")
      dispatch(getAllTransporters())
    }
  }, [isOpen, dispatch])

  // Fetch balance report when contract is selected
  const fetchBalanceReport = async (contractId) => {
    try {
      setBalanceLoading(true)
      const response = await getJwtContractLoadingBalance(contractId)
      setBalanceReport(response)
    } catch (error) {
      console.error('❌ Error fetching balance report:', error)
      setBalanceReport(null)
    } finally {
      setBalanceLoading(false)
    }
  }

  // Get balance info for a specific commodity using hierarchy IDs
  const getCommodityBalance = (categoryId, subcategoryId, varietyId) => {
    if (!balanceReport || !balanceReport.balance_report) return null
    
    return balanceReport.balance_report.find(item => 
      item.commodity_category_id === parseInt(categoryId) &&
      item.commodity_subcategory_id === parseInt(subcategoryId) &&
      item.commodity_variety_id === parseInt(varietyId)
    )
  }

  // Calculate pending quantity for a commodity using hierarchy IDs
  const getPendingQuantity = (categoryId, subcategoryId, varietyId, contractQuantity) => {
    const balance = getCommodityBalance(categoryId, subcategoryId, varietyId)
    if (balance) {
      const pendingQty = parseFloat(balance.balance_quantity) || 0
      return pendingQty
    }
    // If no balance data, use contract quantity as pending (assuming nothing loaded)
    return parseFloat(contractQuantity) || 0
  }

  // Get loaded quantity for a commodity
  const getLoadedQuantity = (categoryId, subcategoryId, varietyId) => {
    const balance = getCommodityBalance(categoryId, subcategoryId, varietyId)
    if (balance) {
      return parseFloat(balance.total_loaded) || 0
    }
    return 0
  }

  // Handle create success
  useEffect(() => {
    if (createSuccess && createdRequest) {
      console.log("✅ Transport request created successfully:", createdRequest)
      
      // Show success message
      Swal.fire({
        icon: "success",
        title: "Request Created!",
        text: `Transport request ${createdRequest.request_number} has been created successfully.`,
        timer: 3000
      })

      handleClose()
    }
  }, [createSuccess, createdRequest])

  // Handle create error
  useEffect(() => {
    if (createError) {
      console.error("❌ Error creating transport request:", createError)
      Swal.fire({
        icon: "error",
        title: "Error",
        text: createError || "Failed to create transport request"
      })
    }
  }, [createError])

  // Prepare commodity details from contract
  const getCommodityDetails = (contract) => {
    if (!contract) return []
    
    const commodities = contract.commodityDetails || contract.commodity_details || []
    return commodities.map(c => ({
      commodity_detail_id: c.id || c.commodity_detail_id,
      commodity_name: c.commodity_name,
      contract_quantity: c.quantity, // Store original contract quantity for display
      quantity: "", // User input starts empty
      quantity_unit: c.quantity_unit,
      // Map commodity_id from contract to commodity_category_id for balance report matching
      commodity_category_id: c.commodity_id,
      commodity_subcategory_id: c.commodity_subcategory_id,
      commodity_variety_id: c.commodity_variety_id,
    }))
  }

  // Calculate total quantity for the given commodities + selected indices
  const getTotalQuantity = (commodities = [], indices) => {
    const selected = indices !== undefined ? indices : selectedIndices
    return commodities.reduce((sum, c, i) => {
      if (selected.has(i)) return sum + (parseFloat(c.quantity) || 0)
      return sum
    }, 0)
  }

  // Handle pre-selected contract from loading page
  useEffect(() => {
    if (isOpen && preSelectedContract?.id) {
      setIsContractPreSelected(true)
      
      const commodities = getCommodityDetails(preSelectedContract)
      const allIndices = new Set(commodities.map((_, i) => i))
      setSelectedIndices(allIndices)

      validation.setFieldValue('contract_id', preSelectedContract.id)
      validation.setFieldValue('contract_number', preSelectedContract.contract_number || '')
      validation.setFieldValue('origin', preSelectedContract.origin || preSelectedContract.loading_location || '')
      validation.setFieldValue('destination', preSelectedContract.destination || preSelectedContract.unloading_location || '')
      validation.setFieldValue('commodity_details', commodities)
      validation.setFieldValue('total_quantity', getTotalQuantity(commodities, allIndices))

      if (commodities.length > 0 && commodities[0].quantity_unit) {
        validation.setFieldValue('quantity_unit', commodities[0].quantity_unit)
      }

      // Fetch balance report
      if (preSelectedContract?.id) {
        fetchBalanceReport(preSelectedContract.id)
      }
    } else if (isOpen && !preSelectedContract?.id) {
      setIsContractPreSelected(false)
    }
  }, [isOpen, preSelectedContract?.id])

  // Reset pre-selection when modal closes
  useEffect(() => {
    if (!isOpen) {
      setIsContractPreSelected(false)
      setSelectedIndices(new Set())
      setBalanceReport(null)
      validation.resetForm()
    }
  }, [isOpen])
  
  // Update form when selected contract changes
  useEffect(() => {
    if (isOpen && selectedContract?.id) {
      const commodities = getCommodityDetails(selectedContract)
      const allIndices = new Set(commodities.map((_, i) => i))
      setSelectedIndices(allIndices)

      validation.setFieldValue('contract_id', selectedContract.id)
      validation.setFieldValue('contract_number', selectedContract.contract_number || '')
      validation.setFieldValue('origin', selectedContract.origin || selectedContract.loading_location || '')
      validation.setFieldValue('destination', selectedContract.destination || selectedContract.unloading_location || '')
      validation.setFieldValue('commodity_details', commodities)
      validation.setFieldValue('total_quantity', getTotalQuantity(commodities, allIndices))

      if (commodities.length > 0 && commodities[0].quantity_unit) {
        validation.setFieldValue('quantity_unit', commodities[0].quantity_unit)
      }

      // Fetch balance report
      if (selectedContract?.id) {
        fetchBalanceReport(selectedContract.id)
      }
    }
  }, [isOpen, selectedContract?.id])

  // Formik setup
  const validation = useFormik({
    enableReinitialize: false, // Changed to false to prevent resetting edited values
    initialValues: {
      contract_id: selectedContract?.id || "",
      contract_number: selectedContract?.contract_number || preSelectedContract?.contract_number || "",
      commodity_details: getCommodityDetails(selectedContract),
      total_quantity: 0,
      quantity_unit: getCommodityDetails(selectedContract)[0]?.quantity_unit || "",
      origin: selectedContract?.origin || selectedContract?.loading_location || "",
      destination: selectedContract?.destination || selectedContract?.unloading_location || "",
      loading_date: "",
      freight_payable_by: "Consignor",
      transporter_ids: [],
      notes: ""
    },
    validationSchema: Yup.object({
      loading_date: Yup.date()
        .min((() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d })(), "Loading date must be today or in future")
        .required("Loading date is required"),
      freight_payable_by: Yup.string()
        .oneOf(["Consignor", "Consignee"], "Invalid selection")
        .required("Freight payable by is required"),
      transporter_ids: Yup.array()
        .min(1, "Select at least 1 transporter")
        .max(5, "Maximum 5 transporters allowed")
        .required("Transporters are required"),
      origin: Yup.string().required("Origin is required"),
      destination: Yup.string().required("Destination is required"),
      commodity_details: Yup.array().of(
        Yup.object().shape({
          quantity: Yup.number()
            .transform((value, originalValue) => {
              // Handle empty string as undefined
              return originalValue === "" ? undefined : value
            })
            .test(
              "required-when-selected",
              "Quantity is required",
              function (value) {
                const { parent, from } = this
                // Get the index of current commodity in the array
                const commodityIndex = from[1]?.value?.commodity_details?.findIndex(c => c === parent)
                
                // Only require quantity if this commodity is selected
                if (selectedIndices.has(commodityIndex)) {
                  return value !== undefined && value !== null && value !== ""
                }
                return true
              }
            )
            .test(
              "positive",
              "Quantity must be positive",
              function (value) {
                if (value === undefined || value === null || value === "") return true
                return parseFloat(value) > 0
              }
            )
            .test(
              "check-pending-quantity",
              "Quantity exceeds pending quantity",
              function (value) {
                const { parent } = this
                if (!value || value === "") return true

                // Check against pending quantity using hierarchy IDs
                const pendingQty = getPendingQuantity(
                  parent.commodity_category_id,
                  parent.commodity_subcategory_id,
                  parent.commodity_variety_id,
                  parent.contract_quantity
                )
                
                if (parseFloat(value) > parseFloat(pendingQty)) {
                  return this.createError({
                    message: `Quantity (${parseFloat(value).toFixed(3)}) exceeds pending quantity (${parseFloat(pendingQty).toFixed(3)})`
                  })
                }

                return true
              }
            )
        })
      )
    }),
    onSubmit: (values) => {
      console.log("📤 Submitting transport request:", values)

      // Extract transporter IDs from react-select format
      const transporterIds = values.transporter_ids.map(t => t.value)

      const selectedCommodities = values.commodity_details.filter((_, i) => selectedIndices.has(i))
      if (selectedCommodities.length === 0) {
        Swal.fire({ icon: "warning", title: "No Commodity Selected", text: "Please select at least one commodity.", timer: 2500 })
        return
      }

      // Keep only selected commodities with a valid quantity.
      const commoditiesWithValidQty = selectedCommodities.filter(
        c => c.quantity !== "" && c.quantity !== null && c.quantity !== undefined && parseFloat(c.quantity) > 0
      )

      if (commoditiesWithValidQty.length === 0) {
        Swal.fire({ 
          icon: "warning", 
          title: "Missing Quantities", 
          text: "Please enter at least one valid quantity.", 
          timer: 2500 
        })
        return
      }

      // Format selected commodity details with quantity_unit
      const formattedCommodities = commoditiesWithValidQty.map(commodity => ({
        commodity_name: commodity.commodity_name,
        quantity: parseFloat(commodity.quantity),
        quantity_unit: values.quantity_unit
      }))

      const computedTotal = commoditiesWithValidQty.reduce((sum, c) => sum + (parseFloat(c.quantity) || 0), 0)

      const payload = {
        contract_id: values.contract_id,
        contract_number: values.contract_number,
        commodity_details: formattedCommodities,
        total_quantity: computedTotal,
        quantity_unit: values.quantity_unit,
        origin: values.origin,
        destination: values.destination,
        loading_date: values.loading_date,
        freight_payable_by: values.freight_payable_by,
        transporter_ids: transporterIds,
        notes: values.notes || ""
      }

      console.log("📦 Final payload:", payload)
      dispatch(createTransportRequest(payload))
    }
  })

  // Close modal and reset
  const handleClose = () => {
    dispatch(clearCreateTransportRequestState())
    setSelectedIndices(new Set())
    validation.resetForm()
    toggle()
  }

  // Prepare transporter options for react-select
  const transporterOptions = transporters.map(t => {
    const company = t.company || t
    const companyName = company.company_name || company.companyName || 'Unknown Company'
    const companyCode = company.company_code || company.companyCode || ''
    
    return {
      value: t.transporter_company_id,
      label: companyCode ? `${companyName} (${companyCode})` : companyName
    }
  })

  return (
    <Modal isOpen={isOpen} toggle={handleClose} size="lg" backdrop="static">
      <ModalHeader toggle={handleClose}>
        <i className="mdi mdi-truck-plus me-2 text-primary"></i>
        Create Transport Request
        {preSelectedContract && (
          <span className="badge bg-info ms-2 font-size-12">
            <i className="mdi mdi-link-variant me-1"></i>
            From Loading: {preSelectedContract.contract_number}
          </span>
        )}
      </ModalHeader>

      <Form onSubmit={(e) => {
        e.preventDefault()
        validation.handleSubmit()
        return false
      }}>
        <ModalBody style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              {/* Show info banner if contract is pre-selected */}
              {isContractPreSelected && preSelectedContract && (
                <Alert color="info" className="mb-3">
                  <i className="mdi mdi-information me-2"></i>
                  <strong>Contract Pre-Selected:</strong> This transport request will be created for contract{' '}
                  <strong>{preSelectedContract.contract_number}</strong> from the loading page.
                  {' '}
                  <Button
                    color="link"
                    size="sm"
                    className="p-0 align-baseline"
                    onClick={() => {
                      setIsContractPreSelected(false)
                      validation.setFieldValue('contract_id', '')
                    }}
                  >
                    Change Contract
                  </Button>
                </Alert>
              )}

              {/* Contract Information (Read-only) */}
              <div className="bg-light p-3 rounded mb-3">
                <h6 className="mb-3">
                  <i className="mdi mdi-file-document me-2 text-info"></i>
                  Contract Information
                </h6>
                <Row>
                  <Col md={6}>
                    <p className="mb-2">
                      <strong>Contract Number:</strong>{" "}
                      <span className="text-primary">
                        {selectedContract?.contract_no || selectedContract?.contract_number || preSelectedContract?.contract_number}
                      </span>
                    </p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-2">
                      <strong>Status:</strong>{" "}
                      <span className="badge bg-success">{selectedContract?.status || 'Active'}</span>
                    </p>
                  </Col>
                </Row>
              </div>

              {/* Commodity Details (Editable Quantity) */}
              <FormGroup>
                <Label className="form-label">
                  <i className="mdi mdi-package-variant me-2 text-success"></i>
                  Commodity Details
                  {balanceLoading && (
                    <small className="ms-2 text-muted">
                      <Spinner size="sm" className="me-1" />
                      Loading quantity info...
                    </small>
                  )}
                </Label>
                {balanceReport && (
                  <Alert color="info" className="mb-3 py-2">
                    <i className="mdi mdi-information me-2"></i>
                    <strong>Quantity Status:</strong> Showing available (pending) quantities for each commodity. You can request transport only for quantities that haven't been transported yet.
                  </Alert>
                )}
                <div className="table-responsive">
                  <Table bordered size="sm">
                    <thead className="table-light">
                      <tr>
                        <th
                          style={{ width: 60, cursor: 'pointer', textAlign: 'center', userSelect: 'none' }}
                          onClick={() => {
                            const commodities = validation.values.commodity_details
                            const allSelected = selectedIndices.size === commodities.length
                            setSelectedIndices(
                              allSelected
                                ? new Set()
                                : new Set(commodities.map((_, i) => i))
                            )
                          }}
                        >
                          <i
                            className={
                              validation.values.commodity_details.length > 0 &&
                              selectedIndices.size === validation.values.commodity_details.length
                                ? "mdi mdi-checkbox-marked text-primary"
                                : selectedIndices.size > 0
                                  ? "mdi mdi-minus-box text-primary"
                                  : "mdi mdi-checkbox-blank-outline text-muted"
                            }
                            style={{ fontSize: 18 }}
                          />
                          <span className="ms-1 small">All</span>
                        </th>
                        <th>Commodity</th>
                        <th style={{ minWidth: '100px' }}>Total Qty</th>
                        <th style={{ minWidth: '100px' }}>Loaded Qty</th>
                        <th style={{ minWidth: '100px' }}>Pending Qty <Badge color="warning" className="ms-1">To Request</Badge></th>
                        <th style={{ minWidth: '100px' }}>Request Qty *</th>
                        <th>Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validation.values.commodity_details.map((commodity, idx) => {
                        const pendingQty = getPendingQuantity(
                          commodity.commodity_category_id,
                          commodity.commodity_subcategory_id,
                          commodity.commodity_variety_id,
                          commodity.contract_quantity
                        )
                        const loadedQty = getLoadedQuantity(
                          commodity.commodity_category_id,
                          commodity.commodity_subcategory_id,
                          commodity.commodity_variety_id
                        )
                        
                        return (
                          <tr key={idx}>
                            <td
                              style={{ textAlign: 'center', cursor: 'pointer', userSelect: 'none', verticalAlign: 'middle' }}
                              onClick={() => {
                                setSelectedIndices(prev => {
                                  const next = new Set(prev)
                                  if (next.has(idx)) next.delete(idx)
                                  else next.add(idx)
                                  return next
                                })
                              }}
                            >
                              <i
                                className={
                                  selectedIndices.has(idx)
                                    ? "mdi mdi-checkbox-marked text-primary"
                                    : "mdi mdi-checkbox-blank-outline text-muted"
                                }
                                style={{ fontSize: 18 }}
                              />
                            </td>
                            <td>
                              <div>{commodity.commodity_name}</div>
                              {balanceReport && (
                                <small className="text-muted">Balance tracked</small>
                              )}
                            </td>
                            <td className="text-center">
                              <div className="fw-bold">{parseFloat(commodity.contract_quantity).toFixed(3)}</div>
                              <small className="text-muted">{commodity.quantity_unit}</small>
                            </td>
                            <td className="text-center">
                              <div className="fw-bold text-danger">{parseFloat(loadedQty).toFixed(3)}</div>
                              <small className="text-muted">{commodity.quantity_unit}</small>
                            </td>
                            <td className="text-center">
                              <Badge color="warning" pill className="p-2">
                                {parseFloat(pendingQty).toFixed(3)} {commodity.quantity_unit}
                              </Badge>
                            </td>
                            <td>
                              <Input
                                type="number"
                                name={`commodity_details[${idx}].quantity`}
                                value={commodity.quantity}
                                disabled={!selectedIndices.has(idx)}
                                onChange={(e) => {
                                  const newCommodities = [...validation.values.commodity_details];
                                  newCommodities[idx] = { ...newCommodities[idx], quantity: e.target.value };
                                  validation.setFieldValue('commodity_details', newCommodities);
                                  
                                  // Recalculate total quantity from selected rows
                                  const newTotal = getTotalQuantity(newCommodities, selectedIndices);
                                  validation.setFieldValue('total_quantity', newTotal);
                                }}
                                onBlur={validation.handleBlur}
                                invalid={
                                  validation.touched.commodity_details?.[idx]?.quantity &&
                                  validation.errors.commodity_details?.[idx]?.quantity
                                }
                                min="0"
                                step="0.001"
                                placeholder="Enter qty"
                                max={pendingQty}
                                title={`Maximum: ${parseFloat(pendingQty).toFixed(3)}`}
                              />
                              {selectedIndices.has(idx) && validation.touched.commodity_details?.[idx]?.quantity &&
                                validation.errors.commodity_details?.[idx]?.quantity && (
                                  <FormFeedback type="invalid" style={{ display: 'block' }}>
                                    {validation.errors.commodity_details[idx].quantity}
                                  </FormFeedback>
                                )}
                            </td>
                            <td>{commodity.quantity_unit}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                    <tfoot className="table-light">
                      <tr>
                        <th colSpan="5">Total Selected for Transport</th>
                        <th className="text-center">
                          <div className="fw-bold">{parseFloat(getTotalQuantity(validation.values.commodity_details, selectedIndices)).toFixed(3)}</div>
                        </th>
                        <th>{validation.values.quantity_unit}</th>
                      </tr>
                    </tfoot>
                  </Table>
                </div>
                {selectedIndices.size === 0 && validation.submitCount > 0 ? (
                  <div className="text-danger small mt-1">Select at least one commodity</div>
                ) : null}
              </FormGroup>

              {/* Location Details */}
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <Label className="form-label">
                      Origin <span className="text-danger">*</span>
                    </Label>
                    <Input
                      name="origin"
                      type="text"
                      placeholder="Enter origin location"
                      value={validation.values.origin}
                      onChange={validation.handleChange}
                      onBlur={validation.handleBlur}
                      invalid={
                        validation.touched.origin && validation.errors.origin ? true : false
                      }
                    />
                    {validation.touched.origin && validation.errors.origin ? (
                      <div className="invalid-feedback">{validation.errors.origin}</div>
                    ) : null}
                  </FormGroup>
                </Col>

                <Col md={6}>
                  <FormGroup>
                    <Label className="form-label">
                      Destination <span className="text-danger">*</span>
                    </Label>
                    <Input
                      name="destination"
                      type="text"
                      placeholder="Enter destination location"
                      value={validation.values.destination}
                      onChange={validation.handleChange}
                      onBlur={validation.handleBlur}
                      invalid={
                        validation.touched.destination && validation.errors.destination ? true : false
                      }
                    />
                    {validation.touched.destination && validation.errors.destination ? (
                      <div className="invalid-feedback">{validation.errors.destination}</div>
                    ) : null}
                  </FormGroup>
                </Col>
              </Row>

              {/* Loading Date & Freight Details */}
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <Label className="form-label">
                      Loading Date <span className="text-danger">*</span>
                    </Label>
                    <Input
                      name="loading_date"
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={validation.values.loading_date}
                      onChange={validation.handleChange}
                      onBlur={validation.handleBlur}
                      invalid={
                        validation.touched.loading_date && validation.errors.loading_date ? true : false
                      }
                    />
                    {validation.touched.loading_date && validation.errors.loading_date ? (
                      <div className="invalid-feedback">{validation.errors.loading_date}</div>
                    ) : null}
                  </FormGroup>
                </Col>

                <Col md={6}>
                  <FormGroup>
                    <Label className="form-label">
                      Freight Payable By <span className="text-danger">*</span>
                    </Label>
                    <div className="d-flex gap-3 mt-2">
                      <div className="form-check">
                        <input
                          type="radio"
                          id="consignor"
                          name="freight_payable_by"
                          value="Consignor"
                          checked={validation.values.freight_payable_by === "Consignor"}
                          onChange={(e) => {
                            if (e.target.checked) {
                              validation.setFieldValue("freight_payable_by", "Consignor")
                              validation.setFieldTouched("freight_payable_by", true)
                            }
                          }}
                          onClick={(e) => {
                            validation.setFieldValue("freight_payable_by", "Consignor")
                            validation.setFieldTouched("freight_payable_by", true)
                          }}
                          className="form-check-input"
                          style={{ cursor: 'pointer' }}
                        />
                        <label className="form-check-label" htmlFor="consignor" style={{ cursor: 'pointer' }}>
                          Consignor
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          type="radio"
                          id="consignee"
                          name="freight_payable_by"
                          value="Consignee"
                          checked={validation.values.freight_payable_by === "Consignee"}
                          onChange={(e) => {
                            if (e.target.checked) {
                              validation.setFieldValue("freight_payable_by", "Consignee")
                              validation.setFieldTouched("freight_payable_by", true)
                            }
                          }}
                          onClick={(e) => {
                            validation.setFieldValue("freight_payable_by", "Consignee")
                            validation.setFieldTouched("freight_payable_by", true)
                          }}
                          className="form-check-input"
                          style={{ cursor: 'pointer' }}
                        />
                        <label className="form-check-label" htmlFor="consignee" style={{ cursor: 'pointer' }}>
                          Consignee
                        </label>
                      </div>
                    </div>
                    {validation.touched.freight_payable_by && validation.errors.freight_payable_by ? (
                      <div className="text-danger small mt-1">{validation.errors.freight_payable_by}</div>
                    ) : null}
                  </FormGroup>
                </Col>
              </Row>

              {/* Select Transporters */}
              <FormGroup>
                <Label className="form-label">
                  Select Transporters <span className="text-danger">*</span>
                  <small className="text-muted ms-2">(Maximum 5)</small>
                </Label>
                {transportersLoading ? (
                  <div className="text-center py-3">
                    <Spinner size="sm" color="primary" /> Loading transporters...
                  </div>
                ) : (
                  <Select
                    name="transporter_ids"
                    isMulti
                    options={transporterOptions}
                    value={validation.values.transporter_ids}
                    onChange={(selected) => {
                      if (selected && selected.length <= 5) {
                        validation.setFieldValue("transporter_ids", selected)
                      } else if (selected && selected.length > 5) {
                        Swal.fire({
                          icon: "warning",
                          title: "Maximum Limit",
                          text: "You can select maximum 5 transporters only",
                          timer: 2000
                        })
                      }
                    }}
                    onBlur={() => validation.setFieldTouched("transporter_ids", true)}
                    classNamePrefix="select"
                    placeholder="Select transporters..."
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                    styles={{
                      control: (base) => ({
                        ...base,
                        borderColor: validation.touched.transporter_ids && validation.errors.transporter_ids
                          ? "#f46a6a"
                          : base.borderColor,
                        minHeight: '38px'
                      }),
                      menuPortal: (base) => ({
                        ...base,
                        zIndex: 9999
                      }),
                      menu: (base) => ({
                        ...base,
                        zIndex: 9999
                      }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isSelected ? '#556ee6' : state.isFocused ? '#f0f0f0' : 'white',
                        color: state.isSelected ? 'white' : 'black',
                        cursor: 'pointer'
                      })
                    }}
                  />
                )}
                {validation.touched.transporter_ids && validation.errors.transporter_ids ? (
                  <div className="text-danger small mt-1">{validation.errors.transporter_ids}</div>
                ) : null}
                {validation.values.transporter_ids?.length > 0 && (
                  <small className="text-info mt-1 d-block">
                    <i className="mdi mdi-information me-1"></i>
                    {validation.values.transporter_ids.length} transporter(s) selected
                  </small>
                )}
              </FormGroup>

              {/* Notes */}
              <FormGroup>
                <Label className="form-label">Notes (Optional)</Label>
                <Input
                  name="notes"
                  type="textarea"
                  rows="3"
                  placeholder="Add any additional notes or requirements..."
                  value={validation.values.notes}
                  onChange={validation.handleChange}
                />
              </FormGroup>

              {createError && (
                <Alert color="danger">
                  <i className="mdi mdi-alert-circle me-2"></i>
                  {createError}
                </Alert>
              )}
            </ModalBody>

            <ModalFooter>
              <Button color="secondary" onClick={handleClose} disabled={createLoading}>
                <i className="mdi mdi-close me-1"></i>
                Cancel
              </Button>
              <Button color="primary" type="submit" disabled={createLoading}>
                {createLoading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <i className="mdi mdi-check me-1"></i>
                    Create Request
                  </>
                )}
              </Button>
            </ModalFooter>
          </Form>
    </Modal>
  )
}

export default CreateTransportRequestModal
