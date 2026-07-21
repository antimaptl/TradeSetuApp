/**
 * AmendContractModal
 * ------------------
 * Handles the full amendment flow:
 *  1. On open → dispatches checkContractLoading to see if loadings exist
 *  2. No-loading mode  → all contract fields editable + full commodity CRUD
 *  3. Loading-exists   → only delivery/payment/commodity editable; commodity
 *                        quantity can be updated, new ones added; only
 *                        unloaded ones can be removed
 */
import React, { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Row, Col, Label, Input, Button, Spinner, Badge,
  Nav, NavItem, NavLink, TabContent, TabPane,
} from "reactstrap"
import Select from "react-select"
import classnames from "classnames"
import Swal from "sweetalert2"
import LocationSearchInput from "components/Common/LocationSearchInput"

import {
  checkAmendContractLoading,
  amendContract,
} from "store/Contract/amendContract/actions"
import {
  getAllParties,
  getAllEntities,
  getCategories,
  getSubcategories,
  getVarieties,
  getUsersByEntityIds,
  getAllQualityRebateSchedules,
} from "store/actions"

/* ── helpers ── */
const SEL = {
  menuPortal: b => ({ ...b, zIndex: 99999 }),
  menu:       b => ({ ...b, zIndex: 99999, backgroundColor: "#fff", boxShadow: "0 4px 16px rgba(0,0,0,0.15)", border: "1px solid #e2e8f0" }),
  menuList:   b => ({ ...b, maxHeight: 200, backgroundColor: "#fff", padding: "4px 0" }),
  option:     (b, s) => ({ ...b, backgroundColor: s.isSelected ? "#f1b44c" : s.isFocused ? "#fff8ec" : "#fff", color: s.isSelected ? "#fff" : "#495057", cursor: "pointer" }),
  control:    b => ({ ...b, minHeight: 36, fontSize: 13, backgroundColor: "#fff" }),
  singleValue: b => ({ ...b, color: "#495057" }),
}
// Spread onto every <Select> to portal the dropdown to document.body,
// escaping any overflow:hidden / z-index stacking context in the modal.
const SEL_PROPS = {
  styles:           SEL,
  menuPortalTarget: typeof document !== "undefined" ? document.body : null,
  menuPosition:     "fixed",
}

const INCOTERM_OPTS = [
  { value: "Ex-Work", label: "Ex-Work" },
  { value: "FCA",     label: "FCA" },
  { value: "CPT",     label: "CPT" },
  { value: "CIP",     label: "CIP" },
  { value: "FOR",     label: "FOR" },
  { value: "EXW",     label: "EXW" },
]
const TRANSPORT_OPTS = [
  { value: "truck",    label: "Truck" },
  { value: "railway",  label: "Railway" },
]
const BROKER_FOR_OPTS = [
  { value: "Seller", label: "Seller" },
  { value: "Buyer",  label: "Buyer" },
  { value: "Both",   label: "Both" },
]
const DELIVERY_BASIS_OPTS = [
  { value: "Loading",   label: "Loading" },
  { value: "Unloading", label: "Unloading" },
]
const QTY_FINAL_OPTS = [
  { value: "Origin",      label: "Origin" },
  { value: "Destination", label: "Destination" },
]
const PAYMENT_TERM_OPTS = [
  { value: "Advance payment", label: "Advance payment" },
  { value: "Against delivery", label: "Against delivery" },
  { value: "LC",               label: "Letter of Credit" },
  { value: "Credit",           label: "Credit" },
]
const PAYMENT_RESP_OPTS = [
  { value: "Buyer",  label: "Buyer" },
  { value: "Seller", label: "Seller" },
]
const UNIT_OPTS = [
  { value: "Kilo Gram",  label: "Kilo Gram" },
  { value: "Quintal",    label: "Quintal" },
  { value: "Metric Ton", label: "Metric Ton" },
  { value: "Litre",      label: "Litre" },
]
const BROKERAGE_UNIT_OPTS = [
  { value: "kg",         label: "Per KG" },
  { value: "quintal",    label: "Per Quintal" },
  { value: "ton",        label: "Per Ton" },
  { value: "percentage", label: "Percentage (%)" },
  { value: "fixed",      label: "Fixed Amount" },
]

const SPEC_REBATE_OPTS = [
  { value: "As is where is basis",    label: "As is where is basis" },
  { value: "QualityAndRebateScheduleList", label: "Select from added specification and rebate schedule list" },
  { value: "manual",                  label: "Browse and upload the document" },
]

// eslint-disable-next-line eqeqeq
const opt = (arr, v) => (v === "" || v == null) ? null : arr.find(o => o.value == v) || null
const emptyNewCommodity = () => ({
  _key: Date.now() + Math.random(),
  commodity_id: "",
  commodity_subcategory_id: "",
  commodity_variety_id: "",
  specificationrebateschedule: "",
  quality_rebate_schedule_id: "",
  price: "",
  price_unit: "",
  quantity: "",
  quantity_unit: "",
  quantity_tolerance: "",
  subcategoryOptions: [],
  varietyOptions: [],
})

/* ═══════════════════════════════════════════════════════════════ */
const AmendContractModal = ({ isOpen, contract, onClose, onSuccess }) => {
  const dispatch = useDispatch()

  /* ── Redux ── */
  const {
    loadingCheckLoading,
    loadingCheckData,
    loadingCheckError,
    amendLoading,
    amendSuccess,
    amendedContract,
    error: amendError,
  } = useSelector(s => s.AmendContract)

  const { parties }     = useSelector(s => s.AllParties)
  const { entities }    = useSelector(s => s.AllEntities)
  const { categories, subcategories, varieties } = useSelector(s => s.QualityRebate)
  const { schedules }   = useSelector(s => s.AllQualityRebateSchedules)
  const {
    sellerRepresentatives,
    buyerRepresentatives,
    sellerBrokerRepresentatives,
    buyerBrokerRepresentatives,
  } = useSelector(s => s.CreateNewContract)

  const authUser = useMemo(() => JSON.parse(localStorage.getItem("authUser") || "{}"), [])

  /* ── Derived: has loading? ── */
  const hasLoading = loadingCheckData != null && loadingCheckData.total_loadings > 0

  /* ── tab state (for no-loading mode sections) ── */
  const [activeTab, setActiveTab] = useState("contract")

  /* ── Option states ── */
  const [partyOptions,          setPartyOptions]          = useState([])
  const [entityOptions,         setEntityOptions]          = useState([])
  const [commodityOptions,      setCommodityOptions]      = useState([])
  const [sellerRepOpts,         setSellerRepOpts]         = useState([])
  const [buyerRepOpts,          setBuyerRepOpts]          = useState([])
  const [sellerBrokerOpts,      setSellerBrokerOpts]      = useState([])
  const [buyerBrokerOpts,       setBuyerBrokerOpts]       = useState([])
  const [sellerBrokerRepOpts,   setSellerBrokerRepOpts]   = useState([])
  const [buyerBrokerRepOpts,    setBuyerBrokerRepOpts]    = useState([])
  const [qualityRebateScheduleOptions, setQualityRebateScheduleOptions] = useState([])

  /* ── contractChanges form ── */
  const [form, setForm] = useState({})

  /* ── Commodity changes ── */
  // Existing commodity rows: { id, commodity_name, quantity, quantity_unit, price, price_unit, _loadedQty, _action: 'keep'|'remove', _newQty, _newPrice, _newPriceUnit }
  const [existingCommodities, setExistingCommodities] = useState([])
  // New commodities to add
  const [newCommodities, setNewCommodities] = useState([])
  // Track which commodity is fetching subcategories
  const [fetchingSubcatFor, setFetchingSubcatFor] = useState(null)
  const [fetchingVarietyFor, setFetchingVarietyFor] = useState(null)

  /* ═══ Init on open ═══ */
  useEffect(() => {
    if (!isOpen || !contract) return

    // Clear any stale loading check data first (mirrors CancelContract pattern)
    dispatch({ type: 'CLEAR_AMEND_STATE' })

    // Check loading status
    dispatch(checkAmendContractLoading(contract.id))

    // Fetch dropdown data
    dispatch(getAllParties())
    dispatch(getAllEntities())
    dispatch(getAllQualityRebateSchedules())

    // Pre-fill contractChanges from contract
    setForm({
      broker_for:                    contract.broker_for || "",
      transportation_by:             contract.transportation_by ? contract.transportation_by.toLowerCase() : "",
      incoterm:                      contract.incoterm || "",
      origin:                        contract.origin || "",
      origin_latitude:               contract.origin_latitude || "",
      origin_longitude:              contract.origin_longitude || "",
      destination:                   contract.destination || "",
      destination_latitude:          contract.destination_latitude || "",
      destination_longitude:         contract.destination_longitude || "",
      delivery_period_from:          contract.delivery_period_from ? contract.delivery_period_from.slice(0,10) : "",
      delivery_period_to:            contract.delivery_period_to   ? contract.delivery_period_to.slice(0,10)   : "",
      delivery_basis:                contract.delivery_basis || "",
      quantity_quality_final_at:     contract.quantity_quality_final_at || "",
      payment_term:                  contract.payment_term || "",
      others_terms:                  contract.others_terms || "",
      entity_id:                     contract.entity_id || "",
      seller_representative_id:      contract.seller_representative_id || contract.seller_representative || "",
      seller_broker_id:              contract.seller_broker_id || "", // will be patched by name-lookup effect when parties load
      seller_broker_representative_id: contract.seller_broker_representative_id || contract.seller_broker_representative || "",
      seller_brokerage_amount:       contract.seller_brokerage_amount || "",
      seller_brokerage_amount_unit:  contract.seller_brokerage_amount_unit || "",
      buyer_representative_id:       contract.buyer_representative_id || contract.buyer_representative || "",
      buyer_broker_id:               contract.buyer_broker_id || "", // will be patched by name-lookup effect when parties load
      buyer_broker_representative_id: contract.buyer_broker_representative_id || contract.buyer_broker_representative || "",
      buyer_brokerage_amount:        contract.buyer_brokerage_amount || "",
      buyer_brokerage_amount_unit:   contract.buyer_brokerage_amount_unit || "",
    })

    // Pre-fill existing commodities
    const cmds = contract.commodityDetails || contract.commodity_details || []
    setExistingCommodities(cmds.map(cd => ({
      id: cd.id,
      commodity_id:             cd.commodity_id || cd.commodity_category_id || null,
      commodity_name:           cd.commodity_name,
      commodity_subcategory_name: cd.commodity_subcategory_name,
      commodity_variety_name:   cd.commodity_variety_name,
      quantity:                 cd.quantity || "",
      quantity_unit:            cd.quantity_unit || "",
      price:                    cd.price || "",
      price_unit:               cd.price_unit || "",
      quantity_tolerance:       cd.quantity_tolerance || "",
      _loadedQty: parseFloat(cd.loaded_quantity || cd.loaded_qty || 0),
      _action: "keep",
      _newQty: cd.quantity || "",
      _newPrice: cd.price || "",
      _newPriceUnit: cd.price_unit || "",
    })))
    setNewCommodities([])
    setActiveTab("contract")
  }, [isOpen, contract?.id])

  /* ═══ Auto-switch tab once loading check completes ═══ */
  // When loading exists, "contract" tab is hidden — switch to "delivery" so the form isn't blank
  useEffect(() => {
    if (loadingCheckData != null && loadingCheckData.total_loadings > 0) {
      setActiveTab("delivery")
    }
  }, [loadingCheckData])

  /* ═══ Patch _loadedQty on existing commodities from loadingCheckData ═══ */
  useEffect(() => {
    if (!loadingCheckData?.loadings?.length) return
    // Aggregate total loaded_quantity per commodity_category_id across all loadings
    const loadedMap = {}
    loadingCheckData.loadings.forEach(loading => {
      ;(loading.loadingCommodityDetails || []).forEach(lcd => {
        const catId = lcd.commodity_category_id
        if (catId != null) {
          loadedMap[catId] = (loadedMap[catId] || 0) + parseFloat(lcd.loaded_quantity || 0)
        }
      })
    })
    // Patch each existing commodity row with its aggregated loaded qty
    setExistingCommodities(prev => prev.map(ec => ({
      ...ec,
      _loadedQty: ec.commodity_id != null
        ? (loadedMap[ec.commodity_id] || 0)
        : ec._loadedQty,
    })))
  }, [loadingCheckData])

  /* ═══ Load commodities from the seller's company (mirrors CreateNewContract) ═══ */
  useEffect(() => {
    if (!parties?.length || !contract) return
    // contract.seller_id is the entity_id of the seller party
    // contract.seller_name is the display name — use either to find the party
    const sellerParty =
      parties.find(p => p.entity_id === contract.seller_id) ||
      parties.find(p => p.party_name === contract.seller_name)
    if (sellerParty?.company_id) {
      dispatch(getCategories(sellerParty.company_id))
    } else if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [parties, contract?.seller_id, contract?.seller_name])

  /* ═══ Populate dropdown options ═══ */
  useEffect(() => {
    if (!isOpen || !parties) return
    const base = (parties || [])
      .filter(p => p.status === "active")
      .map(p => ({ value: p.entity_id, label: p.party_name }))
    setPartyOptions(base)

    // Build broker opts = base parties + inject contract broker if not already present
    const sellerBrokerId = contract?.seller_broker_id ?? contract?.seller_broker
    const buyerBrokerId  = contract?.buyer_broker_id  ?? contract?.buyer_broker

    const sellerOpts = sellerBrokerId && contract?.seller_broker_name && !base.some(o => o.value == sellerBrokerId)
      ? [...base, { value: sellerBrokerId, label: contract.seller_broker_name }]
      : base
    const buyerOpts = buyerBrokerId && contract?.buyer_broker_name && !base.some(o => o.value == buyerBrokerId)
      ? [...base, { value: buyerBrokerId, label: contract.buyer_broker_name }]
      : base

    setSellerBrokerOpts(sellerOpts)
    setBuyerBrokerOpts(buyerOpts)
  }, [isOpen, parties, contract?.seller_broker_id, contract?.seller_broker, contract?.seller_broker_name,
      contract?.buyer_broker_id, contract?.buyer_broker, contract?.buyer_broker_name])

  useEffect(() => {
    if (!entities || !authUser.company_id) return
    const opts = entities
      .filter(e => e.company_id === authUser.company_id)
      .map(e => ({ value: e.id, label: e.entity_name }))
    setEntityOptions(opts)
  }, [entities])

  useEffect(() => {
    if (categories?.length) {
      setCommodityOptions(categories.map(c => ({ value: c.id, label: c.category_name || c.commodity_name })))
    }
  }, [categories])

  useEffect(() => {
    if (schedules?.length && authUser.company_id) {
      const filtered = schedules.filter(s => s.company_id === authUser.company_id)
      setQualityRebateScheduleOptions(filtered.map(s => ({ value: s.id, label: s.schedule_name || `Schedule ${s.id}` })))
    } else {
      setQualityRebateScheduleOptions([])
    }
  }, [schedules, authUser.company_id])

  // Representatives — merged into a single effect to avoid 4 separate re-renders
  useEffect(() => {
    const toOpts = arr => (arr || []).map(u => ({ value: u.id, label: u.name || u.email }))
    setSellerRepOpts(toOpts(sellerRepresentatives))
    setBuyerRepOpts(toOpts(buyerRepresentatives))
    setSellerBrokerRepOpts(toOpts(sellerBrokerRepresentatives))
    setBuyerBrokerRepOpts(toOpts(buyerBrokerRepresentatives))
  }, [sellerRepresentatives, buyerRepresentatives, sellerBrokerRepresentatives, buyerBrokerRepresentatives])

  /* Coerce rep/broker IDs to the correct type once options are available.
     If contract only has a name (no ID), find the user by name from the fetched list. */
  useEffect(() => {
    if (!sellerRepresentatives?.length) return
    setForm(prev => {
      if (prev.seller_representative_id !== "" && prev.seller_representative_id != null) {
        return { ...prev, seller_representative_id: Number(prev.seller_representative_id) || prev.seller_representative_id }
      }
      // No ID stored — look up by name
      const match = sellerRepresentatives.find(u => u.name === contract?.seller_representative_name)
      return match ? { ...prev, seller_representative_id: match.id } : prev
    })
  }, [sellerRepresentatives])

  useEffect(() => {
    if (!buyerRepresentatives?.length) return
    setForm(prev => {
      if (prev.buyer_representative_id !== "" && prev.buyer_representative_id != null) {
        return { ...prev, buyer_representative_id: Number(prev.buyer_representative_id) || prev.buyer_representative_id }
      }
      const match = buyerRepresentatives.find(u => u.name === contract?.buyer_representative_name)
      return match ? { ...prev, buyer_representative_id: match.id } : prev
    })
  }, [buyerRepresentatives])

  useEffect(() => {
    if (!sellerBrokerRepresentatives?.length) return
    setForm(prev => {
      if (prev.seller_broker_representative_id !== "" && prev.seller_broker_representative_id != null) {
        return { ...prev, seller_broker_representative_id: Number(prev.seller_broker_representative_id) || prev.seller_broker_representative_id }
      }
      const match = sellerBrokerRepresentatives.find(u => u.name === contract?.seller_broker_representative_name)
      return match ? { ...prev, seller_broker_representative_id: match.id } : prev
    })
  }, [sellerBrokerRepresentatives])

  useEffect(() => {
    if (!buyerBrokerRepresentatives?.length) return
    setForm(prev => {
      if (prev.buyer_broker_representative_id !== "" && prev.buyer_broker_representative_id != null) {
        return { ...prev, buyer_broker_representative_id: Number(prev.buyer_broker_representative_id) || prev.buyer_broker_representative_id }
      }
      const match = buyerBrokerRepresentatives.find(u => u.name === contract?.buyer_broker_representative_name)
      return match ? { ...prev, buyer_broker_representative_id: match.id } : prev
    })
  }, [buyerBrokerRepresentatives])

  /* Coerce broker party IDs once partyOptions arrive */
  useEffect(() => {
    if (!partyOptions?.length) return
    setForm(prev => ({
      ...prev,
      seller_broker_id: prev.seller_broker_id !== ""
        ? Number(prev.seller_broker_id) || prev.seller_broker_id
        : prev.seller_broker_id,
      buyer_broker_id: prev.buyer_broker_id !== ""
        ? Number(prev.buyer_broker_id) || prev.buyer_broker_id
        : prev.buyer_broker_id,
    }))
  }, [partyOptions])

  // Fetch seller reps — use party.entity_id (same as CreateNewContract handleSellerChange)
  useEffect(() => {
    if (!isOpen || !contract || !parties?.length) return
    const sellerParty = parties.find(p => p.party_name === contract.seller_name || p.entity_id === contract.seller_id)
    if (sellerParty?.entity_id) {
      dispatch(getUsersByEntityIds(sellerParty.entity_id, "sellerRepresentatives"))
    }
  }, [isOpen, contract?.seller_name, contract?.seller_id, parties])

  useEffect(() => {
    if (!isOpen || !contract || !parties?.length) return
    const buyerParty = parties.find(p => p.party_name === contract.buyer_name || p.entity_id === contract.buyer_id)
    if (buyerParty?.entity_id) {
      dispatch(getUsersByEntityIds(buyerParty.entity_id, "buyerRepresentatives"))
    }
  }, [isOpen, contract?.buyer_name, contract?.buyer_id, parties])

  // Seller broker: set form value and fetch reps — broker may be from a different company
  useEffect(() => {
    if (!isOpen || !contract) return
    const rawId = contract.seller_broker_id ?? contract.seller_broker
    if (!rawId) return
    setForm(prev => (prev.seller_broker_id === "" || prev.seller_broker_id == null)
      ? { ...prev, seller_broker_id: rawId }
      : prev
    )
    dispatch(getUsersByEntityIds(rawId, "sellerBrokerRepresentatives"))
  }, [isOpen, contract?.seller_broker_id, contract?.seller_broker])

  // Buyer broker: same pattern
  useEffect(() => {
    if (!isOpen || !contract) return
    const rawId = contract.buyer_broker_id ?? contract.buyer_broker
    if (!rawId) return
    setForm(prev => (prev.buyer_broker_id === "" || prev.buyer_broker_id == null)
      ? { ...prev, buyer_broker_id: rawId }
      : prev
    )
    dispatch(getUsersByEntityIds(rawId, "buyerBrokerRepresentatives"))
  }, [isOpen, contract?.buyer_broker_id, contract?.buyer_broker])

  // Subcategory fetch for new commodities — fetchingSubcatFor/fetchingVarietyFor added to deps to prevent stale closure
  useEffect(() => {
    if (subcategories?.length && fetchingSubcatFor !== null) {
      setNewCommodities(prev => prev.map(nc =>
        nc._key === fetchingSubcatFor
          ? { ...nc, subcategoryOptions: subcategories.map(s => ({ value: s.id, label: s.subcategory_name })), commodity_subcategory_id: "", commodity_variety_id: "", varietyOptions: [] }
          : nc
      ))
    }
  }, [subcategories, fetchingSubcatFor])

  useEffect(() => {
    if (varieties?.length && fetchingVarietyFor !== null) {
      setNewCommodities(prev => prev.map(nc =>
        nc._key === fetchingVarietyFor
          ? { ...nc, varietyOptions: varieties.map(v => ({ value: v.id, label: v.variety_name })), commodity_variety_id: "" }
          : nc
      ))
    }
  }, [varieties, fetchingVarietyFor])

  /* ═══ Amendment success/error ═══ */
  useEffect(() => {
    if (amendSuccess && amendedContract) {
      Swal.fire({ icon: "success", title: "Amendment Submitted!", text: "Contract amendment has been submitted successfully.", confirmButtonColor: "#556ee6", timer: 3000, timerProgressBar: true })
      onSuccess && onSuccess()
      onClose()
    }
  }, [amendSuccess, amendedContract])

  useEffect(() => {
    if (amendError && !amendLoading) {
      Swal.fire({ icon: "error", title: "Error!", text: amendError || "Failed to submit amendment", confirmButtonColor: "#556ee6" })
    }
  }, [amendError, amendLoading])

  /* ═══ Form helpers ═══ */
  // useCallback: prevents setF from being recreated on every render
  const setF = React.useCallback((key, val) => setForm(p => ({ ...p, [key]: val })), [])

  /* ── Broker / Rep change handlers (mirrors CreateNewContract logic) ── */

  // Broker For change: auto-set seller/buyer broker based on selection
  const handleBrokerForChange = (val) => {
    setF("broker_for", val || "")
    if (!val) return
    const entityId = form.entity_id
    if (!entityId) return
    if (val === "Both") {
      setForm(prev => ({
        ...prev, broker_for: val,
        seller_broker_id: entityId, buyer_broker_id: entityId,
        seller_broker_representative_id: "", buyer_broker_representative_id: "",
      }))
      dispatch(getUsersByEntityIds(entityId, "sellerBrokerRepresentatives"))
      dispatch(getUsersByEntityIds(entityId, "buyerBrokerRepresentatives"))
    } else if (val === "Seller") {
      setForm(prev => ({
        ...prev, broker_for: val,
        seller_broker_id: entityId, seller_broker_representative_id: "",
        buyer_broker_id: "", buyer_broker_representative_id: "",
      }))
      dispatch(getUsersByEntityIds(entityId, "sellerBrokerRepresentatives"))
    } else if (val === "Buyer") {
      setForm(prev => ({
        ...prev, broker_for: val,
        buyer_broker_id: entityId, buyer_broker_representative_id: "",
        seller_broker_id: "", seller_broker_representative_id: "",
      }))
      dispatch(getUsersByEntityIds(entityId, "buyerBrokerRepresentatives"))
    }
  }

  // Seller broker change: clear rep, fetch new reps
  const handleSellerBrokerChange = (val) => {
    setForm(prev => ({ ...prev, seller_broker_id: val || "", seller_broker_representative_id: "" }))
    if (val) dispatch(getUsersByEntityIds(val, "sellerBrokerRepresentatives"))
  }

  // Buyer broker change: clear rep, fetch new reps
  const handleBuyerBrokerChange = (val) => {
    setForm(prev => ({ ...prev, buyer_broker_id: val || "", buyer_broker_representative_id: "" }))
    if (val) dispatch(getUsersByEntityIds(val, "buyerBrokerRepresentatives"))
  }

  /* ── Existing commodity helpers ── */
  const toggleRemove = (id) => {
    // When loading exists, removal of existing commodities is not allowed
    if (hasLoading) return
    setExistingCommodities(prev => prev.map(ec =>
      ec.id === id ? { ...ec, _action: ec._action === "remove" ? "keep" : "remove" } : ec
    ))
  }
  const updateExistingQty = (id, val) => {
    // Allow free typing — just store the raw value
    setExistingCommodities(prev => prev.map(ec =>
      ec.id === id ? { ...ec, _newQty: val } : ec
    ))
  }
  const updateExistingPrice = (id, val) => {
    setExistingCommodities(prev => prev.map(ec =>
      ec.id === id ? { ...ec, _newPrice: val } : ec
    ))
  }
  const updateExistingPriceUnit = (id, val) => {
    setExistingCommodities(prev => prev.map(ec =>
      ec.id === id ? { ...ec, _newPriceUnit: val } : ec
    ))
  }
  const clampExistingQty = (id) => {
    // On blur: enforce minimum (cannot go below loaded qty)
    setExistingCommodities(prev => prev.map(ec => {
      if (ec.id !== id) return ec
      const minQty = (hasLoading && ec._loadedQty > 0) ? ec._loadedQty : 0
      const numVal = parseFloat(ec._newQty)
      const clamped = !isNaN(numVal) && numVal < minQty ? String(minQty) : ec._newQty
      return { ...ec, _newQty: clamped }
    }))
  }

  /* ── New commodity helpers ── */
  const addNewCommodity = () => setNewCommodities(p => [...p, emptyNewCommodity()])
  const removeNewCommodity = key => setNewCommodities(p => p.filter(nc => nc._key !== key))
  const updateNewCommodity = (key, field, val) => setNewCommodities(p => p.map(nc => nc._key === key ? { ...nc, [field]: val } : nc))

  const handleNewCommodityChange = (key, val) => {
    setFetchingSubcatFor(key)
    // Single setState to avoid 3 separate re-renders from 3 sequential updateNewCommodity calls
    setNewCommodities(prev => prev.map(nc =>
      nc._key === key
        ? { ...nc, commodity_id: val, commodity_subcategory_id: "", commodity_variety_id: "", subcategoryOptions: [], varietyOptions: [] }
        : nc
    ))
    if (val) dispatch(getSubcategories(val))
  }

  const handleNewSubcatChange = (key, val) => {
    setFetchingVarietyFor(key)
    updateNewCommodity(key, "commodity_subcategory_id", val)
    updateNewCommodity(key, "commodity_variety_id", "")
    if (val) dispatch(getVarieties(val))
  }

  /* ═══ Build payload & submit ═══ */
  const handleSubmit = () => {
    // Validate required fields
    if (!form.delivery_period_from || !form.delivery_period_to) {
      Swal.fire({ icon: "warning", title: "Validation", text: "Delivery period from and to are required.", confirmButtonColor: "#556ee6" })
      return
    }

    const contractChanges = {}

    if (!hasLoading) {
      // Full changes allowed — only include fields that actually changed
      const allFields = [
        "broker_for","transportation_by","incoterm","origin","origin_latitude","origin_longitude",
        "destination","destination_latitude","destination_longitude",
        "delivery_basis","quantity_quality_final_at",
        "entity_id","seller_representative_id","seller_broker_id","seller_broker_representative_id",
        "seller_brokerage_amount","seller_brokerage_amount_unit",
        "buyer_representative_id","buyer_broker_id","buyer_broker_representative_id",
        "buyer_brokerage_amount","buyer_brokerage_amount_unit",
      ]
      const origMap = {
        broker_for:                        contract.broker_for || "",
        transportation_by:                 contract.transportation_by ? contract.transportation_by.toLowerCase() : "",
        incoterm:                          contract.incoterm || "",
        origin:                            contract.origin || "",
        origin_latitude:                   String(contract.origin_latitude || ""),
        origin_longitude:                  String(contract.origin_longitude || ""),
        destination:                       contract.destination || "",
        destination_latitude:              String(contract.destination_latitude || ""),
        destination_longitude:             String(contract.destination_longitude || ""),
        delivery_basis:                    contract.delivery_basis || "",
        quantity_quality_final_at:         contract.quantity_quality_final_at || "",
        entity_id:                         String(contract.entity_id || ""),
        seller_representative_id:          String(contract.seller_representative_id || contract.seller_representative || ""),
        seller_broker_id:                  String(contract.seller_broker_id || ""),
        seller_broker_representative_id:   String(contract.seller_broker_representative_id || contract.seller_broker_representative || ""),
        seller_brokerage_amount:           String(contract.seller_brokerage_amount || ""),
        seller_brokerage_amount_unit:      contract.seller_brokerage_amount_unit || "",
        buyer_representative_id:           String(contract.buyer_representative_id || contract.buyer_representative || ""),
        buyer_broker_id:                   String(contract.buyer_broker_id || ""),
        buyer_broker_representative_id:    String(contract.buyer_broker_representative_id || contract.buyer_broker_representative || ""),
        buyer_brokerage_amount:            String(contract.buyer_brokerage_amount || ""),
        buyer_brokerage_amount_unit:       contract.buyer_brokerage_amount_unit || "",
      }
      allFields.forEach(k => {
        const fv = form[k]
        if (fv !== "" && fv !== null && fv !== undefined && String(fv) !== String(origMap[k] ?? "")) {
          contractChanges[k] = fv
        }
      })
    }

    // Both modes: only include if changed from original
    const delivPayOrig = {
      delivery_period_from: contract.delivery_period_from ? contract.delivery_period_from.slice(0,10) : "",
      delivery_period_to:   contract.delivery_period_to   ? contract.delivery_period_to.slice(0,10)   : "",
      payment_term:         contract.payment_term || "",
      others_terms:         contract.others_terms || "",
    }
    ;["delivery_period_from","delivery_period_to","payment_term","others_terms"].forEach(k => {
      const fv = form[k]
      if (fv !== undefined && String(fv) !== String(delivPayOrig[k])) {
        contractChanges[k] = fv
      }
    })

    // Build commodityChanges
    const commodityChanges = []

    existingCommodities.forEach(ec => {
      if (ec._action === "remove") {
        commodityChanges.push({ type: "remove", commodity_detail_id: ec.id })
      } else {
        // If any editable field changed on existing commodity
        const origQty = parseFloat(ec.quantity) || 0
        const newQty  = parseFloat(ec._newQty) || 0
        const origPrice = parseFloat(ec.price) || 0
        const newPrice  = parseFloat(ec._newPrice) || 0
        const origPriceUnit = String(ec.price_unit || "")
        const newPriceUnit  = String(ec._newPriceUnit || "")
        const isPriceLocked = hasLoading && (parseFloat(ec._loadedQty) || 0) > 0

        const updatePayload = { type: "update", commodity_detail_id: ec.id }
        let hasAnyChange = false

        if (newQty !== origQty) {
          updatePayload.quantity = newQty
          hasAnyChange = true
        }
        if (!isPriceLocked && newPrice !== origPrice) {
          updatePayload.price = newPrice
          hasAnyChange = true
        }
        if (!isPriceLocked && newPriceUnit !== origPriceUnit) {
          updatePayload.price_unit = newPriceUnit
          hasAnyChange = true
        }

        if (hasAnyChange) {
          commodityChanges.push(updatePayload)
        }
      }
    })

    newCommodities.forEach(nc => {
      if (!nc.commodity_id) return
      commodityChanges.push({
        type: "add",
        commodityDetail: {
          commodity_id:                 parseInt(nc.commodity_id),
          commodity_subcategory_id:     nc.commodity_subcategory_id ? parseInt(nc.commodity_subcategory_id) : undefined,
          commodity_variety_id:         nc.commodity_variety_id     ? parseInt(nc.commodity_variety_id)     : undefined,
          quality_rebate_schedule_type: nc.specificationrebateschedule || undefined,
          quality_rebate_schedule_id:   nc.specificationrebateschedule === "QualityAndRebateScheduleList" && nc.quality_rebate_schedule_id
            ? parseInt(nc.quality_rebate_schedule_id) : undefined,
          price:                        parseFloat(nc.price)    || 0,
          price_unit:                   nc.price_unit,
          quantity:                     parseFloat(nc.quantity) || 0,
          quantity_unit:                nc.quantity_unit,
          quantity_tolerance:           nc.quantity_tolerance ? parseFloat(nc.quantity_tolerance) : undefined,
        },
      })
    })

    const payload = {
      contract_id: contract.id,
      contractChanges,
      commodityChanges,
    }

    dispatch(amendContract(payload))
  }

  /* ═══ Render ═══ */
  if (!contract) return null

  const sellerName = contract.seller_name || "—"
  const buyerName  = contract.buyer_name  || "—"

  const fieldStyle = { height: 36, border: "1px solid #e9ecef", borderRadius: 7, padding: "0 10px", fontSize: 13, width: "100%", outline: "none", background: "#f8f9fa" }
  const labelStyle = { fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.4px", display: "block", marginBottom: 4 }

  return (
    <Modal isOpen={isOpen} toggle={onClose} size="xl" backdrop="static" scrollable>
      <ModalHeader
        toggle={onClose}
        style={{ background: "linear-gradient(135deg,#f1b44c,#f9c96e)", borderBottom: "none", padding: "16px 24px" }}
      >
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>
          <i className="mdi mdi-file-edit-outline me-2" />
          Amend Contract — {contract.contract_number}
        </span>
      </ModalHeader>

      <ModalBody style={{ padding: "20px 24px", minHeight: 400 }}>

        {/* ── Loading check spinner ── */}
        {loadingCheckLoading && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Spinner style={{ width: 36, height: 36, color: "#f1b44c" }} />
            <p style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>Checking loading status...</p>
          </div>
        )}

        {!loadingCheckLoading && loadingCheckData != null && (
          <>
            {/* ── Status banner ── */}
            <div style={{
              background: hasLoading ? "#fff8e6" : "#e6f9f6",
              border: `1px solid ${hasLoading ? "#f1b44c" : "#0ab39c"}`,
              borderRadius: 10, padding: "10px 16px", marginBottom: 18,
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <i className={`mdi ${hasLoading ? "mdi-truck-check" : "mdi-information-outline"}`}
                style={{ fontSize: 20, color: hasLoading ? "#f1b44c" : "#0ab39c" }} />
              <div>
                <strong style={{ fontSize: 13, color: hasLoading ? "#92600a" : "#056b53" }}>
                  {hasLoading ? `Loading Exists (${loadingCheckData.total_loadings} loading${loadingCheckData.total_loadings > 1 ? "s" : ""})` : "No Loading Yet"}
                </strong>
                <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>
                  {hasLoading
                    ? "You can edit delivery/payment/commodity fields. Commodity quantity ≥ already loaded. Cannot remove loaded commodities."
                    : "All contract fields are editable. You can add, update, or remove commodities freely."}
                </p>
              </div>
            </div>

            {/* ══════════════ TABS ══════════════ */}
            <Nav tabs style={{ borderBottom: "2px solid #e9ecef", marginBottom: 18 }}>
              {!hasLoading && (
                <>
                  <NavItem>
                    <NavLink className={classnames({ active: activeTab === "contract" })} onClick={() => setActiveTab("contract")}
                      style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, color: activeTab === "contract" ? "#556ee6" : "#6b7280" }}>
                      <i className="mdi mdi-file-document-outline me-1" />Contract Details
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink className={classnames({ active: activeTab === "parties" })} onClick={() => setActiveTab("parties")}
                      style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, color: activeTab === "parties" ? "#556ee6" : "#6b7280" }}>
                      <i className="mdi mdi-account-multiple-outline me-1" />Parties & Brokers
                    </NavLink>
                  </NavItem>
                </>
              )}
              <NavItem>
                <NavLink className={classnames({ active: activeTab === "delivery" })} onClick={() => setActiveTab("delivery")}
                  style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, color: activeTab === "delivery" ? "#556ee6" : "#6b7280" }}>
                  <i className="mdi mdi-calendar-range me-1" />Delivery & Payment
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink className={classnames({ active: activeTab === "commodity" })} onClick={() => setActiveTab("commodity")}
                  style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, color: activeTab === "commodity" ? "#f1b44c" : "#6b7280" }}>
                  <i className="mdi mdi-package-variant me-1" />Commodities
                  {newCommodities.length > 0 && (
                    <Badge color="success" className="ms-1" style={{ fontSize: 10 }}>+{newCommodities.length}</Badge>
                  )}
                </NavLink>
              </NavItem>
            </Nav>

            <TabContent activeTab={activeTab}>

              {/* ══════ CONTRACT DETAILS (no-loading only) ══════ */}
              {!hasLoading && (
                <TabPane tabId="contract">
                  <Row>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Your Entity</label>
                      <Select options={entityOptions} isClearable placeholder="Select entity…" {...SEL_PROPS}
                        value={opt(entityOptions, form.entity_id)}
                        onChange={v => setF("entity_id", v?.value || "")} />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Broker For</label>
                      <Select options={BROKER_FOR_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                        value={opt(BROKER_FOR_OPTS, form.broker_for)}
                        onChange={v => handleBrokerForChange(v?.value)} />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Transportation By</label>
                      <Select options={TRANSPORT_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                        value={opt(TRANSPORT_OPTS, form.transportation_by)}
                        onChange={v => setF("transportation_by", v?.value || "")} />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Incoterm</label>
                      <Select options={INCOTERM_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                        value={opt(INCOTERM_OPTS, form.incoterm)}
                        onChange={v => setF("incoterm", v?.value || "")} />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Origin</label>
                      <LocationSearchInput
                        value={form.origin}
                        onChange={v => setF("origin", v)}
                        onSelect={loc => {
                          setF("origin", loc.address)
                          setF("origin_latitude",  loc.lat?.toString())
                          setF("origin_longitude", loc.lng?.toString())
                        }}
                        placeholder="Search origin location…"
                      />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Destination</label>
                      <LocationSearchInput
                        value={form.destination}
                        onChange={v => setF("destination", v)}
                        onSelect={loc => {
                          setF("destination", loc.address)
                          setF("destination_latitude",  loc.lat?.toString())
                          setF("destination_longitude", loc.lng?.toString())
                        }}
                        placeholder="Search destination location…"
                      />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Delivery Basis</label>
                      <Select options={DELIVERY_BASIS_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                        value={opt(DELIVERY_BASIS_OPTS, form.delivery_basis)}
                        onChange={v => setF("delivery_basis", v?.value || "")} />
                    </Col>
                    <Col md={4} className="mb-3">
                      <label style={labelStyle}>Qty/Quality Final At</label>
                      <Select options={QTY_FINAL_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                        value={opt(QTY_FINAL_OPTS, form.quantity_quality_final_at)}
                        onChange={v => setF("quantity_quality_final_at", v?.value || "")} />
                    </Col>
                  </Row>
                </TabPane>
              )}

              {/* ══════ PARTIES & BROKERS (no-loading only) ══════ */}
              {!hasLoading && (
                <TabPane tabId="parties">
                  <div style={{ background: "#f8f9fa", borderRadius: 8, padding: 16, marginBottom: 16 }}>
                    <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>
                      <i className="mdi mdi-lock me-1" />Seller (<strong>{sellerName}</strong>) and Buyer (<strong>{buyerName}</strong>) cannot be changed.
                    </p>
                  </div>
                  <Row>
                    {/* Seller side */}
                    <Col md={6}>
                      <h6 style={{ fontWeight: 700, color: "#0ab39c", borderBottom: "1px solid #e9ecef", paddingBottom: 8, marginBottom: 12 }}>
                        <i className="mdi mdi-account-arrow-right me-1" />Seller Side
                      </h6>
                      <div className="mb-3">
                        <label style={labelStyle}>Seller Representative</label>
                        <Select options={sellerRepOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                          value={opt(sellerRepOpts, form.seller_representative_id)}
                          onChange={v => setF("seller_representative_id", v?.value || "")} />
                      </div>
                      <div className="mb-3">
                        <label style={labelStyle}>Seller Broker</label>
                        <Select options={sellerBrokerOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                          value={opt(sellerBrokerOpts, form.seller_broker_id)}
                          onChange={v => handleSellerBrokerChange(v?.value)} />
                      </div>
                      {form.seller_broker_id && (
                        <>
                          <div className="mb-3">
                            <label style={labelStyle}>Seller Broker Representative</label>
                            <Select options={sellerBrokerRepOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                              value={opt(sellerBrokerRepOpts, form.seller_broker_representative_id)}
                              onChange={v => setF("seller_broker_representative_id", v?.value || "")} />
                          </div>
                          <div className="mb-3">
                            <label style={labelStyle}>Seller Brokerage Amount</label>
                            <input type="number" style={fieldStyle} placeholder="Amount"
                              value={form.seller_brokerage_amount} onChange={e => setF("seller_brokerage_amount", e.target.value)} />
                          </div>
                          <div className="mb-3">
                            <label style={labelStyle}>Seller Brokerage Unit</label>
                            <Select options={BROKERAGE_UNIT_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                              value={opt(BROKERAGE_UNIT_OPTS, form.seller_brokerage_amount_unit)}
                              onChange={v => setF("seller_brokerage_amount_unit", v?.value || "")} />
                          </div>
                        </>
                      )}
                    </Col>

                    {/* Buyer side */}
                    <Col md={6}>
                      <h6 style={{ fontWeight: 700, color: "#556ee6", borderBottom: "1px solid #e9ecef", paddingBottom: 8, marginBottom: 12 }}>
                        <i className="mdi mdi-account-arrow-left me-1" />Buyer Side
                      </h6>
                      <div className="mb-3">
                        <label style={labelStyle}>Buyer Representative</label>
                        <Select options={buyerRepOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                          value={opt(buyerRepOpts, form.buyer_representative_id)}
                          onChange={v => setF("buyer_representative_id", v?.value || "")} />
                      </div>
                      <div className="mb-3">
                        <label style={labelStyle}>Buyer Broker</label>
                        <Select options={buyerBrokerOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                          value={opt(buyerBrokerOpts, form.buyer_broker_id)}
                          onChange={v => handleBuyerBrokerChange(v?.value)} />
                      </div>
                      {form.buyer_broker_id && (
                        <>
                          <div className="mb-3">
                            <label style={labelStyle}>Buyer Broker Representative</label>
                            <Select options={buyerBrokerRepOpts} isClearable placeholder="Select…" {...SEL_PROPS}
                              value={opt(buyerBrokerRepOpts, form.buyer_broker_representative_id)}
                              onChange={v => setF("buyer_broker_representative_id", v?.value || "")} />
                          </div>
                          <div className="mb-3">
                            <label style={labelStyle}>Buyer Brokerage Amount</label>
                            <input type="number" style={fieldStyle} placeholder="Amount"
                              value={form.buyer_brokerage_amount} onChange={e => setF("buyer_brokerage_amount", e.target.value)} />
                          </div>
                          <div className="mb-3">
                            <label style={labelStyle}>Buyer Brokerage Unit</label>
                            <Select options={BROKERAGE_UNIT_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                              value={opt(BROKERAGE_UNIT_OPTS, form.buyer_brokerage_amount_unit)}
                              onChange={v => setF("buyer_brokerage_amount_unit", v?.value || "")} />
                          </div>
                        </>
                      )}
                    </Col>
                  </Row>
                </TabPane>
              )}

              {/* ══════ DELIVERY & PAYMENT ══════ */}
              <TabPane tabId="delivery">
                <Row>
                  <Col md={4} className="mb-3">
                    <label style={labelStyle}>Delivery Period From <span style={{ color: "#f46a6a" }}>*</span></label>
                    <input type="date" style={fieldStyle}
                      value={form.delivery_period_from} onChange={e => setF("delivery_period_from", e.target.value)} />
                  </Col>
                  <Col md={4} className="mb-3">
                    <label style={labelStyle}>Delivery Period To <span style={{ color: "#f46a6a" }}>*</span></label>
                    <input type="date" style={fieldStyle}
                      value={form.delivery_period_to} onChange={e => setF("delivery_period_to", e.target.value)} />
                  </Col>
                  <Col md={4} className="mb-3">
                    <label style={labelStyle}>Payment Term</label>
                    <input type="text" style={fieldStyle} placeholder="e.g. Advance payment, 6% discount…"
                      value={form.payment_term}
                      onChange={e => setF("payment_term", e.target.value)} />
                  </Col>
                  <Col md={12} className="mb-3">
                    <label style={labelStyle}>Other Terms & Conditions</label>
                    <Input type="textarea" rows={3}
                      style={{ fontSize: 13, border: "1px solid #e9ecef", borderRadius: 7, background: "#f8f9fa" }}
                      value={form.others_terms} onChange={e => setF("others_terms", e.target.value)} />
                  </Col>
                </Row>
              </TabPane>

              {/* ══════ COMMODITIES ══════ */}
              <TabPane tabId="commodity">

                {/* Existing commodities */}
                <div style={{ marginBottom: 20 }}>
                  <h6 style={{ fontWeight: 700, color: "#374151", marginBottom: 12 }}>
                    <i className="mdi mdi-package-variant me-1" />Existing Commodities
                  </h6>
                  {existingCommodities.map(ec => {
                    const isLoaded = ec._loadedQty > 0
                    // When any loading exists, no existing commodity can be removed
                    const canRemove = !hasLoading
                    const isRemoved = ec._action === "remove"
                    const canEditPrice = !isLoaded

                    return (
                      <div key={ec.id} style={{
                        border: `1px solid ${isRemoved ? "#f46a6a" : "#e9ecef"}`,
                        borderLeft: `4px solid ${isRemoved ? "#f46a6a" : isLoaded ? "#f1b44c" : "#0ab39c"}`,
                        borderRadius: 10, padding: "12px 16px", marginBottom: 10,
                        background: isRemoved ? "#fff5f5" : "#fff",
                        opacity: isRemoved ? 0.7 : 1,
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                          <div>
                            <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#1a1f36" }}>{ec.commodity_name}</p>
                            <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                              {ec.commodity_subcategory_name && `${ec.commodity_subcategory_name} · `}
                              {ec.commodity_variety_name && `${ec.commodity_variety_name} · `}
                              Original: {ec.quantity} {ec.quantity_unit} @ ₹{ec.price}/{ec.price_unit}
                            </p>
                            {hasLoading && ec._loadedQty > 0 && (
                              <span style={{ fontSize: 11, color: "#f1b44c", fontWeight: 600 }}>
                                <i className="mdi mdi-truck me-1" />Loaded: {ec._loadedQty} {ec.quantity_unit}
                              </span>
                            )}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            {!isRemoved && (
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <label style={{ ...labelStyle, margin: 0, whiteSpace: "nowrap" }}>New Qty:</label>
                                  <input
                                    type="number"
                                    style={{
                                      ...fieldStyle,
                                      width: 90,
                                      borderColor: hasLoading && ec._loadedQty > 0 && parseFloat(ec._newQty) <= ec._loadedQty ? "#f46a6a" : undefined,
                                    }}
                                    value={ec._newQty}
                                    min={hasLoading && ec._loadedQty > 0 ? ec._loadedQty : 0}
                                    onChange={e => updateExistingQty(ec.id, e.target.value)}
                                    onBlur={() => clampExistingQty(ec.id)}
                                  />
                                <span style={{ fontSize: 12, color: "#6b7280" }}>{ec.quantity_unit}</span>
                                {hasLoading && ec._loadedQty > 0 && (
                                  <span style={{ fontSize: 11, color: "#f1b44c", fontWeight: 600, whiteSpace: "nowrap" }}>
                                    (loaded: {ec._loadedQty})
                                  </span>
                                )}
                              </div>
                            )}
                            {!isRemoved && (
                              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <label style={{ ...labelStyle, margin: 0, whiteSpace: "nowrap" }}>New Price:</label>
                                <input
                                  type="number"
                                  style={{ ...fieldStyle, width: 100, background: canEditPrice ? "#f8f9fa" : "#eef2f7", cursor: canEditPrice ? "text" : "not-allowed" }}
                                  value={ec._newPrice}
                                  min={0}
                                  disabled={!canEditPrice}
                                  onChange={e => updateExistingPrice(ec.id, e.target.value)}
                                />
                                <Select
                                  options={UNIT_OPTS}
                                  isClearable
                                  placeholder="Unit"
                                  {...SEL_PROPS}
                                  value={opt(UNIT_OPTS, ec._newPriceUnit)}
                                  isDisabled={!canEditPrice}
                                  onChange={v => updateExistingPriceUnit(ec.id, v?.value || "")}
                                  styles={{
                                    ...SEL,
                                    control: b => ({ ...SEL.control(b), minHeight: 36, width: 140, backgroundColor: canEditPrice ? "#f8f9fa" : "#eef2f7" }),
                                  }}
                                />
                                {!canEditPrice && (
                                  <span style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap" }}>
                                    Price locked after loading
                                  </span>
                                )}
                              </div>
                            )}
                            {canRemove && (
                              <button
                                type="button"
                                onClick={() => toggleRemove(ec.id)}
                                style={{
                                  padding: "4px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
                                  border: isRemoved ? "1px solid #0ab39c" : "1px solid #f46a6a",
                                  background: isRemoved ? "#e6f9f6" : "#fff5f5",
                                  color: isRemoved ? "#0ab39c" : "#f46a6a",
                                }}
                              >
                                {isRemoved ? "↩ Restore" : "✕ Remove"}
                              </button>
                            )}
                            {!canRemove && (
                              <span style={{ fontSize: 11, color: "#9ca3af", fontStyle: "italic" }}>Cannot remove</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* New commodities */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <h6 style={{ fontWeight: 700, color: "#374151", margin: 0 }}>
                      <i className="mdi mdi-plus-circle-outline me-1 text-success" />Add New Commodities
                    </h6>
                    <button type="button" onClick={addNewCommodity}
                      style={{ padding: "5px 14px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "1px solid #0ab39c", background: "#e6f9f6", color: "#0ab39c" }}>
                      + Add Commodity
                    </button>
                  </div>

                  {newCommodities.length === 0 && (
                    <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "20px 0" }}>No new commodities added.</p>
                  )}

                  {newCommodities.map((nc, idx) => (
                    <div key={nc._key} style={{ border: "1px solid #d1fae5", borderLeft: "4px solid #0ab39c", borderRadius: 10, padding: "14px 16px", marginBottom: 12, background: "#f0fdf4" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ fontWeight: 700, fontSize: 13, color: "#065f46" }}>New Commodity #{idx + 1}</span>
                        <button type="button" onClick={() => removeNewCommodity(nc._key)}
                          style={{ padding: "3px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer", border: "1px solid #f46a6a", background: "#fff5f5", color: "#f46a6a" }}>
                          ✕ Remove
                        </button>
                      </div>
                      <Row>
                        <Col md={4} className="mb-2">
                          <label style={labelStyle}>Commodity <span style={{ color: "#f46a6a" }}>*</span></label>
                          <Select options={commodityOptions} isClearable placeholder="Select commodity…" {...SEL_PROPS}
                            value={opt(commodityOptions, nc.commodity_id)}
                            onChange={v => handleNewCommodityChange(nc._key, v?.value || "")} />
                        </Col>
                        <Col md={4} className="mb-2">
                          <label style={labelStyle}>Subcategory</label>
                          <Select options={nc.subcategoryOptions} isClearable placeholder="Select…" {...SEL_PROPS}
                            value={opt(nc.subcategoryOptions, nc.commodity_subcategory_id)}
                            onChange={v => handleNewSubcatChange(nc._key, v?.value || "")} />
                        </Col>
                        <Col md={4} className="mb-2">
                          <label style={labelStyle}>Variety</label>
                          <Select options={nc.varietyOptions} isClearable placeholder="Select…" {...SEL_PROPS}
                            value={opt(nc.varietyOptions, nc.commodity_variety_id)}
                            onChange={v => updateNewCommodity(nc._key, "commodity_variety_id", v?.value || "")} />
                        </Col>
                        <Col md={3} className="mb-2">
                          <label style={labelStyle}>Quantity <span style={{ color: "#f46a6a" }}>*</span></label>
                          <input type="number" style={fieldStyle} placeholder="0"
                            value={nc.quantity} onChange={e => updateNewCommodity(nc._key, "quantity", e.target.value)} />
                        </Col>
                        <Col md={3} className="mb-2">
                          <label style={labelStyle}>Quantity Unit <span style={{ color: "#f46a6a" }}>*</span></label>
                          <Select options={UNIT_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                            value={opt(UNIT_OPTS, nc.quantity_unit)}
                            onChange={v => updateNewCommodity(nc._key, "quantity_unit", v?.value || "")} />
                        </Col>
                        <Col md={3} className="mb-2">
                          <label style={labelStyle}>Price <span style={{ color: "#f46a6a" }}>*</span></label>
                          <input type="number" style={fieldStyle} placeholder="0"
                            value={nc.price} onChange={e => updateNewCommodity(nc._key, "price", e.target.value)} />
                        </Col>
                        <Col md={3} className="mb-2">
                          <label style={labelStyle}>Price Unit <span style={{ color: "#f46a6a" }}>*</span></label>
                          <Select options={UNIT_OPTS} isClearable placeholder="Select…" {...SEL_PROPS}
                            value={opt(UNIT_OPTS, nc.price_unit)}
                            onChange={v => updateNewCommodity(nc._key, "price_unit", v?.value || "")} />
                        </Col>
                        <Col md={3} className="mb-2">
                          <label style={labelStyle}>Tolerance (%)</label>
                          <input type="number" style={fieldStyle} placeholder="e.g. 3"
                            value={nc.quantity_tolerance} onChange={e => updateNewCommodity(nc._key, "quantity_tolerance", e.target.value)} />
                        </Col>
                        <Col md={nc.specificationrebateschedule === "QualityAndRebateScheduleList" ? 6 : 12} className="mb-2">
                          <label style={labelStyle}>Specification &amp; Rebate Schedule <span style={{ color: "#f46a6a" }}>*</span></label>
                          <Select options={SPEC_REBATE_OPTS} isClearable placeholder="Select schedule…" {...SEL_PROPS}
                            value={opt(SPEC_REBATE_OPTS, nc.specificationrebateschedule)}
                            onChange={v => {
                              updateNewCommodity(nc._key, "specificationrebateschedule", v?.value || "")
                              updateNewCommodity(nc._key, "quality_rebate_schedule_id", "")
                            }} />
                        </Col>
                        {nc.specificationrebateschedule === "QualityAndRebateScheduleList" && (
                          <Col md={6} className="mb-2">
                            <label style={labelStyle}>Select Quality Rebate Schedule <span style={{ color: "#f46a6a" }}>*</span></label>
                            <Select options={qualityRebateScheduleOptions} isClearable placeholder="Select schedule…" {...SEL_PROPS}
                              value={opt(qualityRebateScheduleOptions, nc.quality_rebate_schedule_id)}
                              onChange={v => updateNewCommodity(nc._key, "quality_rebate_schedule_id", v?.value || "")} />
                          </Col>
                        )}
                        {nc.specificationrebateschedule === "manual" && (
                          <Col md={6} className="mb-2">
                            <label style={labelStyle}>Upload Specification Document</label>
                            <input type="file" accept=".pdf,.doc,.docx" style={{ ...fieldStyle, height: "auto", padding: "4px 10px" }}
                              onChange={e => {
                                const file = e.target.files[0]
                                if (file) updateNewCommodity(nc._key, "spec_file", file)
                              }} />
                            {nc.spec_file && (
                              <div style={{ fontSize: 11, color: "#0ab39c", marginTop: 3 }}>
                                <i className="mdi mdi-file-check-outline me-1" />{nc.spec_file.name}
                              </div>
                            )}
                          </Col>
                        )}
                      </Row>
                    </div>
                  ))}
                </div>
              </TabPane>

            </TabContent>
          </>
        )}
      </ModalBody>

      <ModalFooter style={{ borderTop: "1px solid #e9ecef", padding: "12px 24px" }}>
        <Button color="secondary" outline onClick={onClose} disabled={amendLoading}>
          <i className="mdi mdi-close me-1" />Cancel
        </Button>
        {loadingCheckData != null && (
          <Button
            style={{ background: "linear-gradient(135deg,#f1b44c,#f9c96e)", border: "none", fontWeight: 700 }}
            onClick={handleSubmit}
            disabled={amendLoading}
          >
            {amendLoading ? (
              <><Spinner size="sm" className="me-1" />Submitting...</>
            ) : (
              <><i className="mdi mdi-check me-1" />Submit Amendment</>
            )}
          </Button>
        )}
      </ModalFooter>
    </Modal>
  )
}

export default AmendContractModal
