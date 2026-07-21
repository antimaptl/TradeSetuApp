import Breadcrumb from "components/Common/Breadcrumb"
import ContractSearchForm from "components/Common/ContractSearchForm"
import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import "../../assets/scss/custom/pages/_contract.scss"
import {
  CardTitle,
  Col,
  Container,
  Form,
  Input,
  Label,
  Row,
  CardBody,
  Card,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import SimpleBar from "simplebar-react"
import Select from "react-select"
import Swal from "sweetalert2"

import { useFormik } from "formik"
import * as Yup from "yup"

// Import Redux actions
import {
  searchInvoiceContracts,
  clearSearchInvoiceContractsState,
  addInvoice,
  clearAddInvoiceState,
  getAllParties,
  getCategories,
  getAllContractsWithInvoices,
} from "store/actions"

const SendNewInvoice = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { searchResults, loading, error, success, contracts, contractsLoading, contractsError, addLoading, addError, addSuccess } = useSelector(
    state => state.SendNewInvoice
  )
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)

  // Get logged in company ID for ownership check
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
  const loggedInCompanyId = authUser?.company_id

  const [showTable, setShowTable] = useState(false)
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [invoiceCommodityDetails, setInvoiceCommodityDetails] = useState([])
  
  // Debug logging
  useEffect(() => {
    console.log("🔍 Redux State Debug:", {
      searchResults,
      loading,
      error,
      success,
      contracts,
      contractsLoading,
      contractsError,
      searchResultsCount: searchResults?.length,
      contractsCount: contracts?.length,
      showTable
    })
  }, [searchResults, loading, error, success, contracts, contractsLoading, contractsError, showTable])

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      seller: "",
      buyer: "",
      commodity: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
      price: "",
    },

    validationSchema: Yup.object().test(
      "at-least-one",
      "Please fill at least one field to search for contracts",
      function (values) {
        const hasValue = Object.values(values).some(
          value => value !== "" && value !== null && value !== undefined
        )
        if (!hasValue) {
          return this.createError({
            path: "at-least-one",
            message: "Please fill at least one field to search for contracts",
          })
        }
        return true
      }
    ),

    onSubmit: values => {
      console.log("Form Submitted:", values)
      dispatch(searchInvoiceContracts(values))
      setShowTable(true)
    },
  })

  // State for advance payment method
  const [advancePaymentMethod, setAdvancePaymentMethod] = useState("percentage") // 'percentage' or 'amount'
  const [contractValue, setContractValue] = useState(0)
  const [advancePercentage, setAdvancePercentage] = useState(20)
  const [advanceAmount, setAdvanceAmount] = useState(0)

  // Invoice Form Validation
  const invoiceValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      invoice_type: "Proforma Invoice",
      invoice_date: "",
      payment_due_date: "",
      upload_invoice: "",
    },

    validationSchema: Yup.object({}),

    onSubmit: values => {
      const selectedCommodities = invoiceCommodityDetails
        .filter(item => item.selected)
        .map(item => ({
          contract_commodity_detail_id: item.contract_commodity_detail_id,
          quantity: parseFloat(item.invoice_quantity) || 0,
        }))
        .filter(item => item.contract_commodity_detail_id && item.quantity > 0)

      if (selectedCommodities.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "Commodity Required",
          text: "Select at least one commodity and enter a valid quantity.",
          confirmButtonColor: "#556ee6",
        })
        return
      }

      const invoiceData = {
        contract_id: parseInt(selectedContract?.id),
        invoice_type: "Proforma Invoice",
        invoiceCommodityDetails: selectedCommodities,
        contract_value: parseFloat(contractValue),
        advance_payment_input_method: advancePaymentMethod,
        advance_percentage: parseFloat(advancePercentage.toFixed(2)),
        advance_amount: parseFloat(advanceAmount.toFixed(2)),
      }

      if (values.invoice_date) invoiceData.invoice_date = values.invoice_date
      if (values.payment_due_date) invoiceData.payment_due_date = values.payment_due_date
      if (values.upload_invoice) invoiceData.upload_invoice = values.upload_invoice
      
      console.log("Submitting Proforma Invoice:", invoiceData)
      dispatch(addInvoice(invoiceData))
    },
  })

  // Handle invoice submission success
  useEffect(() => {
    if (addSuccess) {
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Invoice added successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      })
      setShowInvoiceModal(false)
      invoiceValidation.resetForm()
      setInvoiceCommodityDetails([])
      dispatch(clearAddInvoiceState())
    }
  }, [addSuccess])

  // Handle invoice submission error
  useEffect(() => {
    if (addError) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: addError || 'Failed to add invoice',
        confirmButtonColor: '#556ee6',
      })
      dispatch(clearAddInvoiceState())
    }
  }, [addError])

  // Fetch initial data
  useEffect(() => {
    console.log("🔄 Fetching initial data...")
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
    dispatch(getAllParties())
    dispatch(getAllContractsWithInvoices())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // Set initial 10 active contracts
  useEffect(() => {
    if (contracts && contracts.length > 0 && !success) {
      console.log("📋 All Contracts received:", contracts)
      const activeContracts = contracts
        .filter(contract => contract.status === 'active')
        .slice(0, 10)
      console.log("✅ Active contracts to display:", activeContracts)
      if (activeContracts.length > 0) {
        dispatch({
          type: 'SEARCH_INVOICE_CONTRACTS_SUCCESSFUL',
          payload: activeContracts
        })
        setShowTable(true)
      } else {
        console.warn("⚠️ No active contracts found")
      }
    }
  }, [contracts, success, dispatch])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchInvoiceContractsState())
    }
  }, [dispatch])

  // Update party options for seller and buyer
  useEffect(() => {
    if (parties && parties.length > 0) {
      const options = parties.map(party => ({
        value: party.party_name,
        label: party.party_name
      }))
      setSellerOptions(options)
      setBuyerOptions(options)
    }
  }, [parties])

  // Update commodity options from categories
  useEffect(() => {
    if (categories && categories.length > 0) {
      const commodityOpts = categories.map(category => ({
        value: category.category_name || category.commodity_name,
        label: category.category_name || category.commodity_name
      }))
      setCommodityOptions(commodityOpts)
    } else {
      setCommodityOptions([])
    }
  }, [categories])

  // Show table when search results are available
  useEffect(() => {
    if (success && searchResults) {
      setShowTable(true)
    }
  }, [success, searchResults])

  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  // Unit conversion helper
  const convertToKG = (quantity, unit) => {
    const conversions = {
      'Quintal': 100,
      'Metric Ton': 1000,
      'KG': 1,
      'Liter': 1, // For liquids, no conversion
    }
    return quantity * (conversions[unit] || 1)
  }

  const getContractCommodities = contract =>
    contract?.commodityDetails || contract?.commodity_details || []

  // Calculate contract value from commodities
  const calculateContractValue = commodities => {
    if (!commodities || commodities.length === 0) return 0

    return commodities.reduce((total, commodity) => {
      const quantity = parseFloat(commodity.quantity) || 0
      const price = parseFloat(commodity.price) || 0
      const quantityUnit = commodity.quantity_unit || 'Quintal'
      const priceUnit = commodity.price_unit || 'Quintal'

      // Convert both to same unit (KG) for calculation
      const quantityInKG = convertToKG(quantity, quantityUnit)
      const pricePerKG = price / convertToKG(1, priceUnit)

      const lineValue = quantityInKG * pricePerKG
      return total + lineValue
    }, 0)
  }

  const calculateContractValueFromInvoiceRows = rows => {
    if (!rows || rows.length === 0) return 0

    return rows.reduce((total, item) => {
      if (!item.selected) return total
      const quantity = parseFloat(item.invoice_quantity) || 0
      if (!quantity) return total
      const price = parseFloat(item.price) || 0
      const quantityUnit = item.quantity_unit || "Quintal"
      const priceUnit = item.price_unit || "Quintal"
      const quantityInKG = convertToKG(quantity, quantityUnit)
      const pricePerKG = price / convertToKG(1, priceUnit)
      return total + quantityInKG * pricePerKG
    }, 0)
  }

  const handleSendInvoice = contract => {
    setSelectedContract(contract)
    
    // Calculate contract value from commodities
    const commodities = getContractCommodities(contract)
    const calculatedValue = calculateContractValue(commodities)

    const invoiceRows = commodities.map((commodity, index) => {
      const availableQuantity = parseFloat(commodity.quantity) || 0
      return {
        local_id: commodity.id || commodity.contract_commodity_detail_id || `${index}`,
        contract_commodity_detail_id: commodity.id || commodity.contract_commodity_detail_id,
        commodity_name: commodity.commodity_name || "N/A",
        commodity_variety_name: commodity.commodity_variety_name || "N/A",
        quantity_unit: commodity.quantity_unit || "",
        price_unit: commodity.price_unit || "",
        price: commodity.price || 0,
        available_quantity: availableQuantity,
        invoice_quantity: availableQuantity,
        selected: true,
      }
    })

    setInvoiceCommodityDetails(invoiceRows)
    setContractValue(calculatedValue)
    
    // Set default advance (20% of contract value)
    const defaultAdvance = (calculatedValue * 20) / 100
    setAdvancePercentage(20)
    setAdvanceAmount(defaultAdvance)
    setAdvancePaymentMethod("percentage")
    
    setShowInvoiceModal(true)
  }

  const handleToggleInvoiceCommodity = index => {
    setInvoiceCommodityDetails(prev => {
      const next = [...prev]
      next[index] = { ...next[index], selected: !next[index].selected }
      return next
    })
  }

  const handleInvoiceCommodityQuantityChange = (index, value) => {
    setInvoiceCommodityDetails(prev => {
      const next = [...prev]
      const maxQuantity = parseFloat(next[index].available_quantity) || 0
      const inputQuantity = parseFloat(value)
      const safeQuantity = isNaN(inputQuantity)
        ? ""
        : Math.max(0, Math.min(inputQuantity, maxQuantity))
      next[index] = { ...next[index], invoice_quantity: safeQuantity }
      return next
    })
  }

  useEffect(() => {
    const recalculatedValue = calculateContractValueFromInvoiceRows(invoiceCommodityDetails)
    setContractValue(recalculatedValue)
  }, [invoiceCommodityDetails])

  useEffect(() => {
    if (advancePaymentMethod === "percentage") {
      const calculatedAmount = (contractValue * (parseFloat(advancePercentage) || 0)) / 100
      setAdvanceAmount(calculatedAmount)
    } else {
      const calculatedPercentage = contractValue > 0
        ? ((parseFloat(advanceAmount) || 0) / contractValue) * 100
        : 0
      setAdvancePercentage(Math.round(calculatedPercentage * 100) / 100)
    }
  }, [contractValue, advancePaymentMethod])

  // Handle advance payment calculation
  const handleAdvancePercentageChange = (value) => {
    const percentage = parseFloat(value) || 0
    // Limit to 2 decimal places
    const limitedPercentage = Math.round(percentage * 100) / 100
    setAdvancePercentage(limitedPercentage)
    const calculatedAmount = (contractValue * limitedPercentage) / 100
    setAdvanceAmount(calculatedAmount)
  }

  const handleAdvanceAmountChange = (value) => {
    const amount = parseFloat(value) || 0
    setAdvanceAmount(amount)
    const calculatedPercentage = contractValue > 0 ? (amount / contractValue) * 100 : 0
    // Limit to 2 decimal places
    const limitedPercentage = Math.round(calculatedPercentage * 100) / 100
    setAdvancePercentage(limitedPercentage)
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Sending New Invoice")}
          breadcrumbItem={t("Sending New Invoice Page")}
        />

        <Row>
          <Col>
            <Row>
              <Col lg={12}>
                <ContractSearchForm
                  title="Search Contract for Sending New Invoice :"
                  validation={validation}
                  sellerOptions={sellerOptions}
                  buyerOptions={buyerOptions}
                  commodityOptions={commodityOptions}
                  onClear={() => {
                    validation.resetForm({
                      values: {
                        seller: "",
                        buyer: "",
                        commodity: "",
                        contractno: "",
                        contractDeliveryStartDate: "",
                        contractDeliveryendDate: "",
                        price: "",
                      },
                      touched: {},
                      errors: {},
                    })
                    dispatch(clearSearchInvoiceContractsState())
                    setShowTable(false)
                  }}
                  showValidationError={true}
                />
              </Col>
            </Row>

                      {/* Results Table */}
                      {showTable && (
                        <Row>
                          <Col lg={12}>
                            <Card>
                              <CardBody>
                                <CardTitle className="mb-4">
                                  Contract Search Results
                                  {searchResults && searchResults.length > 0 && (
                                    <Badge color="primary" className="ms-2 font-size-12">
                                      {searchResults.length} contract{searchResults.length > 1 ? 's' : ''} found
                                    </Badge>
                                  )}
                                </CardTitle>
                                {loading || contractsLoading ? (
                                  <div className="text-center py-5">
                                    <BootstrapSpinner color="primary" />
                                    <p className="mt-2">Loading contracts...</p>
                                  </div>
                                ) : error ? (
                                  <div className="alert alert-danger">
                                    <i className="mdi mdi-alert-circle me-2"></i>
                                    Error loading contracts: {error}
                                  </div>
                                ) : searchResults && searchResults.length > 0 ? (
                                  <div>
                                    {searchResults.map((contract, index) => {
                                      // Check ownership
                                      const isOwner = contract.company_id === loggedInCompanyId
                                      
                                      // Extract contract details
                                      const commodities = contract.commodityDetails || contract.commodity_details || []
                                      const invoices = contract.invoices || contract.invoice_details || []
                                      const commodityNames = commodities.map(c => c.commodity_name).join(', ')
                                      const totalQuantity = commodities.reduce((sum, c) => {
                                        const qty = parseFloat(c.quantity) || 0
                                        return sum + qty
                                      }, 0)
                                      const quantityUnit = commodities[0]?.quantity_unit || ''
                                      
                                      // Format dates
                                      const formatDate = (dateStr) => {
                                        if (!dateStr) return 'N/A'
                                        const date = new Date(dateStr)
                                        return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
                                      }
                                      
                                      return (
                                        <Card 
                                          key={contract.id || index} 
                                          className="mb-3 border shadow-sm"
                                          style={{
                                            borderLeft: isOwner ? '5px solid #0ab39c' : '5px solid #f1f1f1',
                                            backgroundColor: isOwner ? '#f0fdf9' : '#ffffff'
                                          }}
                                        >
                                          <CardBody className="p-3">
                                            <Row className="align-items-center">
                                              {/* Contract Number Badge */}
                                              <Col xs={12} md={2} className="mb-2 mb-md-0">
                                                <div className="d-flex align-items-center">
                                                  <div className={`avatar-sm ${isOwner ? 'bg-success' : 'bg-secondary'} rounded d-flex align-items-center justify-content-center me-2`}>
                                                    <i className="mdi mdi-file-document text-white font-size-20"></i>
                                                  </div>
                                                  <div style={{ flexGrow: 1 }}>
                                                    <div className="text-muted small mb-1"><strong>Contract No</strong></div>
                                                    <h6 className="mb-0 font-size-14">{contract.contract_no || contract.contract_number || 'N/A'}</h6>
                                                    <Badge 
                                                      color={isOwner ? "success" : "light"} 
                                                      className={`font-size-10 mt-1 ${!isOwner ? 'border' : ''}`}
                                                    >
                                                      <i className={`mdi ${isOwner ? 'mdi-check-decagram' : 'mdi-share-variant'} me-1`}></i>
                                                      {isOwner ? "Your Contract" : "Shared Contract"}
                                                    </Badge>
                                                  </div>
                                                </div>
                                              </Col>

                                              {/* Seller */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Seller</strong></div>
                                                <div className="font-weight-medium font-size-13">{contract.seller_name || 'N/A'}</div>
                                              </Col>

                                              {/* Buyer */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Buyer</strong></div>
                                                <div className="font-weight-medium font-size-13">{contract.buyer_name || 'N/A'}</div>
                                              </Col>

                                              {/* Commodity */}
                                              <Col xs={6} md={2} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Commodity</strong></div>
                                                <div className="font-weight-medium font-size-13">
                                                  {commodityNames || 'N/A'}
                                                  {commodities.length > 1 && (
                                                    <span className="badge bg-info ms-1 font-size-10">{commodities.length}</span>
                                                  )}
                                                </div>
                                                <div className="text-muted font-size-11">
                                                  {totalQuantity > 0 ? `${totalQuantity} ${quantityUnit}` : ''}
                                                </div>
                                              </Col>

                                              {/* Price */}
                                              <Col xs={6} md={1} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Price</strong></div>
                                                <div className="font-weight-medium font-size-13">
                                                  {(() => {
                                                    if (commodities.length === 1) {
                                                      const price = commodities[0]?.price || 'N/A'
                                                      const unit = commodities[0]?.price_unit || ''
                                                      return `₹${price}${unit ? `/${unit}` : ''}`
                                                    } else if (commodities.length > 1) {
                                                      const avgPrice = (commodities.reduce((sum, c) => sum + (parseFloat(c.price) || 0), 0) / commodities.length).toFixed(2)
                                                      return `₹${avgPrice} avg`
                                                    }
                                                    return 'N/A'
                                                  })()}
                                                </div>
                                              </Col>

                                              {/* Status & Invoices */}
                                              <Col xs={6} md={1} className="mb-2 mb-md-0">
                                                <div className="text-muted small mb-1"><strong>Status</strong></div>
                                                <div>
                                                  <span className={`badge ${
                                                    contract.status === 'active' ? 'bg-success' :
                                                    contract.status === 'pending' ? 'bg-warning' :
                                                    'bg-secondary'
                                                  } font-size-11`}>
                                                    {contract.status || 'N/A'}
                                                  </span>
                                                </div>
                                                <div className="text-muted font-size-11 mt-1">
                                                  {invoices.length > 0 ? (
                                                    <span>
                                                      <i className="mdi mdi-file-document-outline me-1"></i>
                                                      {invoices.length} Invoice{invoices.length > 1 ? 's' : ''}
                                                    </span>
                                                  ) : (
                                                    <span className="text-danger">No invoices</span>
                                                  )}
                                                </div>
                                              </Col>

                                              {/* Action Buttons */}
                                              <Col xs={12} md={2} className="text-end">
                                                <div className="d-flex flex-wrap gap-1 justify-content-end">
                                                  <Button
                                                    color="info"
                                                    size="sm"
                                                    onClick={() => handleViewDetails(contract)}
                                                    title="View Details"
                                                  >
                                                    <i className="mdi mdi-eye"></i>
                                                  </Button>
                                                  <Button
                                                    color="success"
                                                    size="sm"
                                                    onClick={() => handleSendInvoice(contract)}
                                                    title="Send New Invoice"
                                                  >
                                                    <i className="mdi mdi-email-send"></i>
                                                  </Button>
                                                </div>
                                              </Col>
                                            </Row>
                                          </CardBody>
                                        </Card>
                                      )
                                    })}
                                  </div>
                                ) : (
                                  <div className="alert alert-info" role="alert">
                                    <i className="mdi mdi-information-outline me-2"></i>
                                    No contracts found matching your search criteria.
                                  </div>
                                )}
                              </CardBody>
                            </Card>
                          </Col>
                        </Row>
                      )}
          </Col>
        </Row>

        {/* MODAL FOR CONTRACT DETAILS */}
        <Modal isOpen={showModal} toggle={() => setShowModal(false)} size="xl">
          <ModalHeader toggle={() => setShowModal(false)} className="bg-primary text-white">
            <i className="bx bx-file me-2"></i>
            Contract Details
          </ModalHeader>

          <ModalBody className="p-4">
            {selectedContract && (
              <div>
                {/* Header Card with Contract Number and Status */}
                <Card className="border-0 shadow-sm bg-soft-primary mb-3">
                  <CardBody className="p-4">
                    <div className="d-flex align-items-center">
                      <div className="flex-shrink-0">
                        <i className="bx bx-file text-primary" style={{ fontSize: '48px' }}></i>
                      </div>
                      <div className="flex-grow-1 ms-3">
                        <h5 className="mb-1 font-size-16">{selectedContract.contract_number || 'N/A'}</h5>
                        <Badge 
                          color={
                            selectedContract.status === 'active' ? 'success' :
                            selectedContract.status === 'pending' ? 'warning' :
                            'secondary'
                          }
                          className="font-size-12"
                        >
                          {selectedContract.status?.toUpperCase() || 'N/A'}
                        </Badge>
                      </div>
                    </div>
                  </CardBody>
                </Card>

                {/* Basic Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-information-outline me-2 font-size-18"></i>
                      Basic Information
                    </h5>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">INCOTERM</p>
                          <p className="font-weight-medium mb-0">{selectedContract.incoterm || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">BROKER FOR</p>
                          <p className="font-weight-medium mb-0">{selectedContract.broker_for || 'N/A'}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Parties Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-account-multiple-outline me-2 font-size-18"></i>
                      Parties Information
                    </h5>
                    <Row>
                      <Col md={6} className="border-end">
                        <h6 className="text-success mb-3">Seller Details</h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">SELLER NAME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.seller_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">REPRESENTATIVE</p>
                          <p className="font-weight-medium mb-0">{selectedContract.seller_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.seller_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER</p>
                            <p className="font-weight-medium mb-0">{selectedContract.seller_broker_name}</p>
                          </div>
                        )}
                      </Col>
                      <Col md={6}>
                        <h6 className="text-info mb-3">Buyer Details</h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">BUYER NAME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.buyer_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">REPRESENTATIVE</p>
                          <p className="font-weight-medium mb-0">{selectedContract.buyer_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.buyer_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER</p>
                            <p className="font-weight-medium mb-0">{selectedContract.buyer_broker_name}</p>
                          </div>
                        )}
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Delivery Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-truck-delivery-outline me-2 font-size-18"></i>
                      Delivery Information
                    </h5>
                    <Row>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">ORIGIN</p>
                          <p className="font-weight-medium mb-0">{selectedContract.origin || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DESTINATION</p>
                          <p className="font-weight-medium mb-0">{selectedContract.destination || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">TRANSPORTATION BY</p>
                          <p className="font-weight-medium mb-0">{selectedContract.transportation_by || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DELIVERY PERIOD</p>
                          <p className="font-weight-medium mb-0">
                            {selectedContract.delivery_period_from ? new Date(selectedContract.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} to{' '}
                            {selectedContract.delivery_period_to ? new Date(selectedContract.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'}
                          </p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">DELIVERY BASIS</p>
                          <p className="font-weight-medium mb-0">{selectedContract.delivery_basis || 'N/A'}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Payment Terms */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-4">
                    <h5 className="text-primary mb-3">
                      <i className="mdi mdi-currency-inr me-2 font-size-18"></i>
                      Payment Terms
                    </h5>
                    <Row>
                      <Col md={3}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">PAYMENT TERM</p>
                          <p className="font-weight-medium mb-0">{selectedContract.payment_term || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">FREE TIME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">DEMURRAGE</p>
                          <p className="font-weight-medium mb-0">₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Commodity Details Section */}
                {((selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0) ||
                  (selectedContract.commodity_details && selectedContract.commodity_details.length > 0)) && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-package-variant me-2 font-size-18"></i>
                        Commodity Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Commodity</th>
                              <th>Subcategory</th>
                              <th>Variety</th>
                              <th>Quantity</th>
                              <th>Price</th>
                              <th>Quality Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedContract.commodityDetails || selectedContract.commodity_details || []).map((commodity, idx) => (
                              <tr key={commodity.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{commodity.commodity_name || 'N/A'}</td>
                                <td>{commodity.commodity_subcategory_name || 'N/A'}</td>
                                <td>{commodity.commodity_variety_name || 'N/A'}</td>
                                <td>
                                  {commodity.quantity || 'N/A'} {commodity.quantity_unit || ''}
                                  {commodity.quantity_tolerance && (
                                    <span className="text-muted"> (±{commodity.quantity_tolerance}%)</span>
                                  )}
                                </td>
                                <td>₹{commodity.price || 'N/A'}/{commodity.price_unit || ''}</td>
                                <td>
                                  {commodity.quality_rebate_schedule_type === 'QualityAndRebateScheduleList' && commodity.quality_rebate_schedule_name ? (
                                    <Badge color="primary">{commodity.quality_rebate_schedule_name}</Badge>
                                  ) : commodity.quality_rebate_schedule_type === 'manual' && commodity.file_path ? (
                                    <Badge color="info">Manual ({commodity.file_path})</Badge>
                                  ) : (
                                    <Badge color="secondary">{commodity.quality_rebate_schedule_type || 'N/A'}</Badge>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>
                )}

                {selectedContract.others_terms && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-text-box-outline me-2 font-size-18"></i>
                        Other Terms & Conditions
                      </h5>
                      <p className="text-muted mb-0">{selectedContract.others_terms}</p>
                    </CardBody>
                  </Card>
                )}

                {/* Invoice Details Section */}
                {((selectedContract.invoices && selectedContract.invoices.length > 0) ||
                  (selectedContract.invoice_details && selectedContract.invoice_details.length > 0)) && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-file-document-outline me-2 font-size-18"></i>
                        Invoice Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Invoice No</th>
                              <th>Type</th>
                              <th>Amount</th>
                              <th>Invoice Date</th>
                              <th>Payment Due Date</th>
                              <th>Status</th>
                              <th>Document</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedContract.invoices || selectedContract.invoice_details || []).map((invoice, idx) => (
                              <tr key={invoice.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{invoice.invoice_no || invoice.invoice_number || 'N/A'}</td>
                                <td>
                                  <Badge 
                                    color={
                                      invoice.type_of_invoice === 'Final Invoice' ? 'success' :
                                      invoice.type_of_invoice === 'Proforma Invoice' ? 'info' :
                                      'warning'
                                    }
                                  >
                                    {invoice.type_of_invoice || 'N/A'}
                                  </Badge>
                                </td>
                                <td>₹{invoice.invoiced_amount || invoice.amount || 'N/A'}</td>
                                <td>
                                  {invoice.invoice_date ? 
                                    new Date(invoice.invoice_date).toLocaleDateString('en-IN', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    }) : 'N/A'}
                                </td>
                                <td>
                                  {invoice.payment_due_date ? 
                                    new Date(invoice.payment_due_date).toLocaleDateString('en-IN', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    }) : 'N/A'}
                                </td>
                                <td>
                                  <Badge 
                                    color={
                                      invoice.status === 'paid' ? 'success' :
                                      invoice.status === 'pending' ? 'warning' :
                                      invoice.status === 'overdue' ? 'danger' :
                                      'secondary'
                                    }
                                  >
                                    {invoice.status || 'Pending'}
                                  </Badge>
                                </td>
                                <td>
                                  {invoice.upload_invoice || invoice.document_path ? (
                                    <a 
                                      href={invoice.upload_invoice || invoice.document_path} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="btn btn-sm btn-outline-primary"
                                    >
                                      <i className="mdi mdi-file-pdf-box me-1"></i>
                                      View
                                    </a>
                                  ) : (
                                    <span className="text-muted">N/A</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>
                )}

                <div className="mt-4 text-end">
                  <Button
                    color="primary"
                    size="lg"
                    onClick={() => {
                      setShowModal(false)
                      setShowInvoiceModal(true)
                    }}
                  >
                    <i className="mdi mdi-email-send me-1"></i>
                    Proceed to Send Invoice
                  </Button>
                </div>
              </div>
            )}
          </ModalBody>
        </Modal>

        {/* MODAL FOR SEND PROFORMA INVOICE */}
        <Modal isOpen={showInvoiceModal} toggle={() => setShowInvoiceModal(false)} size="xl">
          <ModalHeader toggle={() => setShowInvoiceModal(false)} className="bg-primary text-white">
            <i className="mdi mdi-file-document-outline me-2"></i>
            Create Proforma Invoice – {selectedContract?.contract_number}
          </ModalHeader>

          <ModalBody className="p-4">
            {addError && (
              <div className="alert alert-danger" role="alert">
                <i className="mdi mdi-alert-outline me-2"></i>
                {addError}
              </div>
            )}

            <Form
              onSubmit={e => {
                e.preventDefault()
                invoiceValidation.handleSubmit()
                return false
              }}
            >
              {/* Contract Summary Card */}
              <Card className="border-0 bg-soft-info mb-4">
                <CardBody className="p-3">
                  <Row className="align-items-center">
                    <Col md={8}>
                      <h6 className="mb-2 text-primary">
                        <i className="mdi mdi-file-document-outline me-2"></i>
                        Contract: {selectedContract?.contract_number}
                      </h6>
                      <div className="d-flex gap-4 text-muted font-size-13">
                        <span>
                          <i className="mdi mdi-account-outline me-1"></i>
                          Seller: <strong>{selectedContract?.seller_name}</strong>
                        </span>
                        <span>
                          <i className="mdi mdi-account-outline me-1"></i>
                          Buyer: <strong>{selectedContract?.buyer_name}</strong>
                        </span>
                      </div>
                    </Col>
                    <Col md={4} className="text-end">
                      <div className="text-muted font-size-12 mb-1">Total Contract Value</div>
                      <h4 className="mb-0 text-success">
                        ₹{contractValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </h4>
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              {/* Commodity Selection Table */}
              {selectedContract && invoiceCommodityDetails.length > 0 && (
                <Card className="border shadow-sm mb-4">
                  <CardBody className="p-3">
                    <h6 className="text-primary mb-3">
                      <i className="mdi mdi-package-variant me-2"></i>
                      Select Commodities For Invoice
                    </h6>
                    <div className="table-responsive">
                      <Table className="table table-sm table-bordered mb-0 font-size-12">
                        <thead className="bg-light">
                          <tr>
                            <th style={{ width: 60 }}>Select</th>
                            <th>#</th>
                            <th>Commodity</th>
                            <th>Variety</th>
                            <th>Available Qty</th>
                            <th>Invoice Qty</th>
                            <th>Price</th>
                            <th className="text-end">Line Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoiceCommodityDetails.map((commodity, idx) => {
                            const quantity = parseFloat(commodity.invoice_quantity) || 0
                            const price = parseFloat(commodity.price) || 0
                            const quantityUnit = commodity.quantity_unit || "Quintal"
                            const priceUnit = commodity.price_unit || "Quintal"
                            const quantityInKG = convertToKG(quantity, quantityUnit)
                            const pricePerKG = price / convertToKG(1, priceUnit)
                            const lineValue = quantityInKG * pricePerKG

                            return (
                              <tr key={commodity.local_id || idx}>
                                <td className="text-center align-middle">
                                  <Input
                                    type="checkbox"
                                    checked={commodity.selected}
                                    onChange={() => handleToggleInvoiceCommodity(idx)}
                                  />
                                </td>
                                <td>{idx + 1}</td>
                                <td>{commodity.commodity_name || "N/A"}</td>
                                <td>{commodity.commodity_variety_name || "N/A"}</td>
                                <td>
                                  {commodity.available_quantity} {quantityUnit}
                                </td>
                                <td style={{ minWidth: 190 }}>
                                  <Input
                                    type="number"
                                    min="0"
                                    max={commodity.available_quantity}
                                    step="0.001"
                                    value={commodity.invoice_quantity}
                                    onChange={e => handleInvoiceCommodityQuantityChange(idx, e.target.value)}
                                    disabled={!commodity.selected}
                                  />
                                  <small className="text-muted">Max: {commodity.available_quantity} {quantityUnit}</small>
                                </td>
                                <td>₹{price.toLocaleString("en-IN")} / {priceUnit}</td>
                                <td className="text-end fw-medium">
                                  {commodity.selected
                                    ? `₹${lineValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                    : "-"}
                                </td>
                              </tr>
                            )
                          })}
                          <tr className="table-active">
                            <td colSpan="7" className="text-end fw-bold">Selected Contract Value:</td>
                            <td className="text-end fw-bold text-success">
                              ₹{contractValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                    </div>
                  </CardBody>
                </Card>
              )}

              {/* Invoice Dates */}
              <Card className="border shadow-sm mb-4">
                <CardBody className="p-4">
                  <h6 className="text-primary mb-3">
                    <i className="mdi mdi-calendar-range me-2"></i>
                    Invoice Dates
                  </h6>
                  <Row>
                    <Col lg={6}>
                      <Label className="fw-medium">Invoice Date</Label>
                      <Input
                        type="date"
                        name="invoice_date"
                        value={invoiceValidation.values.invoice_date}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                    </Col>
                    <Col lg={6}>
                      <Label className="fw-medium">Payment Due Date</Label>
                      <Input
                        type="date"
                        name="payment_due_date"
                        value={invoiceValidation.values.payment_due_date}
                        onChange={invoiceValidation.handleChange}
                        onBlur={invoiceValidation.handleBlur}
                      />
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              {/* Invoice Upload Section (Optional) */}
              <Card className="border shadow-sm mb-4">
                <CardBody className="p-4">
                  <h6 className="text-primary mb-4">
                    <i className="mdi mdi-file-edit-outline me-2"></i>
                    Upload Invoice Document
                  </h6>

                  <Row>
                    <Col lg={12}>
                      <div className="form-group mb-3">
                        <Label className="fw-medium">
                          Upload Invoice <span className="text-muted font-size-11">(Optional)</span>
                        </Label>
                        <Input
                          type="file"
                          name="upload_invoice"
                          className="form-control"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files[0]
                            if (file) {
                              invoiceValidation.setFieldValue("upload_invoice", `/uploads/invoices/${file.name}`)
                            }
                          }}
                          onBlur={invoiceValidation.handleBlur}
                        />
                        <div className="text-muted font-size-11 mt-1">
                          <i className="mdi mdi-information-outline me-1"></i>
                          Accepted formats: PDF, JPG, PNG. Invoice details will be auto-generated from contract information.
                        </div>
                      </div>
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              {/* Advance Payment Section */}
              <Card className="border shadow-sm mb-4">
                <CardBody className="p-4">
                  <h6 className="text-primary mb-4">
                    <i className="mdi mdi-cash-multiple me-2"></i>
                    Advance Payment Calculation
                  </h6>

                  {/* Payment Method Selection */}
                  <div className="mb-4">
                    <Label className="fw-medium mb-3">Choose Input Method:</Label>
                    <div className="d-flex gap-4">
                      <div 
                        className={`form-check p-3 border rounded ${advancePaymentMethod === 'percentage' ? 'border-primary bg-soft-primary' : ''}`}
                        style={{ cursor: 'pointer', flex: 1 }}
                        onClick={() => setAdvancePaymentMethod('percentage')}
                      >
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentMethod"
                          id="percentageMethod"
                          checked={advancePaymentMethod === 'percentage'}
                          readOnly
                        />
                        <label className="form-check-label fw-medium" htmlFor="percentageMethod" style={{ cursor: 'pointer' }}>
                          <i className="mdi mdi-percent me-2"></i>
                          By Percentage
                        </label>
                        <div className="text-muted font-size-11 mt-1">Enter percentage of contract value</div>
                      </div>

                      <div 
                        className={`form-check p-3 border rounded ${advancePaymentMethod === 'amount' ? 'border-success bg-soft-success' : ''}`}
                        style={{ cursor: 'pointer', flex: 1 }}
                        onClick={() => setAdvancePaymentMethod('amount')}
                      >
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentMethod"
                          id="amountMethod"
                          checked={advancePaymentMethod === 'amount'}
                          readOnly
                        />
                        <label className="form-check-label fw-medium" htmlFor="amountMethod" style={{ cursor: 'pointer' }}>
                          <i className="mdi mdi-currency-inr me-2"></i>
                          Fixed Amount
                        </label>
                        <div className="text-muted font-size-11 mt-1">Enter specific amount</div>
                      </div>
                    </div>
                  </div>

                  <Row>
                    {/* Percentage Input */}
                    <Col lg={6}>
                      <div className="form-group mb-3">
                        <Label className="fw-medium mb-2">
                          Advance Percentage
                          {advancePaymentMethod === 'percentage' && <span className="text-danger"> *</span>}
                        </Label>
                        <div className="d-flex align-items-center gap-2">
                          <Input
                            type="number"
                            className="form-control"
                            placeholder="e.g., 20"
                            value={advancePercentage.toFixed(2)}
                            onChange={(e) => handleAdvancePercentageChange(e.target.value)}
                            disabled={advancePaymentMethod === 'amount'}
                            min="0"
                            max="100"
                            step="0.01"
                            style={{ flex: 1 }}
                          />
                          <span className="fw-medium" style={{ minWidth: '20px' }}>%</span>
                        </div>
                        <div className="text-muted font-size-11 mt-1">
                          {advancePaymentMethod === 'percentage' 
                            ? 'Primary input - amount will be calculated' 
                            : 'Auto-calculated from amount'}
                        </div>
                      </div>
                    </Col>

                    {/* Amount Input */}
                    <Col lg={6}>
                      <div className="form-group mb-3">
                        <Label className="fw-medium mb-2">
                          Advance Amount
                          {advancePaymentMethod === 'amount' && <span className="text-danger"> *</span>}
                        </Label>
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-medium" style={{ minWidth: '20px' }}>₹</span>
                          <Input
                            type="number"
                            className="form-control"
                            placeholder="e.g., 50000"
                            value={advanceAmount}
                            onChange={(e) => handleAdvanceAmountChange(e.target.value)}
                            disabled={advancePaymentMethod === 'percentage'}
                            min="0"
                            step="0.01"
                            style={{ flex: 1 }}
                          />
                        </div>
                        <div className="text-muted font-size-11 mt-1">
                          {advancePaymentMethod === 'amount' 
                            ? 'Primary input - percentage will be calculated' 
                            : 'Auto-calculated from percentage'}
                        </div>
                      </div>
                    </Col>
                  </Row>

                  {/* Advance Payment Summary */}
                  <div className="alert alert-info border-0 mb-0">
                    <Row className="align-items-center">
                      <Col md={8}>
                        <div className="d-flex align-items-center">
                          <i className="mdi mdi-information-outline me-2 font-size-20"></i>
                          <div>
                            <div className="fw-medium mb-1">Advance Payment Summary</div>
                            <div className="font-size-12">
                              {advancePercentage.toFixed(2)}% of ₹{contractValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 
                              = ₹{advanceAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                        </div>
                      </Col>
                      <Col md={4} className="text-end">
                        <div className="text-muted font-size-11 mb-1">Advance Payment</div>
                        <h5 className="mb-0 text-info">
                          ₹{advanceAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h5>
                      </Col>
                    </Row>
                  </div>
                </CardBody>
              </Card>

              {/* Action Buttons */}
              <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                <Button color="light" onClick={() => setShowInvoiceModal(false)}>
                  <i className="mdi mdi-close me-1"></i>
                  Cancel
                </Button>
                <Button color="primary" type="submit" disabled={addLoading}>
                  {addLoading ? (
                    <>
                      <BootstrapSpinner size="sm" className="me-2" />
                      Creating Invoice...
                    </>
                  ) : (
                    <>
                      <i className="mdi mdi-check me-1"></i>
                      Create Proforma Invoice
                    </>
                  )}
                </Button>
              </div>
            </Form>
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default SendNewInvoice
