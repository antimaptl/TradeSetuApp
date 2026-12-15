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
  Form,
  Input,
  Label,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import SimpleBar from "simplebar-react"
import ContractSearchForm from "components/Common/ContractSearchForm"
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
      alert("Invoice updated successfully!")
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
      alert(`Error updating invoice: ${updateError}`)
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
                    <div className="table-responsive">
                      <Table className="table table-bordered mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>#</th>
                            <th>Contract No</th>
                            <th>Buyer</th>
                            <th>Seller</th>
                            <th>Commodity</th>
                            <th>Volume</th>
                            <th>Price</th>
                            <th>Delivery Period</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResults.map((contract, index) => {
                            // Extract commodity details from the array
                            const commodities = contract.commodityDetails || contract.commodity_details || []
                            const commodityNames = commodities.map(c => c.commodity_name).join(', ')
                            const totalQuantity = commodities.reduce((sum, c) => {
                              const qty = parseFloat(c.quantity) || 0
                              return sum + qty
                            }, 0)
                            const quantityUnit = commodities[0]?.quantity_unit || ''
                            const avgPrice = commodities.length > 0 
                              ? (commodities.reduce((sum, c) => sum + (parseFloat(c.price) || 0), 0) / commodities.length).toFixed(2)
                              : 'N/A'
                            const priceUnit = commodities[0]?.price_unit || ''
                            
                            // Format dates
                            const formatDate = (dateStr) => {
                              if (!dateStr) return 'N/A'
                              const date = new Date(dateStr)
                              return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
                            }
                            
                            // Get invoices
                            const invoices = contract.invoices || contract.invoice_details || []
                            
                            return (
                            <tr key={contract.id || index}>
                              <th scope="row">{index + 1}</th>
                              <td>{contract.contract_number || 'N/A'}</td>
                              <td>{contract.buyer_name || 'N/A'}</td>
                              <td>{contract.seller_name || 'N/A'}</td>
                              <td>
                                {commodityNames || 'N/A'}
                                {commodities.length > 1 && (
                                  <span className="badge bg-info ms-1">{commodities.length}</span>
                                )}
                              </td>
                              <td>
                                {totalQuantity > 0 ? `${totalQuantity} ${quantityUnit}` : 'N/A'}
                              </td>
                              <td>₹{avgPrice}{priceUnit && commodities.length === 1 ? `/${priceUnit}` : ''}</td>
                              <td>
                                {formatDate(contract.delivery_period_from)} to{' '}
                                {formatDate(contract.delivery_period_to)}
                              </td>
                              <td>
                                <span className={`badge ${
                                  contract.status === 'active' ? 'bg-success' :
                                  contract.status === 'pending' ? 'bg-warning' :
                                  'bg-secondary'
                                }`}>
                                  {contract.status || 'N/A'}
                                </span>
                              </td>
                              <td>
                                <Button
                                  color="info"
                                  size="sm"
                                  className="me-2"
                                  onClick={() => handleViewDetails(contract)}
                                  title="View Details"
                                >
                                  <i className="mdi mdi-eye"></i>
                                </Button>
                                {invoices.length > 0 ? (
                                  <Button
                                    color="warning"
                                    size="sm"
                                    onClick={() => handleAmendInvoice(contract)}
                                    title="Amend Invoice"
                                  >
                                    <i className="mdi mdi-pencil"></i>
                                  </Button>
                                ) : (
                                  <Button
                                    color="secondary"
                                    size="sm"
                                    disabled
                                    title="No Invoices"
                                  >
                                    <i className="mdi mdi-pencil"></i>
                                  </Button>
                                )}
                              </td>
                            </tr>
                            )
                          })}
                        </tbody>
                      </Table>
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
          <ModalHeader toggle={() => setShowDetailsModal(false)}>
            Contract Details – {selectedContract?.contract_number}
          </ModalHeader>

          <ModalBody>
            {selectedContract && (
              <div>
                <Row>
                  <Col lg={12}>
                    <Card>
                      <CardBody>
                        <CardTitle className="mb-4">Contract Information</CardTitle>
                        <Row>
                          <Col lg={6}>
                            <div className="table-responsive">
                              <Table className="table table-bordered mb-0">
                                <tbody>
                                  <tr>
                                    <th width="40%">Contract Number</th>
                                    <td>{selectedContract.contract_number || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Buyer Name</th>
                                    <td>{selectedContract.buyer_name || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Buyer Representative</th>
                                    <td>{selectedContract.buyer_representative_name || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Seller Name</th>
                                    <td>{selectedContract.seller_name || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Seller Representative</th>
                                    <td>{selectedContract.seller_representative_name || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Broker For</th>
                                    <td>{selectedContract.broker_for || 'N/A'}</td>
                                  </tr>
                                  {selectedContract.seller_broker_name && (
                                    <tr>
                                      <th>Seller Broker</th>
                                      <td>{selectedContract.seller_broker_name}</td>
                                    </tr>
                                  )}
                                  {selectedContract.buyer_broker_name && (
                                    <tr>
                                      <th>Buyer Broker</th>
                                      <td>{selectedContract.buyer_broker_name}</td>
                                    </tr>
                                  )}
                                </tbody>
                              </Table>
                            </div>
                          </Col>
                          <Col lg={6}>
                            <div className="table-responsive">
                              <Table className="table table-bordered mb-0">
                                <tbody>
                                  <tr>
                                    <th width="40%">Incoterm</th>
                                    <td>{selectedContract.incoterm || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Origin</th>
                                    <td>{selectedContract.origin || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Destination</th>
                                    <td>{selectedContract.destination || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Transportation By</th>
                                    <td>{selectedContract.transportation_by || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Delivery Period</th>
                                    <td>
                                      {selectedContract.delivery_period_from ? new Date(selectedContract.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} to{' '}
                                      {selectedContract.delivery_period_to ? new Date(selectedContract.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'}
                                    </td>
                                  </tr>
                                  <tr>
                                    <th>Delivery Basis</th>
                                    <td>{selectedContract.delivery_basis || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Payment Term</th>
                                    <td>{selectedContract.payment_term || 'N/A'}</td>
                                  </tr>
                                  <tr>
                                    <th>Free Time</th>
                                    <td>{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</td>
                                  </tr>
                                  <tr>
                                    <th>Demurrage</th>
                                    <td>₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</td>
                                  </tr>
                                  <tr>
                                    <th>Status</th>
                                    <td>
                                      <span className={`badge ${
                                        selectedContract.status === 'active' ? 'bg-success' :
                                        selectedContract.status === 'pending' ? 'bg-warning' :
                                        'bg-secondary'
                                      }`}>
                                        {selectedContract.status || 'N/A'}
                                      </span>
                                    </td>
                                  </tr>
                                </tbody>
                              </Table>
                            </div>
                          </Col>
                        </Row>

                        {/* Commodity Details Section */}
                        {((selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0) ||
                          (selectedContract.commodity_details && selectedContract.commodity_details.length > 0)) && (
                          <div className="mt-4">
                            <CardTitle className="mb-3">Commodity Details</CardTitle>
                            <div className="table-responsive">
                              <Table className="table table-bordered mb-0">
                                <thead className="table-light">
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
                                          <span className="badge bg-primary">{commodity.quality_rebate_schedule_name}</span>
                                        ) : commodity.quality_rebate_schedule_type === 'manual' && commodity.file_path ? (
                                          <span className="badge bg-info">Manual ({commodity.file_path})</span>
                                        ) : (
                                          <span className="badge bg-secondary">{commodity.quality_rebate_schedule_type || 'N/A'}</span>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </div>
                          </div>
                        )}

                        {selectedContract.others_terms && (
                          <div className="mt-4">
                            <h6>Other Terms & Conditions:</h6>
                            <p className="text-muted">{selectedContract.others_terms}</p>
                          </div>
                        )}

                        {/* Invoice Details Section */}
                        {((selectedContract.invoices && selectedContract.invoices.length > 0) ||
                          (selectedContract.invoice_details && selectedContract.invoice_details.length > 0)) && (
                          <div className="mt-4">
                            <CardTitle className="mb-3">Invoice Details</CardTitle>
                            <div className="table-responsive">
                              <Table className="table table-bordered mb-0">
                                <thead className="table-light">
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
                                        <span className={`badge ${
                                          invoice.type_of_invoice === 'Final Invoice' ? 'bg-success' :
                                          invoice.type_of_invoice === 'Proforma Invoice' ? 'bg-info' :
                                          'bg-warning'
                                        }`}>
                                          {invoice.type_of_invoice || 'N/A'}
                                        </span>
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
                                        <span className={`badge ${
                                          invoice.status === 'paid' ? 'bg-success' :
                                          invoice.status === 'pending' ? 'bg-warning' :
                                          invoice.status === 'overdue' ? 'bg-danger' :
                                          'bg-secondary'
                                        }`}>
                                          {invoice.status || 'Pending'}
                                        </span>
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
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </Col>
                </Row>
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
