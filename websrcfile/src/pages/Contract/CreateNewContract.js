import Breadcrumb from "components/Common/Breadcrumb"
import React, { useState, useEffect } from "react"
import "../../assets/scss/custom/pages/_contract.scss"
import "./CreateNewContract.css"
import "leaflet/dist/leaflet.css"
import LocationSearchInput from "components/Common/LocationSearchInput"
import MapPickerModal from "components/Common/MapPickerModal"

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
  Collapse,
  Button,
  InputGroup,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import SimpleBar from "simplebar-react"
import classnames from "classnames"
import Select from "react-select"
import withRouter from "components/Common/withRouter"
import Swal from "sweetalert2"

import { useFormik } from "formik"
import * as Yup from "yup"
import { useDispatch, useSelector } from "react-redux"

// Import actions
import {
  getAllParties,
  getAllEntities,
  createNewContract,
  clearCreateContractState,
  getUsersByEntityIds,
  getCategories,
  getSubcategories,
  getVarieties,
  getAllQualityRebateSchedules,
} from "../../store/actions"

const CreateNewContract = (props) => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState("1")
  
  // State for dynamic options
  const [partyOptions, setPartyOptions] = useState([])
  const [entityOptions, setEntityOptions] = useState([])
  const [commodityOptions, setCommodityOptions] = useState([])
  const [subcategoryOptions, setSubcategoryOptions] = useState([])
  const [jinsOptions, setJinsOptions] = useState([])
  const [mainFormSubcategoryOptions, setMainFormSubcategoryOptions] = useState([])
  const [mainFormJinsOptions, setMainFormJinsOptions] = useState([])
  const [lastUpdatedItemId, setLastUpdatedItemId] = useState(null) // Track which item triggered the options fetch
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [sellerRepOptions, setSellerRepOptions] = useState([])
  const [buyerRepOptions, setBuyerRepOptions] = useState([])
  const [sellerBrokerOptions, setSellerBrokerOptions] = useState([])
  const [buyerBrokerOptions, setBuyerBrokerOptions] = useState([])
  const [sellerBrokerRepOptions, setSellerBrokerRepOptions] = useState([])
  const [buyerBrokerRepOptions, setBuyerBrokerRepOptions] = useState([])
  const [isSellerBrokerDisabled, setIsSellerBrokerDisabled] = useState(false)
  const [isBuyerBrokerDisabled, setIsBuyerBrokerDisabled] = useState(false)
  const [isSellerDisabled, setIsSellerDisabled] = useState(false)
  const [isBuyerDisabled, setIsBuyerDisabled] = useState(false)
  const [isSellerBrokerRepDisabled, setIsSellerBrokerRepDisabled] = useState(false)
  const [isBuyerBrokerRepDisabled, setIsBuyerBrokerRepDisabled] = useState(false)
  const [isSellerRepDisabled, setIsSellerRepDisabled] = useState(false)
  const [isBuyerRepDisabled, setIsBuyerRepDisabled] = useState(false)
  const [qualityRebateScheduleOptions, setQualityRebateScheduleOptions] = useState([])
  const [uploadedSpecFile, setUploadedSpecFile] = useState(null)
  const [deliveryPeriodDays, setDeliveryPeriodDays] = useState(7)
  const [filteredIncotermOptions, setFilteredIncotermOptions] = useState([
    { value: "Ex-Work", label: "Ex-Work" },
    { value: "FOR", label: "FOR" },
  ])
  
  // State for multiple commodity items
  const [commodityItems, setCommodityItems] = useState([{
    id: Date.now(),
    commodity: "",
    subcategory: "",
    jins: "",
    specificationrebateschedule: "",
    quality_rebate_schedule_id: "",
    spec_file_path: "",
    uploadedFile: null,
    quantity: "",
    quantity_unit: "Metric Ton",
    quantity_tolerance: "5",
    price: "",
    priceper: "Quintal",
    subcategoryOptions: [],
    varietyOptions: []
  }])
  
  // Track which item is currently being edited for subcategory/variety updates
  const [currentEditingItemId, setCurrentEditingItemId] = useState(null)
  
  // Preview modal state
  const [showPreview, setShowPreview] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  
  // Validation errors modal state
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [validationErrors, setValidationErrors] = useState([])
  
  // Location picker state
  const [originLocation, setOriginLocation] = useState(null)
  const [destinationLocation, setDestinationLocation] = useState(null)
  const [showOriginMapModal, setShowOriginMapModal] = useState(false)
  const [showDestinationMapModal, setShowDestinationMapModal] = useState(false)

  // Get authUser from localStorage
  const [authUser, setAuthUser] = useState(JSON.parse(localStorage.getItem("authUser") || "{}"))
  
  // Update authUser when localStorage changes (after profile update)
  useEffect(() => {
    const updateAuthUser = () => {
      setAuthUser(JSON.parse(localStorage.getItem("authUser") || "{}"))
    }
    
    // Listen for storage events
    window.addEventListener('storage', updateAuthUser)
    
    // Also check on component mount and when switching tabs
    updateAuthUser()
    
    return () => {
      window.removeEventListener('storage', updateAuthUser)
    }
  }, [activeTab])
  
  // Redux state
  const { parties, loading: partiesLoading, error: partiesError } = useSelector(state => state.AllParties)
  const { entities, loading: entitiesLoading, error: entitiesError } = useSelector(state => state.AllEntities)
  const { categories, subcategories, varieties, loading: categoriesLoading, error: categoriesError } = useSelector(state => state.QualityRebate)
  const { schedules } = useSelector(state => state.AllQualityRebateSchedules)
  const { 
    sellerRepresentatives, 
    buyerRepresentatives, 
    sellerBrokerRepresentatives, 
    buyerBrokerRepresentatives,
    usersLoading,
    contract,
    loading,
    error
  } = useSelector(state => state.CreateNewContract)

  // Validation check function
  const validatePrerequisites = () => {
    const errors = [];

    // 0. Check if user has set their name in profile
    if (!authUser.name || authUser.name === null || authUser.name === "") {
      errors.push({
        icon: "mdi-account-alert",
        title: "Profile Incomplete",
        message: "Please set your name in your profile before creating a contract. Your name is required for contract documentation.",
        action: "Go to Profile",
        actionLink: "/profile"
      });
    }

    // 1. Check if at least one entity exists (only if data loaded successfully)
    if (!entitiesLoading && !entitiesError && entities !== undefined && entities !== null) {
      if (!Array.isArray(entities) || entities.length === 0) {
        errors.push({
          icon: "mdi-office-building",
          title: "No Entities Found",
          message: "Please create at least one entity before creating a contract.",
          action: "Go to Add Entity",
          actionLink: "/entity/add"
        });
      }
    }

    // 2. Check if at least 2 active parties exist (only if data loaded successfully)
    if (!partiesLoading && !partiesError && parties !== undefined && parties !== null) {
      const activeParties = Array.isArray(parties) ? parties.filter(p => p.status === 'active') : [];
      if (activeParties.length < 2) {
        errors.push({
          icon: "mdi-account-multiple",
          title: "Insufficient Parties",
          message: `You need at least 2 active parties to create a contract. Currently, you have ${activeParties.length} active ${activeParties.length === 1 ? 'party' : 'parties'}.`,
          action: "Go to Add Party",
          actionLink: "/party/add"
        });
      }
    }

    // 3. Check if at least one commodity exists (only if data loaded successfully)
    if (!categoriesLoading && !categoriesError && categories !== undefined && categories !== null) {
      if (!Array.isArray(categories) || categories.length === 0) {
        errors.push({
          icon: "mdi-package-variant",
          title: "No Commodities Found",
          message: "Please create at least one commodity before creating a contract.",
          action: "Go to Add Commodity",
          actionLink: "/commodity/add"
        });
      }
    }

    return errors;
  };

  const toggleTab = tab => {
    // Run pre-checks before allowing tab switch
    const errors = validatePrerequisites();
    if (errors.length > 0) {
      setValidationErrors(errors);
      setShowValidationModal(true);
      return; // Prevent tab switch
    }

    if (activeTab !== tab) {
      setActiveTab(tab)
      // Reset all touched fields and form values when switching tabs
      validation.resetForm()
      // Explicitly reset addEntity field
      validation.setFieldValue("addEntity", "")
      // Clear all dropdown options
      setSellerOptions([])
      setBuyerOptions([])
      setSellerRepOptions([])
      setBuyerRepOptions([])
      setSellerBrokerOptions([])
      setBuyerBrokerOptions([])
      setSellerBrokerRepOptions([])
      setBuyerBrokerRepOptions([])
      setIsSellerBrokerDisabled(false)
      setIsBuyerBrokerDisabled(false)
      setIsSellerDisabled(false)
      setIsBuyerDisabled(false)
      setIsSellerBrokerRepDisabled(false)
      setIsBuyerBrokerRepDisabled(false)
      setIsSellerRepDisabled(false)
      setIsBuyerRepDisabled(false)
      // Clear Redux state for representatives to prevent cross-tab pollution
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'sellerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'buyerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'sellerBrokerRepresentatives' } })
      dispatch({ type: 'GET_USERS_BY_ENTITY_IDS_SUCCESSFUL', payload: { users: [], fieldType: 'buyerBrokerRepresentatives' } })
      // All tabs now start from accordion 1 (Add Entity)
      setAccordionTab(1)
    }
  }

  // Fetch initial data
  useEffect(() => {
    // Clear any previous contract creation state
    dispatch(clearCreateContractState())
    
    dispatch(getAllParties('active'))
    dispatch(getAllEntities())
    dispatch(getAllQualityRebateSchedules())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // Handle contract creation success/error
  useEffect(() => {
    if (contract && !loading && !error) {
      // Success handling
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Contract created successfully!',
        confirmButtonColor: '#556ee6',
        timer: 3000,
        timerProgressBar: true,
      }).then(() => {
        setShowPreview(false)
        setAcceptedTerms(false)
        // Clear the state before navigation
        dispatch(clearCreateContractState())
        // Navigate to contracts list page
        if (props.router && props.router.navigate) {
          props.router.navigate('/contracts')
        }
      })
    }
    if (error && !loading) {
      // Error handling
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: error || 'Failed to create contract',
        confirmButtonColor: '#556ee6',
      })
    }
  }, [contract, loading, error])

  // Reset modal and form state when component unmounts
  useEffect(() => {
    return () => {
      setShowPreview(false)
      setAcceptedTerms(false)
    }
  }, [])

  // Update party options
  useEffect(() => {
    if (parties && parties.length > 0) {
      console.log('Parties loaded:', parties)
      // Filter only active parties
      const activeParties = parties.filter(party => party.status === 'active')
      console.log('Active parties filtered:', activeParties)
      const options = activeParties.map(party => ({
        value: party.entity_id,
        label: party.party_name
      }))
      setPartyOptions(options)
      console.log('Party options set:', options)
    }
  }, [parties])

  // Update entity options (filtered by company_id)
  useEffect(() => {
    if (entities && entities.length > 0 && authUser.company_id) {
      console.log('Entities loaded:', entities)
      console.log('Auth user company_id:', authUser.company_id)
      const options = entities
        .filter(entity => entity.company_id === authUser.company_id)
        .map(entity => ({
          value: entity.id,
          label: entity.entity_name
        }))
      setEntityOptions(options)
      console.log('Entity options set:', options)
    }
  }, [entities, authUser.company_id])

  // Update commodity options from categories
  useEffect(() => {
    if (categories && categories.length > 0) {
      const commodityOpts = categories.map(category => ({
        value: category.id,
        label: category.category_name || category.commodity_name
      }))
      setCommodityOptions(commodityOpts)
    } else {
      setCommodityOptions([])
    }
  }, [categories])

  // Update subcategory options from Redux
  useEffect(() => {
    console.log('Subcategories updated:', subcategories?.length, 'for item:', lastUpdatedItemId)
    if (subcategories && subcategories.length > 0) {
      const subcategoryOpts = subcategories.map(subcategory => ({
        value: subcategory.id,
        label: subcategory.subcategory_name
      }))
      setSubcategoryOptions(subcategoryOpts)
      
      // Save to main form options ONLY if not already saved (first load for main commodity)
      if (validation.values.commodity && mainFormSubcategoryOptions.length === 0) {
        setMainFormSubcategoryOptions(subcategoryOpts)
      }
      
      // Only update the specific item that triggered the fetch (tracked by lastUpdatedItemId)
      if (lastUpdatedItemId) {
        setCommodityItems(prev => {
          const updated = prev.map(item => 
            item.id === lastUpdatedItemId
              ? { ...item, subcategoryOptions: subcategoryOpts }
              : item
          )
          console.log('Updated specific item with subcategories:', lastUpdatedItemId, updated)
          return updated
        })
      }
    } else {
      setSubcategoryOptions([])
    }
  }, [subcategories, lastUpdatedItemId])

  // Update variety options from Redux
  useEffect(() => {
    console.log('Varieties updated:', varieties?.length, 'for item:', lastUpdatedItemId)
    if (varieties && varieties.length > 0) {
      const varietyOpts = varieties.map(variety => ({
        value: variety.id,
        label: variety.variety_name
      }))
      setJinsOptions(varietyOpts)
      
      // Save to main form options ONLY if not already saved (first load for main commodity)
      if (validation.values.subcategory && mainFormJinsOptions.length === 0) {
        setMainFormJinsOptions(varietyOpts)
      }
      
      // Only update the specific item that triggered the fetch (tracked by lastUpdatedItemId)
      if (lastUpdatedItemId) {
        setCommodityItems(prev => {
          const updated = prev.map(item => 
            item.id === lastUpdatedItemId
              ? { ...item, varietyOptions: varietyOpts }
              : item
          )
          console.log('Updated specific item with varieties:', lastUpdatedItemId, updated)
          return updated
        })
      }
    } else {
      setJinsOptions([])
    }
  }, [varieties, lastUpdatedItemId])

  // Update quality rebate schedule options (filtered by company_id)
  useEffect(() => {
    if (schedules && schedules.length > 0 && authUser.company_id) {
      const filteredSchedules = schedules.filter(
        schedule => schedule.company_id === authUser.company_id
      )
      const scheduleOpts = filteredSchedules.map(schedule => ({
        value: schedule.id,
        label: schedule.schedule_name || `Schedule ${schedule.id}`
      }))
      setQualityRebateScheduleOptions(scheduleOpts)
    } else {
      setQualityRebateScheduleOptions([])
    }
  }, [schedules, authUser.company_id])

  // Update representative options from Redux
  useEffect(() => {
    if (sellerRepresentatives && sellerRepresentatives.length > 0) {
      console.log('Setting seller representatives:', sellerRepresentatives)
      const options = sellerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setSellerRepOptions(options)
      console.log('Seller rep options:', options)
      
      // Auto-select currently logged-in user if in Seller tab and they exist in the list
      if (activeTab === "2") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = sellerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('sellerrepresenatative', currentUserId)
          setIsSellerRepDisabled(true)
          console.log('Auto-selected current user as seller representative:', currentUserId)
        } else {
          setIsSellerRepDisabled(false)
        }
      } else {
        // Not in Seller tab, ensure field is editable and cleared
        setIsSellerRepDisabled(false)
      }
    } else if (sellerRepresentatives && sellerRepresentatives.length === 0) {
      setSellerRepOptions([])
      setIsSellerRepDisabled(false)
    }
  }, [sellerRepresentatives, activeTab])

  useEffect(() => {
    if (buyerRepresentatives && buyerRepresentatives.length > 0) {
      console.log('Setting buyer representatives:', buyerRepresentatives)
      const options = buyerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setBuyerRepOptions(options)
      console.log('Buyer rep options:', options)
      
      // Auto-select currently logged-in user if in Buyer tab and they exist in the list
      if (activeTab === "3") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = buyerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('buyerrepresenatative', currentUserId)
          setIsBuyerRepDisabled(true)
          console.log('Auto-selected current user as buyer representative:', currentUserId)
        } else {
          setIsBuyerRepDisabled(false)
        }
      } else {
        // Not in Buyer tab, ensure field is editable and cleared
        setIsBuyerRepDisabled(false)
      }
    } else if (buyerRepresentatives && buyerRepresentatives.length === 0) {
      setBuyerRepOptions([])
      setIsBuyerRepDisabled(false)
    }
  }, [buyerRepresentatives, activeTab])

  useEffect(() => {
    if (sellerBrokerRepresentatives && sellerBrokerRepresentatives.length > 0) {
      console.log('Setting seller broker representatives:', sellerBrokerRepresentatives)
      const options = sellerBrokerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setSellerBrokerRepOptions(options)
      console.log('Seller broker rep options:', options)
      
      // Auto-select currently logged-in user if in Broker tab and they exist in the list
      if (activeTab === "1") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = sellerBrokerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('sellerbrokerrepresenatative', currentUserId)
          setIsSellerBrokerRepDisabled(true)
          console.log('Auto-selected current user as seller broker representative:', currentUserId)
        } else {
          setIsSellerBrokerRepDisabled(false)
        }
      } else {
        // Not in Broker tab, ensure field is editable and cleared
        setIsSellerBrokerRepDisabled(false)
      }
    } else if (sellerBrokerRepresentatives && sellerBrokerRepresentatives.length === 0) {
      setSellerBrokerRepOptions([])
      setIsSellerBrokerRepDisabled(false)
    }
  }, [sellerBrokerRepresentatives, activeTab])

  useEffect(() => {
    if (buyerBrokerRepresentatives && buyerBrokerRepresentatives.length > 0) {
      console.log('Setting buyer broker representatives:', buyerBrokerRepresentatives)
      const options = buyerBrokerRepresentatives.map(user => ({
        value: user.id,
        label: user.name || user.email // Use email if name is null
      }))
      setBuyerBrokerRepOptions(options)
      console.log('Buyer broker rep options:', options)
      
      // Auto-select currently logged-in user if in Broker tab and they exist in the list
      if (activeTab === "1") {
        const currentUserId = authUser.id || authUser.uid
        const currentUserExists = buyerBrokerRepresentatives.find(
          user => user.id === currentUserId
        )
        if (currentUserExists) {
          validation.setFieldValue('buyerbrokerrepresenatative', currentUserId)
          setIsBuyerBrokerRepDisabled(true)
          console.log('Auto-selected current user as buyer broker representative:', currentUserId)
        } else {
          setIsBuyerBrokerRepDisabled(false)
        }
      } else {
        // Not in Broker tab, ensure field is editable and cleared
        setIsBuyerBrokerRepDisabled(false)
      }
    } else if (buyerBrokerRepresentatives && buyerBrokerRepresentatives.length === 0) {
      setBuyerBrokerRepOptions([])
      setIsBuyerBrokerRepDisabled(false)
    }
  }, [buyerBrokerRepresentatives, activeTab])

  const perOptions = [
    { value: "Days", label: "Days" },
    { value: "Hours", label: "Hours" },
  ]

  const priceperOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const specificationrebatescheduleOptions = [
    { value: "As is where is basis", label: "As is where is basis" },
    {
      value:
        "QualityAndRebateScheduleList",
      label:
        "Select from added specification and rebate schedule list",
    },
    {
      value: "manual",
      label: "browse and upload the document",
    },
  ]

  const incotermOptions = [
    { value: "Ex-Work", label: "Ex-Work" },
    { value: "FCA", label: "FCA" },
    { value: "CPT", label: "CPT" },
    { value: "CIP", label: "CIP" },
    { value: "FOR", label: "FOR" },
  ]

  const quantityOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const designOptions = [
    { value: "Ola", label: "Ola" },
    { value: "Uber", label: "Uber" },
  ]

  const destinationOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const modeoftransportOptions = [
    { value: "Truck", label: "Truck" },
    { value: "Railway", label: "Railway" },
  ]

  const deliverybasisOptions = [
    { value: "Loading", label: "Loading" },
    { value: "Unloading", label: "Unloading" },
  ]

  const finalquantityandqualityOptions = [
    { value: "Origin", label: "Origin" },
    { value: "Destination", label: "Destination" },
  ]

  const priceOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const paymenttermOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const fulltimeOptions = [
    { value: "Kilo Gram", label: "Kilo Gram" },
    { value: "Quintal", label: "Quintal" },
    { value: "Metric Ton", label: "Metric Ton" },
    { value: "Litre", label: "Litre" },
  ]

  const transportationbyOptions = [
    { value: "Truck", label: "Truck" }
  ]

  const buyerbrokerrepresenatativeOptions = [
    { value: "Truck", label: "Truck" }
  ]

  const yourarebrokerforOptions = [
    { value: "Buyer", label: "Buyer" },
    { value: "Seller", label: "Seller" },
    { value: "Both", label: "Both" },
  ]

  // Handle seller change - fetch seller representatives
  const handleSellerChange = (selectedValue) => {
    validation.setFieldValue("seller", selectedValue)
    validation.setFieldValue("sellerrepresenatative", "")
    setSellerRepOptions([]) // Clear previous options
    if (selectedValue) {
      dispatch(getUsersByEntityIds(selectedValue, "sellerRepresentatives"))
      
      // Find the selected seller party to get their company_id
      const selectedSellerParty = parties.find(party => party.entity_id === selectedValue)
      if (selectedSellerParty && selectedSellerParty.company_id) {
        dispatch(getCategories(selectedSellerParty.company_id))
      }
    }
  }

  // Handle buyer change - fetch buyer representatives
  const handleBuyerChange = (selectedValue) => {
    validation.setFieldValue("buyer", selectedValue)
    validation.setFieldValue("buyerrepresenatative", "")
    setBuyerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching buyer representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "buyerRepresentatives"))
    }
  }

  // Handle seller broker change - fetch seller broker representatives
  const handleSellerBrokerChange = (selectedValue) => {
    validation.setFieldValue("sellerbrokery", selectedValue)
    validation.setFieldValue("sellerbrokerrepresenatative", "")
    setSellerBrokerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching seller broker representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
    }
  }

  // Handle buyer broker change - fetch buyer broker representatives
  const handleBuyerBrokerChange = (selectedValue) => {
    validation.setFieldValue("buyerbroker", selectedValue)
    validation.setFieldValue("buyerbrokerrepresenatative", "")
    setBuyerBrokerRepOptions([]) // Clear previous options
    if (selectedValue) {
      console.log('Fetching buyer broker representatives for entity:', selectedValue)
      dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
    }
  }

  // Handle yourarebrokerfor change - populate broker fields (ONLY for Broker tab)
  const handleYourAreBrokerForChange = (selectedValue) => {
    console.log('Your are broker for changed to:', selectedValue)
    validation.setFieldValue("yourarebrokerfor", selectedValue)
    
    // Reset broker representative disabled states
    setIsSellerBrokerRepDisabled(false)
    setIsBuyerBrokerRepDisabled(false)
    
    // Only apply broker field logic in Broker tab (activeTab === "1")
    if (activeTab !== "1") {
      console.log('Not in Broker tab, skipping broker field auto-population')
      return
    }
    
    const selectedEntity = validation.values.addEntity
    console.log('Selected entity:', selectedEntity)

    if (selectedEntity && entityOptions.length > 0) {
      if (selectedValue === "Both") {
        // Populate both dropdowns with ALL entities, auto-select the chosen entity
        setSellerBrokerOptions(entityOptions)
        setBuyerBrokerOptions(entityOptions)
        validation.setFieldValue("sellerbrokery", selectedEntity)
        validation.setFieldValue("buyerbroker", selectedEntity)
        // Disable both broker fields
        setIsSellerBrokerDisabled(true)
        setIsBuyerBrokerDisabled(true)
        // Fetch representatives for both
        console.log('Fetching representatives for both brokers')
        dispatch(getUsersByEntityIds(selectedEntity, "sellerBrokerRepresentatives"))
        dispatch(getUsersByEntityIds(selectedEntity, "buyerBrokerRepresentatives"))
      } else if (selectedValue === "Seller") {
        // Populate seller dropdown with ALL entities, auto-select the chosen entity
        setSellerBrokerOptions(entityOptions)
        validation.setFieldValue("sellerbrokery", selectedEntity)
        // Disable seller broker field
        setIsSellerBrokerDisabled(true)
        setIsBuyerBrokerDisabled(false)
        // Populate buyer broker dropdown with party options (from '/party' endpoint)
        setBuyerBrokerOptions(partyOptions)
        validation.setFieldValue("buyerbroker", "")
        validation.setFieldValue("buyerbrokerrepresenatative", "")
        setBuyerBrokerRepOptions([])
        console.log('Fetching representatives for seller broker')
        dispatch(getUsersByEntityIds(selectedEntity, "sellerBrokerRepresentatives"))
      } else if (selectedValue === "Buyer") {
        // Populate buyer dropdown with ALL entities, auto-select the chosen entity
        setBuyerBrokerOptions(entityOptions)
        validation.setFieldValue("buyerbroker", selectedEntity)
        // Disable buyer broker field
        setIsBuyerBrokerDisabled(true)
        setIsSellerBrokerDisabled(false)
        // Populate seller broker dropdown with party options (from '/party' endpoint)
        setSellerBrokerOptions(partyOptions)
        validation.setFieldValue("sellerbrokery", "")
        validation.setFieldValue("sellerbrokerrepresenatative", "")
        setSellerBrokerRepOptions([])
        console.log('Fetching representatives for buyer broker')
        dispatch(getUsersByEntityIds(selectedEntity, "buyerBrokerRepresentatives"))
      }
    }
  }

  // Functions to manage commodity items
  const handleAddCommodityItem = () => {
    setCommodityItems([...commodityItems, {
      id: Date.now(),
      commodity: "",
      subcategory: "",
      jins: "",
      specificationrebateschedule: "",
      quality_rebate_schedule_id: "",
      spec_file_path: "",
      uploadedFile: null,
      quantity: "",
      quantity_unit: "Metric Ton",
      quantity_tolerance: "5",
      price: "",
      priceper: "Quintal",
      subcategoryOptions: [],
      varietyOptions: []
    }])
  }

  const handleRemoveCommodityItem = (id) => {
    if (commodityItems.length > 1) {
      setCommodityItems(commodityItems.filter(item => item.id !== id))
    }
  }

  const handleCommodityItemChange = (id, field, value) => {
    console.log('handleCommodityItemChange:', { id, field, value })
    setCommodityItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const handleCommodityChange = (id, categoryId) => {
    console.log('handleCommodityChange called:', { id, categoryId })
    
    // Track which item is being updated
    setLastUpdatedItemId(id)
    
    // Update all fields at once to avoid state update issues
    setCommodityItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, commodity: categoryId, subcategory: '', jins: '', subcategoryOptions: [], varietyOptions: [] }
        : item
    ))
    
    if (categoryId) {
      dispatch(getSubcategories(categoryId))
    }
  }

  const handleSubcategoryChange = (id, subcategoryId) => {
    console.log('handleSubcategoryChange called:', { id, subcategoryId })
    
    // Track which item is being updated
    setLastUpdatedItemId(id)
    
    // Update both subcategory and jins at once
    setCommodityItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, subcategory: subcategoryId, jins: '', varietyOptions: [] }
        : item
    ))
    
    if (subcategoryId) {
      dispatch(getVarieties(subcategoryId))
    }
  }

  // Handle addEntity change
  const handleAddEntityChange = (selectedValue) => {
    console.log('Add entity changed to:', selectedValue)
    validation.setFieldValue("addEntity", selectedValue)
    
    // For Seller tab (activeTab === "2"), auto-populate seller field
    if (activeTab === "2") {
      console.log('In Seller tab, auto-setting seller field to:', selectedValue)
      if (selectedValue) {
        // Find the entity to get its details
        const selectedEntity = entities.find(entity => entity.id === selectedValue)
        console.log('Selected entity for seller:', selectedEntity)
        
        if (selectedEntity) {
          // Find matching party by entity_id (only active parties)
          const matchingParty = parties.find(party => party.entity_id === selectedEntity.id && party.status === 'active')
          console.log('Matching party for seller:', matchingParty)
          
          if (matchingParty) {
            // Set seller dropdown to only show the selected entity
            const sellerOption = [{ value: matchingParty.entity_id, label: matchingParty.party_name }]
            setSellerOptions(sellerOption)
            validation.setFieldValue("seller", matchingParty.entity_id)
            setIsSellerDisabled(true)
            console.log('Auto-setting seller to entity_id:', matchingParty.entity_id)
            // Fetch seller representatives
            dispatch(getUsersByEntityIds(matchingParty.entity_id, "sellerRepresentatives"))
          } else {
            // If no matching party found, use entity directly
            console.log('No matching party found, using entity directly')
            const sellerOption = [{ value: selectedEntity.id, label: selectedEntity.entity_name }]
            setSellerOptions(sellerOption)
            validation.setFieldValue("seller", selectedEntity.id)
            setIsSellerDisabled(true)
            dispatch(getUsersByEntityIds(selectedEntity.id, "sellerRepresentatives"))
          }
          
          // Set buyer dropdown to show all parties from '/party' endpoint
          setBuyerOptions(partyOptions)
          console.log('Buyer dropdown populated with all parties:', partyOptions)
        }
      }
      return
    }
    
    // For Buyer tab (activeTab === "3"), auto-populate buyer field
    if (activeTab === "3") {
      console.log('In Buyer tab, auto-setting buyer field to:', selectedValue)
      if (selectedValue) {
        // Find the entity to get its details
        const selectedEntity = entities.find(entity => entity.id === selectedValue)
        console.log('Selected entity for buyer:', selectedEntity)
        
        if (selectedEntity) {
          // Find matching party by entity_id (only active parties)
          const matchingParty = parties.find(party => party.entity_id === selectedEntity.id && party.status === 'active')
          console.log('Matching party for buyer:', matchingParty)
          
          if (matchingParty) {
            // Set buyer dropdown to only show the selected entity
            const buyerOption = [{ value: matchingParty.entity_id, label: matchingParty.party_name }]
            setBuyerOptions(buyerOption)
            validation.setFieldValue("buyer", matchingParty.entity_id)
            setIsBuyerDisabled(true)
            console.log('Auto-setting buyer to entity_id:', matchingParty.entity_id)
            // Fetch buyer representatives
            dispatch(getUsersByEntityIds(matchingParty.entity_id, "buyerRepresentatives"))
          } else {
            // If no matching party found, use entity directly
            console.log('No matching party found, using entity directly')
            const buyerOption = [{ value: selectedEntity.id, label: selectedEntity.entity_name }]
            setBuyerOptions(buyerOption)
            validation.setFieldValue("buyer", selectedEntity.id)
            setIsBuyerDisabled(true)
            dispatch(getUsersByEntityIds(selectedEntity.id, "buyerRepresentatives"))
          }
          
          // Set seller dropdown to show all parties from '/party' endpoint
          setSellerOptions(partyOptions)
          console.log('Seller dropdown populated with all parties:', partyOptions)
        }
      }
      return
    }
    
    // Only apply broker field logic in Broker tab (activeTab === "1")
    if (activeTab === "1") {
      // If yourarebrokerfor is already selected, update broker fields
      const brokerFor = validation.values.yourarebrokerfor
      console.log('Current broker for value:', brokerFor)
      
      if (brokerFor && selectedValue && entityOptions.length > 0) {
        if (brokerFor === "Both") {
          // Populate both dropdowns with ALL entities, auto-select the new entity
          setSellerBrokerOptions(entityOptions)
          setBuyerBrokerOptions(entityOptions)
          validation.setFieldValue("sellerbrokery", selectedValue)
          validation.setFieldValue("buyerbroker", selectedValue)
          // Disable both broker fields
          setIsSellerBrokerDisabled(true)
          setIsBuyerBrokerDisabled(true)
          console.log('Auto-setting both broker fields and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
          dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
        } else if (brokerFor === "Seller") {
          // Populate seller dropdown with ALL entities, auto-select the new entity
          setSellerBrokerOptions(entityOptions)
          validation.setFieldValue("sellerbrokery", selectedValue)
          // Disable seller broker field
          setIsSellerBrokerDisabled(true)
          setIsBuyerBrokerDisabled(false)
          // Populate buyer broker dropdown with party options (from '/party' endpoint)
          setBuyerBrokerOptions(partyOptions)
          validation.setFieldValue("buyerbroker", "")
          validation.setFieldValue("buyerbrokerrepresenatative", "")
          setBuyerBrokerRepOptions([])
          console.log('Auto-setting seller broker field and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "sellerBrokerRepresentatives"))
        } else if (brokerFor === "Buyer") {
          // Populate buyer dropdown with ALL entities, auto-select the new entity
          setBuyerBrokerOptions(entityOptions)
          validation.setFieldValue("buyerbroker", selectedValue)
          // Disable buyer broker field
          setIsBuyerBrokerDisabled(true)
          setIsSellerBrokerDisabled(false)
          // Populate seller broker dropdown with party options (from '/party' endpoint)
          setSellerBrokerOptions(partyOptions)
          validation.setFieldValue("sellerbrokery", "")
          validation.setFieldValue("sellerbrokerrepresenatative", "")
          setSellerBrokerRepOptions([])
          console.log('Auto-setting buyer broker field and fetching representatives')
          dispatch(getUsersByEntityIds(selectedValue, "buyerBrokerRepresentatives"))
        }
      }
    }
  }

  // Handle origin location selection
  const handleOriginLocationSelect = (location) => {
    if (location) {
      setOriginLocation(location)
      validation.setFieldValue("design", location.name)
      validation.setFieldValue("origin_latitude", location.latitude)
      validation.setFieldValue("origin_longitude", location.longitude)
    } else {
      setOriginLocation(null)
      validation.setFieldValue("design", "")
      validation.setFieldValue("origin_latitude", "")
      validation.setFieldValue("origin_longitude", "")
    }
  }

  // Handle destination location selection
  const handleDestinationLocationSelect = (location) => {
    if (location) {
      setDestinationLocation(location)
      validation.setFieldValue("destination", location.name)
      validation.setFieldValue("destination_latitude", location.latitude)
      validation.setFieldValue("destination_longitude", location.longitude)
    } else {
      setDestinationLocation(null)
      validation.setFieldValue("destination", "")
      validation.setFieldValue("destination_latitude", "")
      validation.setFieldValue("destination_longitude", "")
    }
  }

  // Handle map modal location selection
  const handleOriginMapSelect = (coords) => {
    if (coords) {
      const locationData = {
        name: `Lat: ${coords.latitude.toFixed(4)}, Lng: ${coords.longitude.toFixed(4)}`,
        latitude: coords.latitude,
        longitude: coords.longitude,
      }
      handleOriginLocationSelect(locationData)
    }
  }

  const handleDestinationMapSelect = (coords) => {
    if (coords) {
      const locationData = {
        name: `Lat: ${coords.latitude.toFixed(4)}, Lng: ${coords.longitude.toFixed(4)}`,
        latitude: coords.latitude,
        longitude: coords.longitude,
      }
      handleDestinationLocationSelect(locationData)
    }
  }

  // Validation Schema
  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      commodity: "",
      subcategory: "",
      jins: "",
      brokerage: "",
      per: "",
      seller: "",
      sellerrepresenatative: "",
      sellerbrokery: "",
      sellerbrokerrepresenatative: "",
      buyer: "",
      buyerrepresenatative: "",
      buyerbroker: "",
      buyerbrokerrepresenatative: "",
      specificationrebateschedule: "",
      quality_rebate_schedule_id: "",
      spec_file_path: "",
      quantity: "",
      quantity_unit: "Metric Ton",
      quantity_tolerance: "5",
      incoterm: "",
      design: "",
      destination: "",
      origin_latitude: "",
      origin_longitude: "",
      destination_latitude: "",
      destination_longitude: "",
      deliveryperiod: "",
      deliveryperiod_from: "",
      deliveryperiod_to: "",
      deliverybasis: "",
      finalquantityandquality: "",
      price: "",
      priceper: "Quintal",
      payment_term: "",
      terms: "",
      transportationby: "Truck",
      yourarebrokerfor: "",
      addEntity: "",
      brokerageper: "",
      seller_brokerage_amount: "",
      seller_brokerage_amount_unit: "",
      buyer_brokerage_amount: "",
      buyer_brokerage_amount_unit: "",
      // Set default delivery period: today and +7 days
      deliveryperiod_from: (() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      })(),
      deliveryperiod_to: (() => {
        const today = new Date();
        const after7 = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        const yyyy7 = after7.getFullYear();
        const mm7 = String(after7.getMonth() + 1).padStart(2, '0');
        const dd7 = String(after7.getDate()).padStart(2, '0');
        return `${yyyy7}-${mm7}-${dd7}`;
      })(),
    },

    validationSchema: Yup.object({
      commodity: Yup.string().required("Please select commodity"),
      subcategory: Yup.string().required("Please select subcategory"),
      transportationby: Yup.string().required("Please select transportation"),
      jins: Yup.string().required("Please select jins / variety"),
      seller: Yup.string().required("Please select seller"),
      sellerrepresenatative: Yup.string().required(
        "Please select seller represenatative"
      ),
      buyer: Yup.string().required("Please select buyer"),
      buyerrepresenatative: Yup.string().required(
        "Please select buyer represenatative "
      ),
      specificationrebateschedule: Yup.string().required(
        "Please select specification & rebate schedule "
      ),
      quantity: Yup.number().required("Please enter quantity").positive("Quantity must be positive"),
      quantity_unit: Yup.string().required("Please select per field"),
      quantity_tolerance: Yup.string().required("Please enter quantity tolerance"),
      incoterm: Yup.string().required("Please select incoterm field"),
      design: Yup.string().required("Please select design field"),
      destination: Yup.string().required("Please select destination field"),
      deliveryperiod_from: Yup.string().required("Please select delivery period from"),
      deliveryperiod_to: Yup.string().required("Please select delivery period to"),
      deliverybasis: Yup.string().required(
        "Please select delivery basis field"
      ),
      finalquantityandquality: Yup.string().required(
        "Please select final quantity and quality field"
      ),
      price: Yup.string().required("Please select price field"),
      payment_term: Yup.string().required("Please enter payment term"),
      addEntity: Yup.string().required("Please Add your Entity field")
    }),

    onSubmit: (values) => {
      console.log("Form Submitted:", values)

      // Build commodityDetails and specFiles together so indices always align
      const rawCommodityItems = [
        {
          data: {
            commodity_id: values.commodity,
            commodity_subcategory_id: values.subcategory,
            commodity_variety_id: values.jins,
            quality_rebate_schedule_type: values.specificationrebateschedule,
            quality_rebate_schedule_id: values.specificationrebateschedule === "QualityAndRebateScheduleList"
              ? values.quality_rebate_schedule_id
              : null,
            file_path: null,
            price: parseFloat(values.price),
            price_unit: values.priceper,
            quantity: parseFloat(values.quantity),
            quantity_unit: values.quantity_unit,
            quantity_tolerance: values.quantity_tolerance,
          },
          uploadFile: values.specificationrebateschedule === "manual" ? uploadedSpecFile : null,
        },
        ...commodityItems.slice(1).map(item => ({
          data: {
            commodity_id: item.commodity,
            commodity_subcategory_id: item.subcategory,
            commodity_variety_id: item.jins,
            quality_rebate_schedule_type: item.specificationrebateschedule,
            quality_rebate_schedule_id: item.specificationrebateschedule === "QualityAndRebateScheduleList"
              ? item.quality_rebate_schedule_id
              : null,
            file_path: null,
            price: parseFloat(item.price),
            price_unit: item.priceper,
            quantity: parseFloat(item.quantity),
            quantity_unit: item.quantity_unit,
            quantity_tolerance: item.quantity_tolerance,
          },
          uploadFile: item.specificationrebateschedule === "manual" ? item.uploadedFile : null,
        })),
      ].filter(item => item.data.commodity_id) // Filter out empty rows

      // Build the two arrays from the filtered set so indices are always in sync
      const commodityDetails = rawCommodityItems.map(item => item.data)
      const specFiles = []
      rawCommodityItems.forEach(function(item, idx) {
        if (item.uploadFile) {
          specFiles.push({ file: item.uploadFile, commodityIndex: idx })
        }
      })
      
      // Map form fields to API field names
      const contractData = {
        entity_id: parseInt(values.addEntity),
        broker_for: values.yourarebrokerfor,
        transportation_by: values.transportationby,
        seller_id: parseInt(values.seller),
        seller_representative_id: parseInt(values.sellerrepresenatative),
        seller_broker_id: values.sellerbrokery ? parseInt(values.sellerbrokery) : null,
        seller_broker_representative_id: values.sellerbrokerrepresenatative ? parseInt(values.sellerbrokerrepresenatative) : null,
        seller_brokerage_amount: values.seller_brokerage_amount ? parseFloat(values.seller_brokerage_amount) : null,
        seller_brokerage_amount_unit: values.seller_brokerage_amount_unit || null,
        buyer_id: parseInt(values.buyer),
        buyer_representative_id: parseInt(values.buyerrepresenatative),
        buyer_broker_id: values.buyerbroker ? parseInt(values.buyerbroker) : null,
        buyer_broker_representative_id: values.buyerbrokerrepresenatative ? parseInt(values.buyerbrokerrepresenatative) : null,
        buyer_brokerage_amount: values.buyer_brokerage_amount ? parseFloat(values.buyer_brokerage_amount) : null,
        buyer_brokerage_amount_unit: values.buyer_brokerage_amount_unit || null,
        incoterm: values.incoterm,
        origin: values.design,
        destination: values.destination,
        origin_latitude: values.origin_latitude ? parseFloat(values.origin_latitude) : null,
        origin_longitude: values.origin_longitude ? parseFloat(values.origin_longitude) : null,
        destination_latitude: values.destination_latitude ? parseFloat(values.destination_latitude) : null,
        destination_longitude: values.destination_longitude ? parseFloat(values.destination_longitude) : null,
        delivery_period_from: values.deliveryperiod_from,
        delivery_period_to: values.deliveryperiod_to,
        delivery_basis: values.deliverybasis,
        quantity_quality_final_at: values.finalquantityandquality,
        payment_term: values.payment_term,
        others_terms: values.terms || "",
        commodityDetails: commodityDetails
      }
      
      // Dispatch create contract action
      dispatch(createNewContract(contractData, specFiles))
    },
  })

  const [accordionTab, setAccordionTab] = useState(1)

  // Toggle Function for Accordion
  const toggleAccordion = id => {
    if (accordionTab === id) {
      setAccordionTab(null) // Close if already open
    } else {
      setAccordionTab(id) // Open clicked tab
    }
  }

  // Handle Next Button
  const handleNext = (nextId) => {
    const currentStepId = nextId - 1;
    const fields = stepFields[currentStepId] || [];

    fields.forEach(field => {
      validation.setFieldTouched(field, true);
    });
    setAccordionTab(nextId)
  }

  const handleBack = (previousStep) => {
    setAccordionTab(previousStep)
  }


  // CSS classes used instead of inline styles — see CreateNewContract.css

  // --- HELPER FUNCTIONS ---

  // 1. Check if specific step fields are filled
  const isStepComplete = (stepName) => {
    const v = validation.values;
    switch (stepName) {
      case "entity":
        return v.yourarebrokerfor !== "";
      case "transport":
        return v.transportationby !== "";
      case "parties":
        return v.seller && v.sellerrepresenatative && v.buyer && v.buyerrepresenatative;
      case "commodity":
        return v.commodity && v.jins && v.quantity;
      case "delivery":
        return v.incoterm && v.design && v.destination && v.deliverybasis;
      case "financials":
        return v.price && v.payment_term && v.fulltime && v.demurrage;
      default:
        return false;
    }
  }

  // 1. Define fields for each step
  const stepFields = {
    1: ["addEntity", "yourarebrokerfor"],
    2: ["transportationby"],
    3: [
      "seller", "sellerrepresenatative",
      "buyer", "buyerrepresenatative",
      "sellerbrokery", "sellerbrokerrepresenatative",
      "buyerbroker", "buyerbrokerrepresenatative"
    ],
    4: ["commodity", "subcategory", "jins", "specificationrebateschedule", "quantity", "quantity_unit", "quantity_tolerance", "price", "priceper"],
    5: [
      "incoterm", "design", "destination",
      "deliveryperiod_from", "deliveryperiod_to", "deliverybasis", "finalquantityandquality"
    ],
    6: [
      "payment_term"
    ],

  }

  // Check if all required fields are filled for Preview button
  const isFormValid = () => {
    const values = validation.values
    
    // Step 1: Entity
    if (!values.addEntity) return false
    if (activeTab === "1" && !values.yourarebrokerfor) return false
    
    // Step 2: Transport
    if (!values.transportationby) return false
    
    // Step 3: Parties
    if (!values.seller || !values.sellerrepresenatative) return false
    if (!values.buyer || !values.buyerrepresenatative) return false
    
    // Step 3: Broker fields (only for Broker tab)
    if (activeTab === "1") {
      if (!values.sellerbrokery || !values.sellerbrokerrepresenatative) return false
      if (!values.buyerbroker || !values.buyerbrokerrepresenatative) return false
    }
    
    // Step 4: Commodity
    if (!values.commodity || !values.subcategory || !values.jins) return false
    if (!values.specificationrebateschedule || !values.quantity || !values.quantity_unit) return false
    if (!values.quantity_tolerance || !values.price || !values.priceper) return false
    
    // Step 5: Logistic & Delivery
    if (!values.incoterm || !values.design || !values.destination) return false
    if (!values.deliveryperiod_from || !values.deliveryperiod_to) return false
    if (!values.deliverybasis || !values.finalquantityandquality) return false
    
    // Step 6: Payment Terms
    if (!values.payment_term) return false
    
    return true
  }

  // 2. Logic to determine color
  const getStepStyle = (stepId) => {
    let fields = stepFields[stepId] || []
    
    // For Seller and Buyer tabs, exclude broker-specific fields
    if (activeTab !== "1") {
      // Step 1: Exclude "yourarebrokerfor" for Seller/Buyer
      if (stepId === 1) {
        fields = fields.filter(f => f !== "yourarebrokerfor")
      }
      // Step 3: Exclude broker-related fields for Seller/Buyer
      if (stepId === 3) {
        fields = fields.filter(f => 
          f !== "sellerbrokery" && 
          f !== "sellerbrokerrepresenatative" && 
          f !== "buyerbroker" && 
          f !== "buyerbrokerrepresenatative"
        )
      }
    }
    
    const values = validation.values
    const isFull = fields.every(field => values[field] && values[field] !== "")
    const isEmpty = fields.every(field => !values[field] || values[field] === "")
    const isPartial = !isFull && !isEmpty
    const isTouched = fields.some(field => validation.touched[field])

    if (accordionTab === stepId) {
      return { backgroundColor: "#556ee6", color: "#fff" } // Blue
    }
    if (isFull) {
      return { backgroundColor: "#34c38f", color: "#fff" } // Green
    }
    if (isPartial || (isTouched && !isFull)) {
      return { backgroundColor: "#f46a6a", color: "#fff" } // Red
    }

    return { backgroundColor: "#e9ecef", color: "#495057" } // Gray
  }

  const getStepNumber = (originalIndex) => {
    // All tabs now have the same step numbers (1-6)
    return originalIndex;
  }

  // Returns CSS class name for step badge/dot
  const getStepClass = (stepId) => {
    let fields = stepFields[stepId] || []
    if (activeTab !== "1") {
      if (stepId === 1) fields = fields.filter(f => f !== "yourarebrokerfor")
      if (stepId === 3) fields = fields.filter(f =>
        f !== "sellerbrokery" && f !== "sellerbrokerrepresenatative" &&
        f !== "buyerbroker" && f !== "buyerbrokerrepresenatative"
      )
    }
    const values = validation.values
    const isFull = fields.every(field => values[field] && values[field] !== "")
    const isPartial = !fields.every(field => !values[field] || values[field] === "") && !isFull
    const isTouched = fields.some(field => validation.touched[field])
    if (accordionTab === stepId) return "active"
    if (isFull) return "completed"
    if (isPartial || (isTouched && !isFull)) return "error"
    return "default"
  }

  // Step meta info
  const STEP_DEFS = [
    { id: 1, label: "Entity",    icon: "mdi mdi-office-building-outline" },
    { id: 2, label: "Transport", icon: "mdi mdi-truck-outline" },
    { id: 3, label: "Parties",   icon: "mdi mdi-account-group-outline" },
    { id: 4, label: "Commodity", icon: "mdi mdi-package-variant-closed" },
    { id: 5, label: "Delivery",  icon: "mdi mdi-map-marker-path" },
    { id: 6, label: "Financials", icon: "mdi mdi-currency-inr" },
  ]

  const BROKERAGE_UNIT_OPTIONS = [
    { value: "kg", label: "Per KG" },
    { value: "quintal", label: "Per Quintal" },
    { value: "ton", label: "Per Ton" },
    { value: "percentage", label: "Percentage (%)" },
    { value: "fixed", label: "Fixed Amount" }
  ]

  const SELECT_MENU_STYLES = {
    menuPortal: (base) => ({ ...base, zIndex: 9999, backgroundColor: "white" }),
    menu: (base) => ({
      ...base,
      backgroundColor: "white",
      boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
      border: "1px solid #e2e8f0",
    }),
  }

  return (
    <div className="page-content cnc-page">
      <Container fluid>
       

        {/* ── Role Selector Banner ─────────────────────────────── */}
        <div className="cnc-role-banner">
          <div className="cnc-role-heading">Create New Contract</div>
          {/* <div className="cnc-role-tabs">
            {[
              { id: "1", label: "Broker",  icon: "mdi mdi-handshake-outline" },
              { id: "2", label: "Seller",  icon: "mdi mdi-store-outline" },
              { id: "3", label: "Buyer",   icon: "mdi mdi-cart-outline" },
            ].map(tab => (
              <button
                key={tab.id}
                className={`cnc-role-tab${activeTab === tab.id ? " active" : ""}`}
                onClick={() => toggleTab(tab.id)}
                type="button"
              >
                <i className={`${tab.icon} tab-icon`}></i>
                {tab.label}
                {activeTab === tab.id && (
                  <i className="mdi mdi-check-circle ms-1" style={{ fontSize: 14 }}></i>
                )}
              </button>
            ))}
          </div> */}
        </div>

        {activeTab !== "" && (
          <>
            {/* ── Step Progress ──────────────────────────────────── */}
            <div className="cnc-steps-wrapper">
              {STEP_DEFS.filter(step => step.id !== 2).map((step, idx) => {
                const cls = getStepClass(step.id)
                const displayNum = idx + 1
                return (
                  <div
                    key={step.id}
                    className={`cnc-step-item ${cls}`}
                    onClick={() => toggleAccordion(step.id)}
                    title={`Go to ${step.label}`}
                  >
                    <div className={`cnc-step-dot ${cls}`}>
                      {cls === "completed" ? (
                        <i className="mdi mdi-check" style={{ fontSize: 14 }}></i>
                      ) : cls === "error" ? (
                        <i className="mdi mdi-alert" style={{ fontSize: 13 }}></i>
                      ) : (
                        displayNum
                      )}
                    </div>
                    <span className="cnc-step-label">{step.label}</span>
                  </div>
                )
              })}
            </div>

            {/* ── Form ──────────────────────────────────────────── */}
            <Form
              onSubmit={e => {
                e.preventDefault()
                validation.handleSubmit()
                return false
              }}
            >
              {/* ══════════ SECTION 1: Entity ════════════════════ */}
              <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 1 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(1)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(1)}`}>
                      {getStepClass(1) === "completed" ? <i className="mdi mdi-check"></i> : 1}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 1</div>
                      <div className="cnc-accordion-title">Select Entity</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(1) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(1) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className={`mdi mdi-chevron-down cnc-chevron`}></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 1}>
                  <div className="cnc-accordion-body">
                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">
                            Which Entity do you want to use for Trading?
                            <span className="req"> *</span>
                          </label>
                          <Select
                            classNamePrefix="react-select"
                            options={entityOptions}
                            value={entityOptions.find(opt => opt.value === validation.values.addEntity) || null}
                            onChange={val => handleAddEntityChange(val ? val.value : "")}
                            isClearable
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select entity..."
                          />
                          {validation.touched.addEntity && validation.errors.addEntity && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.addEntity}</div>
                          )}
                        </div>
                      </Col>
                      {activeTab === "1" && (
                        <Col lg={6}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">
                              You are Broker for
                              <span className="req"> *</span>
                            </label>
                            <Select
                              classNamePrefix="react-select"
                              options={yourarebrokerforOptions}
                              value={yourarebrokerforOptions.find(opt => opt.value === validation.values.yourarebrokerfor) || null}
                              onChange={val => handleYourAreBrokerForChange(val ? val.value : "")}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select role..."
                            />
                            {validation.touched.yourarebrokerfor && validation.errors.yourarebrokerfor && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.yourarebrokerfor}</div>
                            )}
                          </div>
                        </Col>
                      )}
                    </Row>
                    <div className="cnc-action-bar">
                      <div></div>
                      <button type="button" className="cnc-btn-continue" onClick={() => handleNext(2)}>
                        Continue <i className="mdi mdi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>

              {/* ══════════ SECTION 2: Transport ═════════════════ */}
              {/* Hidden for now — defaults to "Truck"; will be re-enabled in a future release */}
              {false && <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 2 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(2)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(2)}`}>
                      {getStepClass(2) === "completed" ? <i className="mdi mdi-check"></i> : 2}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 2</div>
                      <div className="cnc-accordion-title">Transport Mode</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(2) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(2) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className="mdi mdi-chevron-down cnc-chevron"></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 2}>
                  <div className="cnc-accordion-body">
                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">
                            Transportation By
                            <span className="req"> *</span>
                          </label>
                          <Select
                            classNamePrefix="react-select"
                            options={transportationbyOptions}
                            value={transportationbyOptions.find(opt => opt.value === validation.values.transportationby) || null}
                            onChange={val => {
                              validation.setFieldValue("transportationby", val ? val.value : "")
                              if (val && val.value === "Truck") {
                                setFilteredIncotermOptions([
                                  { value: "Ex-Work", label: "Ex-Work" },
                                  { value: "FOR", label: "FOR" },
                                ])
                              } else if (val && val.value === "Railway Rack") {
                                setFilteredIncotermOptions([
                                  { value: "FCA", label: "FCA" },
                                  { value: "CPT", label: "CPT" },
                                  { value: "CIP", label: "CIP" },
                                ])
                              }
                              validation.setFieldValue("incoterm", "")
                              validation.setFieldValue("deliverybasis", "")
                            }}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select transport mode..."
                          />
                          {validation.touched.transportationby && validation.errors.transportationby && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.transportationby}</div>
                          )}
                        </div>
                      </Col>
                    </Row>
                    <div className="cnc-action-bar">
                      {activeTab === "1" ? (
                        <button type="button" className="cnc-btn-back" onClick={() => handleBack(1)}>
                          <i className="mdi mdi-arrow-left"></i> Back
                        </button>
                      ) : <div></div>}
                      <button type="button" className="cnc-btn-continue" onClick={() => handleNext(3)}>
                        Continue <i className="mdi mdi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>}

              {/* ══════════ SECTION 3: Parties ═══════════════════ */}
              <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 3 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(3)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(3)}`}>
                      {getStepClass(3) === "completed" ? <i className="mdi mdi-check"></i> : 2}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 2</div>
                      <div className="cnc-accordion-title">Parties Details</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(3) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(3) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className="mdi mdi-chevron-down cnc-chevron"></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 3}>
                  <div className="cnc-accordion-body">

                    {/* Seller & Buyer */}
                    <div className="cnc-section-divider">
                      <div className="cnc-section-divider-icon"><i className="mdi mdi-account-group-outline"></i></div>
                      <span className="cnc-section-divider-text">Seller &amp; Buyer</span>
                      <div className="cnc-section-divider-line"></div>
                    </div>

                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Seller <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={(sellerOptions.length > 0 ? sellerOptions : partyOptions).filter(opt => opt.value !== validation.values.buyer)}
                            value={(sellerOptions.length > 0 ? sellerOptions : partyOptions).find(opt => opt.value === validation.values.seller) || null}
                            onChange={val => handleSellerChange(val ? val.value : "")}
                            isDisabled={isSellerDisabled}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select seller..."
                          />
                          {validation.touched.seller && validation.errors.seller && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.seller}</div>
                          )}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Seller&rsquo;s Representative <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={sellerRepOptions}
                            value={sellerRepOptions.find(opt => opt.value === validation.values.sellerrepresenatative) || null}
                            onChange={val => validation.setFieldValue("sellerrepresenatative", val ? val.value : "")}
                            isDisabled={isSellerRepDisabled || !validation.values.seller}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select representative..."
                          />
                          {validation.touched.sellerrepresenatative && validation.errors.sellerrepresenatative && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.sellerrepresenatative}</div>
                          )}
                        </div>
                      </Col>
                    </Row>

                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Buyer <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={(buyerOptions.length > 0 ? buyerOptions : partyOptions).filter(opt => opt.value !== validation.values.seller)}
                            value={(buyerOptions.length > 0 ? buyerOptions : partyOptions).find(opt => opt.value === validation.values.buyer) || null}
                            onChange={val => handleBuyerChange(val ? val.value : "")}
                            isDisabled={isBuyerDisabled}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select buyer..."
                          />
                          {validation.touched.buyer && validation.errors.buyer && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.buyer}</div>
                          )}
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Buyer&rsquo;s Representative <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={buyerRepOptions}
                            value={buyerRepOptions.find(opt => opt.value === validation.values.buyerrepresenatative) || null}
                            onChange={val => validation.setFieldValue("buyerrepresenatative", val ? val.value : "")}
                            isDisabled={isBuyerRepDisabled || !validation.values.buyer}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select representative..."
                          />
                          {validation.touched.buyerrepresenatative && validation.errors.buyerrepresenatative && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.buyerrepresenatative}</div>
                          )}
                        </div>
                      </Col>
                    </Row>

                    {/* Broker fields — only in broker tab */}
                    {activeTab === "1" && (
                      <>
                        <div className="cnc-section-divider">
                          <div className="cnc-section-divider-icon"><i className="mdi mdi-handshake-outline"></i></div>
                          <span className="cnc-section-divider-text">Broker Details</span>
                          <div className="cnc-section-divider-line"></div>
                        </div>

                        <Row>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Seller&rsquo;s Broker</label>
                              <Select
                                classNamePrefix="react-select"
                                options={sellerBrokerOptions}
                                value={sellerBrokerOptions.find(opt => opt.value === validation.values.sellerbrokery) || null}
                                onChange={val => handleSellerBrokerChange(val ? val.value : "")}
                                isDisabled={isSellerBrokerDisabled}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select seller broker..."
                              />
                            </div>
                          </Col>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Seller&rsquo;s Broker Representative</label>
                              <Select
                                classNamePrefix="react-select"
                                options={sellerBrokerRepOptions}
                                value={sellerBrokerRepOptions.find(opt => opt.value === validation.values.sellerbrokerrepresenatative) || null}
                                onChange={val => validation.setFieldValue("sellerbrokerrepresenatative", val ? val.value : "")}
                                isDisabled={isSellerBrokerRepDisabled || !validation.values.sellerbrokery}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select representative..."
                              />
                            </div>
                          </Col>
                        </Row>

                        <Row>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Buyer&rsquo;s Broker</label>
                              <Select
                                classNamePrefix="react-select"
                                options={buyerBrokerOptions}
                                value={buyerBrokerOptions.find(opt => opt.value === validation.values.buyerbroker) || null}
                                onChange={val => handleBuyerBrokerChange(val ? val.value : "")}
                                isDisabled={isBuyerBrokerDisabled}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select buyer broker..."
                              />
                            </div>
                          </Col>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Buyer&rsquo;s Broker Representative</label>
                              <Select
                                classNamePrefix="react-select"
                                options={buyerBrokerRepOptions}
                                value={buyerBrokerRepOptions.find(opt => opt.value === validation.values.buyerbrokerrepresenatative) || null}
                                onChange={val => validation.setFieldValue("buyerbrokerrepresenatative", val ? val.value : "")}
                                isDisabled={isBuyerBrokerRepDisabled || !validation.values.buyerbroker}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select representative..."
                              />
                            </div>
                          </Col>
                        </Row>

                        {/* Brokerage Amounts */}
                        <div className="cnc-section-divider">
                          <div className="cnc-section-divider-icon"><i className="mdi mdi-currency-inr"></i></div>
                          <span className="cnc-section-divider-text">Brokerage Details</span>
                          <div className="cnc-section-divider-line"></div>
                        </div>

                        <Row>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Seller Brokerage Amount</label>
                              <Input
                                type="number"
                                name="seller_brokerage_amount"
                                className="form-control"
                                placeholder="Enter seller brokerage amount"
                                value={validation.values.seller_brokerage_amount || ""}
                                onChange={validation.handleChange}
                                onBlur={validation.handleBlur}
                                onWheel={e => e.target.blur()}
                                step="0.01"
                                min="0"
                              />
                            </div>
                          </Col>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Seller Brokerage Unit</label>
                              <Select
                                classNamePrefix="react-select"
                                options={BROKERAGE_UNIT_OPTIONS}
                                value={BROKERAGE_UNIT_OPTIONS.find(opt => opt.value === validation.values.seller_brokerage_amount_unit) || null}
                                onChange={val => validation.setFieldValue("seller_brokerage_amount_unit", val ? val.value : "")}
                                isClearable
                                placeholder="Select unit..."
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                              />
                            </div>
                          </Col>
                        </Row>

                        <Row>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Buyer Brokerage Amount</label>
                              <Input
                                type="number"
                                name="buyer_brokerage_amount"
                                className="form-control"
                                placeholder="Enter buyer brokerage amount"
                                value={validation.values.buyer_brokerage_amount || ""}
                                onChange={validation.handleChange}
                                onBlur={validation.handleBlur}
                                onWheel={e => e.target.blur()}
                                step="0.01"
                                min="0"
                              />
                            </div>
                          </Col>
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Buyer Brokerage Unit</label>
                              <Select
                                classNamePrefix="react-select"
                                options={BROKERAGE_UNIT_OPTIONS}
                                value={BROKERAGE_UNIT_OPTIONS.find(opt => opt.value === validation.values.buyer_brokerage_amount_unit) || null}
                                onChange={val => validation.setFieldValue("buyer_brokerage_amount_unit", val ? val.value : "")}
                                isClearable
                                placeholder="Select unit..."
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                              />
                            </div>
                          </Col>
                        </Row>
                      </>
                    )}

                    <div className="cnc-action-bar">
                      <button type="button" className="cnc-btn-back" onClick={() => handleBack(2)}>
                        <i className="mdi mdi-arrow-left"></i> Back
                      </button>
                      <button type="button" className="cnc-btn-continue" onClick={() => handleNext(4)}>
                        Continue <i className="mdi mdi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>

              {/* ══════════ SECTION 4: Commodity ═════════════════ */}
              <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 4 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(4)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(4)}`}>
                      {getStepClass(4) === "completed" ? <i className="mdi mdi-check"></i> : 3}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 3</div>
                      <div className="cnc-accordion-title">Commodity Details</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(4) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(4) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className="mdi mdi-chevron-down cnc-chevron"></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 4}>
                  <div className="cnc-accordion-body">

                    {/* Main commodity card */}
                    <div className="cnc-commodity-card">
                      <div className="cnc-commodity-card-header">
                        <div className="cnc-commodity-card-title">
                          <i className="mdi mdi-package-variant-closed"></i>
                          Primary Commodity
                        </div>
                      </div>

                      <Row>
                        <Col lg={4}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Commodity <span className="req">*</span></label>
                            <Select
                              classNamePrefix="react-select"
                              options={commodityOptions}
                              value={commodityOptions.find(opt => opt.value === validation.values.commodity) || null}
                              onChange={val => {
                                validation.setFieldValue("commodity", val ? val.value : "")
                                validation.setFieldValue("subcategory", "")
                                validation.setFieldValue("jins", "")
                                setMainFormSubcategoryOptions([])
                                setMainFormJinsOptions([])
                                if (val) dispatch(getSubcategories(val.value))
                              }}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select commodity..."
                            />
                            {validation.touched.commodity && validation.errors.commodity && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.commodity}</div>
                            )}
                          </div>
                        </Col>
                        <Col lg={4}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Subcategory <span className="req">*</span></label>
                            <Select
                              classNamePrefix="react-select"
                              options={subcategoryOptions}
                              value={subcategoryOptions.find(opt => opt.value === validation.values.subcategory) || null}
                              onChange={val => {
                                validation.setFieldValue("subcategory", val ? val.value : "")
                                validation.setFieldValue("jins", "")
                                if (val) dispatch(getVarieties(val.value))
                              }}
                              isDisabled={!validation.values.commodity}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select subcategory..."
                            />
                            {validation.touched.subcategory && validation.errors.subcategory && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.subcategory}</div>
                            )}
                          </div>
                        </Col>
                        <Col lg={4}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Variety / Jins <span className="req">*</span></label>
                            <Select
                              classNamePrefix="react-select"
                              options={jinsOptions}
                              value={jinsOptions.find(opt => opt.value === validation.values.jins) || null}
                              onChange={val => validation.setFieldValue("jins", val ? val.value : "")}
                              isDisabled={!validation.values.subcategory}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select variety..."
                            />
                            {validation.touched.jins && validation.errors.jins && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.jins}</div>
                            )}
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col lg={6}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Specification &amp; Rebate Schedule <span className="req">*</span></label>
                            <Select
                              classNamePrefix="react-select"
                              options={specificationrebatescheduleOptions}
                              value={specificationrebatescheduleOptions.find(opt => opt.value === validation.values.specificationrebateschedule) || null}
                              onChange={val => {
                                validation.setFieldValue("specificationrebateschedule", val ? val.value : "")
                                validation.setFieldValue("quality_rebate_schedule_id", "")
                                validation.setFieldValue("spec_file_path", "")
                                setUploadedSpecFile(null)
                              }}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select schedule..."
                            />
                            {validation.touched.specificationrebateschedule && validation.errors.specificationrebateschedule && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.specificationrebateschedule}</div>
                            )}
                          </div>
                        </Col>

                        {validation.values.specificationrebateschedule === "QualityAndRebateScheduleList" && (
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Select Quality Rebate Schedule <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={qualityRebateScheduleOptions}
                                value={qualityRebateScheduleOptions.find(opt => opt.value === validation.values.quality_rebate_schedule_id) || null}
                                onChange={val => validation.setFieldValue("quality_rebate_schedule_id", val ? val.value : "")}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select schedule..."
                              />
                            </div>
                          </Col>
                        )}

                        {validation.values.specificationrebateschedule === "manual" && (
                          <Col lg={6}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Upload Specification Document <span className="req">*</span></label>
                              <Input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => {
                                  const file = e.target.files[0]
                                  if (file) {
                                    setUploadedSpecFile(file)
                                    validation.setFieldValue("spec_file_path", file.name)
                                  }
                                }}
                              />
                              {uploadedSpecFile && (
                                <div className="text-success mt-1 font-size-12">
                                  <i className="mdi mdi-file-check-outline me-1"></i>{uploadedSpecFile.name}
                                </div>
                              )}
                            </div>
                          </Col>
                        )}
                      </Row>

                      <Row>
                        <Col lg={3}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Quantity <span className="req">*</span></label>
                            <Input
                              type="number"
                              name="quantity"
                              placeholder="Enter quantity"
                              value={validation.values.quantity}
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              onWheel={e => e.target.blur()}
                              invalid={validation.touched.quantity && !!validation.errors.quantity}
                            />
                            {validation.touched.quantity && validation.errors.quantity && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.quantity}</div>
                            )}
                          </div>
                        </Col>
                        <Col lg={3}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Quantity Unit <span className="req">*</span></label>
                            <Select
                              classNamePrefix="react-select"
                              options={priceperOptions}
                              value={priceperOptions.find(opt => opt.value === validation.values.quantity_unit) || null}
                              onChange={val => validation.setFieldValue("quantity_unit", val ? val.value : "")}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select unit..."
                            />
                            {validation.touched.quantity_unit && validation.errors.quantity_unit && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.quantity_unit}</div>
                            )}
                          </div>
                        </Col>
                        <Col lg={3}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Price <span className="req">*</span></label>
                            <InputGroup>
                              <Input
                                type="text"
                                name="price"
                                className="form-control"
                                value={validation.values.price}
                                onChange={validation.handleChange}
                                onBlur={validation.handleBlur}
                                placeholder="Enter price"
                              />
                            </InputGroup>
                            {validation.touched.price && validation.errors.price && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.price}</div>
                            )}
                          </div>
                        </Col>
                        <Col lg={3}>
                          <div className="form-group mb-4">
                            <label className="cnc-label">Price Unit</label>
                            <Select
                              classNamePrefix="react-select"
                              options={priceperOptions}
                              value={priceperOptions.find(opt => opt.value === validation.values.priceper) || null}
                              onChange={val => validation.setFieldValue("priceper", val ? val.value : "")}
                              menuPortalTarget={document.body}
                              menuPosition="fixed"
                              maxMenuHeight={300}
                              styles={SELECT_MENU_STYLES}
                              placeholder="Select unit..."
                            />
                          </div>
                        </Col>
                      </Row>

                      <Row>
                        <Col lg={4}>
                          <div className="form-group mb-2">
                            <label className="cnc-label">Quantity Tolerance (±%) <span className="req">*</span></label>
                            <Input
                              type="text"
                              name="quantity_tolerance"
                              placeholder="e.g. 5"
                              value={validation.values.quantity_tolerance}
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              invalid={validation.touched.quantity_tolerance && !!validation.errors.quantity_tolerance}
                            />
                            {validation.touched.quantity_tolerance && validation.errors.quantity_tolerance && (
                              <div className="text-danger mt-1 font-size-12">{validation.errors.quantity_tolerance}</div>
                            )}
                          </div>
                        </Col>
                      </Row>
                    </div>

                    {/* Additional commodity items */}
                    {commodityItems.slice(1).map((item, index) => (
                      <div key={item.id} className="cnc-commodity-card" style={{ borderLeftColor: "#0ab39c" }}>
                        <div className="cnc-commodity-card-header">
                          <div className="cnc-commodity-card-title" style={{ color: "#0ab39c" }}>
                            <i className="mdi mdi-package-variant-closed"></i>
                            Additional Commodity #{index + 2}
                          </div>
                          <button
                            type="button"
                            className="cnc-btn-remove"
                            onClick={() => handleRemoveCommodityItem(item.id)}
                          >
                            <i className="mdi mdi-trash-can-outline"></i> Remove
                          </button>
                        </div>

                        <Row>
                          <Col lg={4}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Commodity <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={commodityOptions}
                                value={commodityOptions.find(opt => opt.value === item.commodity) || null}
                                onChange={val => handleCommodityChange(item.id, val ? val.value : "")}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select commodity..."
                              />
                            </div>
                          </Col>
                          <Col lg={4}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Subcategory <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={item.subcategoryOptions}
                                value={item.subcategoryOptions.find(opt => opt.value === item.subcategory) || null}
                                onChange={val => handleSubcategoryChange(item.id, val ? val.value : "")}
                                isDisabled={!item.commodity}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select subcategory..."
                              />
                            </div>
                          </Col>
                          <Col lg={4}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Variety / Jins <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={item.varietyOptions}
                                value={item.varietyOptions.find(opt => opt.value === item.jins) || null}
                                onChange={val => handleCommodityItemChange(item.id, "jins", val ? val.value : "")}
                                isDisabled={!item.subcategory}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select variety..."
                              />
                            </div>
                          </Col>
                        </Row>

                        <Row>
                          <Col lg={12}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Specification / Rebate Schedule <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={specificationrebatescheduleOptions}
                                value={specificationrebatescheduleOptions.find(opt => opt.value === item.specificationrebateschedule) || null}
                                onChange={val => {
                                  handleCommodityItemChange(item.id, "specificationrebateschedule", val ? val.value : "")
                                  handleCommodityItemChange(item.id, "quality_rebate_schedule_id", "")
                                  handleCommodityItemChange(item.id, "spec_file_path", "")
                                  handleCommodityItemChange(item.id, "uploadedFile", null)
                                }}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select schedule..."
                              />
                            </div>
                          </Col>
                        </Row>

                        {item.specificationrebateschedule === "As is where is basis" && (
                          <div className="cnc-asis-badge">
                            <i className="mdi mdi-information-outline"></i>
                            Specification: As Is Where Is Basis
                          </div>
                        )}

                        {item.specificationrebateschedule === "QualityAndRebateScheduleList" && (
                          <Row>
                            <Col lg={6}>
                              <div className="form-group mb-4">
                                <label className="cnc-label">Select Schedule <span className="req">*</span></label>
                                <Select
                                  classNamePrefix="react-select"
                                  options={qualityRebateScheduleOptions}
                                  value={qualityRebateScheduleOptions.find(opt => opt.value === item.quality_rebate_schedule_id) || null}
                                  onChange={val => handleCommodityItemChange(item.id, "quality_rebate_schedule_id", val ? val.value : "")}
                                  menuPortalTarget={document.body}
                                  menuPosition="fixed"
                                  maxMenuHeight={300}
                                  styles={SELECT_MENU_STYLES}
                                  placeholder="Select schedule..."
                                />
                              </div>
                            </Col>
                          </Row>
                        )}

                        {item.specificationrebateschedule === "manual" && (
                          <Row>
                            <Col lg={6}>
                              <div className="form-group mb-4">
                                <label className="cnc-label">Upload Specification Document <span className="req">*</span></label>
                                <Input
                                  type="file"
                                  accept=".pdf,.doc,.docx"
                                  onChange={(e) => {
                                    const file = e.target.files[0]
                                    if (file) {
                                      handleCommodityItemChange(item.id, "uploadedFile", file)
                                      handleCommodityItemChange(item.id, "spec_file_path", file.name)
                                    }
                                  }}
                                />
                                {item.uploadedFile && (
                                  <div className="text-success mt-1 font-size-12">
                                    <i className="mdi mdi-file-check-outline me-1"></i>{item.uploadedFile.name}
                                  </div>
                                )}
                              </div>
                            </Col>
                          </Row>
                        )}

                        <Row>
                          <Col lg={3}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Quantity <span className="req">*</span></label>
                              <Input
                                type="text"
                                value={item.quantity}
                                onChange={e => handleCommodityItemChange(item.id, "quantity", e.target.value)}
                                placeholder="Enter quantity"
                              />
                            </div>
                          </Col>
                          <Col lg={3}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Quantity Unit <span className="req">*</span></label>
                              <Select
                                classNamePrefix="react-select"
                                options={priceperOptions}
                                value={priceperOptions.find(opt => opt.value === item.quantity_unit) || null}
                                onChange={val => handleCommodityItemChange(item.id, "quantity_unit", val ? val.value : "")}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select unit..."
                              />
                            </div>
                          </Col>
                          <Col lg={3}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Price <span className="req">*</span></label>
                              <Input
                                type="text"
                                value={item.price}
                                onChange={e => handleCommodityItemChange(item.id, "price", e.target.value)}
                                placeholder="Enter price"
                              />
                            </div>
                          </Col>
                          <Col lg={3}>
                            <div className="form-group mb-4">
                              <label className="cnc-label">Price Unit</label>
                              <Select
                                classNamePrefix="react-select"
                                options={priceperOptions}
                                value={priceperOptions.find(opt => opt.value === item.priceper) || null}
                                onChange={val => handleCommodityItemChange(item.id, "priceper", val ? val.value : "")}
                                menuPortalTarget={document.body}
                                menuPosition="fixed"
                                maxMenuHeight={300}
                                styles={SELECT_MENU_STYLES}
                                placeholder="Select unit..."
                              />
                            </div>
                          </Col>
                        </Row>
                        <Row>
                          <Col lg={4}>
                            <div className="form-group mb-2">
                              <label className="cnc-label">Quantity Tolerance (±%) <span className="req">*</span></label>
                              <Input
                                type="text"
                                value={item.quantity_tolerance}
                                onChange={e => handleCommodityItemChange(item.id, "quantity_tolerance", e.target.value)}
                                placeholder="e.g. 5"
                              />
                            </div>
                          </Col>
                        </Row>
                      </div>
                    ))}

                    {/* Add commodity button */}
                    <div className="mt-3">
                      <button
                        type="button"
                        className="cnc-btn-add-commodity"
                        onClick={handleAddCommodityItem}
                      >
                        <i className="mdi mdi-plus-circle-outline"></i>
                        Add Another Commodity
                      </button>
                    </div>

                    <div className="cnc-action-bar">
                      <button type="button" className="cnc-btn-back" onClick={() => handleBack(3)}>
                        <i className="mdi mdi-arrow-left"></i> Back
                      </button>
                      <button type="button" className="cnc-btn-continue" onClick={() => handleNext(5)}>
                        Continue <i className="mdi mdi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>

              {/* ══════════ SECTION 5: Logistic & Delivery ═══════ */}
              <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 5 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(5)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(5)}`}>
                      {getStepClass(5) === "completed" ? <i className="mdi mdi-check"></i> : 4}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 4</div>
                      <div className="cnc-accordion-title">Logistic &amp; Delivery</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(5) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(5) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className="mdi mdi-chevron-down cnc-chevron"></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 5}>
                  <div className="cnc-accordion-body">

                    {/* Origin & Destination */}
                    <div className="cnc-section-divider">
                      <div className="cnc-section-divider-icon"><i className="mdi mdi-map-marker-distance"></i></div>
                      <span className="cnc-section-divider-text">Origin &amp; Destination</span>
                      <div className="cnc-section-divider-line"></div>
                    </div>

                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <LocationSearchInput
                            label="Origin / Loading Location"
                            required
                            value={validation.values.design}
                            onChange={(value) => validation.setFieldValue("design", value)}
                            onLocationSelect={handleOriginLocationSelect}
                            placeholder="Search for origin location..."
                            error={validation.touched.design && validation.errors.design}
                          />
                          <button
                            type="button"
                            className="cnc-map-btn"
                            onClick={() => setShowOriginMapModal(true)}
                          >
                            <i className="mdi mdi-map-marker-radius"></i>
                            Pick on Map
                          </button>
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <LocationSearchInput
                            label="Destination / Unloading Location"
                            required
                            value={validation.values.destination}
                            onChange={(value) => validation.setFieldValue("destination", value)}
                            onLocationSelect={handleDestinationLocationSelect}
                            placeholder="Search for destination location..."
                            error={validation.touched.destination && validation.errors.destination}
                          />
                          <button
                            type="button"
                            className="cnc-map-btn"
                            onClick={() => setShowDestinationMapModal(true)}
                          >
                            <i className="mdi mdi-map-marker-radius"></i>
                            Pick on Map
                          </button>
                        </div>
                      </Col>
                    </Row>

                    {/* Delivery period */}
                    <div className="cnc-section-divider">
                      <div className="cnc-section-divider-icon"><i className="mdi mdi-calendar-range-outline"></i></div>
                      <span className="cnc-section-divider-text">Delivery Period</span>
                      <div className="cnc-section-divider-line"></div>
                    </div>

                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">From <span className="req">*</span></label>
                          <Input
                            type="date"
                            name="deliveryperiod_from"
                            className="form-control"
                            value={validation.values.deliveryperiod_from}
                            onChange={(e) => {
                              validation.handleChange(e)
                              const fromDate = new Date(e.target.value)
                              const toDate = new Date(validation.values.deliveryperiod_to)
                              if (e.target.value && validation.values.deliveryperiod_to && !isNaN(fromDate) && !isNaN(toDate)) {
                                setDeliveryPeriodDays(Math.ceil(Math.abs(toDate - fromDate) / (1000 * 60 * 60 * 24)))
                              } else {
                                setDeliveryPeriodDays(0)
                              }
                            }}
                            onBlur={validation.handleBlur}
                          />
                        </div>
                      </Col>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">To <span className="req">*</span></label>
                          <Input
                            type="date"
                            name="deliveryperiod_to"
                            className="form-control"
                            value={validation.values.deliveryperiod_to}
                            onChange={(e) => {
                              validation.handleChange(e)
                              const fromDate = new Date(validation.values.deliveryperiod_from)
                              const toDate = new Date(e.target.value)
                              if (validation.values.deliveryperiod_from && e.target.value && !isNaN(fromDate) && !isNaN(toDate)) {
                                setDeliveryPeriodDays(Math.ceil(Math.abs(toDate - fromDate) / (1000 * 60 * 60 * 24)))
                              } else {
                                setDeliveryPeriodDays(0)
                              }
                            }}
                            onBlur={validation.handleBlur}
                          />
                          {deliveryPeriodDays > 0 && (
                            <div className="cnc-days-badge mt-2">
                              <i className="mdi mdi-clock-outline"></i>
                              {deliveryPeriodDays} Days Duration
                            </div>
                          )}
                        </div>
                      </Col>
                    </Row>

                    {/* Incoterm, Delivery Basis, Final Qty/Quality */}
                    <div className="cnc-section-divider">
                      <div className="cnc-section-divider-icon"><i className="mdi mdi-file-document-outline"></i></div>
                      <span className="cnc-section-divider-text">Incoterm &amp; Delivery Terms</span>
                      <div className="cnc-section-divider-line"></div>
                    </div>

                    <Row>
                      <Col lg={4}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Incoterm <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={filteredIncotermOptions}
                            value={filteredIncotermOptions.find(opt => opt.value === validation.values.incoterm) || null}
                            onChange={val => {
                              validation.setFieldValue("incoterm", val ? val.value : "")
                              if (val && val.value === "FOR") {
                                validation.setFieldValue("deliverybasis", "Unloading")
                                validation.setFieldValue("finalquantityandquality", "Destination")
                              } else if (val && val.value === "Ex-Work") {
                                validation.setFieldValue("deliverybasis", "Loading")
                                validation.setFieldValue("finalquantityandquality", "Origin")
                              }
                            }}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select incoterm..."
                          />
                          {validation.touched.incoterm && validation.errors.incoterm && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.incoterm}</div>
                          )}
                        </div>
                      </Col>
                      <Col lg={4}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Delivery Basis <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={deliverybasisOptions}
                            value={deliverybasisOptions.find(opt => opt.value === validation.values.deliverybasis) || null}
                            onChange={val => validation.setFieldValue("deliverybasis", val ? val.value : "")}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select basis..."
                          />
                          {validation.touched.deliverybasis && validation.errors.deliverybasis && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.deliverybasis}</div>
                          )}
                        </div>
                      </Col>
                      <Col lg={4}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Place for Final Qty &amp; Quality <span className="req">*</span></label>
                          <Select
                            classNamePrefix="react-select"
                            options={finalquantityandqualityOptions}
                            value={finalquantityandqualityOptions.find(opt => opt.value === validation.values.finalquantityandquality) || null}
                            onChange={val => validation.setFieldValue("finalquantityandquality", val ? val.value : "")}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            maxMenuHeight={300}
                            styles={SELECT_MENU_STYLES}
                            placeholder="Select place..."
                          />
                          {validation.touched.finalquantityandquality && validation.errors.finalquantityandquality && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.finalquantityandquality}</div>
                          )}
                        </div>
                      </Col>
                    </Row>

                    <div className="cnc-action-bar">
                      <button type="button" className="cnc-btn-back" onClick={() => handleBack(4)}>
                        <i className="mdi mdi-arrow-left"></i> Back
                      </button>
                      <button type="button" className="cnc-btn-continue" onClick={() => handleNext(6)}>
                        Continue <i className="mdi mdi-arrow-right"></i>
                      </button>
                    </div>
                  </div>
                </Collapse>
              </div>

              {/* ══════════ SECTION 6: Financials ════════════════ */}
              <div className="cnc-accordion-item">
                <div
                  className={`cnc-accordion-header${accordionTab === 6 ? " is-open" : ""}`}
                  onClick={() => toggleAccordion(6)}
                >
                  <div className="cnc-accordion-left">
                    <div className={`cnc-step-badge ${getStepClass(6)}`}>
                      {getStepClass(6) === "completed" ? <i className="mdi mdi-check"></i> : 5}
                    </div>
                    <div className="cnc-accordion-title-wrap">
                      <div className="cnc-accordion-step-label">Step 5</div>
                      <div className="cnc-accordion-title">Financials &amp; Terms</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    {getStepClass(6) === "completed" && (
                      <span className="cnc-status-chip completed"><i className="mdi mdi-check-circle"></i> Complete</span>
                    )}
                    {getStepClass(6) === "error" && (
                      <span className="cnc-status-chip error"><i className="mdi mdi-alert-circle"></i> Incomplete</span>
                    )}
                    <i className="mdi mdi-chevron-down cnc-chevron"></i>
                  </div>
                </div>
                <Collapse isOpen={accordionTab === 6}>
                  <div className="cnc-accordion-body">
                    <Row>
                      <Col lg={6}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Payment Term <span className="req">*</span></label>
                          <Input
                            type="text"
                            name="payment_term"
                            placeholder="e.g. 100% payment before delivery"
                            value={validation.values.payment_term}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            invalid={validation.touched.payment_term && !!validation.errors.payment_term}
                          />
                          {validation.touched.payment_term && validation.errors.payment_term && (
                            <div className="text-danger mt-1 font-size-12">{validation.errors.payment_term}</div>
                          )}
                        </div>
                      </Col>
                    </Row>
                    <Row>
                      <Col lg={12}>
                        <div className="form-group mb-4">
                          <label className="cnc-label">Other Terms &amp; Conditions</label>
                          <Input
                            type="text"
                            name="terms"
                            className="form-control"
                            placeholder="Free Time, Demurrage or any other T&C..."
                            value={validation.values.terms}
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                          />
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Collapse>
              </div>

              {/* ── Bottom Bar ──────────────────────────────────── */}
              <div className="cnc-bottom-bar">
                <button
                  type="button"
                  className="cnc-btn-back"
                  onClick={() => handleBack(5)}
                >
                  <i className="mdi mdi-arrow-left"></i> Back
                </button>
                <button
                  type="button"
                  className="cnc-btn-preview"
                  onClick={() => setShowPreview(true)}
                  disabled={!isFormValid()}
                >
                  <i className="mdi mdi-eye-outline"></i>
                  Preview &amp; Submit
                </button>
              </div>

            </Form>

            {/* ════════════════════════════════════════════════════
                PREVIEW MODAL
            ════════════════════════════════════════════════════ */}
            {showPreview && (
              <div
                className="cnc-preview-modal-overlay"
                onClick={() => setShowPreview(false)}
              >
                <div
                  className="cnc-preview-modal"
                  onClick={e => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="cnc-preview-header">
                    <div className="cnc-preview-header-title">
                      <div className="cnc-preview-header-icon">
                        <i className="mdi mdi-file-document-edit-outline"></i>
                      </div>
                      <div>
                        <h5>Contract Preview</h5>
                        <p>Review all details before submitting</p>
                      </div>
                    </div>
                    <button className="cnc-preview-close" onClick={() => setShowPreview(false)}>
                      <i className="mdi mdi-close"></i>
                    </button>
                  </div>

                  {/* Body */}
                  <div className="cnc-preview-body">
                    <SimpleBar style={{ maxHeight: "calc(90vh - 160px)" }}>
                      <div className="p-4">
                        <div className="cnc-preview-doc">
                          {/* Doc Header */}
                          <div className="cnc-preview-doc-header">
                            <h3>Contract Agreement</h3>
                            <p>Document Preview — Not Final</p>
                          </div>

                          {/* Entity */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-office-building-outline"></i>
                              Entity Information
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Selected Entity</td>
                                  <td>{entityOptions.find(e => e.value === validation.values.addEntity)?.label || "N/A"}</td>
                                </tr>
                                {activeTab === "1" && (
                                  <tr>
                                    <td>You are Broker for</td>
                                    <td>{validation.values.yourarebrokerfor || "N/A"}</td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>

                          {/* Transport */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-truck-outline"></i>
                              Transport Information
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Transportation By</td>
                                  <td>{validation.values.transportationby || "N/A"}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Parties */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-account-group-outline"></i>
                              Parties Information
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Seller</td>
                                  <td>{partyOptions.find(p => p.value === validation.values.seller)?.label || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Seller Representative</td>
                                  <td>{sellerRepresentatives.find(r => r.id === parseInt(validation.values.sellerrepresenatative))?.name || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Buyer</td>
                                  <td>{partyOptions.find(p => p.value === validation.values.buyer)?.label || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Buyer Representative</td>
                                  <td>{buyerRepresentatives.find(r => r.id === parseInt(validation.values.buyerrepresenatative))?.name || "N/A"}</td>
                                </tr>
                                {activeTab === "1" && (
                                  <>
                                    <tr>
                                      <td>Seller&rsquo;s Broker</td>
                                      <td>{sellerBrokerOptions.find(b => b.value === validation.values.sellerbrokery)?.label || "N/A"}</td>
                                    </tr>
                                    <tr>
                                      <td>Seller Broker Representative</td>
                                      <td>{sellerBrokerRepresentatives.find(r => r.id === parseInt(validation.values.sellerbrokerrepresenatative))?.name || "N/A"}</td>
                                    </tr>
                                    <tr>
                                      <td>Buyer&rsquo;s Broker</td>
                                      <td>{buyerBrokerOptions.find(b => b.value === validation.values.buyerbroker)?.label || "N/A"}</td>
                                    </tr>
                                    <tr>
                                      <td>Buyer Broker Representative</td>
                                      <td>{buyerBrokerRepresentatives.find(r => r.id === parseInt(validation.values.buyerbrokerrepresenatative))?.name || "N/A"}</td>
                                    </tr>
                                    <tr>
                                      <td>Seller Brokerage</td>
                                      <td>{validation.values.seller_brokerage_amount || "N/A"} {validation.values.seller_brokerage_amount_unit || ""}</td>
                                    </tr>
                                    <tr>
                                      <td>Buyer Brokerage</td>
                                      <td>{validation.values.buyer_brokerage_amount || "N/A"} {validation.values.buyer_brokerage_amount_unit || ""}</td>
                                    </tr>
                                  </>
                                )}
                              </tbody>
                            </table>
                          </div>

                          {/* Commodity */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-package-variant-closed"></i>
                              Primary Commodity
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Commodity</td>
                                  <td>{commodityOptions.find(c => c.value === validation.values.commodity)?.label || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Subcategory</td>
                                  <td>{mainFormSubcategoryOptions.find(s => s.value === validation.values.subcategory)?.label || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Variety / Jins</td>
                                  <td>{mainFormJinsOptions.find(j => j.value === validation.values.jins)?.label || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Specification</td>
                                  <td>{validation.values.specificationrebateschedule || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Quantity</td>
                                  <td>{validation.values.quantity || "N/A"} {validation.values.quantity_unit || ""}</td>
                                </tr>
                                <tr>
                                  <td>Tolerance</td>
                                  <td>{validation.values.quantity_tolerance || "N/A"}%</td>
                                </tr>
                                <tr>
                                  <td>Price</td>
                                  <td>₹ {validation.values.price || "N/A"} per {validation.values.priceper || ""}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Additional commodity items */}
                          {commodityItems.length > 1 && commodityItems.slice(1).map((item, index) => (
                            <div key={item.id} className="cnc-preview-section">
                              <div className="cnc-preview-section-title" style={{ background: "linear-gradient(135deg, #6c757d, #868e96)" }}>
                                <i className="mdi mdi-package-variant-closed"></i>
                                Additional Commodity #{index + 2}
                              </div>
                              <table className="cnc-preview-table">
                                <tbody>
                                  <tr>
                                    <td>Commodity</td>
                                    <td>{commodityOptions.find(c => c.value === item.commodity)?.label || "N/A"}</td>
                                  </tr>
                                  <tr>
                                    <td>Subcategory</td>
                                    <td>{item.subcategoryOptions.find(s => s.value === item.subcategory)?.label || "N/A"}</td>
                                  </tr>
                                  <tr>
                                    <td>Variety</td>
                                    <td>{item.varietyOptions.find(v => v.value === item.jins)?.label || "N/A"}</td>
                                  </tr>
                                  <tr>
                                    <td>Quantity</td>
                                    <td>{item.quantity || "N/A"} {item.quantity_unit || ""}</td>
                                  </tr>
                                  <tr>
                                    <td>Price</td>
                                    <td>₹ {item.price || "N/A"} per {item.priceper || ""}</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          ))}

                          {/* Logistic & Delivery */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-map-marker-distance"></i>
                              Logistic &amp; Delivery
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Incoterm</td>
                                  <td>{validation.values.incoterm || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Origin</td>
                                  <td>{validation.values.design || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Destination</td>
                                  <td>{validation.values.destination || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Delivery Period</td>
                                  <td>{validation.values.deliveryperiod_from || "N/A"} to {validation.values.deliveryperiod_to || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Delivery Basis</td>
                                  <td>{validation.values.deliverybasis || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Final Quality Place</td>
                                  <td>{validation.values.finalquantityandquality || "N/A"}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Payment Terms */}
                          <div className="cnc-preview-section">
                            <div className="cnc-preview-section-title">
                              <i className="mdi mdi-currency-inr"></i>
                              Payment Terms
                            </div>
                            <table className="cnc-preview-table">
                              <tbody>
                                <tr>
                                  <td>Payment Term</td>
                                  <td>{validation.values.payment_term || "N/A"}</td>
                                </tr>
                                <tr>
                                  <td>Other Terms</td>
                                  <td>{validation.values.terms || "N/A"}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </SimpleBar>
                  </div>

                  {/* Footer */}
                  <div className="cnc-preview-footer">
                    <div
                      className="cnc-terms-check"
                      onClick={(e) => {
                        if (e.target.tagName === "A") return
                        setAcceptedTerms(!acceptedTerms)
                      }}
                    >
                      <input
                        type="checkbox"
                        id="termsCheckbox"
                        checked={acceptedTerms}
                        readOnly
                        style={{ pointerEvents: "none" }}
                      />
                      <label htmlFor="termsCheckbox">
                        I accept the{" "}
                        <a href="#" onClick={e => e.preventDefault()}>Terms &amp; Conditions</a>
                      </label>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="cnc-btn-cancel"
                        onClick={() => setShowPreview(false)}
                        disabled={loading}
                      >
                        <i className="mdi mdi-close"></i> Close
                      </button>
                      <button
                        type="button"
                        className="cnc-btn-submit"
                        onClick={() => {
                          if (acceptedTerms) {
                            validation.handleSubmit()
                          } else {
                            alert("Please accept Terms & Conditions")
                          }
                        }}
                        disabled={!acceptedTerms || loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <i className="mdi mdi-check-circle-outline"></i>
                            Submit Contract
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

      </Container>

      {/* Map Modals */}
      <MapPickerModal
        isOpen={showOriginMapModal}
        toggle={() => setShowOriginMapModal(false)}
        onLocationSelect={handleOriginMapSelect}
        initialPosition={
          originLocation
            ? { lat: originLocation.latitude, lng: originLocation.longitude }
            : { lat: 20.5937, lng: 78.9629 }
        }
        title="Select Origin / Loading Location"
      />
      <MapPickerModal
        isOpen={showDestinationMapModal}
        toggle={() => setShowDestinationMapModal(false)}
        onLocationSelect={handleDestinationMapSelect}
        initialPosition={
          destinationLocation
            ? { lat: destinationLocation.latitude, lng: destinationLocation.longitude }
            : { lat: 20.5937, lng: 78.9629 }
        }
        title="Select Destination / Unloading Location"
      />

      {/* Validation Errors Modal */}
      <Modal isOpen={showValidationModal} toggle={() => setShowValidationModal(false)} size="lg" centered>
        <ModalHeader toggle={() => setShowValidationModal(false)} className="bg-danger text-white">
          <i className="mdi mdi-alert-circle me-2"></i>
          Prerequisites Required
        </ModalHeader>
        <ModalBody className="p-4">
          <div className="alert alert-warning border-0 mb-4" role="alert">
            <div className="d-flex align-items-center">
              <i className="mdi mdi-information-outline font-size-20 me-2"></i>
              <div>
                <strong>Before creating a contract, please ensure the following:</strong>
              </div>
            </div>
          </div>
          {validationErrors.map((error, index) => (
            <div key={index} className="card border-start border-danger border-3 mb-3 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex align-items-start">
                  <div className="flex-shrink-0 me-3">
                    <div className="avatar-sm rounded-circle bg-danger bg-soft d-flex align-items-center justify-content-center">
                      <i className={`${error.icon} text-danger font-size-20`}></i>
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-2 text-danger">{error.title}</h6>
                    <p className="text-muted mb-3">{error.message}</p>
                    {error.actionLink && (
                      <Link
                        to={error.actionLink}
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setShowValidationModal(false)}
                      >
                        <i className="mdi mdi-arrow-right me-1"></i>
                        {error.action}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div className="alert alert-info border-0 mt-4 mb-0" role="alert">
            <div className="d-flex align-items-center">
              <i className="mdi mdi-lightbulb-outline font-size-18 me-2"></i>
              <small><strong>Tip:</strong> Complete all prerequisites to unlock contract creation features.</small>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowValidationModal(false)}>Close</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

export default withRouter(CreateNewContract)
