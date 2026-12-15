import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import "../../assets/scss/custom/pages/_contract.scss"
import {
  CardTitle,
  Col,
  Container,
  Row,
  CardBody,
  Card,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  Form,
  Input,
  Label,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import SimpleBar from "simplebar-react"
import ContractSearchForm from "components/Common/ContractSearchForm"
import Swal from "sweetalert2"
import { useFormik } from "formik"
import * as Yup from "yup"
import {
  searchAmendInvoiceContracts,
  clearSearchAmendInvoiceContractsState,
  getAllContractsWithInvoicesAmend,
  updateInvoice,
  clearUpdateInvoiceState,
} from "store/actions"
import { getAllParties } from "store/actions"
import { getCategories } from "store/actions"

const AmendAnInvoice = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const [showModal, setShowModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showAmendModal, setShowAmendModal] = useState(false)
  const [showTable, setShowTable] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null)

  // Redux state
  const { searchResults, loading, error, success, contracts, contractsLoading, updateLoading, updateError, updateSuccess } = useSelector(
    state => state.AmendInvoice
  )
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)

  // Get logged in company ID for ownership check
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
  const loggedInCompanyId = authUser?.company_id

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
      dispatch(searchAmendInvoiceContracts(values))
      setShowTable(true)
    },
  })

  // Amendment Form Validation
  const amendValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      type_of_invoice: selectedInvoice?.type_of_invoice || "",
      invoice_no: selectedInvoice?.invoice_no || selectedInvoice?.invoice_number || "",
      invoiced_amount: selectedInvoice?.invoiced_amount || selectedInvoice?.amount || "",
      invoice_date: selectedInvoice?.invoice_date ? selectedInvoice.invoice_date.split('T')[0] : "",
      payment_due_date: selectedInvoice?.payment_due_date ? selectedInvoice.payment_due_date.split('T')[0] : "",
      upload_invoice: "",
    },

    validationSchema: Yup.object({
      type_of_invoice: Yup.string().required("Please select invoice type"),
      invoice_no: Yup.string().required("Please enter invoice number"),
      invoiced_amount: Yup.number()
        .required("Please enter invoiced amount")
        .positive("Amount must be positive"),
      invoice_date: Yup.string().required("Please select invoice date"),
      payment_due_date: Yup.string().required("Please select payment due date"),
    }),

    onSubmit: values => {
      if (!selectedInvoice?.id) {
        alert("Invoice ID is missing!")
        return
      }
      
      // Prepare the update data
      const updateData = {
        type_of_invoice: values.type_of_invoice,
        invoice_no: values.invoice_no,
        invoiced_amount: values.invoiced_amount,
        invoice_date: values.invoice_date,
        payment_due_date: values.payment_due_date,
      }
      
      // Only include upload_invoice if a file was selected
      if (values.upload_invoice) {
        updateData.upload_invoice = values.upload_invoice
      }
      
      dispatch(updateInvoice(selectedInvoice.id, updateData))
    },
  })

  // Handle update success
  useEffect(() => {
    if (updateSuccess) {
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Invoice updated successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      })
      setShowAmendModal(false)
      amendValidation.resetForm()
      setSelectedInvoiceId(null)
      dispatch(clearUpdateInvoiceState())
      // Refresh the contracts list
      dispatch(getAllContractsWithInvoicesAmend())
    }
  }, [updateSuccess, dispatch])

  // Handle update error
  useEffect(() => {
    if (updateError) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: updateError || 'Failed to update invoice',
        confirmButtonColor: '#556ee6',
      })
      dispatch(clearUpdateInvoiceState())
    }
  }, [updateError, dispatch])

  // Load default data on mount
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
    dispatch(getAllParties())
    dispatch(getAllContractsWithInvoicesAmend())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // Set initial 10 active contracts
  useEffect(() => {
    if (contracts && contracts.length > 0 && !success) {
      const activeContracts = contracts
        .filter(contract => contract.status === 'active')
        .slice(0, 10)
      if (activeContracts.length > 0) {
        dispatch({
          type: 'SEARCH_AMEND_INVOICE_CONTRACTS_SUCCESSFUL',
          payload: activeContracts
        })
        setShowTable(true)
      }
    }
  }, [contracts, success, dispatch])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchAmendInvoiceContractsState())
    }
  }, [dispatch])

  // Dropdown options
  const sellerOptions =
    parties?.map(party => ({
      value: party.party_name,
      label: party.party_name,
    })) || []

  const buyerOptions =
    parties?.map(party => ({
      value: party.party_name,
      label: party.party_name,
    })) || []

  const commodityOptions =
    categories?.map(category => ({
      value: category.category_name || category.commodity_name,
      label: category.category_name || category.commodity_name,
    })) || []

  // Show table when search results are available
  useEffect(() => {
    if (success && searchResults) {
      setShowTable(true)
    }
  }, [success, searchResults])

  // Handle view contract details
  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowDetailsModal(true)
  }

  // Handle amend invoice
  const handleAmendInvoice = (contract) => {
    setSelectedContract(contract)
    const invoices = contract.invoices || contract.invoice_details || []
    if (invoices.length > 0) {
      setSelectedInvoiceId(invoices[0].id) // Pre-select first invoice
      setSelectedInvoice(invoices[0])
    }
    setShowAmendModal(true)
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t("Amend An Invoice")}
          breadcrumbItem={t("Amend An Invoice Page")}
        />

        <Row>
          <Col lg={12}>
            <Card>
              <CardBody>
                <ContractSearchForm
                  title="Search Invoice to be Amended:"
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
                    dispatch(clearSearchAmendInvoiceContractsState())
                    setShowTable(false)
                  }}
                  showValidationError={true}
                />
              </CardBody>
            </Card>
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
                  </CardTitle>
                  {loading || contractsLoading ? (
                    <div className="text-center py-5">
                      <BootstrapSpinner color="primary" />
                      <p className="mt-2">Loading contracts...</p>
                    </div>
                  ) : error ? (
                    <div className="alert alert-danger">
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
                                      color={invoices.length > 0 ? "warning" : "secondary"}
                                      size="sm"
                                      onClick={() => invoices.length > 0 && handleAmendInvoice(contract)}
                                      title={invoices.length > 0 ? "Amend Invoice" : "No Invoices"}
                                      disabled={invoices.length === 0}
                                    >
                                      <i className="mdi mdi-pencil"></i>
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

        {/* MODAL FOR CONTRACT DETAILS */}
        <Modal isOpen={showDetailsModal} toggle={() => setShowDetailsModal(false)} size="xl">
          <ModalHeader toggle={() => setShowDetailsModal(false)} className="bg-warning text-white">
            <i className="bx bx-file me-2"></i>
            Contract Details
          </ModalHeader>

          <ModalBody className="p-4">
            {selectedContract && (
              <div>
                {/* Header Card with Contract Number and Status */}
                <Card className="border-0 shadow-sm bg-soft-warning mb-3">
                  <CardBody className="p-4">
                    <div className="d-flex align-items-center">
                      <div className="flex-shrink-0">
                        <i className="bx bx-file text-warning" style={{ fontSize: '48px' }}></i>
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
                    <h5 className="text-warning mb-3">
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
                    <h5 className="text-warning mb-3">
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
                    <h5 className="text-warning mb-3">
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
                    <h5 className="text-warning mb-3">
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
                      <h5 className="text-warning mb-3">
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
                      <h5 className="text-warning mb-3">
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
                      <h5 className="text-warning mb-3">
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
                              <th>Action</th>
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
                                <td>
                                  <Button
                                    color="warning"
                                    size="sm"
                                    onClick={() => {
                                      setShowDetailsModal(false)
                                      handleAmendInvoice(selectedContract)
                                    }}
                                    title="Amend Invoice"
                                  >
                                    <i className="mdi mdi-pencil me-1"></i>
                                    Amend
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </CardBody>
                  </Card>
                )}
              </div>
            )}
          </ModalBody>
        </Modal>

        {/* MODAL FOR AMEND INVOICE FORM */}
        <Modal isOpen={showAmendModal} toggle={() => setShowAmendModal(false)} size="lg">
          <ModalHeader toggle={() => setShowAmendModal(false)}>
            Amend Invoice – {selectedContract?.contract_no}
          </ModalHeader>

          <ModalBody>
            {updateError && (
              <div className="alert alert-danger" role="alert">
                <i className="mdi mdi-alert-outline me-2"></i>
                {updateError}
              </div>
            )}

            {selectedContract && (() => {
              const invoices = selectedContract?.invoices || selectedContract?.invoice_details || []
              
              return invoices.length > 1 ? (
                <div className="mb-4">
                  <p className="mb-3">
                    This contract has <strong>{invoices.length} invoices</strong>. Please select which invoice you want to amend:
                  </p>
                  
                  <div className="mb-3" style={{ maxHeight: "200px", overflowY: "auto", border: "1px solid #e9ecef", borderRadius: "4px", padding: "10px", backgroundColor: "#f8f9fa" }}>
                    {invoices.map((invoice, index) => (
                      <div 
                        key={invoice.id} 
                        className="form-check mb-2 p-2" 
                        onClick={() => {
                          setSelectedInvoiceId(invoice.id)
                          setSelectedInvoice(invoice)
                        }}
                        style={{ 
                          backgroundColor: selectedInvoiceId === invoice.id ? "#fff" : "transparent", 
                          borderRadius: "4px",
                          border: selectedInvoiceId === invoice.id ? "1px solid #556ee6" : "1px solid transparent",
                          cursor: "pointer"
                        }}
                      >
                        <input
                          className="form-check-input"
                          type="radio"
                          name="invoiceSelectionAmend"
                          id={`invoice-amend-${invoice.id}`}
                          checked={selectedInvoiceId === invoice.id}
                          onChange={(e) => {
                            e.stopPropagation()
                            setSelectedInvoiceId(invoice.id)
                            setSelectedInvoice(invoice)
                          }}
                          style={{ cursor: "pointer" }}
                        />
                        <Label 
                          className="form-check-label" 
                          htmlFor={`invoice-amend-${invoice.id}`} 
                          style={{ cursor: "pointer", width: "100%", marginBottom: 0, pointerEvents: "none" }}
                        >
                          <div>
                            <strong>Invoice #{index + 1}:</strong> {invoice.invoice_no || invoice.invoice_number || "N/A"}
                          </div>
                          <div className="text-muted small">
                            Type: {invoice.type_of_invoice || "N/A"} | Amount: ₹{invoice.invoiced_amount || invoice.amount || "0"} | Date: {invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString('en-IN') : "N/A"}
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null
            })()}

            <Form
              onSubmit={e => {
                e.preventDefault()
                amendValidation.handleSubmit()
                return false
              }}
            >
              <Row>
                <Col lg={12}>
                  <div>
                    <div className="form-group mb-4">
                      <Label>
                        Type Of Invoice <span className="text-danger">*</span> :
                      </Label>

                      <div className="d-flex gap-4 align-items-center mt-2">
                        {/* Proforma Invoice */}
                        <div 
                          className="form-check"
                          onClick={() => amendValidation.setFieldValue("type_of_invoice", "Proforma Invoice")}
                          style={{ cursor: 'pointer' }}
                        >
                          <Input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="proformaInvoice"
                            value="Proforma Invoice"
                            checked={amendValidation.values.type_of_invoice === "Proforma Invoice"}
                            onChange={amendValidation.handleChange}
                          />
                          <Label 
                            className="form-check-label" 
                            htmlFor="proformaInvoice"
                            style={{ cursor: 'pointer' }}
                          >
                            Proforma Invoice
                          </Label>
                        </div>

                        {/* Final Invoice */}
                        <div 
                          className="form-check"
                          onClick={() => amendValidation.setFieldValue("type_of_invoice", "Final Invoice")}
                          style={{ cursor: 'pointer' }}
                        >
                          <Input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="finalInvoice"
                            value="Final Invoice"
                            checked={amendValidation.values.type_of_invoice === "Final Invoice"}
                            onChange={amendValidation.handleChange}
                          />
                          <Label 
                            className="form-check-label" 
                            htmlFor="finalInvoice"
                            style={{ cursor: 'pointer' }}
                          >
                            Final Invoice
                          </Label>
                        </div>

                        {/* Invoice towards cancellation loss */}
                        <div 
                          className="form-check"
                          onClick={() => amendValidation.setFieldValue("type_of_invoice", "Invoice towards cancellation loss")}
                          style={{ cursor: 'pointer' }}
                        >
                          <Input
                            className="form-check-input"
                            type="radio"
                            name="type_of_invoice"
                            id="cancellationLossInvoice"
                            value="Invoice towards cancellation loss"
                            checked={amendValidation.values.type_of_invoice === "Invoice towards cancellation loss"}
                            onChange={amendValidation.handleChange}
                          />
                          <Label 
                            className="form-check-label" 
                            htmlFor="cancellationLossInvoice"
                            style={{ cursor: 'pointer' }}
                          >
                            Invoice towards cancellation loss
                          </Label>
                        </div>
                      </div>
                      {amendValidation.touched.type_of_invoice &&
                      amendValidation.errors.type_of_invoice ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.type_of_invoice}
                        </div>
                      ) : null}
                    </div>

                    <div className="form-group mb-4">
                      <Label>
                        Invoice No <span className="text-danger">*</span>
                      </Label>
                      <Input
                        name="invoice_no"
                        type="text"
                        placeholder="Enter invoice number"
                        onChange={amendValidation.handleChange}
                        onBlur={amendValidation.handleBlur}
                        value={amendValidation.values.invoice_no || ""}
                        invalid={
                          amendValidation.touched.invoice_no &&
                          amendValidation.errors.invoice_no
                            ? true
                            : false
                        }
                      />
                      {amendValidation.touched.invoice_no &&
                      amendValidation.errors.invoice_no ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.invoice_no}
                        </div>
                      ) : null}
                    </div>

                    <div className="form-group mb-4">
                      <Label>
                        Invoiced Amount <span className="text-danger">*</span>
                      </Label>
                      <Input
                        name="invoiced_amount"
                        type="number"
                        step="0.01"
                        placeholder="Enter invoiced amount"
                        onChange={amendValidation.handleChange}
                        onBlur={amendValidation.handleBlur}
                        value={amendValidation.values.invoiced_amount || ""}
                        invalid={
                          amendValidation.touched.invoiced_amount &&
                          amendValidation.errors.invoiced_amount
                            ? true
                            : false
                        }
                      />
                      {amendValidation.touched.invoiced_amount &&
                      amendValidation.errors.invoiced_amount ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.invoiced_amount}
                        </div>
                      ) : null}
                    </div>

                    <div className="form-group mb-4">
                      <Label>
                        Invoice Date <span className="text-danger">*</span>
                      </Label>
                      <Input
                        name="invoice_date"
                        type="date"
                        onChange={amendValidation.handleChange}
                        onBlur={amendValidation.handleBlur}
                        value={amendValidation.values.invoice_date || ""}
                        invalid={
                          amendValidation.touched.invoice_date &&
                          amendValidation.errors.invoice_date
                            ? true
                            : false
                        }
                      />
                      {amendValidation.touched.invoice_date &&
                      amendValidation.errors.invoice_date ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.invoice_date}
                        </div>
                      ) : null}
                    </div>

                    <div className="form-group mb-4">
                      <Label>
                        Payment Due Date <span className="text-danger">*</span>
                      </Label>
                      <Input
                        name="payment_due_date"
                        type="date"
                        onChange={amendValidation.handleChange}
                        onBlur={amendValidation.handleBlur}
                        value={amendValidation.values.payment_due_date || ""}
                        invalid={
                          amendValidation.touched.payment_due_date &&
                          amendValidation.errors.payment_due_date
                            ? true
                            : false
                        }
                      />
                      {amendValidation.touched.payment_due_date &&
                      amendValidation.errors.payment_due_date ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.payment_due_date}
                        </div>
                      ) : null}
                    </div>

                    <div className="form-group mb-4">
                      <Label>Upload Invoice</Label>
                  
                      <Input
                        name="upload_invoice"
                        type="file"
                        accept="application/pdf,image/*"
                        onChange={(e) => {
                          const file = e.target.files[0]
                          if (file) {
                            amendValidation.setFieldValue("upload_invoice", file.name)
                          }
                        }}
                      />
                      {amendValidation.touched.upload_invoice &&
                      amendValidation.errors.upload_invoice ? (
                        <div className="invalid-feedback d-block">
                          {amendValidation.errors.upload_invoice}
                        </div>
                      ) : null}
                    </div>

                    <div className="text-end mt-4">
                      <Button
                        type="button"
                        color="light"
                        onClick={() => {
                          setShowAmendModal(false)
                          amendValidation.resetForm()
                        }}
                        className="me-2"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" color="primary" disabled={updateLoading}>
                        {updateLoading ? (
                          <>
                            <BootstrapSpinner size="sm" className="me-1" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <i className="mdi mdi-content-save me-1"></i>
                            Update Invoice
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </Col>
              </Row>
            </Form>
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default AmendAnInvoice
