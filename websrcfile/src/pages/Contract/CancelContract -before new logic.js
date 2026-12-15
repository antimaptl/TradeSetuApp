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
  InputGroup,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
  Alert,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Select from "react-select"
import Swal from "sweetalert2"

import { useFormik } from "formik"
import * as Yup from "yup"

// Redux actions
import {
  searchContracts,
  clearSearchContractsState,
  cancelContract,
} from "store/Contract/cancelContract/actions"
import {
  getAllParties,
  getCategories,
  getAllContracts,
} from "store/actions"

const CancelContract = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { searchResults, loading, error, success, cancelLoading, cancelSuccess, cancelledContract } = useSelector(
    state => state.CancelContract
  )
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { contracts } = useSelector(state => state.AllContracts)

  // Get logged in company ID for ownership check
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
  const loggedInCompanyId = authUser?.company_id

  const [showTable, setShowTable] = useState(false)
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [showCancellationModal, setShowCancellationModal] = useState(false)
  const [hasCancellationAmount, setHasCancellationAmount] = useState("")

  // Fetch initial data
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
    dispatch(getAllParties())
    dispatch(getAllContracts())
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
          type: 'SEARCH_CONTRACTS_SUCCESSFUL',
          payload: activeContracts
        })
        setShowTable(true)
      }
    }
  }, [contracts, success, dispatch])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchContractsState())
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
    if (success && searchResults.length >= 0) {
      setShowTable(true)
    }
  }, [success, searchResults])

  const handleSelect = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  const handleCancellation = contract => {
    setSelectedContract(contract)
    setShowCancellationModal(true)
    setShowModal(false)
    setHasCancellationAmount("") // Reset when opening modal
    // Clear previous cancellation state when opening modal
    dispatch({ type: 'CLEAR_CANCEL_STATE' })
  }

  const priceOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      seller: "",
      buyer: "",
      price: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
    },

    validationSchema: Yup.object().test(
      'at-least-one',
      null,
      (obj) => {
        // Check if at least one field has a value
        const hasAtLeastOne = 
          obj.commodity || 
          obj.seller || 
          obj.buyer || 
          obj.price || 
          obj.contractno || 
          obj.contractDeliveryStartDate || 
          obj.contractDeliveryendDate;
        
        if (!hasAtLeastOne) {
          return new Yup.ValidationError(
            'Please fill at least one field',
            null,
            'at-least-one'
          );
        }
        return true;
      }
    ),

    onSubmit: values => {
      console.log("Form Submitted:", values)
      // Dispatch search action
      dispatch(searchContracts(values))
    },
  })

  // Cancellation form validation
  const cancellationValidation = useFormik({
    enableReinitialize: true,
    initialValues: {
      hasCancellationAmount: hasCancellationAmount,
      cancellationAmount: "",
      payableBy: "",
    },
    validationSchema: Yup.object({
      hasCancellationAmount: Yup.string().required("Please select an option"),
      cancellationAmount: Yup.string().when("hasCancellationAmount", {
        is: "Yes",
        then: () => Yup.string().required("Please enter cancellation amount"),
        otherwise: () => Yup.string().nullable(),
      }),
      payableBy: Yup.string().when("hasCancellationAmount", {
        is: "Yes",
        then: () => Yup.string().required("Please select who will pay"),
        otherwise: () => Yup.string().nullable(),
      }),
    }),
    onSubmit: values => {
      // Prepare cancellation data based on whether there's a cancellation amount
      const cancellationData = {
        cancellation_payable: values.hasCancellationAmount,
        cancellation_amount: values.hasCancellationAmount === "Yes" ? parseFloat(values.cancellationAmount) : null,
        payable_by: values.hasCancellationAmount === "Yes" ? parseInt(values.payableBy) : null,
      }
      
      // Dispatch cancel contract action
      dispatch(cancelContract(selectedContract.id, cancellationData))
    },
  })

  // Handle cancellation success
  useEffect(() => {
    if (cancelSuccess && cancelledContract) {
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Contract cancelled successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      })
      setShowCancellationModal(false)
      cancellationValidation.resetForm()
      setHasCancellationAmount("")
      // Optionally refresh the contract list
      dispatch(getAllContracts())
    }
    if (error && !cancelLoading) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: error || 'Failed to cancel contract',
        confirmButtonColor: '#556ee6',
      })
    }
  }, [cancelSuccess, cancelledContract, error, cancelLoading, dispatch])

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb
          title={t(" Cancel Contract")}
          breadcrumbItem={t(" Cancel Contract Page")}
        />
        <Row>
          <Col>
            <Row>
              <Col lg={12}>
                <ContractSearchForm
                  title="Search Contract for Cancellation :"
                  validation={validation}
                  sellerOptions={sellerOptions}
                  buyerOptions={buyerOptions}
                  commodityOptions={commodityOptions}
                  onClear={() => {
                    validation.resetForm({
                      values: {
                        commodity: "",
                        seller: "",
                        buyer: "",
                        price: "",
                        contractno: "",
                        contractDeliveryStartDate: "",
                        contractDeliveryendDate: "",
                      },
                      touched: {},
                      errors: {},
                    })
                    dispatch(clearSearchContractsState())
                    dispatch(getAllContracts())
                  }}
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
                      </CardTitle>
                      {loading ? (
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
                            
                            // Extract commodity details from the array
                            const commodities = contract.commodityDetails || []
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
                                    {/* Contract Number */}
                                    <Col xs={12} md={2} className="mb-2 mb-md-0">
                                      <div className="d-flex align-items-center">
                                        <div className="me-2">
                                          <i className={`bx bx-file ${isOwner ? 'text-success' : 'text-secondary'} font-size-24`}></i>
                                        </div>
                                        <div style={{ flexGrow: 1 }}>
                                          <h5 className="font-size-14 mb-0">{contract.contract_number || 'N/A'}</h5>
                                          <Badge 
                                            color={isOwner ? "success" : "light"} 
                                            className={`font-size-10 mt-1 ${!isOwner ? 'border' : ''}`}
                                          >
                                            <i className={`mdi ${isOwner ? 'mdi-check-decagram' : 'mdi-share-variant'} me-1`}></i>
                                            {isOwner ? "Your Contract" : "Shared Contract"}
                                          </Badge>
                                          <p className="text-muted mb-0 font-size-11 mt-1">
                                            <i className="mdi mdi-calendar me-1"></i>
                                            {formatDate(contract.createdAt)}
                                          </p>
                                        </div>
                                      </div>
                                    </Col>

                                    {/* Seller & Buyer */}
                                    <Col xs={12} md={2} className="mb-2 mb-md-0">
                                      <p className="text-muted mb-1 font-size-11">Seller / Buyer</p>
                                      <h5 className="font-size-13 mb-0">{contract.seller_name || 'N/A'}</h5>
                                      <p className="text-muted mb-0 font-size-12">{contract.buyer_name || 'N/A'}</p>
                                    </Col>

                                    {/* Commodity */}
                                    <Col xs={12} md={2} className="mb-2 mb-md-0">
                                      <p className="text-muted mb-1 font-size-11">Commodity</p>
                                      <div className="d-flex align-items-center">
                                        <h5 className="font-size-13 mb-0">
                                          {commodityNames || 'N/A'}
                                        </h5>
                                        {commodities.length > 1 && (
                                          <span className="badge bg-info ms-1 font-size-10">{commodities.length}</span>
                                        )}
                                      </div>
                                      <p className="text-muted mb-0 font-size-11">
                                        {totalQuantity > 0 ? `${totalQuantity} ${quantityUnit}` : ''}
                                      </p>
                                    </Col>

                                    {/* Price */}
                                    <Col xs={6} md={1} className="mb-2 mb-md-0">
                                      <p className="text-muted mb-1 font-size-11">Price</p>
                                      <h5 className="font-size-13 mb-0">
                                        ₹{avgPrice}{priceUnit && commodities.length === 1 ? `/${priceUnit}` : ''}
                                      </h5>
                                    </Col>

                                    {/* Delivery Period */}
                                    <Col xs={6} md={2} className="mb-2 mb-md-0">
                                      <p className="text-muted mb-1 font-size-11">Delivery Period</p>
                                      <p className="font-size-12 mb-0">
                                        {formatDate(contract.delivery_period_from)} to {formatDate(contract.delivery_period_to)}
                                      </p>
                                    </Col>

                                    {/* Status */}
                                    <Col xs={6} md={1} className="mb-2 mb-md-0">
                                      <p className="text-muted mb-1 font-size-11">Status</p>
                                      <span className={`badge font-size-11 ${
                                        contract.status === 'active' ? 'bg-success' :
                                        contract.status === 'pending' ? 'bg-warning' :
                                        'bg-secondary'
                                      }`}>
                                        {contract.status || 'N/A'}
                                      </span>
                                    </Col>

                                    {/* Actions */}
                                    <Col xs={12} md={2} className="text-md-end">
                                      <div className="d-flex flex-wrap gap-1 justify-content-end">
                                        <Button
                                          color="info"
                                          size="sm"
                                          onClick={() => handleSelect(contract)}
                                          title="View Details"
                                        >
                                          <i className="mdi mdi-eye me-1"></i>
                                          View
                                        </Button>
                                        <Button
                                          color="danger"
                                          size="sm"
                                          onClick={() => handleCancellation(contract)}
                                          title="Cancel Contract"
                                        >
                                          <i className="mdi mdi-close-circle me-1"></i>
                                          Cancel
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
        <Modal isOpen={showModal} toggle={() => setShowModal(false)} size="xl" backdrop="static">
          <ModalHeader toggle={() => setShowModal(false)} className="bg-danger text-white">
            <i className="bx bx-file me-2"></i>
            Contract Details
          </ModalHeader>

          <ModalBody className="p-4">
            {selectedContract && (
              <div>
                {/* Header Card */}
                <Card className="border-0 shadow-sm mb-4">
                  <CardBody className="bg-soft-danger">
                    <Row className="align-items-center">
                      <Col md={8}>
                        <div className="d-flex align-items-center">
                          <div className="me-3">
                            <i className="bx bx-file text-danger font-size-48"></i>
                          </div>
                          <div>
                            <h4 className="mb-1 text-danger">{selectedContract.contract_number}</h4>
                            <p className="text-muted mb-0">
                              <i className="mdi mdi-calendar me-1"></i>
                              Created: {selectedContract.created_at ? new Date(selectedContract.created_at).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </Col>
                      <Col md={4} className="text-end">
                        <Badge 
                          color={selectedContract.status === 'active' ? 'success' : selectedContract.status === 'pending' ? 'warning' : 'secondary'}
                          className="text-capitalize px-3 py-2 font-size-14"
                        >
                          <i className="mdi mdi-check-circle me-1"></i>
                          {selectedContract.status || 'pending'}
                        </Badge>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Basic Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody>
                    <h5 className="text-danger mb-3">
                      <i className="mdi mdi-information-outline me-2"></i>
                      Contract Information
                    </h5>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Contract Number</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.contract_number || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Broker For</p>
                          <Badge color="info" className="font-size-12">{selectedContract.broker_for || 'N/A'}</Badge>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Incoterm</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.incoterm || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Origin</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.origin || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Destination</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.destination || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Transportation By</p>
                          <p className="mb-0 font-weight-medium text-capitalize">{selectedContract.transportation_by || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Delivery Period</p>
                          <p className="mb-0 font-weight-medium">
                            {selectedContract.delivery_period_from ? new Date(selectedContract.delivery_period_from).toLocaleDateString('en-IN') : 'N/A'} to{' '}
                            {selectedContract.delivery_period_to ? new Date(selectedContract.delivery_period_to).toLocaleDateString('en-IN') : 'N/A'}
                          </p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Delivery Basis</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.delivery_basis || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Payment Term</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.payment_term || 'N/A'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Free Time</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</p>
                        </div>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">Demurrage</p>
                          <p className="mb-0 font-weight-medium">₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Parties Information */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody>
                    <h5 className="text-danger mb-3">
                      <i className="mdi mdi-account-multiple-outline me-2"></i>
                      Parties Information
                    </h5>
                    <Row>
                      <Col md={6} className="border-end">
                        <h6 className="text-success mb-3">
                          <i className="mdi mdi-account-arrow-right me-1"></i>
                          Seller Details
                        </h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">Seller Name</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.seller_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">Representative</p>
                          <p className="mb-0">{selectedContract.seller_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.seller_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Broker</p>
                            <p className="mb-0">{selectedContract.seller_broker_name}</p>
                          </div>
                        )}
                      </Col>
                      <Col md={6}>
                        <h6 className="text-info mb-3">
                          <i className="mdi mdi-account-arrow-left me-1"></i>
                          Buyer Details
                        </h6>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">Buyer Name</p>
                          <p className="mb-0 font-weight-medium">{selectedContract.buyer_name || 'N/A'}</p>
                        </div>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">Representative</p>
                          <p className="mb-0">{selectedContract.buyer_representative_name || 'N/A'}</p>
                        </div>
                        {selectedContract.buyer_broker_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">Broker</p>
                            <p className="mb-0">{selectedContract.buyer_broker_name}</p>
                          </div>
                        )}
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Commodity Details */}
                {selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0 && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody>
                      <h5 className="text-danger mb-3">
                        <i className="mdi mdi-package-variant me-2"></i>
                        Commodity Details ({selectedContract.commodityDetails.length})
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0">
                          <thead className="bg-light">
                            <tr>
                              <th className="font-size-12">#</th>
                              <th className="font-size-12">Commodity</th>
                              <th className="font-size-12">Subcategory</th>
                              <th className="font-size-12">Variety</th>
                              <th className="font-size-12">Quantity</th>
                              <th className="font-size-12">Price</th>
                              <th className="font-size-12">Quality Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedContract.commodityDetails.map((commodity, idx) => (
                              <tr key={commodity.id || idx}>
                                <td className="font-size-13">{idx + 1}</td>
                                <td className="font-size-13">{commodity.commodity_name || 'N/A'}</td>
                                <td className="font-size-13">{commodity.commodity_subcategory_name || 'N/A'}</td>
                                <td className="font-size-13">{commodity.commodity_variety_name || 'N/A'}</td>
                                <td className="font-size-13">
                                  {commodity.quantity || 'N/A'} {commodity.quantity_unit || ''}
                                  {commodity.quantity_tolerance && (
                                    <span className="text-muted"> (±{commodity.quantity_tolerance}%)</span>
                                  )}
                                </td>
                                <td className="font-size-13">₹{commodity.price || 'N/A'}/{commodity.price_unit || ''}</td>
                                <td className="font-size-13">
                                  {commodity.quality_rebate_schedule_type === 'QualityAndRebateScheduleList' && commodity.quality_rebate_schedule_name ? (
                                    <Badge color="primary" className="font-size-11">{commodity.quality_rebate_schedule_name}</Badge>
                                  ) : commodity.quality_rebate_schedule_type === 'manual' && commodity.file_path ? (
                                    <Badge color="info" className="font-size-11">Manual</Badge>
                                  ) : (
                                    <Badge color="secondary" className="font-size-11">{commodity.quality_rebate_schedule_type || 'N/A'}</Badge>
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

                {/* Other Terms */}
                {selectedContract.others_terms && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody>
                      <h5 className="text-danger mb-3">
                        <i className="mdi mdi-text-box-outline me-2"></i>
                        Other Terms & Conditions
                      </h5>
                      <p className="mb-0">{selectedContract.others_terms}</p>
                    </CardBody>
                  </Card>
                )}

                {/* Action Button */}
                <Card className="border-0 shadow-sm bg-soft-danger">
                  <CardBody>
                    <div className="text-end">
                      <Button
                        color="danger"
                        size="lg"
                        onClick={() => handleCancellation(selectedContract)}
                      >
                        <i className="mdi mdi-close-circle me-2"></i>
                        Proceed to Cancel Contract
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </div>
            )}
          </ModalBody>
        </Modal>

        {/* MODAL FOR CANCELLATION FORM */}
        <Modal isOpen={showCancellationModal} toggle={() => setShowCancellationModal(false)} size="lg">
          <ModalHeader toggle={() => setShowCancellationModal(false)}>
            Amend Cancellation – {selectedContract?.contract_number}
          </ModalHeader>

          <ModalBody>
            <Form
              onSubmit={e => {
                e.preventDefault()
                cancellationValidation.handleSubmit()
                return false
              }}
            >
              <Row>
                <Col lg={12}>
                  <div>
                    <div className="form-group mb-4">
                      <Label>
                        Is there any Cancellation Amount{" "}
                        <span className="text-danger">*</span> :
                      </Label>

                      <div className="d-flex gap-4 align-items-center mt-2">
                        {/* Yes */}
                        <div 
                          className="form-check"
                          onClick={() => {
                            console.log("Clicked Yes")
                            setHasCancellationAmount("Yes")
                            cancellationValidation.setFieldValue("hasCancellationAmount", "Yes")
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="hasCancellationAmount"
                            id="cancellationYes"
                            checked={hasCancellationAmount === "Yes"}
                            readOnly
                          />
                          <label className="form-check-label" htmlFor="cancellationYes">
                            Yes
                          </label>
                        </div>

                        {/* NO */}
                        <div 
                          className="form-check"
                          onClick={() => {
                            console.log("Clicked No")
                            setHasCancellationAmount("No")
                            cancellationValidation.setFieldValue("hasCancellationAmount", "No")
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            className="form-check-input"
                            type="radio"
                            name="hasCancellationAmount"
                            id="cancellationNo"
                            checked={hasCancellationAmount === "No"}
                            readOnly
                          />
                          <label className="form-check-label" htmlFor="cancellationNo">
                            No
                          </label>
                        </div>
                      </div>
                      <div className="mt-2 text-muted small">Current selection: {hasCancellationAmount || "None"}</div>
                      {cancellationValidation.touched.hasCancellationAmount &&
                      cancellationValidation.errors.hasCancellationAmount ? (
                        <div className="text-danger mt-1">
                          {cancellationValidation.errors.hasCancellationAmount}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Col>
              </Row>

              {hasCancellationAmount === "Yes" && (
                <>
                  <Row>
                    <Col lg={6}>
                      <div className="form-group mb-4">
                        <Label>
                          Cancellation Amount (Rs) <span className="text-danger">*</span> :
                        </Label>
                        <InputGroup className="blue-input-group">
                          <Input
                            type="number"
                            name="cancellationAmount"
                            placeholder="Enter cancellation amount"
                            className="form-control blue-input"
                            value={cancellationValidation.values.cancellationAmount}
                            onChange={cancellationValidation.handleChange}
                            onBlur={cancellationValidation.handleBlur}
                          />
                        </InputGroup>
                        {cancellationValidation.touched.cancellationAmount &&
                        cancellationValidation.errors.cancellationAmount ? (
                          <div className="text-danger mt-1">
                            {cancellationValidation.errors.cancellationAmount}
                          </div>
                        ) : null}
                      </div>
                    </Col>
                  </Row>

                  <Row>
                    <Col lg={6}>
                      <div className="form-group mb-4">
                        <Label>
                          Payable By <span className="text-danger">*</span> :
                        </Label>
                        <Select
                          className="blue-select"
                          classNamePrefix="react-select"
                          menuPortalTarget={document.body}
                          styles={{
                            menuPortal: base => ({ ...base, zIndex: 9999 }),
                            menu: base => ({ ...base, zIndex: 9999 })
                          }}
                          options={[
                            { value: selectedContract?.seller_id, label: `Seller: ${selectedContract?.seller_name}` },
                            { value: selectedContract?.buyer_id, label: `Buyer: ${selectedContract?.buyer_name}` },
                          ]}
                          value={
                            cancellationValidation.values.payableBy
                              ? [
                                  { value: selectedContract?.seller_id, label: `Seller: ${selectedContract?.seller_name}` },
                                  { value: selectedContract?.buyer_id, label: `Buyer: ${selectedContract?.buyer_name}` },
                                ].find(option => option.value === cancellationValidation.values.payableBy)
                              : null
                          }
                          onChange={val =>
                            cancellationValidation.setFieldValue("payableBy", val.value)
                          }
                          onBlur={() => cancellationValidation.setFieldTouched("payableBy", true)}
                        />
                        {cancellationValidation.touched.payableBy &&
                        cancellationValidation.errors.payableBy ? (
                          <div className="text-danger mt-1">
                            {cancellationValidation.errors.payableBy}
                          </div>
                        ) : null}
                      </div>
                    </Col>
                  </Row>
                </>
              )}

              <div className="mt-4">
                <button className="btn btn-primary" type="submit" disabled={cancelLoading}>
                  {cancelLoading ? (
                    <>
                      <BootstrapSpinner size="sm" className="me-1" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="mdi mdi-check me-1"></i>
                      Submit Cancellation
                    </>
                  )}
                </button>
                <button
                  className="btn btn-secondary ms-2"
                  type="button"
                  onClick={() => {
                    setShowCancellationModal(false)
                    cancellationValidation.resetForm()
                    setHasCancellationAmount("")
                  }}
                  disabled={cancelLoading}
                >
                  <i className="mdi mdi-close me-1"></i>
                  Cancel
                </button>
              </div>
            </Form>
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default CancelContract
