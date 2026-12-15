import Breadcrumb from "components/Common/Breadcrumb"
import ContractFilterBar from "components/Common/ContractFilterBar"
import ContractDetailModal from "../Contract/ContractDetailModal"
import LoadingPreCheckModal from "./LoadingPreCheckModal"
import React, { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import "../../assets/scss/custom/pages/_contract.scss"
import {
  CardTitle,
  Col,
  Container,
  Form,
  Input,
  Label,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
  CardBody,
  Card,
  Modal,
  ModalHeader,
  ModalBody,
  Table,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import classnames from "classnames"
import Select from "react-select"
import SimpleBar from "simplebar-react"
import Swal from "sweetalert2"

import { useFormik } from "formik"
import * as Yup from "yup"

// Import Redux actions
import {
  getAllParties,
  getCategories,
  getAllContractsForLoading,
  updateLoading,
  clearUpdateLoadingState,
  updateLoadingDocuments,
  clearUpdateLoadingDocumentsState,
  vehicleChange,
  clearVehicleChangeState,
} from "store/actions"

// Import API helper for balance report
import { getJwtContractLoadingBalance } from "helpers/fakebackend_helper"

const Loading = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { searchResults, loading, error, success, contracts, contractsLoading, updateLoading: updating, updateError, updateSuccess, updatedLoading } = useSelector(
    state => state.UpdateNewLoading
  )
  const { 
    loading: documentsLoading, 
    error: documentsError, 
    success: documentsSuccess 
  } = useSelector(state => state.UpdateLoadingDocuments)
  const { 
    loading: vehicleChangeLoading, 
    error: vehicleChangeError, 
    success: vehicleChangeSuccess 
  } = useSelector(state => state.VehicleChange)

  // Get logged in company ID for ownership check
  const authUser = JSON.parse(localStorage.getItem("authUser") || "{}")
  const loggedInCompanyId = authUser?.company_id

  const [activeTab, setActiveTab] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showSelectionModal, setShowSelectionModal] = useState(false)
  const [showPreCheckModal, setShowPreCheckModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [selectedAction, setSelectedAction] = useState("")
  const [files, setFiles] = useState({})
  const [preview, setPreview] = useState({})
  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [invoiceOptions, setInvoiceOptions] = useState([])
  const [trackNumberOptions, setTrackNumberOptions] = useState([])
  const [selectedLoadingRecord, setSelectedLoadingRecord] = useState(null)
  const [transportData, setTransportData] = useState(null)
  const [loadingMode, setLoadingMode] = useState(null) // "online" | "manual"
  const [selectedDocuments, setSelectedDocuments] = useState({}) // Track which documents are selected
  const [balanceReport, setBalanceReport] = useState(null) // Track contract balance quantities
  const [balanceLoading, setBalanceLoading] = useState(false)

  // Filter state
  const [quickSearch, setQuickSearch]     = useState("")
  const [statusFilter, setStatusFilter]   = useState("active")
  const [showAdvanced, setShowAdvanced]   = useState(false)
  const [advSeller, setAdvSeller]         = useState(null)
  const [advBuyer, setAdvBuyer]           = useState(null)
  const [advCommodity, setAdvCommodity]   = useState(null)
  const [advContractNo, setAdvContractNo] = useState("")
  const [advDateFrom, setAdvDateFrom]     = useState("")
  const [advDateTo, setAdvDateTo]         = useState("")

  const handleSelect = () => {
    setShowModal(activeTab) // Set modal to current active tab ("1", "2", or "3")
  }

  const handleFileUpload = (e, doc) => {
    const selectedFiles = Array.from(e.target.files)

    const previews = selectedFiles.map(file => {
      if (file.type === "application/pdf") {
        return { type: "pdf", url: URL.createObjectURL(file) }
      } else {
        return { type: "image", url: URL.createObjectURL(file) }
      }
    })

    setFiles(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...selectedFiles],
    }))

    setPreview(prev => ({
      ...prev,
      [doc]: [...(prev[doc] || []), ...previews],
    }))

    // Track invoice file in Formik for required validation
    if (doc === "Invoice" && selectedFiles.length > 0) {
      loadingValidation.setFieldValue("invoice", selectedFiles[0])
    }
  }

  const openCamera = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*"
    input.capture = "camera"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const openFileDialog = doc => {
    let input = document.createElement("input")
    input.type = "file"
    input.accept = "image/*,application/pdf"
    input.multiple = true
    input.onchange = e => handleFileUpload(e, doc)
    input.click()
  }

  const removeFile = (doc, index) => {
    setPreview(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))

    setFiles(prev => ({
      ...prev,
      [doc]: prev[doc].filter((_, i) => i !== index),
    }))

    // Clear Formik invoice value when invoice file is removed
    if (doc === "Invoice") {
      loadingValidation.setFieldValue("invoice", null)
    }
  }

  const toggleTab = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
      setShowModal(false) // Close modal when switching tabs
      // Reset all form data when switching tabs
      loadingValidation.resetForm()
      documentsValidation.resetForm()
      vehicleChangeValidation.resetForm()
      setFiles({})
      setPreview({})
      setSelectedLoadingRecord(null)
      setSelectedContract(null)
    }
  }

  // Fetch initial data
  useEffect(() => {
    dispatch(getAllParties())
    dispatch(getCategories())
    dispatch(getAllContractsForLoading())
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



  // Handle update loading success
  useEffect(() => {
    if (updateSuccess && updatedLoading) {
      setShowModal(false)
      loadingValidation.resetForm()
      
      // Check if bilty was created (only for online mode)
      let biltyMessage = ''
      let biltyStatus = null
      
      if (updatedLoading.bilty?.attempted) {
        const bilty = updatedLoading.bilty
        
        if (bilty.success) {
          const biltyData = bilty.data?.bilty
          if (biltyData) {
            if (biltyData.bilty_type === 'online') {
              biltyStatus = 'pending'
              biltyMessage = `
                <div class="text-start">
                  <strong>Bilty Details:</strong><br/>
                  📄 Bilty Number: ${biltyData.bilty_number}<br/>
                  🚚 Type: Online Bilty<br/>
                  ⚠️ Status: Pending Transporter Approval<br/>
                  📝 Note: PDF will be available after transporter approval
                </div>
              `
            } else {
              biltyStatus = 'manual'
              biltyMessage = `
                <div class="text-start">
                  <strong>Bilty Details:</strong><br/>
                  📄 Bilty Number: ${biltyData.bilty_number}<br/>
                  🚚 Type: Manual Bilty<br/>
                  ✅ Status: Created Successfully
                </div>
              `
            }
          }
        } else {
          // Bilty creation failed
          biltyStatus = 'failed'
          biltyMessage = `
            <div class="text-start mt-2 text-warning">
              <strong>⚠️ Bilty Creation Failed:</strong><br/>
              ${bilty.message || 'Unknown error occurred'}
            </div>
          `
        }
      }
      
      dispatch(clearUpdateLoadingState())
      
      // Show success alert with bilty information
      Swal.fire({
        icon: biltyStatus === 'failed' ? 'warning' : 'success',
        title: 'Loading Created Successfully!',
        html: `
          <div>
            <p>Contract loading has been created successfully.</p>
            ${biltyMessage}
          </div>
        `,
        confirmButtonColor: '#556ee6',
        confirmButtonText: 'OK',
        timer: biltyStatus === 'pending' ? 5000 : 3000,
        timerProgressBar: true,
      })
      
      // Refresh contracts list
      dispatch(getAllContractsForLoading())
    }
  }, [updateSuccess, updatedLoading])

  // Handle update loading error
  useEffect(() => {
    if (updateError) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: updateError || 'Failed to update loading',
        confirmButtonColor: '#556ee6',
      })
      dispatch(clearUpdateLoadingState())
    }
  }, [updateError])

  // Handle update loading documents success
  useEffect(() => {
    if (documentsSuccess) {
      setShowModal(false)
      documentsValidation.resetForm()
      dispatch(clearUpdateLoadingDocumentsState())
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Documents added successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      })
      // Refresh contracts list
      dispatch(getAllContractsForLoading())
    }
  }, [documentsSuccess])

  // Handle update loading documents error
  useEffect(() => {
    if (documentsError) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: documentsError || 'Failed to add documents',
        confirmButtonColor: '#556ee6',
      })
      dispatch(clearUpdateLoadingDocumentsState())
    }
  }, [documentsError])

  // Handle vehicle change success
  useEffect(() => {
    if (vehicleChangeSuccess) {
      setShowModal(false)
      vehicleChangeValidation.resetForm()
      dispatch(clearVehicleChangeState())
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Vehicle changed successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      })
      // Refresh contracts list
      dispatch(getAllContractsForLoading())
    }
  }, [vehicleChangeSuccess])

  // Handle vehicle change error
  useEffect(() => {
    if (vehicleChangeError) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: vehicleChangeError || 'Failed to change vehicle',
        confirmButtonColor: '#556ee6',
      })
      dispatch(clearVehicleChangeState())
    }
  }, [vehicleChangeError])

  const handleViewDetails = contract => {
    setSelectedContract(contract)
    setShowDetailsModal(true)
  }

  // Fetch balance report for a contract
  const fetchBalanceReport = async (contractId) => {
    try {
      setBalanceLoading(true)
      const response = await getJwtContractLoadingBalance(contractId)
      setBalanceReport(response)
    } catch (error) {
      console.error('Error fetching balance report:', error)
      if (!(error.response && error.response.status === 403)) {
        Swal.fire({
          icon: 'warning',
          title: 'Balance Info Unavailable',
          text: 'Could not fetch balance quantities. Please proceed with caution.',
          confirmButtonColor: '#556ee6',
        })
      }
    } finally {
      setBalanceLoading(false)
    }
  }

  // Get balance info for a specific commodity
  const getCommodityBalance = (categoryId, subcategoryId, varietyId) => {
    if (!balanceReport || !balanceReport.balance_report) return null
    
    return balanceReport.balance_report.find(item => 
      item.commodity_category_id === parseInt(categoryId) &&
      item.commodity_subcategory_id === parseInt(subcategoryId) &&
      item.commodity_variety_id === parseInt(varietyId)
    )
  }

  const hasLoadingPermission = contract => {
    const sellerCompanyId =
      contract?.seller_company_id ||
      contract?.seller_id ||
      contract?.seller?.company_id ||
      contract?.seller_company?.id ||
      contract?.sellerCompanyId

    if (sellerCompanyId !== undefined && sellerCompanyId !== null && loggedInCompanyId !== undefined && loggedInCompanyId !== null) {
      return String(sellerCompanyId) === String(loggedInCompanyId)
    }

    // Fallback for older payload shapes.
    return String(contract?.company_id) === String(loggedInCompanyId)
  }

  const handleUpdateLoading = contract => {
    if (!hasLoadingPermission(contract)) {
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'You do not have permission for this action. Only Seller can perform loading operations!',
        confirmButtonColor: '#556ee6',
      })
      return
    }

    // Reset all form data when selecting a new contract
    loadingValidation.resetForm()
    documentsValidation.resetForm()
    vehicleChangeValidation.resetForm()
    setFiles({})
    setPreview({})
    setSelectedLoadingRecord(null)
    setTrackNumberOptions([])
    setInvoiceOptions([])
    setTransportData(null)
    setLoadingMode(null)
    setBalanceReport(null)
    
    setSelectedContract(contract)
    
    // Fetch balance report for the contract
    if (contract?.contract_id || contract?.id) {
      fetchBalanceReport(contract.contract_id || contract.id)
    }
    
    setShowSelectionModal(true) // Show action selection modal first
  }

  const handleProceedToLoading = (mode, transportData) => {
    setLoadingMode(mode)
    setTransportData(transportData)
    
    // Reset forms and state before opening new modal
    loadingValidation.resetForm()
    documentsValidation.resetForm()
    vehicleChangeValidation.resetForm()
    setFiles({})
    setPreview({})
    setSelectedLoadingRecord(null)
    setSelectedDocuments({ "Weight Scale Ticket": true })
    
    // Populate invoice options for modal 1 (Update New Loading)
    if (selectedContract) {
      const invoices = selectedContract.invoices || selectedContract.invoice_details || []
      const invoiceOpts = invoices.map(invoice => {
        const invoiceNum = invoice.invoice_no || invoice.invoice_number
        return {
          value: invoiceNum,
          label: `${invoiceNum} - ${invoice.type_of_invoice || 'N/A'} - ₹${invoice.invoiced_amount || invoice.amount || 0}`,
          invoice_id: invoice.id,
          invoice_number: invoiceNum
        }
      })
      setInvoiceOptions(invoiceOpts)
      
      // If mode is "online" with transport data, pre-fill truck and driver info
      if (mode === "online" && transportData?.truckNomination) {
        const nomination = transportData.truckNomination
        loadingValidation.setFieldValue("truck_no", nomination.truck?.truck_number || "")
        loadingValidation.setFieldValue("driver_name", nomination.driver?.name || "")
        loadingValidation.setFieldValue("driver_mobile_no", nomination.driver?.mobile || "")
      }
    }
    
    // Open the loading form modal (action "1")
    setShowPreCheckModal(false)
    setShowModal("1")
  }

  const handleProceedToForm = () => {
    if (!selectedAction) {
      alert("Please select an action first")
      return
    }
    
    // Reset forms and state before opening new modal
    loadingValidation.resetForm()
    documentsValidation.resetForm()
    vehicleChangeValidation.resetForm()
    setFiles({})
    setPreview({})
    setSelectedLoadingRecord(null)
    setSelectedDocuments({ "Weight Scale Ticket": true }) // Reset document checkboxes (Weight Scale Ticket is always required)
    
    // For Action 1 (Update New Loading), show pre-check modal first
    if (selectedAction === "1") {
      setShowSelectionModal(false)
      setShowPreCheckModal(true)
      return
    }
    
    // Populate track number options if opening modal 2 (Add Documents in a Loading)
    if (selectedAction === "2" && selectedContract) {
      const loadings = selectedContract.loadings || selectedContract.loading_details || []
      const trackOpts = loadings.map(loading => ({
        value: loading.truck_no || loading.truck_number,
        label: `${loading.truck_no || loading.truck_number} - ${loading.driver_name || 'N/A'} - Qty: ${loading.loaded_quantity || 0}`,
        loading_id: loading.id,
        loading_data: loading
      }))
      setTrackNumberOptions(trackOpts)
    }
    
    // Populate track number options if opening modal 3 (Update Change in Truck)
    if (selectedAction === "3" && selectedContract) {
      const loadings = selectedContract.loadings || selectedContract.loading_details || []
      const trackOpts = loadings.map(loading => ({
        value: loading.truck_no || loading.truck_number,
        label: `${loading.truck_no || loading.truck_number} - ${loading.driver_name || 'N/A'} - Qty: ${loading.loaded_quantity || 0}`,
        loading_id: loading.id,
        loading_data: loading
      }))
      setTrackNumberOptions(trackOpts)
    }
    
    setShowSelectionModal(false)
    setShowModal(selectedAction)
  }

  const brokerOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]
  const priceOptions = [
    { value: "Quintal", label: "Quintal" },
    { value: "Kg", label: "Kg" },
    { value: "Ton", label: "Ton" },
  ]

  // Validation Schema for ContractSearchForm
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
      dispatch(searchLoadingContracts(values))
    },
  })

  // Loading Form Validation
  const loadingValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      date_of_loading: new Date().toISOString().split("T")[0],
      truck_no: "",
      driver_name: "",
      driver_mobile_no: "",
      commodities: [
        {
          commodity_detail_id: "",
          commodity_category_id: "",
          commodity_subcategory_id: "",
          commodity_variety_id: "",
          loaded_quantity: "",
          loaded_quantity_unit: "",
        }
      ],
      invoice: null,
      bilti: null,
      weight_scale_ticket: null,
      quality_report: null,
      mandi_noc: null,
      e_way_bill: null,
      insurance: null,
      other_documents: null,
    },

    validationSchema: Yup.object({
      date_of_loading: Yup.string().required("Please select loading date"),
      truck_no: Yup.string().required("Please enter truck number"),
      invoice: Yup.mixed().required("Invoice document is required"),
      commodities: Yup.array()
        .of(
          Yup.object({
            commodity_detail_id: Yup.string().required("Please select a commodity"),
            commodity_category_id: Yup.string().required("Please select a commodity"),
            commodity_subcategory_id: Yup.string().required("Please select a commodity"),
            commodity_variety_id: Yup.string().required("Please select a commodity"),
            loaded_quantity: Yup.number()
              .required("Quantity is required")
              .positive("Quantity must be positive")
              .typeError("Quantity must be a number")
              .test(
                "check-balance",
                function(value) {
                  const { parent } = this
                  if (!value) return true
                  
                  // Check against balance report if available
                  if (balanceReport && balanceReport.balance_report) {
                    const commodityBalance = balanceReport.balance_report.find(item => 
                      item.commodity_category_id === parseInt(parent.commodity_category_id) &&
                      item.commodity_subcategory_id === parseInt(parent.commodity_subcategory_id) &&
                      item.commodity_variety_id === parseInt(parent.commodity_variety_id)
                    )
                    
                    if (commodityBalance) {
                      const loadedQty = parseFloat(value)
                      const toleranceAmount = parseFloat(commodityBalance.tolerance_amount)
                      const balanceQty = parseFloat(commodityBalance.balance_quantity)
                      const newBalanceQty = balanceQty + toleranceAmount
                      
                      if (loadedQty > newBalanceQty) {
                        return this.createError({
                          message: `Loaded quantity (${loadedQty}) exceeds balance quantity (${balanceQty.toFixed(3)} + ${toleranceAmount.toFixed(3)}=${newBalanceQty.toFixed(3)} ${commodityBalance.quantity_unit}, Max allow ${newBalanceQty.toFixed(3)} ${commodityBalance.quantity_unit})`,
                        })
                      }
                    }
                  }
                  
                  // Fallback check against contract quantity + tolerance
                  if (parent.contract_quantity) {
                    const contractQty = parseFloat(parent.contract_quantity)
                    const tolerance = parseFloat(parent.quantity_tolerance || 0)
                    const maxAllowed = contractQty + (contractQty * tolerance / 100)
                    
                    if (parseFloat(value) > maxAllowed) {
                      return this.createError({
                        message: `Loaded quantity exceeds contract quantity + tolerance (${maxAllowed.toFixed(3)})`,
                      })
                    }
                  }
                  
                  return true
                }
              ),
            loaded_quantity_unit: Yup.string().required("Unit is required"),
          })
        )
        .min(1, "At least one commodity is required"),
      driver_mobile_no: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
        .nullable(),
    }),

    onSubmit: values => {
      // Create regular data object (not FormData since backend expects JSON with file paths)
      const loadingData = {
        contract_number: selectedContract?.contract_number,
        contract_id: parseInt(selectedContract?.id),
        date_of_loading: values.date_of_loading,
        truck_no: values.truck_no,
        
        // Add consignor (seller) information
        consignor_company_id: selectedContract?.seller_id || selectedContract?.seller_company_id,
        consignor_name: selectedContract?.seller_name || selectedContract?.seller_company_name,
        
        // Add consignee (buyer) information
        consignee_company_id: selectedContract?.buyer_id || selectedContract?.buyer_company_id,
        consignee_name: selectedContract?.buyer_name || selectedContract?.buyer_company_name,
        
        loadingCommodityDetails: values.commodities.map(commodity => ({
          commodity_category_id: parseInt(commodity.commodity_category_id),
          commodity_subcategory_id: parseInt(commodity.commodity_subcategory_id),
          commodity_variety_id: parseInt(commodity.commodity_variety_id),
          loaded_quantity: parseFloat(commodity.loaded_quantity).toFixed(3),
          loaded_quantity_unit: commodity.loaded_quantity_unit,
        })),
      }
      
      // Add optional fields
      if (values.driver_name) loadingData.driver_name = values.driver_name
      if (values.driver_mobile_no) loadingData.driver_mobile_no = values.driver_mobile_no
      
      // Collect all uploaded document files for S3 upload in the saga
      const documentFiles = {}
      if (files["Invoice"]?.[0])           documentFiles["Invoice"]           = files["Invoice"][0]
      if (files["Bilti"]?.[0])             documentFiles["Bilti"]             = files["Bilti"][0]
      if (files["Weight Scale Ticket"]?.[0]) documentFiles["Weight Scale Ticket"] = files["Weight Scale Ticket"][0]
      if (files["Quality Report"]?.[0])   documentFiles["Quality Report"]   = files["Quality Report"][0]
      if (files["Mandi NOC"]?.[0])         documentFiles["Mandi NOC"]         = files["Mandi NOC"][0]
      if (files["E-way Bill"]?.[0])        documentFiles["E-way Bill"]        = files["E-way Bill"][0]
      if (files["Insurance"]?.[0])         documentFiles["Insurance"]         = files["Insurance"][0]
      if (files["Other Documents"]?.[0])   documentFiles["Other Documents"]   = files["Other Documents"][0]
      
      // Add transport_data if loading mode is "online" (with transporter)
      if (loadingMode === "online" && transportData) {
        const { transportRequest, truckNomination, truckNominationId } = transportData
        const selectedNominationId = truckNominationId || truckNomination?.id
        
        loadingData.transport_data = {
          request: {
            id: transportRequest.id,
            request_number: transportRequest.request_number,
            contract_id: transportRequest.contract_id,
            status: transportRequest.status,
          },
        }
        
        if (truckNomination) {
          loadingData.transport_data.truck_nomination = {
            id: selectedNominationId,
            truck_number: truckNomination.truck?.truck_number,
            driver_name: truckNomination.driver?.name,
            driver_mobile: truckNomination.driver?.mobile,
            driver_license_number: truckNomination.driver?.license_number,
            transporter_company_id: truckNomination.transporter?.id,  // Use transporter.id, not truck owner
            transporter_name: truckNomination.transporter?.company_name,
          }

          // Keep a top-level id for backward-compatible backend parsers.
          loadingData.transport_data.truck_nomination_id = selectedNominationId
          
          if (truckNomination.accepted_proposal) {
            loadingData.transport_data.accepted_proposal = {
              id: truckNomination.accepted_proposal.id,
              transport_rate: parseFloat(truckNomination.accepted_proposal.transport_rate),
              rate_unit: truckNomination.accepted_proposal.rate_unit,
              advance_amount: parseFloat(truckNomination.accepted_proposal.advance_amount),
            }
          }
        }
      }
      
      // vehicle_changes will be empty array initially (no vehicle changes at loading time)
      // Vehicle changes are added later via Modal 3 (Vehicle Change)
      
      dispatch(updateLoading(loadingData, documentFiles))
    },
  })

  // Documents Form Validation (Modal 2)
  const documentsValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      loading_id: selectedLoadingRecord?.loading_id || "",
      truck_no: selectedLoadingRecord?.value || "",
      quality_report: null,
      mandi_noc: null,
      e_way_bill: null,
      insurance: null,
      other_documents: null,
    },

    validationSchema: Yup.object({
      truck_no: Yup.string().required("Please select track number"),
    }),

    onSubmit: values => {
      if (!values.loading_id) {
        alert("Please select a track number first")
        return
      }

      // Create documents data object
      const documentsData = {}
      
      // Add file paths if files are uploaded
      if (files['Quality Report'] && files['Quality Report'].length > 0) {
        documentsData.quality_report = `/uploads/loading/quality_${Date.now()}.pdf`
      }
      if (files['Mandi NOC'] && files['Mandi NOC'].length > 0) {
        documentsData.mandi_noc = `/uploads/loading/noc_${Date.now()}.pdf`
      }
      if (files['E-way Bill'] && files['E-way Bill'].length > 0) {
        documentsData.e_way_bill = `/uploads/loading/eway_${Date.now()}.pdf`
      }
      if (files['Insurance'] && files['Insurance'].length > 0) {
        documentsData.insurance = `/uploads/loading/insurance_${Date.now()}.pdf`
      }
      if (files['Other Documents'] && files['Other Documents'].length > 0) {
        documentsData.other_documents = `/uploads/loading/other_${Date.now()}.pdf`
      }
      
      if (Object.keys(documentsData).length === 0) {
        alert("Please upload at least one document")
        return
      }
      
      dispatch(updateLoadingDocuments(values.loading_id, documentsData))
    },
  })

  // Vehicle Change Form Validation (Modal 3)
  const vehicleChangeValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      contract_number: selectedContract?.contract_number || "",
      contract_id: selectedContract?.id || "",
      loading_id: selectedLoadingRecord?.loading_id || "",
      old_truck_no: selectedLoadingRecord?.value || "",
      truck_no: "",
      driver_name: "",
      driver_mobile_no: "",
      quantity_shifted: "",
      reason_for_change: "",
      place_of_change: "",
      date_of_change: "",
    },

    validationSchema: Yup.object({
      old_truck_no: Yup.string().required("Please select old truck number"),
      truck_no: Yup.string().required("Please enter new truck number"),
      quantity_shifted: Yup.number()
        .required("Please enter quantity shifted")
        .positive("Quantity must be positive"),
      reason_for_change: Yup.string().required("Please enter reason for change"),
      place_of_change: Yup.string().required("Please enter place of change"),
      date_of_change: Yup.string().required("Please select date of change"),
      driver_mobile_no: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
        .nullable(),
    }),

    onSubmit: values => {
      if (!values.loading_id) {
        alert("Please select an old truck number first")
        return
      }

      // Create vehicle change data object
      const vehicleChangeData = {
        truck_no: values.truck_no,
        quantity_shifted: parseFloat(values.quantity_shifted),
        reason_for_change: values.reason_for_change,
        place_of_change: values.place_of_change,
        date_of_change: values.date_of_change,
      }
      
      // Add optional fields
      if (values.driver_name) vehicleChangeData.driver_name = values.driver_name
      if (values.driver_mobile_no) vehicleChangeData.driver_mobile_no = values.driver_mobile_no
      
      dispatch(vehicleChange(values.loading_id, vehicleChangeData))
    },
  })

  // Validation Schema for tab forms
  const tabValidation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      per: "",
      broker: "",
      buyer: "",
      price: "",
      contractno: "",
      contractDeliveryStartDate: "",
      contractDeliveryendDate: "",
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      broker: Yup.string().required("Please select broker"),
      buyer: Yup.string().required("Please select buyer"),
      price: Yup.string().required("Please select price field"),
      contractno: Yup.string().required("Please Contract No field"),
      contractDeliveryStartDate: Yup.string().required(
        "Please Contract Delivery Start Date field"
      ),
      contractDeliveryendDate: Yup.string().required(
        "Please Contract Delivery end Date  field"
      ),
    }),

    onSubmit: values => {
      setShowTable(true)
    },
  })

  const clearAdvanced = () => {
    setAdvSeller(null); setAdvBuyer(null); setAdvCommodity(null)
    setAdvContractNo(""); setAdvDateFrom(""); setAdvDateTo("")
  }

  const filteredContracts = useMemo(() => {
    if (!contracts) return []
    let list = [...contracts]
    if (statusFilter === "active") list = list.filter(c => c.status?.toLowerCase() === "active")
    else if (statusFilter !== "all") list = list.filter(c => c.status?.toLowerCase() === statusFilter)
    if (quickSearch.trim()) {
      const q = quickSearch.toLowerCase()
      list = list.filter(c =>
        (c.contract_number || "").toLowerCase().includes(q) ||
        (c.seller_name || "").toLowerCase().includes(q) ||
        (c.buyer_name || "").toLowerCase().includes(q)
      )
    }
    if (advContractNo.trim()) list = list.filter(c => (c.contract_number || "").toLowerCase().includes(advContractNo.toLowerCase()))
    if (advSeller)    list = list.filter(c => (c.seller_name || "") === advSeller.value)
    if (advBuyer)     list = list.filter(c => (c.buyer_name || "") === advBuyer.value)
    if (advCommodity) list = list.filter(c => {
      const cmds = c.commodityDetails || c.commodity_details || []
      return cmds.some(cd => cd.commodity_name === advCommodity.value)
    })
    if (advDateFrom) list = list.filter(c => c.delivery_period_from && new Date(c.delivery_period_from) >= new Date(advDateFrom))
    if (advDateTo)   list = list.filter(c => c.delivery_period_to   && new Date(c.delivery_period_to)   <= new Date(advDateTo))
    return list
  }, [contracts, statusFilter, quickSearch, advContractNo, advSeller, advBuyer, advCommodity, advDateFrom, advDateTo])

  return (
    <div className="page-content">
      <Container fluid>

        {/* ── Page Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#0ab39c,#02a58c)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(10,179,156,0.35)' }}>
              <i className="mdi mdi-truck-delivery" style={{ fontSize: 24, color: '#fff' }} />
            </div>
            <div>
              <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>{t("Loading & Unloading")}</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
                {contractsLoading ? 'Loading...' : `${filteredContracts.length} contract${filteredContracts.length !== 1 ? 's' : ''} found`}
              </p>
            </div>
          </div>
        </div>

        {/* ── Stats Row ── */}
        {!contractsLoading && contracts && contracts.length > 0 && (
          <Row className="g-3 mb-4">
            {[
              { icon: "mdi mdi-file-document-multiple", label: "Total Contracts", value: contracts.length,                                                                                                                                                                                                                                                              color: "#556ee6", bg: "#eef0fb" },
              { icon: "mdi mdi-check-circle",           label: "Active",          value: contracts.filter(c => c.status?.toLowerCase() === "active").length,                                                                                                                                                                                                           color: "#0ab39c", bg: "#e6f9f6" },
              { icon: "mdi mdi-truck-check",            label: "With Loadings",   value: contracts.filter(c => (c.loadings || c.loading_details || []).length > 0).length,                                                                                                                                                                                             color: "#4dabf7", bg: "#e7f5ff" },
              { icon: "mdi mdi-clock-alert-outline",    label: "No Loading Yet",  value: contracts.filter(c => (c.loadings || c.loading_details || []).length === 0).length,                                                                                                                                                                                           color: "#fd7e14", bg: "#fff3e0" },
              { icon: "mdi mdi-check-all",              label: "Fully Loaded",    value: contracts.filter(c => { const ls = c.loadings || c.loading_details || []; const cmds = c.commodityDetails || c.commodity_details || []; const tq = cmds.reduce((s, x) => s + (parseFloat(x.quantity) || 0), 0); const lq = ls.reduce((s, x) => s + (parseFloat(x.loaded_quantity) || 0), 0); return tq > 0 && lq >= tq }).length, color: "#6f42c1", bg: "#f0ebff" },
            ].map((s, i) => (
              <Col xs={6} sm={4} md={2} key={i}>
                <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className={s.icon} style={{ fontSize: 22, color: s.color }} />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{s.label}</p>
                    <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#1a1f36', lineHeight: 1.2 }}>{s.value}</p>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}

        {/* ── Search & Filter Bar ── */}
        <div style={{ background: '#fff', border: '1px solid #e9ecef', borderRadius: 12, padding: '14px 18px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ flex: '1 1 220px', position: 'relative', minWidth: 180 }}>
              <i className="bx bx-search" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 16 }} />
              <input
                type="text"
                placeholder="Search by contract no., seller, buyer…"
                value={quickSearch}
                onChange={e => setQuickSearch(e.target.value)}
                style={{ width: '100%', paddingLeft: 34, paddingRight: 12, height: 38, border: '1px solid #e9ecef', borderRadius: 8, fontSize: 13, outline: 'none', color: '#374151', background: '#f8f9fa' }}
              />
            </div>

            {/* Status filter pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { key: "all",       label: "All",       color: "#556ee6", bg: "#eef0fb" },
                { key: "active",    label: "Active",    color: "#0ab39c", bg: "#e6f9f6" },
                { key: "pending",   label: "Pending",   color: "#fd7e14", bg: "#fff3e0" },
                { key: "completed", label: "Completed", color: "#6f42c1", bg: "#f0ebff" },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .15s', backgroundColor: statusFilter === f.key ? f.color : '#f3f4f8', color: statusFilter === f.key ? '#fff' : '#6b7280', border: statusFilter === f.key ? `1px solid ${f.color}` : '1px solid #e9ecef' }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Advanced toggle */}
            <button
              onClick={() => setShowAdvanced(v => !v)}
              style={{ padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .15s', backgroundColor: showAdvanced ? '#556ee6' : '#f3f4f8', color: showAdvanced ? '#fff' : '#6b7280', border: showAdvanced ? '1px solid #556ee6' : '1px solid #e9ecef', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <i className="bx bx-filter" style={{ fontSize: 14 }} />
              Filters
              <i className={`bx bx-chevron-${showAdvanced ? 'up' : 'down'}`} style={{ fontSize: 14 }} />
            </button>

            {/* Result count */}
            <span style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {filteredContracts.length} result{filteredContracts.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Advanced filters */}
          {showAdvanced && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #f0f0f0' }}>
              <Row className="g-2">
                <Col xs={12} sm={6} md={3}>
                  <input
                    type="text"
                    placeholder="Contract No."
                    value={advContractNo}
                    onChange={e => setAdvContractNo(e.target.value)}
                    style={{ width: '100%', height: 36, border: '1px solid #e9ecef', borderRadius: 7, padding: '0 10px', fontSize: 12, outline: 'none', color: '#374151', background: '#f8f9fa' }}
                  />
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Select
                    placeholder="Seller"
                    options={sellerOptions}
                    value={advSeller}
                    onChange={setAdvSeller}
                    isClearable
                    styles={{ control: base => ({ ...base, minHeight: 36, height: 36, fontSize: 12, borderColor: '#e9ecef', background: '#f8f9fa' }), menu: base => ({ ...base, fontSize: 12 }) }}
                  />
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Select
                    placeholder="Buyer"
                    options={buyerOptions}
                    value={advBuyer}
                    onChange={setAdvBuyer}
                    isClearable
                    styles={{ control: base => ({ ...base, minHeight: 36, height: 36, fontSize: 12, borderColor: '#e9ecef', background: '#f8f9fa' }), menu: base => ({ ...base, fontSize: 12 }) }}
                  />
                </Col>
                <Col xs={12} sm={6} md={3}>
                  <Select
                    placeholder="Commodity"
                    options={commodityOptions}
                    value={advCommodity}
                    onChange={setAdvCommodity}
                    isClearable
                    styles={{ control: base => ({ ...base, minHeight: 36, height: 36, fontSize: 12, borderColor: '#e9ecef', background: '#f8f9fa' }), menu: base => ({ ...base, fontSize: 12 }) }}
                  />
                </Col>
                <Col xs={6} md={3}>
                  <input
                    type="date"
                    value={advDateFrom}
                    onChange={e => setAdvDateFrom(e.target.value)}
                    style={{ width: '100%', height: 36, border: '1px solid #e9ecef', borderRadius: 7, padding: '0 10px', fontSize: 12, outline: 'none', color: '#374151', background: '#f8f9fa' }}
                  />
                </Col>
                <Col xs={6} md={3}>
                  <input
                    type="date"
                    value={advDateTo}
                    onChange={e => setAdvDateTo(e.target.value)}
                    style={{ width: '100%', height: 36, border: '1px solid #e9ecef', borderRadius: 7, padding: '0 10px', fontSize: 12, outline: 'none', color: '#374151', background: '#f8f9fa' }}
                  />
                </Col>
                <Col xs={12} md={6} className="d-flex align-items-center">
                  <button
                    onClick={clearAdvanced}
                    style={{ padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: '#f46a6a', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <i className="bx bx-x" style={{ fontSize: 14 }} />
                    Clear Filters
                  </button>
                </Col>
              </Row>
            </div>
          )}
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{ background: '#fff0f0', border: '1px solid #f46a6a30', borderRadius: 10, padding: '12px 18px', marginBottom: 16, color: '#f46a6a', fontSize: 13, fontWeight: 500 }}>
            <i className="bx bx-error-circle" style={{ marginRight: 8 }} />Error loading contracts: {error}
          </div>
        )}

        {/* ── Contract List ── */}
        {contractsLoading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <BootstrapSpinner style={{ width: 40, height: 40, color: '#0ab39c' }} />
            <p style={{ marginTop: 14, color: '#9ca3af', fontSize: 14 }}>Loading contracts...</p>
          </div>
        ) : filteredContracts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #c3e6cb' }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#e6f9f6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <i className="mdi mdi-truck-delivery" style={{ fontSize: 34, color: '#0ab39c' }} />
            </div>
            <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>
              {quickSearch || statusFilter !== 'all' ? 'No matching contracts' : 'No contracts yet'}
            </h5>
            <p style={{ color: '#9ca3af', fontSize: 13 }}>
              {quickSearch || statusFilter !== 'all' ? 'Try adjusting your search or filter.' : 'Contracts will appear here once created.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredContracts.map((contract, index) => {
              const commodities      = contract.commodityDetails || contract.commodity_details || []
              const invoices         = contract.invoices || contract.invoice_details || []
              const loadings         = contract.loadings || contract.loading_details || []
              const totalContractQty = commodities.reduce((sum, c) => sum + (parseFloat(c.quantity) || 0), 0)
              const totalLoadedQty   = loadings.reduce((sum, l) => sum + (parseFloat(l.loaded_quantity) || 0), 0)
              const quantityUnit     = commodities[0]?.quantity_unit || ""
              const isOwner          = contract.company_id === loggedInCompanyId

              // Determine loading progress color + status pill
              let loadBorderColor, loadStatusEl
              if (loadings.length === 0) {
                loadBorderColor = '#fd7e14'
                loadStatusEl = (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 11px', borderRadius: 20, background: '#fff3e0', color: '#fd7e14', fontWeight: 700, fontSize: 11, border: '1px solid #fd7e1430' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fd7e14', flexShrink: 0 }} />
                    No Loading
                  </span>
                )
              } else if (totalContractQty > 0 && totalLoadedQty >= totalContractQty) {
                loadBorderColor = '#6f42c1'
                loadStatusEl = (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 11px', borderRadius: 20, background: '#f0ebff', color: '#6f42c1', fontWeight: 700, fontSize: 11, border: '1px solid #6f42c130' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6f42c1', flexShrink: 0 }} />
                    Fully Loaded
                  </span>
                )
              } else {
                loadBorderColor = '#0ab39c'
                loadStatusEl = (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 11px', borderRadius: 20, background: '#e6f9f6', color: '#0ab39c', fontWeight: 700, fontSize: 11, border: '1px solid #0ab39c30' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0ab39c', flexShrink: 0 }} />
                    {`In Progress${totalLoadedQty > 0 && totalContractQty > 0 ? ` (${totalLoadedQty.toFixed(1)}/${totalContractQty.toFixed(1)} ${quantityUnit})` : ''}`}
                  </span>
                )
              }

              const STATUS_MAP = {
                active:    { color: '#0ab39c', bg: '#e6f9f6' },
                pending:   { color: '#fd7e14', bg: '#fff3e0' },
                completed: { color: '#556ee6', bg: '#eef0fb' },
                cancelled: { color: '#f46a6a', bg: '#fff0f0' },
              }
              const sc = STATUS_MAP[contract.status?.toLowerCase()] || { color: '#74788d', bg: '#f3f4f8' }

              return (
                <div
                  key={contract.id || index}
                  style={{ background: '#fff', border: '1px solid #e9ecef', borderLeft: `4px solid ${loadBorderColor}`, borderRadius: 12, padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'box-shadow .2s, transform .15s', cursor: 'pointer' }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'none' }}
                  onClick={() => handleViewDetails(contract)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>

                    {/* Icon + Contract No */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 160, flex: '0 0 auto' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: `${loadBorderColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <i className="mdi mdi-file-document" style={{ fontSize: 22, color: loadBorderColor }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36' }}>
                          {contract.contract_number || contract.contract_no || `#${contract.id}`}
                        </p>
                        <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>
                          <i className="bx bx-calendar" style={{ marginRight: 3 }} />
                          {contract.delivery_period_from ? new Date(contract.delivery_period_from).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </p>
                        <span style={{ fontSize: 10, fontWeight: 700, color: isOwner ? '#0ab39c' : '#74788d', background: isOwner ? '#e6f9f6' : '#f3f4f8', padding: '1px 7px', borderRadius: 10 }}>
                          {isOwner ? 'Your Contract' : 'Shared'}
                        </span>
                      </div>
                    </div>

                    {/* Seller → Buyer */}
                    <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Seller</p>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {contract.seller_name || '—'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <div style={{ width: 14, height: 1, background: '#d1d5db' }} />
                        <i className="bx bx-right-arrow-alt" style={{ fontSize: 18, color: '#d1d5db' }} />
                        <div style={{ width: 14, height: 1, background: '#d1d5db' }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Buyer</p>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {contract.buyer_name || '—'}
                        </p>
                      </div>
                    </div>

                    {/* Commodities */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '0 0 auto' }}>
                      {commodities.length === 0 ? (
                        <span style={{ fontSize: 11, color: '#9ca3af' }}>—</span>
                      ) : commodities.map((c, ci) => (
                        <span key={ci} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: '#f3f4f8', color: '#556ee6', fontSize: 11, fontWeight: 600, border: '1px solid #e9ecef' }}>
                          <i className="bx bx-package" style={{ fontSize: 12 }} />
                          {c.commodity_name || 'Commodity'}
                          {c.quantity && <span style={{ color: '#374151', fontWeight: 500 }}>&nbsp;·&nbsp;{c.quantity} {c.quantity_unit || ''}</span>}
                        </span>
                      ))}
                    </div>

                    {/* Invoices + Trips */}
                    <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: invoices.length > 0 ? '#e7f5ff' : '#fff0f0', color: invoices.length > 0 ? '#4dabf7' : '#f46a6a', border: `1px solid ${invoices.length > 0 ? '#4dabf720' : '#f46a6a30'}` }}>
                        <i className="mdi mdi-file-document-outline" style={{ fontSize: 12 }} />
                        {invoices.length > 0 ? `${invoices.length} Invoice${invoices.length > 1 ? 's' : ''}` : 'No Invoice'}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: loadings.length > 0 ? '#eef0fb' : '#f3f4f8', color: loadings.length > 0 ? '#556ee6' : '#9ca3af', border: `1px solid ${loadings.length > 0 ? '#556ee630' : '#e9ecef'}` }}>
                        <i className="mdi mdi-truck" style={{ fontSize: 12 }} />
                        {loadings.length > 0 ? `${loadings.length} Trip${loadings.length > 1 ? 's' : ''}` : 'No Trips'}
                      </span>
                    </div>

                    {/* Loading status + Contract status */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '0 0 auto' }}>
                      {loadStatusEl}
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 11px', borderRadius: 20, backgroundColor: sc.bg, color: sc.color, fontWeight: 700, fontSize: 11, border: `1px solid ${sc.color}30` }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: sc.color, flexShrink: 0 }} />
                        {contract.status ? contract.status.charAt(0).toUpperCase() + contract.status.slice(1) : 'Unknown'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto', marginLeft: 'auto' }}>
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); handleViewDetails(contract) }}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, background: '#f3f4f8', color: '#556ee6', border: '1px solid #e9ecef', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                      >
                        <i className="bx bx-show" style={{ fontSize: 15 }} />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); handleUpdateLoading(contract) }}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 8, background: '#0ab39c', color: '#fff', border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(10,179,156,0.3)' }}
                      >
                        <i className="mdi mdi-truck-delivery" style={{ fontSize: 15 }} />
                        Load
                      </button>
                    </div>

                  </div>
                </div>
              )
            })}
          </div>
        )}


        {/* LOADING PRE-CHECK MODAL (Wizard for invoice/transport checks) */}
        <LoadingPreCheckModal
          isOpen={showPreCheckModal}
          toggle={() => setShowPreCheckModal(false)}
          contract={selectedContract}
          onProceedToLoading={handleProceedToLoading}
        />

        {/* ACTION SELECTION MODAL */}
        <Modal 
          isOpen={showSelectionModal} 
          toggle={() => {
            setShowSelectionModal(false)
            setSelectedAction("")
          }} 
          centered
        >
          <ModalHeader toggle={() => {
            setShowSelectionModal(false)
            setSelectedAction("")
          }}>
            Select Action for Contract: {selectedContract?.contract_number}
          </ModalHeader>
          <ModalBody>
            <div className="mb-4">
              <p className="text-muted">Please select what you want to do with this contract:</p>
            </div>
            <div className="d-flex flex-column gap-3">
              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("1")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "1" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction1"
                  name="modalAction"
                  checked={selectedAction === "1"}
                  onChange={() => setSelectedAction("1")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction1" style={{ cursor: 'pointer', fontWeight: selectedAction === "1" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-truck-plus me-2 text-primary"></i>
                  Update New Loading
                </Label>
              </div>

              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("2")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "2" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction2"
                  name="modalAction"
                  checked={selectedAction === "2"}
                  onChange={() => setSelectedAction("2")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction2" style={{ cursor: 'pointer', fontWeight: selectedAction === "2" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-file-document-multiple me-2 text-info"></i>
                  Add Documents in a Loading
                </Label>
              </div>

              <div 
                className="form-check p-3 border rounded"
                onClick={() => setSelectedAction("3")}
                style={{ cursor: 'pointer', backgroundColor: selectedAction === "3" ? '#f0f8ff' : 'transparent' }}
              >
                <Input
                  type="radio"
                  id="modalAction3"
                  name="modalAction"
                  checked={selectedAction === "3"}
                  onChange={() => setSelectedAction("3")}
                  className="form-check-input"
                />
                <Label className="form-check-label ms-2" htmlFor="modalAction3" style={{ cursor: 'pointer', fontWeight: selectedAction === "3" ? 'bold' : 'normal' }}>
                  <i className="mdi mdi-truck-cargo-container me-2 text-warning"></i>
                  Update Change in Truck
                </Label>
              </div>
            </div>

            <div className="mt-4 text-end">
              <Button 
                color="secondary" 
                onClick={() => {
                  setShowSelectionModal(false)
                  setSelectedAction("")
                }} 
                className="me-2"
              >
                Cancel
              </Button>
              <Button color="primary" onClick={handleProceedToForm} disabled={!selectedAction}>
                <i className="mdi mdi-check me-1"></i>
                Proceed
              </Button>
            </div>
          </ModalBody>
        </Modal>

        {/* MODAL 1: UPDATE NEW LOADING */}
        <Modal 
          isOpen={showModal === "1"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            setSelectedDocuments({})
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            setSelectedDocuments({})
          }}>
            Update New Loading
          </ModalHeader>

          <ModalBody>
            <Form
              onSubmit={e => {
                e.preventDefault()
                if (!selectedDocuments["Weight Scale Ticket"]) {
                  alert("Weight Scale Ticket is required. Please check and upload it.")
                  return false
                }
                loadingValidation.handleSubmit()
                return false
              }}
            >
              {/* Transport Mode Indicator */}
              {loadingMode && (
                <div className="mb-3">
                  <Badge 
                    color={loadingMode === "online" ? "success" : "secondary"} 
                    className="px-3 py-2"
                  >
                    <i className={`mdi ${loadingMode === "online" ? "mdi-truck-check" : "mdi-file-document-edit"} me-2`}></i>
                    {loadingMode === "online" ? "With Transporter (Online Bility)" : "Manual Bility"}
                  </Badge>
                  {loadingMode === "online" && transportData?.truckNomination?.accepted_proposal && (
                    <Badge color="info" className="ms-2 px-3 py-2">
                      <i className="mdi mdi-currency-inr me-1"></i>
                      Transport Rate: ₹{parseFloat(transportData.truckNomination.accepted_proposal.transport_rate).toFixed(2)} / {transportData.truckNomination.accepted_proposal.rate_unit}
                    </Badge>
                  )}
                </div>
              )}

              {/* Contract Balance Summary */}
              {balanceReport && balanceReport.balance_report && balanceReport.balance_report.length > 0 && (
                <div className="alert alert-light border mb-3">
                  <h6 className="mb-2">
                    <i className="mdi mdi-clipboard-list-outline me-2"></i>
                    Contract Balance Summary
                  </h6>
                  <div className="d-flex flex-wrap gap-3">
                    {balanceReport.balance_report.map((item, idx) => {
                      const isComplete = item.completion_percent >= 100
                      const isNearComplete = item.completion_percent >= 80
                      return (
                        <div key={idx} className="flex-fill" style={{minWidth: '200px'}}>
                          <div className={`border rounded p-2 h-100 ${isComplete ? 'border-danger bg-danger bg-opacity-10' : isNearComplete ? 'border-warning bg-warning bg-opacity-10' : 'border-success bg-success bg-opacity-10'}`}>
                            <div className="font-size-12 text-muted">{item.commodity_category_name}</div>
                            <div className="font-size-11 text-muted">{item.commodity_subcategory_name} - {item.commodity_variety_name}</div>
                            <div className="mt-1">
                              <strong className={isComplete ? 'text-danger' : isNearComplete ? 'text-warning' : 'text-success'}>
                                {item.balance_quantity} {item.quantity_unit}
                              </strong>
                              <span className="text-muted font-size-11"> remaining</span>
                            </div>
                            <div className="font-size-11 text-muted">
                              {item.total_loaded} / {item.max_allowed} {item.quantity_unit} ({item.completion_percent.toFixed(1)}%)
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              <Row>
                <Col lg={6}>
                  <Label>Date of Loading*</Label>
                  <Input 
                    type="date" 
                    name="date_of_loading"
                    value={loadingValidation.values.date_of_loading}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.date_of_loading && loadingValidation.errors.date_of_loading ? true : false}
                  />
                  {loadingValidation.touched.date_of_loading && loadingValidation.errors.date_of_loading ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.date_of_loading}</div>
                  ) : null}
                </Col>

                <Col lg={6}>
                  <Label>
                    Truck No*
                    {loadingMode === "online" && (
                      <Badge color="light" className="ms-2 font-size-10">
                        <i className="mdi mdi-lock-outline"></i> From Transport Request
                      </Badge>
                    )}
                  </Label>
                  <Input 
                    type="text" 
                    placeholder="e.g., MH12AB1234" 
                    name="truck_no"
                    value={loadingValidation.values.truck_no}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.truck_no && loadingValidation.errors.truck_no ? true : false}
                    readOnly={loadingMode === "online"}
                    disabled={loadingMode === "online"}
                    className={loadingMode === "online" ? "bg-light" : ""}
                  />
                  {loadingValidation.touched.truck_no && loadingValidation.errors.truck_no ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.truck_no}</div>
                  ) : null}
                </Col>
              </Row>

              <Row className="mt-3">
                <Col lg={6}>
                  <Label>
                    Driver Name
                    {loadingMode === "online" && (
                      <Badge color="light" className="ms-2 font-size-10">
                        <i className="mdi mdi-lock-outline"></i> From Transport Request
                      </Badge>
                    )}
                  </Label>
                  <Input 
                    type="text" 
                    placeholder="Enter driver name"
                    name="driver_name"
                    value={loadingValidation.values.driver_name}
                    onChange={loadingValidation.handleChange}
                    readOnly={loadingMode === "online"}
                    disabled={loadingMode === "online"}
                    className={loadingMode === "online" ? "bg-light" : ""}
                  />
                </Col>

                <Col lg={6}>
                  <Label>
                    Driver Mobile No
                    {loadingMode === "online" && (
                      <Badge color="light" className="ms-2 font-size-10">
                        <i className="mdi mdi-lock-outline"></i> From Transport Request
                      </Badge>
                    )}
                  </Label>
                  <Input 
                    type="text" 
                    maxLength={10}
                    placeholder="10 digit mobile number"
                    name="driver_mobile_no"
                    value={loadingValidation.values.driver_mobile_no}
                    onChange={loadingValidation.handleChange}
                    onBlur={loadingValidation.handleBlur}
                    invalid={loadingValidation.touched.driver_mobile_no && loadingValidation.errors.driver_mobile_no ? true : false}
                    readOnly={loadingMode === "online"}
                    disabled={loadingMode === "online"}
                    className={loadingMode === "online" ? "bg-light" : ""}
                  />
                  {loadingValidation.touched.driver_mobile_no && loadingValidation.errors.driver_mobile_no ? (
                    <div className="text-danger mt-1">{loadingValidation.errors.driver_mobile_no}</div>
                  ) : null}
                </Col>
              </Row>

              <hr className="mt-4 mb-3" />
              
              {/* Commodity Details Section */}
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Commodity Loading Details</h5>
                <Button 
                  color="success" 
                  size="sm"
                  onClick={() => {
                    const newCommodities = [...loadingValidation.values.commodities, {
                      commodity_category_id: "",
                      commodity_subcategory_id: "",
                      commodity_variety_id: "",
                      loaded_quantity: "",
                      loaded_quantity_unit: "",
                    }]
                    loadingValidation.setFieldValue("commodities", newCommodities)
                  }}
                  disabled={
                    loadingValidation.values.commodities.length >= 
                    (selectedContract?.commodityDetails || selectedContract?.commodity_details || []).length
                  }
                >
                  <i className="mdi mdi-plus me-1"></i> Add Commodity
                </Button>
              </div>
              
              {loadingValidation.values.commodities.length >= 
               (selectedContract?.commodityDetails || selectedContract?.commodity_details || []).length && (
                <div className="alert alert-info mb-3">
                  <i className="mdi mdi-information me-2"></i>
                  All commodities from this contract have been added.
                </div>
              )}

              {loadingValidation.values.commodities.map((commodity, index) => {
                // Get available commodities from contract
                const allCommodities = selectedContract?.commodityDetails || selectedContract?.commodity_details || []
                
                // Filter out already selected commodities based on commodityDetails id (except current one)
                const selectedCommodityDetailIds = loadingValidation.values.commodities
                  .map((c, i) => i !== index ? c.commodity_detail_id : null)
                  .filter(id => id)
                
                const availableCommodities = allCommodities.filter(
                  c => !selectedCommodityDetailIds.includes(String(c.id))
                )
                
                return (
                  <Card key={index} className="border mb-3">
                    <CardBody>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="mb-0">Commodity {index + 1}</h6>
                        {loadingValidation.values.commodities.length > 1 && (
                          <Button 
                            color="danger" 
                            size="sm"
                            onClick={() => {
                              const newCommodities = loadingValidation.values.commodities.filter((_, i) => i !== index)
                              loadingValidation.setFieldValue("commodities", newCommodities)
                            }}
                          >
                            <i className="mdi mdi-delete"></i>
                          </Button>
                        )}
                      </div>

                      <Row>
                        <Col lg={12}>
                          <Label>Select Commodity*</Label>
                          <Select
                            options={availableCommodities.map(c => ({
                              value: c.id,
                              label: `${c.commodity_name || 'N/A'} - ${c.commodity_subcategory_name || 'N/A'} - ${c.commodity_variety_name || 'N/A'} (${c.quantity || 0} ${c.quantity_unit || ''})`,
                              commodity_detail_id: c.id,
                              commodity_category_id: c.commodity_id,
                              commodity_subcategory_id: c.commodity_subcategory_id,
                              commodity_variety_id: c.commodity_variety_id,
                              quantity_unit: c.quantity_unit,
                              contract_quantity: c.quantity,
                              quantity_tolerance: c.quantity_tolerance,
                            }))}
                            value={
                              commodity.commodity_detail_id ? 
                              availableCommodities.map(c => ({
                                value: c.id,
                                label: `${c.commodity_name || 'N/A'} - ${c.commodity_subcategory_name || 'N/A'} - ${c.commodity_variety_name || 'N/A'} (${c.quantity || 0} ${c.quantity_unit || ''})`,
                                commodity_detail_id: c.id,
                                commodity_category_id: c.commodity_id,
                                commodity_subcategory_id: c.commodity_subcategory_id,
                                commodity_variety_id: c.commodity_variety_id,
                                quantity_unit: c.quantity_unit,
                                contract_quantity: c.quantity,
                                quantity_tolerance: c.quantity_tolerance,
                              })).find(opt => String(opt.commodity_detail_id) === String(commodity.commodity_detail_id)) : null
                            }
                            onChange={val => {
                              if (val) {
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_detail_id`, String(val.commodity_detail_id))
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_category_id`, val.commodity_category_id)
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_subcategory_id`, val.commodity_subcategory_id)
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_variety_id`, val.commodity_variety_id)
                                loadingValidation.setFieldValue(`commodities.${index}.loaded_quantity_unit`, val.quantity_unit)
                                loadingValidation.setFieldValue(`commodities.${index}.contract_quantity`, val.contract_quantity)
                                loadingValidation.setFieldValue(`commodities.${index}.quantity_tolerance`, val.quantity_tolerance)
                              } else {
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_detail_id`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_category_id`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_subcategory_id`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.commodity_variety_id`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.loaded_quantity_unit`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.contract_quantity`, "")
                                loadingValidation.setFieldValue(`commodities.${index}.quantity_tolerance`, "")
                              }
                            }}
                            isClearable
                            placeholder="Select commodity from contract..."
                          />
                          {loadingValidation.errors.commodities?.[index]?.commodity_category_id && 
                           loadingValidation.touched.commodities?.[index]?.commodity_category_id && (
                            <div className="text-danger mt-1">{loadingValidation.errors.commodities[index].commodity_category_id}</div>
                          )}
                        </Col>
                      </Row>

                      {commodity.commodity_variety_id && (
                        <Row className="mt-2">
                          <Col lg={12}>
                            {(() => {
                              const commodityBalance = getCommodityBalance(
                                commodity.commodity_category_id,
                                commodity.commodity_subcategory_id,
                                commodity.commodity_variety_id
                              )
                              
                              const contractCommodity = allCommodities.find(c => c.commodity_variety_id === commodity.commodity_variety_id)
                              
                              if (balanceLoading) {
                                return (
                                  <div className="alert alert-secondary py-2 mb-0">
                                    <BootstrapSpinner size="sm" className="me-2" />
                                    Loading balance information...
                                  </div>
                                )
                              }
                              
                              if (commodityBalance) {
                                const completionPercent = commodityBalance.completion_percent || 0
                                const isNearComplete = completionPercent >= 80
                                const isComplete = completionPercent >= 100
                                
                                return (
                                  <div className={`alert ${isComplete ? 'alert-danger' : isNearComplete ? 'alert-warning' : 'alert-success'} py-2 mb-0`}>
                                    <i className="mdi mdi-information me-2"></i>
                                    <div className="d-flex flex-wrap gap-3 align-items-center">
                                      <div>
                                        <strong>Contract Qty:</strong> {commodityBalance.contract_quantity} {commodityBalance.quantity_unit}
                                        {commodityBalance.tolerance_percent > 0 && (
                                          <span className="text-muted"> (±{commodityBalance.tolerance_percent}%)</span>
                                        )}
                                      </div>
                                       <div>
                                        <strong>Tolerance Qty:</strong>
                                        {commodityBalance.tolerance_percent > 0 && (
                                          <span className="text-muted"> {commodityBalance.tolerance_amount} {commodityBalance.quantity_unit}</span>
                                        )}
                                      </div>
                                      <div>
                                        <strong>Max Allowed:</strong> {commodityBalance.max_allowed} {commodityBalance.quantity_unit}
                                      </div>
                                      <div>
                                        <strong>Already Loaded:</strong> {commodityBalance.total_loaded} {commodityBalance.quantity_unit}
                                      </div>
                                      <div>
                                        <strong className={isComplete ? 'text-danger' : isNearComplete ? 'text-warning' : 'text-success'}>
                                          Balance: {commodityBalance.balance_quantity} {commodityBalance.quantity_unit} / {commodityBalance.contract_quantity} {commodityBalance.quantity_unit}
                                        </strong>
                                        <Badge 
                                          color={isComplete ? 'danger' : isNearComplete ? 'warning' : 'success'} 
                                          className="ms-2"
                                        >
                                          {completionPercent.toFixed(1)}% Complete
                                        </Badge>
                                      </div>
                                    </div>
                                    {isComplete && (
                                      <div className="mt-1 text-danger">
                                        <i className="mdi mdi-alert me-1"></i>
                                        <strong>Warning:</strong> This commodity has reached or exceeded the contract limit!
                                      </div>
                                    )}
                                  </div>
                                )
                              }
                              
                              // Fallback to contract quantity if balance report not available
                              if (contractCommodity) {
                                return (
                                  <div className="alert alert-info py-2 mb-0">
                                    <i className="mdi mdi-information me-2"></i>
                                    <strong>Contract Quantity:</strong> {contractCommodity.quantity || 'N/A'} {contractCommodity.quantity_unit || ''}
                                    {contractCommodity.quantity_tolerance && (
                                      <span className="text-muted"> (±{contractCommodity.quantity_tolerance}% tolerance)</span>
                                    )}
                                    <div className="text-muted small mt-1">
                                      <i className="mdi mdi-alert-circle me-1"></i>
                                      Balance information unavailable
                                    </div>
                                  </div>
                                )
                              }
                              
                              return null
                            })()}
                          </Col>
                        </Row>
                      )}

                      <Row className="mt-3">
                        <Col lg={6}>
                          <Label>Loaded Quantity*</Label>
                          <Input 
                            type="number"
                            step="0.001"
                            placeholder="Enter quantity"
                            name={`commodities.${index}.loaded_quantity`}
                            value={commodity.loaded_quantity}
                            onChange={loadingValidation.handleChange}
                            onBlur={loadingValidation.handleBlur}
                            invalid={
                              loadingValidation.touched.commodities?.[index]?.loaded_quantity && 
                              loadingValidation.errors.commodities?.[index]?.loaded_quantity ? true : false
                            }
                          />
                          {loadingValidation.touched.commodities?.[index]?.loaded_quantity && 
                           loadingValidation.errors.commodities?.[index]?.loaded_quantity && (
                            <div className="text-danger mt-1">{loadingValidation.errors.commodities[index].loaded_quantity}</div>
                          )}
                        </Col>

                        <Col lg={6}>
                          <Label>Unit*</Label>
                          <Input 
                            type="text"
                            placeholder="e.g., Quintal, MT, KG"
                            name={`commodities.${index}.loaded_quantity_unit`}
                            value={commodity.loaded_quantity_unit}
                            onChange={loadingValidation.handleChange}
                            onBlur={loadingValidation.handleBlur}
                            invalid={
                              loadingValidation.touched.commodities?.[index]?.loaded_quantity_unit && 
                              loadingValidation.errors.commodities?.[index]?.loaded_quantity_unit ? true : false
                            }
                            disabled={!!commodity.loaded_quantity_unit}
                          />
                          {loadingValidation.touched.commodities?.[index]?.loaded_quantity_unit && 
                           loadingValidation.errors.commodities?.[index]?.loaded_quantity_unit && (
                            <div className="text-danger mt-1">{loadingValidation.errors.commodities[index].loaded_quantity_unit}</div>
                          )}
                        </Col>
                      </Row>
                    </CardBody>
                  </Card>
                )
              })}

              {typeof loadingValidation.errors.commodities === 'string' && (
                <div className="text-danger mb-3">{loadingValidation.errors.commodities}</div>
              )}

              <hr />

              <h5>Select Documents</h5>
              
              {/* INVOICE - Mandatory Upload */}
              <div className="border rounded p-3 mb-3" style={{ borderColor: loadingValidation.touched.invoice && loadingValidation.errors.invoice ? '#f46a6a' : '#ced4da' }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <Label className="mb-0 fw-bold">
                    Invoice <span className="text-danger">*</span>
                  </Label>
                  <button
                    type="button"
                    className="btn btn-info btn-sm"
                    onClick={() => openFileDialog("Invoice")}
                  >
                    <i className="mdi mdi-upload me-1"></i>
                    Browse & Upload
                  </button>
                </div>
                {/* Invoice preview */}
                {preview["Invoice"]?.length > 0 && (
                  <div className="preview-box mt-2">
                    {preview["Invoice"].map((item, i) => (
                      <div key={i} className="preview-wrapper">
                        {item.type === "image" && (
                          <img src={item.url} className="doc-preview-img" alt="invoice preview" />
                        )}
                        {item.type === "pdf" && (
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <div className="pdf-icon">PDF</div>
                          </a>
                        )}
                        <span className="remove-btn" onClick={() => removeFile("Invoice", i)}>×</span>
                      </div>
                    ))}
                  </div>
                )}
                {loadingValidation.touched.invoice && loadingValidation.errors.invoice && (
                  <div className="text-danger mt-1" style={{ fontSize: '0.875em' }}>
                    {loadingValidation.errors.invoice}
                  </div>
                )}
              </div>

              {loadingMode === "online" && (
                <div className="alert alert-info py-2 mb-3">
                  <i className="mdi mdi-information-outline me-2"></i>
                  <strong>Note:</strong> Bilty will be generated automatically through the transport system.
                </div>
              )}

              {[
                "Bilti",
                "Weight Scale Ticket",
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ]
                .filter(doc => {
                  // Hide Bilti option when loading mode is "online" (with transporter)
                  if (loadingMode === "online" && doc === "Bilti") {
                    return false
                  }
                  return true
                })
                .map((doc, index) => {
                const isChecked = selectedDocuments[doc] || false
                const handleCheckboxToggle = (e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  const newCheckedValue = !isChecked
                  const newSelectedDocs = {
                    ...selectedDocuments,
                    [doc]: newCheckedValue
                  }
                  setSelectedDocuments(newSelectedDocs)
                  // Clear files if unchecked
                  if (!newCheckedValue) {
                    setFiles(prev => {
                      const newFiles = {...prev}
                      delete newFiles[doc]
                      return newFiles
                    })
                    setPreview(prev => {
                      const newPreview = {...prev}
                      delete newPreview[doc]
                      return newPreview
                    })
                  }
                }
                
                return (
                  <Row key={index} className="mt-3 align-items-center">
                    <Col lg={3}>
                      <div className="form-check">
                        <input 
                          type="checkbox" 
                          id={`doc-${index}`}
                          name={`document-${doc}`}
                          checked={isChecked}
                          onChange={doc === "Weight Scale Ticket" ? undefined : handleCheckboxToggle}
                          onClick={(e) => {
                            if (doc === "Weight Scale Ticket") return
                            handleCheckboxToggle(e)
                          }}
                          disabled={doc === "Weight Scale Ticket"}
                          className="form-check-input"
                          style={{ cursor: doc === "Weight Scale Ticket" ? 'default' : 'pointer' }}
                        />
                        <label 
                          className="form-check-label" 
                          htmlFor={`doc-${index}`} 
                          style={{ cursor: doc === "Weight Scale Ticket" ? 'default' : 'pointer', marginLeft: '8px' }}
                          onClick={(e) => {
                            if (doc === "Weight Scale Ticket") return
                            e.preventDefault()
                            handleCheckboxToggle(e)
                          }}
                        >
                          {doc}{doc === "Weight Scale Ticket" && <span className="text-danger ms-1">*</span>}
                        </label>
                      </div>
                    </Col>

                    {isChecked && (
                    <>
                      <Col lg={3}>
                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => openFileDialog(doc)}
                        >
                          <i className="mdi mdi-upload me-1"></i>
                          Browse & Upload
                        </button>
                      </Col>

                      {/* MULTIPLE PREVIEW SECTION */}
                      <Col lg={6}>
                        <div className="preview-box">
                          {preview[doc]?.map((item, i) => (
                            <div key={i} className="preview-wrapper">
                              {/* IMAGE TYPE */}
                              {item.type === "image" && (
                                <img
                                  src={item.url}
                                  className="doc-preview-img"
                                  alt="preview"
                                />
                              )}

                              {/* PDF TYPE */}
                              {item.type === "pdf" && (
                                <a href={item.url} target="_blank" rel="noreferrer">
                                  <div className="pdf-icon">PDF</div>
                                </a>
                              )}

                              {/* REMOVE BUTTON */}
                              <span
                                className="remove-btn"
                                onClick={() => removeFile(doc, i)}
                              >
                                ×
                              </span>
                            </div>
                          ))}
                        </div>
                      </Col>
                    </>
                  )}
                </Row>
              )
            })}

              <button className="btn btn-primary mt-4" type="submit" disabled={updating}>
                {updating ? (
                  <>
                    <BootstrapSpinner size="sm" className="me-2" />
                    Updating...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 2: ADD DOCUMENTS IN A LOADING */}
        <Modal 
          isOpen={showModal === "2"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            documentsValidation.resetForm()
            setSelectedLoadingRecord(null)
            setFiles({})
            setPreview({})
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            documentsValidation.resetForm()
            setSelectedLoadingRecord(null)
            setFiles({})
            setPreview({})
          }}>
            Add Documents in a Loading
          </ModalHeader>

          <ModalBody>
            <Form onSubmit={(e) => {
              e.preventDefault()
              documentsValidation.handleSubmit()
              return false
            }}>
              <Row className="mb-4">
                <Col lg={12}>
                  <Label>Select Track Number*</Label>
                  <Select
                    name="truck_no"
                    options={trackNumberOptions}
                    value={trackNumberOptions.find(opt => opt.value === documentsValidation.values.truck_no)}
                    onChange={(selectedOption) => {
                      setSelectedLoadingRecord(selectedOption)
                      documentsValidation.setFieldValue("truck_no", selectedOption?.value || "")
                      documentsValidation.setFieldValue("loading_id", selectedOption?.loading_id || "")
                    }}
                    placeholder="Select track number..."
                    classNamePrefix="select2-selection"
                  />
                  {documentsValidation.touched.truck_no && documentsValidation.errors.truck_no && (
                    <div className="text-danger mt-1">{documentsValidation.errors.truck_no}</div>
                  )}
                </Col>
              </Row>

              <h5 className="mb-3">Select Documents to be Uploaded</h5>

              {[
                "Quality Report",
                "Mandi NOC",
                "E-way Bill",
                "Insurance",
                "Other Documents",
              ].map((doc, index) => (
                <Row key={index} className="mt-3 align-items-center">
                  <Col lg={3}>
                    <Label check>
                      <Input type="checkbox" /> {doc}
                    </Label>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-warning btn-sm"
                      onClick={() => openCamera(doc)}
                    >
                      <i className="mdi mdi-camera me-1"></i>
                      Take Photo
                    </button>
                  </Col>

                  <Col lg={3}>
                    <button
                      type="button"
                      className="btn btn-info btn-sm"
                      onClick={() => openFileDialog(doc)}
                    >
                      <i className="mdi mdi-upload me-1"></i>
                      Browse & Upload
                    </button>
                  </Col>

                  {/* MULTIPLE PREVIEW SECTION */}
                  <Col lg={3}>
                    <div className="preview-box">
                      {preview[doc]?.map((item, i) => (
                        <div key={i} className="preview-wrapper">
                          {/* IMAGE TYPE */}
                          {item.type === "image" && (
                            <img
                              src={item.url}
                              className="doc-preview-img"
                              alt="preview"
                            />
                          )}

                          {/* PDF TYPE */}
                          {item.type === "pdf" && (
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <div className="pdf-icon">PDF</div>
                            </a>
                          )}

                          {/* REMOVE BUTTON */}
                          <span
                            className="remove-btn"
                            onClick={() => removeFile(doc, i)}
                          >
                            ×
                          </span>
                        </div>
                      ))}
                    </div>
                  </Col>
                </Row>
              ))}

              <div className="mt-4 text-end">
                <Button 
                  color="secondary" 
                  onClick={() => {
                    setShowModal(false)
                    setSelectedAction("")
                    documentsValidation.resetForm()
                    setSelectedLoadingRecord(null)
                    setFiles({})
                    setPreview({})
                  }} 
                  className="me-2"
                >
                  Cancel
                </Button>
                <Button 
                  color="primary" 
                  type="submit" 
                  disabled={documentsLoading}
                >
                  {documentsLoading ? (
                    <>
                      <BootstrapSpinner size="sm" className="me-2" />
                      Adding Documents...
                    </>
                  ) : (
                    <>
                      <i className="mdi mdi-check me-1"></i>
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </Form>
          </ModalBody>
        </Modal>

        {/* MODAL 3: UPDATE CHANGE IN TRUCK */}
        <Modal 
          isOpen={showModal === "3"} 
          toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            vehicleChangeValidation.resetForm()
            setSelectedLoadingRecord(null)
          }} 
          size="lg"
        >
          <ModalHeader toggle={() => {
            setShowModal(false)
            setSelectedAction("")
            vehicleChangeValidation.resetForm()
            setSelectedLoadingRecord(null)
          }}>
            Update Change in Truck
          </ModalHeader>

          <ModalBody>
            <Form onSubmit={(e) => {
              e.preventDefault()
              vehicleChangeValidation.handleSubmit()
              return false
            }}>
              <Row className="mb-3">
                <Col lg={12}>
                  <Label>Old Truck No*</Label>
                  <Select
                    name="old_truck_no"
                    options={trackNumberOptions}
                    value={trackNumberOptions.find(opt => opt.value === vehicleChangeValidation.values.old_truck_no)}
                    onChange={(selectedOption) => {
                      setSelectedLoadingRecord(selectedOption)
                      vehicleChangeValidation.setFieldValue("old_truck_no", selectedOption?.value || "")
                      vehicleChangeValidation.setFieldValue("loading_id", selectedOption?.loading_id || "")
                    }}
                    placeholder="Select old truck number..."
                    classNamePrefix="select2-selection"
                  />
                  {vehicleChangeValidation.touched.old_truck_no && vehicleChangeValidation.errors.old_truck_no && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.old_truck_no}</div>
                  )}
                </Col>
              </Row>

              <Row className="mb-3">
                <Col lg={6}>
                  <Label>Date of Change*</Label>
                  <Input 
                    type="datetime-local" 
                    name="date_of_change"
                    value={vehicleChangeValidation.values.date_of_change}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.date_of_change && vehicleChangeValidation.errors.date_of_change ? true : false}
                  />
                  {vehicleChangeValidation.touched.date_of_change && vehicleChangeValidation.errors.date_of_change && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.date_of_change}</div>
                  )}
                </Col>

                <Col lg={6}>
                  <Label>Place of Change*</Label>
                  <Input 
                    type="text" 
                    name="place_of_change"
                    placeholder="Enter place of change"
                    value={vehicleChangeValidation.values.place_of_change}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.place_of_change && vehicleChangeValidation.errors.place_of_change ? true : false}
                  />
                  {vehicleChangeValidation.touched.place_of_change && vehicleChangeValidation.errors.place_of_change && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.place_of_change}</div>
                  )}
                </Col>
              </Row>

              <Row className="mb-3">
                <Col lg={6}>
                  <Label>New Truck No*</Label>
                  <Input 
                    type="text" 
                    name="truck_no"
                    placeholder="Enter new truck number"
                    value={vehicleChangeValidation.values.truck_no}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.truck_no && vehicleChangeValidation.errors.truck_no ? true : false}
                  />
                  {vehicleChangeValidation.touched.truck_no && vehicleChangeValidation.errors.truck_no && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.truck_no}</div>
                  )}
                </Col>

                <Col lg={6}>
                  <Label>Quantity Shifted*</Label>
                  <Input 
                    type="number" 
                    name="quantity_shifted"
                    placeholder="Enter quantity shifted"
                    step="0.01"
                    value={vehicleChangeValidation.values.quantity_shifted}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.quantity_shifted && vehicleChangeValidation.errors.quantity_shifted ? true : false}
                  />
                  {vehicleChangeValidation.touched.quantity_shifted && vehicleChangeValidation.errors.quantity_shifted && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.quantity_shifted}</div>
                  )}
                </Col>
              </Row>

              <Row className="mb-3">
                <Col lg={6}>
                  <Label>New Driver Name</Label>
                  <Input 
                    type="text" 
                    name="driver_name"
                    placeholder="Enter driver name"
                    value={vehicleChangeValidation.values.driver_name}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                  />
                </Col>

                <Col lg={6}>
                  <Label>New Driver Mobile No</Label>
                  <Input 
                    type="text" 
                    name="driver_mobile_no"
                    placeholder="10 digit mobile number"
                    maxLength={10}
                    value={vehicleChangeValidation.values.driver_mobile_no}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.driver_mobile_no && vehicleChangeValidation.errors.driver_mobile_no ? true : false}
                  />
                  {vehicleChangeValidation.touched.driver_mobile_no && vehicleChangeValidation.errors.driver_mobile_no && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.driver_mobile_no}</div>
                  )}
                </Col>
              </Row>

              <Row className="mb-3">
                <Col lg={12}>
                  <Label>Reason for Change*</Label>
                  <Input 
                    type="textarea" 
                    name="reason_for_change"
                    placeholder="Enter reason for vehicle change"
                    rows="3"
                    value={vehicleChangeValidation.values.reason_for_change}
                    onChange={vehicleChangeValidation.handleChange}
                    onBlur={vehicleChangeValidation.handleBlur}
                    invalid={vehicleChangeValidation.touched.reason_for_change && vehicleChangeValidation.errors.reason_for_change ? true : false}
                  />
                  {vehicleChangeValidation.touched.reason_for_change && vehicleChangeValidation.errors.reason_for_change && (
                    <div className="text-danger mt-1">{vehicleChangeValidation.errors.reason_for_change}</div>
                  )}
                </Col>
              </Row>

              <div className="mt-4 text-end">
                <Button 
                  color="secondary" 
                  onClick={() => {
                    setShowModal(false)
                    setSelectedAction("")
                    vehicleChangeValidation.resetForm()
                    setSelectedLoadingRecord(null)
                  }} 
                  className="me-2"
                >
                  Cancel
                </Button>
                <Button 
                  color="primary" 
                  type="submit" 
                  disabled={vehicleChangeLoading}
                >
                  {vehicleChangeLoading ? (
                    <>
                      <BootstrapSpinner size="sm" className="me-2" />
                      Updating Vehicle...
                    </>
                  ) : (
                    <>
                      <i className="mdi mdi-check me-1"></i>
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </Form>
          </ModalBody>
        </Modal>

        {/* CONTRACT DETAIL MODAL */}
        <ContractDetailModal
          isOpen={showDetailsModal}
          onClose={() => { setShowDetailsModal(false); setSelectedContract(null) }}
          contract={selectedContract}
          onAction={() => { setShowDetailsModal(false); setSelectedContract(null) }}
        />

        {/* VIEW DETAILS MODAL (legacy — kept for reference, hidden) */}
        <Modal 
          isOpen={false}
          toggle={() => {}}
          size="xl"
          centered
        >
          <ModalHeader toggle={() => {
            setShowDetailsModal(false)
            setSelectedContract(null)
          }}>
            <i className="mdi mdi-file-document-outline me-2"></i>
            Contract Details: {selectedContract?.contract_number}
          </ModalHeader>
          <ModalBody>
            {selectedContract && (
              <div>
                {/* Contract Header */}
                <Card className="border-0 shadow-sm mb-3">
                  <CardBody className="p-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h4 className="mb-1">{selectedContract.contract_number}</h4>
                        <p className="text-muted mb-0">Contract ID: {selectedContract.id}</p>
                      </div>
                      <div>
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
                        {selectedContract.seller_broker_representative_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER REPRESENTATIVE</p>
                            <p className="font-weight-medium mb-0">{selectedContract.seller_broker_representative_name}</p>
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
                        {selectedContract.buyer_broker_representative_name && (
                          <div className="mb-2">
                            <p className="text-muted mb-1 font-size-12">BROKER REPRESENTATIVE</p>
                            <p className="font-weight-medium mb-0">{selectedContract.buyer_broker_representative_name}</p>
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
                      <Col md={12}>
                        <div className="mb-3">
                          <p className="text-muted mb-1 font-size-12">QUANTITY QUALITY FINAL AT</p>
                          <p className="font-weight-medium mb-0">{selectedContract.quantity_quality_final_at || 'N/A'}</p>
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
                      <Col md={4}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">PAYMENT TERM</p>
                          <p className="font-weight-medium mb-0">{selectedContract.payment_term || 'N/A'}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">FREE TIME</p>
                          <p className="font-weight-medium mb-0">{selectedContract.free_time || 'N/A'} {selectedContract.free_time_unit || ''}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div className="mb-2">
                          <p className="text-muted mb-1 font-size-12">DEMURRAGE</p>
                          <p className="font-weight-medium mb-0">₹{selectedContract.demurrage || 'N/A'} per {selectedContract.demurrage_unit || ''}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Commodity Details Section */}
                {selectedContract.commodityDetails && selectedContract.commodityDetails.length > 0 && (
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
                            {selectedContract.commodityDetails.map((commodity, idx) => (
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
                                  <Badge color="secondary">{commodity.quality_rebate_schedule_type || 'N/A'}</Badge>
                                  {commodity.quality_rebate_schedule_id && (
                                    <div className="text-muted small mt-1">ID: {commodity.quality_rebate_schedule_id}</div>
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
                {selectedContract.invoices && selectedContract.invoices.length > 0 && (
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
                              <th>Document</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedContract.invoices.map((invoice, idx) => (
                              <tr key={invoice.id || idx}>
                                <td>{idx + 1}</td>
                                <td>{invoice.invoice_no || 'N/A'}</td>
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
                                <td>₹{invoice.invoiced_amount || 'N/A'}</td>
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
                                  {invoice.upload_invoice ? (
                                    <a 
                                      href={`${process.env.REACT_APP_API_URL || ''}${invoice.upload_invoice}`} 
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

                {/* Loading Details Section */}
                {selectedContract.loadings && selectedContract.loadings.length > 0 && (
                  <Card className="border-0 shadow-sm mb-3">
                    <CardBody className="p-4">
                      <h5 className="text-primary mb-3">
                        <i className="mdi mdi-truck-delivery-outline me-2 font-size-18"></i>
                        Loading Details
                      </h5>
                      <div className="table-responsive">
                        <Table className="table table-bordered mb-0 font-size-13">
                          <thead className="bg-light">
                            <tr>
                              <th>#</th>
                              <th>Invoice No</th>
                              <th>Loading Date</th>
                              <th>Truck No</th>
                              <th>Driver Name</th>
                              <th>Driver Mobile</th>
                              <th>Loaded Quantity</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedContract.loadings.map((loading, idx) => {
                              const invoice = selectedContract.invoices?.find(inv => inv.id === loading.invoice_id)
                              return (
                                <tr key={loading.id || idx}>
                                  <td>{idx + 1}</td>
                                  <td>{invoice?.invoice_no || 'N/A'}</td>
                                  <td>
                                    {loading.date_of_loading ? 
                                      new Date(loading.date_of_loading).toLocaleDateString('en-IN', { 
                                        year: 'numeric', 
                                        month: 'short', 
                                        day: 'numeric' 
                                      }) : 'N/A'}
                                  </td>
                                  <td>{loading.truck_no || 'N/A'}</td>
                                  <td>{loading.driver_name || 'N/A'}</td>
                                  <td>{loading.driver_mobile_no || 'N/A'}</td>
                                  <td>{loading.loaded_quantity || 'N/A'}</td>
                                </tr>
                              )
                            })}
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


      </Container>
    </div>
  )
}

export default Loading