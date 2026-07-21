import Breadcrumb from "components/Common/Breadcrumb"
import { t } from "i18next"
import React, { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import axios from "axios"
import { useLocation } from "react-router-dom"
import { Row, Col, Input, Button, Container, Spinner, Label, Modal, ModalHeader, ModalBody } from "reactstrap"
import {
  getAllLoadings,
  clearAllLoadingsState,
  createContractUnloading,
  submitPostUnloading,
  getPostUnloadingDetail,
  submitPostUnloadingLiabilityChoice,
  submitPostUnloadingFinalReport,
  submitPostUnloadingClaimHeadResponse,
  clearPostUnloadingState,
  clearContractUnloadingState,
} from "store/actions"
import { get } from "helpers/api_helper"
import { postJwtUploadPresign, getJwtUploadDownloadUrl } from "helpers/fakebackend_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import Swal from "sweetalert2"

const POST_STATE = {
  pending: { label: "Pending", color: "#f1b44c", bg: "#fff8ec", icon: "mdi-clock-outline" },
  accepted: { label: "Accepted", color: "#34c38f", bg: "#eafbf4", icon: "mdi-check-circle-outline" },
  partial: { label: "Partially Settled", color: "#50a5f1", bg: "#eef6ff", icon: "mdi-scale-balance" },
  dispute: { label: "Dispute", color: "#f46a6a", bg: "#fef0f0", icon: "mdi-alert-circle-outline" },
}

const CLAIM_HEAD_STATUS = {
  pending: { label: "Pending", color: "#f1b44c", bg: "#fff8ec" },
  accepted: { label: "Accepted", color: "#34c38f", bg: "#eafbf4" },
  rejected: { label: "Rejected", color: "#f46a6a", bg: "#fef0f0" },
  partial: { label: "Partial", color: "#50a5f1", bg: "#eef6ff" },
}

const LIABILTY_COPY = {
  seller_payable: {
    title: "Seller is liable for shortfall",
    note: "Buyer can now submit the final report. A SHORTFALL claim head is mandatory.",
    color: "#f46a6a",
    bg: "#fef0f0",
  },
  transporter_payable: {
    title: "Transporter is liable for shortfall",
    note: "Buyer can submit the final report. SHORTFALL head is optional in this case.",
    color: "#50a5f1",
    bg: "#eef6ff",
  },
}

const STAGE_META = {
  stage_a: {
    title: "Stage A",
    subtitle: "Buyer submits quantities and shortfall",
    color: "#556ee6",
    bg: "#eef0fb",
  },
  stage_b: {
    title: "Stage B",
    subtitle: "Buyer final report and seller head-wise decisions",
    color: "#34c38f",
    bg: "#eafbf4",
  },
}

const CLAIM_HEAD_TEMPLATES = {
  SHORTFALL: "Shortfall in Quantity",
  QUALITY: "Quality Deduction",
}

const createShortfallHead = amount => ({
  localId: `shortfall-${Date.now()}`,
  claim_head_code: "SHORTFALL",
  claim_head_name: CLAIM_HEAD_TEMPLATES.SHORTFALL,
  claim_amount: amount ? Number(amount).toFixed(2) : "0.00",
  basis_for_claim: "",
  supportingFile: null,
})

const createQualityHead = () => ({
  localId: `quality-${Date.now()}`,
  claim_head_code: "QUALITY",
  claim_head_name: CLAIM_HEAD_TEMPLATES.QUALITY,
  claim_amount: "",
  basis_for_claim: "",
  supportingFile: null,
})

const createCustomHead = count => ({
  localId: `custom-${Date.now()}`,
  claim_head_code: `CUSTOM_${String(count).padStart(3, "0")}`,
  claim_head_name: "",
  claim_amount: "",
  basis_for_claim: "",
  supportingFile: null,
})

const StatCard = ({ icon, label, value, color, bg }) => (
  <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
    <div style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <i className={icon} style={{ fontSize: 22, color }} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
      <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#1a1f36", lineHeight: 1.2 }}>{value}</p>
    </div>
  </div>
)

const fmtDate = value => (
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"
)

const fmtDateTime = value => (
  value ? new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"
)

const fmtAmount = value => (
  value === null || value === undefined || value === "" ? "—" : `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
)

const uploadFileToS3 = async (file, resourceType = "post_unloading", contractId) => {
  const presignData = await postJwtUploadPresign({
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    resource_type: resourceType,
    contract_id: contractId,
  })
  await axios.put(presignData.upload_url, file, { headers: { "Content-Type": file.type } })
  return presignData.object_key
}

const getCommodityLabel = commodity => {
  const parts = [
    commodity.category?.category_name,
    commodity.subcategory?.subcategory_name,
    commodity.variety?.variety_name,
  ].filter(Boolean)
  return parts.length ? parts.join(" › ") : "Commodity"
}

const PostUnloadingDetails = () => {
  const dispatch = useDispatch()
  const location = useLocation()

  const { loadings, loading: loadingsLoading, error: loadingsError } = useSelector(state => state.AllLoadings)
  const { contractUnloading, creatingUnloading, error: unloadingError } = useSelector(state => state.ContractUnloading)
  const {
    postDetail,
    loading: submittingStageA,
    loadingDetail,
    submittingLiabilityChoice,
    submittingFinalReport,
    submittingClaimHeadResponse,
    error: stageAError,
    liabilityChoiceError,
    finalReportError,
    claimHeadResponseError,
    success: stageASuccess,
    liabilityChoiceSuccess,
    finalReportSuccess,
    claimHeadResponseSuccess,
  } = useSelector(state => state.PostUnloading)

  const [selectedLoading, setSelectedLoading] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedGroups, setExpandedGroups] = useState(new Set())
  const [myRole, setMyRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)
  const [pendingStageASubmit, setPendingStageASubmit] = useState(false)
  const [uploadingFinalReport, setUploadingFinalReport] = useState(false)
  const [partialResponseHeadId, setPartialResponseHeadId] = useState(null)
  const [customHeadCounter, setCustomHeadCounter] = useState(1)

  const [stageAForm, setStageAForm] = useState({
    date_of_completion_of_unloading: new Date().toISOString().split("T")[0],
    remarks: "",
  })
  const [commodityEntries, setCommodityEntries] = useState([])
  const [claimHeadsDraft, setClaimHeadsDraft] = useState([])
  const [weightFile, setWeightFile] = useState(null)
  const [qualityFile, setQualityFile] = useState(null)
  const [deductionFile, setDeductionFile] = useState(null)
  const [claimResponseDrafts, setClaimResponseDrafts] = useState({})
  const [hasAppliedDeepLink, setHasAppliedDeepLink] = useState(false)

  const prefillPostUnloading = location?.state?.prefillPostUnloading || null

  useEffect(() => {
    dispatch(getAllLoadings())
    return () => {
      dispatch(clearAllLoadingsState())
      dispatch(clearPostUnloadingState())
      dispatch(clearContractUnloadingState())
    }
  }, [dispatch])

  const selectedCommodities = selectedLoading?.loadingCommodityDetails || []

  const stageASummary = useMemo(() => {
    const totals = selectedCommodities.reduce((accumulator, commodity, index) => {
      const entry = commodityEntries[index]
      if (!entry?.selected || entry.received_qty === "") return accumulator

      const loaded = parseFloat(commodity.loaded_quantity || 0)
      const received = parseFloat(entry.received_qty || 0)
      const shortfall = Math.max(0, loaded - received)
      const shortfallAmount = shortfall * parseFloat(commodity.price || 0)

      accumulator.quantityAtDestination += received
      accumulator.shortfallQuantity += shortfall
      accumulator.totalShortfallAmount += shortfallAmount

      return accumulator
    }, { quantityAtDestination: 0, shortfallQuantity: 0, totalShortfallAmount: 0 })

    return {
      quantityAtDestination: Number(totals.quantityAtDestination.toFixed(2)),
      shortfallQuantity: Number(totals.shortfallQuantity.toFixed(2)),
      totalShortfallAmount: Number(totals.totalShortfallAmount.toFixed(2)),
      quantityUnit: selectedCommodities[0]?.loaded_quantity_unit || "quintals",
    }
  }, [commodityEntries, selectedCommodities])

  const claimHeadsTotal = useMemo(() => (
    claimHeadsDraft.reduce((sum, head) => sum + parseFloat(head.claim_amount || 0), 0)
  ), [claimHeadsDraft])

  useEffect(() => {
    if (!pendingStageASubmit || !contractUnloading || !selectedLoading) return

    const unloadingId = contractUnloading.id || contractUnloading.data?.id
    if (!unloadingId) {
      Swal.fire({ icon: "error", title: "Error", text: "Unloading record created but ID is missing.", confirmButtonColor: "#556ee6" })
      setPendingStageASubmit(false)
      return
    }

    const unit = selectedCommodities[0]?.loaded_quantity_unit || stageASummary.quantityUnit
    const commoditiesPayload = selectedCommodities
      .map((commodity, index) => {
        const entry = commodityEntries[index]
        if (!entry?.selected || entry.received_qty === "") return null

        const loaded = parseFloat(commodity.loaded_quantity || 0)
        const received = parseFloat(entry.received_qty || 0)
        const shortfall = Math.max(0, loaded - received)

        return {
          commodity_category_id: commodity.commodity_category_id,
          commodity_subcategory_id: commodity.commodity_subcategory_id,
          commodity_variety_id: commodity.commodity_variety_id,
          contract_commodity_detail_id: commodity.contract_commodity_detail_id,
          quantity_at_destination: Number(received.toFixed(2)),
          quantity_unit: commodity.loaded_quantity_unit || unit,
          shortfall_in_quantity: Number(shortfall.toFixed(2)),
          shortfall_quantity_unit: commodity.loaded_quantity_unit || unit,
        }
      })
      .filter(Boolean)

    const postData = {
      date_of_completion_of_unloading: stageAForm.date_of_completion_of_unloading || undefined,
      quantity_at_destination: stageASummary.quantityAtDestination,
      quantity_unit: unit,
      shortfall_in_quantity: stageASummary.shortfallQuantity,
      shortfall_quantity_unit: unit,
      total_shortfall_amount: stageASummary.totalShortfallAmount,
      ...(stageAForm.remarks.trim() && { remarks: stageAForm.remarks.trim() }),
      commodities: commoditiesPayload,
    }

    dispatch(submitPostUnloading(unloadingId, postData))
    setPendingStageASubmit(false)
  }, [contractUnloading, pendingStageASubmit, selectedLoading, selectedCommodities, commodityEntries, stageASummary, stageAForm, dispatch])

  useEffect(() => {
    if (!stageASuccess || !postDetail?.contract_unloading_id) return
    setSelectedLoading(previous => previous ? ({ ...previous, contract_unloading_id: postDetail.contract_unloading_id }) : previous)
    dispatch(getAllLoadings())
    dispatch(getPostUnloadingDetail(postDetail.contract_unloading_id))
    Swal.fire({
      icon: "success",
      title: "Stage A saved",
      text: "Buyer quantities and shortfall have been saved. Seller can now choose liability within 2 hours.",
      confirmButtonColor: "#556ee6",
      timer: 2600,
      timerProgressBar: true,
    })
  }, [stageASuccess])

  useEffect(() => {
    if (!liabilityChoiceSuccess || !postDetail?.contract_unloading_id) return
    dispatch(getAllLoadings())
    dispatch(getPostUnloadingDetail(postDetail.contract_unloading_id))
    Swal.fire({
      icon: "success",
      title: "Liability recorded",
      text: "Seller liability choice has been recorded.",
      confirmButtonColor: "#556ee6",
      timer: 2200,
      timerProgressBar: true,
    })
  }, [liabilityChoiceSuccess])

  useEffect(() => {
    if (!finalReportSuccess || !postDetail?.contract_unloading_id) return
    dispatch(getAllLoadings())
    dispatch(getPostUnloadingDetail(postDetail.contract_unloading_id))
    Swal.fire({
      icon: "success",
      title: "Stage B submitted",
      text: "Final report and claim heads were submitted successfully.",
      confirmButtonColor: "#556ee6",
      timer: 2400,
      timerProgressBar: true,
    })
  }, [finalReportSuccess])

  useEffect(() => {
    if (!claimHeadResponseSuccess || !postDetail?.contract_unloading_id) return
    dispatch(getAllLoadings())
    dispatch(getPostUnloadingDetail(postDetail.contract_unloading_id))
    Swal.fire({
      icon: "success",
      title: "Decision saved",
      text: "Seller response for the claim head has been recorded.",
      confirmButtonColor: "#556ee6",
      timer: 2200,
      timerProgressBar: true,
    })
  }, [claimHeadResponseSuccess])

  useEffect(() => {
    if (unloadingError) {
      Swal.fire({ icon: "error", title: "Error", text: unloadingError, confirmButtonColor: "#556ee6" })
      dispatch(clearContractUnloadingState())
    }
  }, [unloadingError, dispatch])

  useEffect(() => {
    if (stageAError) {
      Swal.fire({ icon: "error", title: "Error", text: stageAError, confirmButtonColor: "#556ee6" })
    }
  }, [stageAError])

  useEffect(() => {
    if (liabilityChoiceError) {
      Swal.fire({ icon: "error", title: "Error", text: liabilityChoiceError, confirmButtonColor: "#556ee6" })
    }
  }, [liabilityChoiceError])

  useEffect(() => {
    if (finalReportError) {
      Swal.fire({ icon: "error", title: "Error", text: finalReportError, confirmButtonColor: "#556ee6" })
    }
  }, [finalReportError])

  useEffect(() => {
    if (claimHeadResponseError) {
      Swal.fire({ icon: "error", title: "Error", text: claimHeadResponseError, confirmButtonColor: "#556ee6" })
    }
  }, [claimHeadResponseError])

  useEffect(() => {
    if (!postDetail || postDetail.lifecycle_stage !== "stage_a") return

    setClaimHeadsDraft(previous => {
      if (previous.length > 0) return previous
      if (postDetail.seller_liability_choice === "seller_payable") {
        return [createShortfallHead(postDetail.total_shortfall_amount)]
      }
      return previous
    })
  }, [postDetail])

  const stats = useMemo(() => {
    if (!loadings?.length) return { total: 0, today: 0, trucks: 0, qty: 0 }

    const todayString = new Date().toDateString()
    const trucks = new Set()
    let totalQuantity = 0
    let todayCount = 0

    loadings.forEach(record => {
      if (record.truck_no) trucks.add(record.truck_no)
      if (record.date_of_loading && new Date(record.date_of_loading).toDateString() === todayString) todayCount += 1
      if (Array.isArray(record.loadingCommodityDetails)) {
        record.loadingCommodityDetails.forEach(commodity => {
          totalQuantity += parseFloat(commodity.loaded_quantity || 0)
        })
      }
    })

    return {
      total: loadings.length,
      today: todayCount,
      trucks: trucks.size,
      qty: Number(totalQuantity.toFixed(2)),
    }
  }, [loadings])

  const filteredLoadings = useMemo(() => {
    if (!loadings?.length) return []
    if (!searchTerm.trim()) return loadings

    const query = searchTerm.toLowerCase()
    return loadings.filter(record => (
      (record.contract_number || "").toLowerCase().includes(query) ||
      (record.truck_no || "").toLowerCase().includes(query) ||
      (record.driver_name || "").toLowerCase().includes(query) ||
      (record.invoice_number || "").toLowerCase().includes(query)
    ))
  }, [loadings, searchTerm])

  const groupedLoadings = useMemo(() => {
    const groupedMap = new Map()
    filteredLoadings.forEach(record => {
      const key = record.contract_number || "(No Contract)"
      if (!groupedMap.has(key)) groupedMap.set(key, [])
      groupedMap.get(key).push(record)
    })
    return Array.from(groupedMap.entries()).sort(([, first], [, second]) => second.length - first.length)
  }, [filteredLoadings])

  const detail = postDetail
  const detailStatus = detail?.status_of_claim || "pending"
  const detailState = POST_STATE[detailStatus] || POST_STATE.pending
  const stageMeta = STAGE_META[detail?.lifecycle_stage] || STAGE_META.stage_a
  const hasFinalReport = detail?.lifecycle_stage === "stage_b"
  const sellerCanChooseLiability = myRole === "seller" && detail?.lifecycle_stage === "stage_a" && !detail?.seller_liability_choice
  const buyerCanSubmitFinalReport = myRole === "buyer" && detail?.lifecycle_stage === "stage_a" && Boolean(detail?.seller_liability_choice)
  const sellerCanRespondToClaimHeads = myRole === "seller" && detail?.lifecycle_stage === "stage_b"

  const toggleGroup = key => setExpandedGroups(previous => {
    const next = new Set(previous)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  const hasPostUnloadingPermission = async record => {
    if (!record?.contract_id) return false

    try {
      const endpoint = GET_CONTRACT_MY_ROLE.replace(":id", record.contract_id)
      const response = await get(endpoint)
      const roles = (response?.my_roles || []).map(role => role.toLowerCase())
      return roles.some(role => role.includes("buyer") || role.includes("seller"))
    } catch {
      return false
    }
  }

  const handleUpdateLoading = async record => {
    const allowed = await hasPostUnloadingPermission(record)
    if (!allowed) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: "You do not have permission for this action. Only the buyer or seller party on this contract can open the workflow.",
        confirmButtonColor: "#556ee6",
      })
      return
    }

    handleSelectLoading(record)
  }

  const fetchRoleForContract = async contractId => {
    if (!contractId) {
      setMyRole("buyer")
      return
    }

    setRoleLoading(true)
    try {
      const response = await get(GET_CONTRACT_MY_ROLE.replace(":id", contractId))
      const roles = (response?.my_roles || []).map(role => role.toLowerCase())
      if (roles.some(role => role.includes("seller"))) setMyRole("seller")
      else if (roles.some(role => role.includes("buyer"))) setMyRole("buyer")
      else setMyRole("buyer")
    } catch {
      setMyRole("buyer")
    } finally {
      setRoleLoading(false)
    }
  }

  const resetDraftState = record => {
    const today = new Date().toISOString().split("T")[0]
    setCommodityEntries((record?.loadingCommodityDetails || []).map(() => ({ selected: true, received_qty: "" })))
    setStageAForm({ date_of_completion_of_unloading: today, remarks: "" })
    setClaimHeadsDraft([])
    setWeightFile(null)
    setQualityFile(null)
    setDeductionFile(null)
    setClaimResponseDrafts({})
    setPartialResponseHeadId(null)
    setCustomHeadCounter(1)
    setPendingStageASubmit(false)
    setUploadingFinalReport(false)
  }

  const handleSelectLoading = async (record, fallbackUnloadingId = null) => {
    const unloadingId = fallbackUnloadingId || record?.contract_unloading_id || record?.contractUnloading?.id || record?.contractUnloadingId || null
    const normalizedRecord = unloadingId
      ? { ...record, contract_unloading_id: unloadingId }
      : record

    setSelectedLoading(normalizedRecord)
    dispatch(clearPostUnloadingState())
    dispatch(clearContractUnloadingState())
    resetDraftState(normalizedRecord)
    setModalOpen(true)
    await fetchRoleForContract(normalizedRecord.contract_id)
    if (unloadingId) {
      dispatch(getPostUnloadingDetail(unloadingId))
    }
  }

  useEffect(() => {
    if (hasAppliedDeepLink) return
    if (!prefillPostUnloading) return
    if (!Array.isArray(loadings) || loadings.length === 0) return

    const byUnloadingId = prefillPostUnloading.contractUnloadingId
      ? loadings.find(record => (
        String(record.contract_unloading_id || record.contractUnloading?.id || record.contractUnloadingId || "") === String(prefillPostUnloading.contractUnloadingId)
      ))
      : null

    const byLoadingId = !byUnloadingId && prefillPostUnloading.contractLoadingId
      ? loadings.find(record => (
        String(record.id || record.contract_loading_id || record.contractLoading?.id || "") === String(prefillPostUnloading.contractLoadingId)
      ))
      : null

    const byContractAndTruck = !byUnloadingId && !byLoadingId && prefillPostUnloading.contractId && prefillPostUnloading.truckNo
      ? loadings.find(record => (
        String(record.contract_id || "") === String(prefillPostUnloading.contractId) &&
        String(record.truck_no || "").toLowerCase() === String(prefillPostUnloading.truckNo).toLowerCase()
      ))
      : null

    const targetRecord = byUnloadingId || byLoadingId || byContractAndTruck
    if (targetRecord && !modalOpen) {
      setHasAppliedDeepLink(true)
      handleSelectLoading(targetRecord, prefillPostUnloading.contractUnloadingId || null)
    } else if (!targetRecord && !modalOpen && prefillPostUnloading.contractUnloadingId) {
      const fallbackRecord = {
        contract_id: prefillPostUnloading.contractId || null,
        contract_number: prefillPostUnloading.contractNumber || "",
        truck_no: prefillPostUnloading.truckNo || "",
        loadingCommodityDetails: [],
      }
      setHasAppliedDeepLink(true)
      handleSelectLoading(fallbackRecord, prefillPostUnloading.contractUnloadingId)
    }
  }, [prefillPostUnloading, loadings, hasAppliedDeepLink, modalOpen])

  const closeModal = () => {
    setModalOpen(false)
    setSelectedLoading(null)
    resetDraftState(null)
    dispatch(clearPostUnloadingState())
    dispatch(clearContractUnloadingState())
  }

  const chooseSingleFile = (event, setter) => {
    const file = event.target.files?.[0]
    if (!file) return
    setter({ file, name: file.name })
    event.target.value = ""
  }

  const ensureStageAValidation = () => {
    const selectedRows = commodityEntries.filter(entry => entry.selected)
    if (selectedRows.length === 0) {
      return "Select at least one commodity."
    }
    const missingContractCommodityDetail = selectedCommodities.some((commodity, index) => {
      const entry = commodityEntries[index]
      if (!entry?.selected) return false
      return !commodity?.contract_commodity_detail_id
    })
    if (missingContractCommodityDetail) {
      return "Contract commodity mapping is missing for one or more selected commodities."
    }

    const hasBlankReceivedQty = selectedRows.some(entry => entry.received_qty === "")
    if (hasBlankReceivedQty) {
      return "Enter received quantity for each selected commodity."
    }

    if (!stageASummary.totalShortfallAmount && stageASummary.totalShortfallAmount !== 0) {
      return "Shortfall amount could not be calculated."
    }

    return null
  }

  const handleStageASubmit = () => {
    const validationMessage = ensureStageAValidation()
    if (validationMessage) {
      Swal.fire({ icon: "warning", title: "Incomplete Stage A", text: validationMessage, confirmButtonColor: "#556ee6" })
      return
    }

    if (selectedLoading?.contract_unloading_id) {
      dispatch(submitPostUnloading(selectedLoading.contract_unloading_id, {
        date_of_completion_of_unloading: stageAForm.date_of_completion_of_unloading || undefined,
        quantity_at_destination: stageASummary.quantityAtDestination,
        quantity_unit: stageASummary.quantityUnit,
        shortfall_in_quantity: stageASummary.shortfallQuantity,
        shortfall_quantity_unit: stageASummary.quantityUnit,
        total_shortfall_amount: stageASummary.totalShortfallAmount,
        ...(stageAForm.remarks.trim() && { remarks: stageAForm.remarks.trim() }),
        commodities: selectedCommodities.map((commodity, index) => {
          const entry = commodityEntries[index]
          if (!entry?.selected || entry.received_qty === "") return null

          const loaded = parseFloat(commodity.loaded_quantity || 0)
          const received = parseFloat(entry.received_qty || 0)
          const shortfall = Math.max(0, loaded - received)

          return {
            commodity_category_id: commodity.commodity_category_id,
            commodity_subcategory_id: commodity.commodity_subcategory_id,
            commodity_variety_id: commodity.commodity_variety_id,
            contract_commodity_detail_id: commodity.contract_commodity_detail_id,
            quantity_at_destination: Number(received.toFixed(2)),
            quantity_unit: commodity.loaded_quantity_unit || stageASummary.quantityUnit,
            shortfall_in_quantity: Number(shortfall.toFixed(2)),
            shortfall_quantity_unit: commodity.loaded_quantity_unit || stageASummary.quantityUnit,
          }
        }).filter(Boolean),
      }))
      return
    }

    setPendingStageASubmit(true)
    dispatch(createContractUnloading({
      contract_loading_id: selectedLoading.id,
      contract_number: selectedLoading.contract_number,
      contract_id: selectedLoading.contract_id,
      invoice_id: selectedLoading.invoice_id,
      expected_arrival_date: new Date().toISOString(),
      actual_arrival_date: new Date().toISOString(),
      destination_location: "Warehouse",
      unloading_status: "pending",
    }))
  }

  const handleLiabilityChoice = liabilityChoice => {
    if (!detail?.contract_unloading_id) return

    const choiceLabel = liabilityChoice === "transporter_payable"
      ? "Transporter / vehicle owner is liable"
      : "Seller is liable"

    Swal.fire({
      title: "Confirm liability choice",
      text: `Record this choice: ${choiceLabel}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#556ee6",
      cancelButtonColor: "#adb5bd",
      confirmButtonText: "Confirm",
    }).then(result => {
      if (result.isConfirmed) {
        dispatch(submitPostUnloadingLiabilityChoice(detail.contract_unloading_id, { liability_choice: liabilityChoice }))
      }
    })
  }

  const updateClaimHeadDraft = (localId, field, value) => {
    setClaimHeadsDraft(previous => previous.map(head => {
      if (head.localId !== localId) return head
      if (field === "claim_head_code" && value === "SHORTFALL") {
        return {
          ...head,
          claim_head_code: value,
          claim_head_name: CLAIM_HEAD_TEMPLATES.SHORTFALL,
          claim_amount: Number(detail?.total_shortfall_amount || 0).toFixed(2),
        }
      }
      if (field === "claim_head_code" && value === "QUALITY") {
        return {
          ...head,
          claim_head_code: value,
          claim_head_name: CLAIM_HEAD_TEMPLATES.QUALITY,
        }
      }
      return { ...head, [field]: value }
    }))
  }

  const addShortfallHead = () => {
    setClaimHeadsDraft(previous => {
      if (previous.some(head => head.claim_head_code === "SHORTFALL")) return previous
      return [...previous, createShortfallHead(detail?.total_shortfall_amount)]
    })
  }

  const addQualityHead = () => {
    setClaimHeadsDraft(previous => {
      if (previous.some(head => head.claim_head_code === "QUALITY")) return previous
      return [...previous, createQualityHead()]
    })
  }

  const addCustomHead = () => {
    setClaimHeadsDraft(previous => [...previous, createCustomHead(customHeadCounter)])
    setCustomHeadCounter(previous => previous + 1)
  }

  const removeClaimHead = localId => {
    setClaimHeadsDraft(previous => previous.filter(head => head.localId !== localId))
  }

  const validateClaimHeads = () => {
    if (!claimHeadsDraft.length) return "Add at least one claim head."

    const shortfallHeads = claimHeadsDraft.filter(head => head.claim_head_code === "SHORTFALL")
    const qualityHeads = claimHeadsDraft.filter(head => head.claim_head_code === "QUALITY")

    if (shortfallHeads.length > 1) return "Only one SHORTFALL head is allowed."
    if (qualityHeads.length > 1) return "Only one QUALITY head is allowed."

    if (detail?.seller_liability_choice === "seller_payable" && shortfallHeads.length === 0) {
      return "SHORTFALL head is mandatory when seller is liable."
    }

    if (shortfallHeads[0] && Number(shortfallHeads[0].claim_amount || 0) !== Number(detail?.total_shortfall_amount || 0)) {
      return "SHORTFALL head amount must exactly match the Stage A shortfall amount."
    }

    const incompleteHead = claimHeadsDraft.find(head => (
      !head.claim_head_code ||
      !head.claim_head_name.trim() ||
      head.claim_amount === "" ||
      Number(head.claim_amount) < 0
    ))

    if (incompleteHead) {
      return "Complete code, name, and amount for every claim head."
    }

    if (!weightFile || !qualityFile || !deductionFile) {
      return "Upload final weight ticket, final quality report, and deduction calculation sheet."
    }

    return null
  }

  const handleFinalReportSubmit = async () => {
    if (!detail?.contract_unloading_id) return

    const validationMessage = validateClaimHeads()
    if (validationMessage) {
      Swal.fire({ icon: "warning", title: "Incomplete Stage B", text: validationMessage, confirmButtonColor: "#556ee6" })
      return
    }

    try {
      setUploadingFinalReport(true)
      const finalWeightKey = await uploadFileToS3(weightFile.file, "post_unloading", selectedLoading?.contract_id)
      const finalQualityKey = await uploadFileToS3(qualityFile.file, "post_unloading", selectedLoading?.contract_id)
      const deductionKey = await uploadFileToS3(deductionFile.file, "post_unloading", selectedLoading?.contract_id)

      const claimHeadsPayload = []
      for (const head of claimHeadsDraft) {
        let supportingDocumentKey = null
        if (head.supportingFile?.file) {
          supportingDocumentKey = await uploadFileToS3(head.supportingFile.file, "post_unloading", selectedLoading?.contract_id)
        }

        claimHeadsPayload.push({
          claim_head_code: head.claim_head_code,
          claim_head_name: head.claim_head_name.trim(),
          claim_amount: Number(parseFloat(head.claim_amount || 0).toFixed(2)),
          ...(head.basis_for_claim.trim() && { basis_for_claim: head.basis_for_claim.trim() }),
          ...(supportingDocumentKey && { supporting_documents: supportingDocumentKey }),
        })
      }

      dispatch(submitPostUnloadingFinalReport(detail.contract_unloading_id, {
        final_weight_scale_ticket: finalWeightKey,
        final_quality_report: finalQualityKey,
        deduction_discount_calculation: deductionKey,
        claim_heads: claimHeadsPayload,
      }))
    } catch (error) {
      const message = error?.response?.data?.message || error?.message || "Failed to upload final report documents"
      Swal.fire({ icon: "error", title: "Error", text: message, confirmButtonColor: "#556ee6" })
    } finally {
      setUploadingFinalReport(false)
    }
  }

  const updateClaimResponseDraft = (headId, field, value) => {
    setClaimResponseDrafts(previous => ({
      ...previous,
      [headId]: {
        ...(previous[headId] || {}),
        [field]: value,
      },
    }))
  }

  const submitClaimHeadResponse = (head, response) => {
    if (!detail?.contract_unloading_id || !head?.id) return

    const draft = claimResponseDrafts[head.id] || {}
    const payload = { response }
    if (draft.seller_remarks?.trim()) payload.seller_remarks = draft.seller_remarks.trim()

    if (response === "partial") {
      if (draft.accepted_amount === "" || draft.accepted_amount === undefined) {
        Swal.fire({ icon: "warning", title: "Accepted amount required", text: "Enter the amount accepted for partial settlement.", confirmButtonColor: "#556ee6" })
        return
      }

      const acceptedAmount = Number(draft.accepted_amount)
      const claimAmount = Number(head.claim_amount || 0)
      if (acceptedAmount < 0 || acceptedAmount >= claimAmount) {
        Swal.fire({ icon: "warning", title: "Invalid accepted amount", text: "Partial accepted amount must be zero or more and less than the claim amount.", confirmButtonColor: "#556ee6" })
        return
      }
      payload.accepted_amount = Number(acceptedAmount.toFixed(2))
    }

    dispatch(submitPostUnloadingClaimHeadResponse(detail.contract_unloading_id, head.id, payload))
    setPartialResponseHeadId(null)
  }

  const renderInfoBox = (label, value, color = "#556ee6") => (
    <div className="rounded-2 p-2" style={{ background: "#f8f9fa", border: "1px solid #eff2f7" }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.5px", color: "#adb5bd", marginBottom: 2 }}>{label}</div>
      <div className="fw-semibold" style={{ fontSize: 13, color: value ? color : "#adb5bd" }}>{value || "—"}</div>
    </div>
  )

  const renderDocLink = (label, path) => {
    if (!path) return null

    const handleOpen = async () => {
      try {
        let finalUrl = path
        if (!/^https?:\/\//i.test(path)) {
          const response = await getJwtUploadDownloadUrl({ key: path, sensitive: true })
          finalUrl = response?.download_url || response?.url || response?.data?.download_url || response?.data?.url
          if (!finalUrl) throw new Error("Could not get document URL")
        }
        window.open(finalUrl, "_blank", "noopener,noreferrer")
      } catch {
        window.open(path, "_blank", "noopener,noreferrer")
      }
    }

    return (
      <button
        type="button"
        onClick={handleOpen}
        className="d-inline-flex align-items-center gap-1 rounded-2 px-2 py-1"
        style={{ background: "#eef0fb", color: "#556ee6", fontSize: 12, fontWeight: 600, textDecoration: "none", border: "none" }}
      >
        <i className="mdi mdi-file-outline" />
        {label}
      </button>
    )
  }

  const renderSingleUploadField = (label, inputId, fileValue, setFileValue, required = false) => (
    <div>
      <Label className="mb-1" style={{ fontSize: 13 }}>
        {label}{required ? <span className="text-danger"> *</span> : null}
      </Label>
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <input type="file" id={inputId} hidden accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls" onChange={event => chooseSingleFile(event, setFileValue)} />
        <Button size="sm" color="secondary" outline onClick={() => document.getElementById(inputId).click()}>
          <i className="mdi mdi-file-upload me-1" />Browse
        </Button>
        {fileValue && (
          <span className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1" style={{ background: "#f8f9fa", border: "1px solid #e9ecef", fontSize: 12 }}>
            <i className="mdi mdi-file-document-outline text-primary" />
            {fileValue.name}
            <button type="button" className="btn btn-link p-0 text-danger" onClick={() => setFileValue(null)}>
              <i className="mdi mdi-close-circle" />
            </button>
          </span>
        )}
      </div>
    </div>
  )

  const renderWorkflowRail = () => {
    const currentStage = detail?.lifecycle_stage || "stage_a"
    const steps = [
      {
        id: "stage_a",
        title: "Stage A",
        caption: detail ? "Buyer saved quantities and shortfall" : "Buyer initiates quantities and shortfall",
        active: currentStage === "stage_a" || currentStage === "stage_b",
      },
      {
        id: "liability",
        title: "Seller Liability",
        caption: detail?.seller_liability_choice ? LIABILTY_COPY[detail.seller_liability_choice]?.title : "Seller chooses liability within 2 hours",
        active: Boolean(detail?.seller_liability_choice),
      },
      {
        id: "stage_b",
        title: "Stage B",
        caption: hasFinalReport ? "Final report and claim heads submitted" : "Buyer submits final report and claim heads",
        active: hasFinalReport,
      },
      {
        id: "settlement",
        title: "Settlement",
        caption: detail?.settlement_status === "settled" ? "All heads processed" : "Seller responds head by head",
        active: detail?.settlement_status === "settled",
      },
    ]

    return (
      <div className="rounded-3 p-3 mb-4" style={{ background: "linear-gradient(135deg,#f8fbff,#f7fcfa)", border: "1px solid #e6edf5" }}>
        <div className="fw-semibold mb-3" style={{ color: "#1a1f36" }}>Workflow at a glance</div>
        <Row className="g-3">
          {steps.map((step, index) => (
            <Col md={3} sm={6} key={step.id}>
              <div className="h-100 rounded-3 p-3" style={{ background: step.active ? "#ffffff" : "rgba(255,255,255,0.55)", border: `1px solid ${step.active ? "#cfe3ff" : "#e9ecef"}` }}>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold" style={{ width: 26, height: 26, background: step.active ? "#556ee6" : "#d9dee7", color: "#fff", fontSize: 12 }}>{index + 1}</span>
                  <span className="fw-semibold" style={{ fontSize: 13, color: "#1a1f36" }}>{step.title}</span>
                </div>
                <div className="text-muted" style={{ fontSize: 12, lineHeight: 1.5 }}>{step.caption}</div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    )
  }

  const renderCommoditiesTable = (commodities, readOnly = false) => {
    if (!commodities.length) return null

    return (
      <div className="mb-4">
        <Label className="mb-2" style={{ fontSize: 13, fontWeight: 600 }}>
          Commodity Breakdown{!readOnly ? <span className="text-danger"> *</span> : null}
        </Label>
        <div className="rounded-2 overflow-hidden" style={{ border: "1px solid #e9ecef" }}>
          <div className="d-flex align-items-center px-3 py-2" style={{ background: "#f8f9fa", borderBottom: "1px solid #e9ecef", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.4px", color: "#9ca3af", gap: 8 }}>
            {!readOnly && <div style={{ width: 28, flexShrink: 0 }} />}
            <div style={{ flex: "3 1 0" }}>Commodity</div>
            <div style={{ flex: "1 1 110px", textAlign: "right", minWidth: 100 }}>Contract Price</div>
            <div style={{ flex: "1 1 80px", textAlign: "right", minWidth: 70 }}>Loaded Qty</div>
            <div style={{ flex: "2 1 120px", textAlign: "center", minWidth: 120 }}>{readOnly ? "Received Qty" : "Received at Destination"}</div>
            <div style={{ flex: "1 1 80px", textAlign: "right", minWidth: 70 }}>Shortfall</div>
            <div style={{ flex: "1 1 90px", textAlign: "right", minWidth: 80 }}>Shortfall Amt</div>
          </div>
          {commodities.map((commodity, index) => {
            const entry = commodityEntries[index] || { selected: true, received_qty: "" }
            const loaded = parseFloat(commodity.loaded_quantity || 0)
            const received = readOnly
              ? parseFloat(commodity.quantity_at_destination || 0)
              : parseFloat(entry.received_qty || 0)
            const shortfall = readOnly
              ? parseFloat(commodity.shortfall_in_quantity || 0)
              : entry.received_qty !== "" ? Math.max(0, loaded - received) : null
            const shortfallAmount = shortfall !== null ? shortfall * parseFloat(commodity.price || 0) : null

            return (
              <div key={commodity.id || index} className="d-flex align-items-center px-3 py-2" style={{ borderBottom: index < commodities.length - 1 ? "1px solid #f3f4f6" : "none", background: readOnly || entry.selected ? "#fff" : "#fafbfc", gap: 8 }}>
                {!readOnly && (
                  <div style={{ width: 28, flexShrink: 0 }}>
                    <input
                      type="checkbox"
                      checked={entry.selected}
                      style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#556ee6" }}
                      onChange={event => setCommodityEntries(previous => previous.map((previousEntry, previousIndex) => (
                        previousIndex === index
                          ? { ...previousEntry, selected: event.target.checked, received_qty: event.target.checked ? previousEntry.received_qty : "" }
                          : previousEntry
                      )))}
                    />
                  </div>
                )}
                <div style={{ flex: "3 1 0", fontSize: 13, opacity: readOnly || entry.selected ? 1 : 0.45 }}>
                  <span className="fw-semibold text-dark">{getCommodityLabel(commodity)}</span>
                </div>
                <div style={{ flex: "1 1 110px", minWidth: 100, textAlign: "right", fontSize: 13 }}>
                  <span className="fw-semibold">{commodity.price ? fmtAmount(commodity.price) : "-"}</span>
                  <span className="text-muted" style={{ fontSize: 11 }}> / {commodity.price_unit || commodity.loaded_quantity_unit || commodity.quantity_unit || "-"}</span>
                </div>
                <div style={{ flex: "1 1 80px", minWidth: 70, textAlign: "right", fontSize: 13 }}>
                  <span className="fw-semibold">{commodity.loaded_quantity || "—"}</span>
                  <span className="text-muted" style={{ fontSize: 11 }}> {commodity.loaded_quantity_unit || commodity.quantity_unit || ""}</span>
                </div>
                <div style={{ flex: "2 1 120px", minWidth: 120, paddingLeft: 8, paddingRight: 4 }}>
                  {readOnly ? (
                    <div className="text-end fw-semibold" style={{ fontSize: 13 }}>
                      {commodity.quantity_at_destination || "—"} {commodity.quantity_unit || ""}
                    </div>
                  ) : (
                    <Input
                      type="number"
                      bsSize="sm"
                      min="0"
                      max={loaded}
                      placeholder="0.00"
                      disabled={!entry.selected}
                      value={entry.received_qty}
                      style={{ textAlign: "right" }}
                      onChange={event => {
                        const nextValue = event.target.value
                        if (nextValue !== "" && parseFloat(nextValue) > loaded) return
                        setCommodityEntries(previous => previous.map((previousEntry, previousIndex) => (
                          previousIndex === index ? { ...previousEntry, received_qty: nextValue } : previousEntry
                        )))
                      }}
                    />
                  )}
                </div>
                <div style={{ flex: "1 1 80px", minWidth: 70, textAlign: "right", fontSize: 13, fontWeight: 600 }}>
                  {shortfall !== null ? `${shortfall.toFixed(2)} ${commodity.shortfall_quantity_unit || commodity.loaded_quantity_unit || ""}` : "—"}
                </div>
                <div style={{ flex: "1 1 90px", minWidth: 80, textAlign: "right", fontSize: 13, fontWeight: 600, color: "#f46a6a" }}>
                  {shortfallAmount !== null ? fmtAmount(shortfallAmount) : "—"}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <Container fluid>
        <Breadcrumb title={t("Post Unloading Details")} breadcrumbItem={t("Post Unloading Details")} />

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#34c38f,#50a5f1)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(52,195,143,0.3)" }}>
            <i className="bx bx-truck" style={{ fontSize: 24, color: "#fff" }} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>Post-Unloading Details</h4>
            <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
              {loadingsLoading ? "Loading…" : `${(loadings || []).length} loading record${(loadings || []).length !== 1 ? "s" : ""} — select a trip to work through Stage A, liability choice, and Stage B`}
            </p>
          </div>
        </div>

        {!loadingsLoading && stats.total > 0 && (
          <Row className="g-3 mb-4">
            <Col xs={6} sm={3}><StatCard icon="bx bx-truck" label="Total Loadings" value={stats.total} color="#556ee6" bg="#eef0fb" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-calendar-check" label="Today" value={stats.today} color="#0ab39c" bg="#e6f9f6" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-car" label="Unique Trucks" value={stats.trucks} color="#f1b44c" bg="#fdf6e3" /></Col>
            <Col xs={6} sm={3}><StatCard icon="bx bx-cube" label="Total Qty" value={stats.qty} color="#6f42c1" bg="#f0ebff" /></Col>
          </Row>
        )}

        <div style={{ background: "#fff", border: "1px solid #e9ecef", borderRadius: 12, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ flex: "1 1 260px", position: "relative", minWidth: 200 }}>
            <i className="bx bx-search" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 16 }} />
            <input
              type="text"
              placeholder="Search contract no., truck, driver, invoice…"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              style={{ width: "100%", paddingLeft: 34, paddingRight: 12, height: 38, border: "1px solid #e9ecef", borderRadius: 8, fontSize: 13, outline: "none", color: "#374151", background: "#f8f9fa" }}
            />
          </div>
          {searchTerm && <button onClick={() => setSearchTerm("")} style={{ padding: "6px 14px", border: "1px solid #e9ecef", borderRadius: 8, background: "#f3f4f8", color: "#6b7280", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>Clear</button>}
          <span style={{ marginLeft: "auto", fontSize: 12, color: "#9ca3af", fontWeight: 600, whiteSpace: "nowrap" }}>
            {groupedLoadings.length} contract{groupedLoadings.length !== 1 ? "s" : ""} · {filteredLoadings.length} trip{filteredLoadings.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loadingsError && (
          <div style={{ background: "#fff0f0", border: "1px solid #f46a6a30", borderRadius: 10, padding: "12px 18px", marginBottom: 16, color: "#f46a6a", fontSize: 13 }}>
            <i className="bx bx-error-circle me-2" />{loadingsError}
          </div>
        )}

        {loadingsLoading && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <Spinner style={{ width: 40, height: 40, color: "#34c38f" }} />
            <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading records…</p>
          </div>
        )}

        {!loadingsLoading && filteredLoadings.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #d0eed9" }}>
            <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#eafbf4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <i className="bx bx-truck" style={{ fontSize: 34, color: "#34c38f" }} />
            </div>
            <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>{searchTerm ? "No matching records" : "No loading records yet"}</h5>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>{searchTerm ? "Try adjusting your search." : "Loading records will appear here once added."}</p>
          </div>
        )}

        {!loadingsLoading && filteredLoadings.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {groupedLoadings.map(([contractNo, records]) => {
              const isOpen = expandedGroups.has(contractNo) || records.length === 1
              const groupQty = records.reduce((sum, record) => (
                sum + (Array.isArray(record.loadingCommodityDetails)
                  ? record.loadingCommodityDetails.reduce((nestedSum, commodity) => nestedSum + parseFloat(commodity.loaded_quantity || 0), 0)
                  : 0)
              ), 0)
              const uniqueTrucks = [...new Set(records.map(record => record.truck_no).filter(Boolean))]

              return (
                <div key={contractNo} style={{ background: "#fff", border: "1px solid #e9ecef", borderLeft: `4px solid ${records.length > 1 ? "#34c38f" : "#556ee6"}`, borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,0.05)", overflow: "hidden" }}>
                  <div onClick={() => records.length > 1 && toggleGroup(contractNo)} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, padding: "14px 20px", background: records.length > 1 ? "#f8fffc" : "#fff", cursor: records.length > 1 ? "pointer" : "default", borderBottom: isOpen ? "1px solid #e9ecef" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "0 0 auto" }}>
                      <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: records.length > 1 ? "#eafbf4" : "#eef0fb", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="bx bx-file" style={{ fontSize: 20, color: records.length > 1 ? "#34c38f" : "#556ee6" }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: "#1a1f36" }}>{contractNo}</p>
                        <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                          {records.length} trip{records.length !== 1 ? "s" : ""}{uniqueTrucks.length > 0 ? ` · ${uniqueTrucks.length} truck${uniqueTrucks.length !== 1 ? "s" : ""}` : ""}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", flex: "1 1 auto" }}>
                      {records.length > 1 && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#eafbf4", color: "#34c38f", fontSize: 11, fontWeight: 700, border: "1px solid #34c38f20" }}>
                          <i className="bx bx-trip" style={{ fontSize: 12 }} />{records.length} Trips
                        </span>
                      )}
                      {groupQty > 0 && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 700, border: "1px solid #f1b44c20" }}>
                          <i className="bx bx-cube" style={{ fontSize: 12 }} />
                          {groupQty % 1 === 0 ? groupQty.toLocaleString("en-IN") : groupQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                        </span>
                      )}
                      {uniqueTrucks.slice(0, 3).map(truckNumber => (
                        <span key={truckNumber} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 11px", borderRadius: 20, background: "#eef0fb", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #556ee620" }}>
                          <i className="bx bx-car" style={{ fontSize: 12 }} />{truckNumber}
                        </span>
                      ))}
                      {uniqueTrucks.length > 3 && <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600 }}>+{uniqueTrucks.length - 3} more</span>}
                    </div>

                    {records.length > 1 ? (
                      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
                        <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>{isOpen ? "Collapse" : "Expand"}</span>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f3f4f8", display: "flex", alignItems: "center", justifyContent: "center", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
                          <i className="bx bx-chevron-down" style={{ fontSize: 18, color: "#6b7280" }} />
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={event => { event.stopPropagation(); handleUpdateLoading(records[0]) }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, marginLeft: "auto", background: "#34c38f", color: "#fff", border: "none", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(52,195,143,0.3)" }}>
                        <i className="bx bx-check-circle" style={{ fontSize: 15 }} />Select
                      </button>
                    )}
                  </div>

                  {isOpen && records.length > 1 && (
                    <div style={{ background: "#fafbfc" }}>
                      {records.map((record, index) => {
                        const tripQty = Array.isArray(record.loadingCommodityDetails)
                          ? record.loadingCommodityDetails.reduce((sum, commodity) => sum + parseFloat(commodity.loaded_quantity || 0), 0)
                          : 0

                        return (
                          <div key={record.id || index} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, padding: "12px 20px 12px 28px", borderBottom: index < records.length - 1 ? "1px solid #e9ecef" : "none" }} onMouseEnter={event => { event.currentTarget.style.background = "#f0fff8" }} onMouseLeave={event => { event.currentTarget.style.background = "transparent" }}>
                            <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, background: "#34c38f20", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: "#34c38f" }}>#{index + 1}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 130, flex: "0 0 auto" }}>
                              <i className="bx bx-truck" style={{ fontSize: 16, color: "#34c38f" }} />
                              <div>
                                <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#1a1f36" }}>{record.truck_no || "—"}</p>
                                <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{fmtDate(record.date_of_loading)}</p>
                              </div>
                            </div>
                            <div style={{ minWidth: 100, flex: "0 0 auto" }}>
                              <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Invoice</p>
                              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151" }}>{record.invoice_number || "—"}</p>
                            </div>
                            <div style={{ flex: "1 1 120px", minWidth: 0 }}>
                              <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase" }}>Driver</p>
                              <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{record.driver_name || "—"}</p>
                            </div>
                            {tripQty > 0 && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 600, border: "1px solid #f1b44c20", flex: "0 0 auto" }}>
                                <i className="bx bx-cube" style={{ fontSize: 11 }} />
                                {tripQty % 1 === 0 ? tripQty.toLocaleString("en-IN") : tripQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                              </span>
                            )}
                            <button type="button" onClick={event => { event.stopPropagation(); handleUpdateLoading(record) }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 7, marginLeft: "auto", background: "#34c38f", color: "#fff", border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flex: "0 0 auto" }}>
                              <i className="bx bx-check-circle" style={{ fontSize: 13 }} />Select
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <Modal isOpen={modalOpen} toggle={closeModal} size="xl" scrollable centered>
          <ModalHeader toggle={closeModal} style={{ borderBottom: "3px solid #34c38f" }}>
            <div className="d-flex align-items-center gap-3">
              <span className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white" style={{ width: 38, height: 38, background: "#34c38f", fontSize: 14, flexShrink: 0 }}>
                {(selectedLoading?.truck_no || "T").charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="fw-semibold" style={{ fontSize: 15 }}>{selectedLoading?.truck_no || "—"}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{selectedLoading?.contract_number || "—"}</div>
              </div>
              {!roleLoading && myRole && (
                <span className="badge rounded-pill ms-2" style={{ background: myRole === "buyer" ? "#eef0fb" : "#eafbf4", color: myRole === "buyer" ? "#556ee6" : "#34c38f", textTransform: "capitalize", fontSize: 12 }}>
                  {myRole}
                </span>
              )}
            </div>
          </ModalHeader>

          <ModalBody className="p-4">
            {(loadingDetail || roleLoading) && (
              <div className="text-center py-5">
                <Spinner color="success" />
                <div className="text-muted mt-2" style={{ fontSize: 13 }}>{roleLoading ? "Detecting your role…" : "Loading post-unloading details…"}</div>
              </div>
            )}

            {!loadingDetail && !roleLoading && (
              <>
                {renderWorkflowRail()}

                {detail && (
                  <>
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="rounded-pill px-3 py-1 fw-semibold" style={{ background: stageMeta.bg, color: stageMeta.color, fontSize: 12 }}>
                          {stageMeta.title}
                        </span>
                        <span className="text-muted" style={{ fontSize: 13 }}>{stageMeta.subtitle}</span>
                      </div>
                      <span className="rounded-pill fw-semibold" style={{ background: detailState.bg, color: detailState.color, fontSize: 12, padding: "3px 10px" }}>
                        <i className={`mdi ${detailState.icon} me-1`} />{detailState.label}
                      </span>
                    </div>

                    <Row className="g-2 mb-3">
                      <Col md={3} xs={6}>{renderInfoBox("Completion Date", fmtDate(detail.date_of_completion_of_unloading))}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Qty at Destination", detail.quantity_at_destination ? `${detail.quantity_at_destination} ${detail.quantity_unit || ""}` : null)}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Shortfall Qty", detail.shortfall_in_quantity ? `${detail.shortfall_in_quantity} ${detail.shortfall_quantity_unit || ""}` : null, "#f46a6a")}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Shortfall Amount", fmtAmount(detail.total_shortfall_amount), "#f46a6a")}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Claim Total", fmtAmount(detail.total_amount_of_deduction_claimed), detail.total_amount_of_deduction_claimed ? "#f46a6a" : "#556ee6")}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Accepted Amount", fmtAmount(detail.accepted_amount), "#34c38f")}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Disputed Amount", fmtAmount(detail.disputed_amount), "#f46a6a")}</Col>
                      <Col md={3} xs={6}>{renderInfoBox("Settlement", detail.settlement_status ? detail.settlement_status.toUpperCase() : null, detail.settlement_status === "settled" ? "#34c38f" : "#f1b44c")}</Col>
                    </Row>

                    <Row className="g-2 mb-3">
                      <Col md={6}>{renderInfoBox("Liability Response Deadline", fmtDateTime(detail.liability_response_deadline), "#f1b44c")}</Col>
                      <Col md={6}>{renderInfoBox("Claim Auto-Accept Deadline", fmtDateTime(detail.claim_auto_accept_deadline), "#50a5f1")}</Col>
                    </Row>

                    {detail.seller_liability_choice && LIABILTY_COPY[detail.seller_liability_choice] && (
                      <div className="rounded-3 p-3 mb-4" style={{ background: LIABILTY_COPY[detail.seller_liability_choice].bg, border: `1px solid ${LIABILTY_COPY[detail.seller_liability_choice].color}33` }}>
                        <div className="fw-semibold mb-1" style={{ color: LIABILTY_COPY[detail.seller_liability_choice].color }}>{LIABILTY_COPY[detail.seller_liability_choice].title}</div>
                        <div style={{ fontSize: 13, color: "#5f6b7a" }}>{LIABILTY_COPY[detail.seller_liability_choice].note}</div>
                      </div>
                    )}

                    {detail.remarks && (
                      <div className="rounded-3 p-3 mb-4" style={{ background: "#f8f9fa", border: "1px solid #e9ecef" }}>
                        <div className="fw-semibold mb-1" style={{ color: "#1a1f36", fontSize: 13 }}>Buyer Remarks</div>
                        <div className="text-muted" style={{ fontSize: 13 }}>{detail.remarks}</div>
                      </div>
                    )}

                    {detail.commodities?.length > 0 && renderCommoditiesTable(detail.commodities, true)}

                    {hasFinalReport && (
                      <div className="mb-4">
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                          <div className="fw-semibold" style={{ color: "#1a1f36" }}>Final Report Documents</div>
                          <div className="d-flex gap-2 flex-wrap">
                            {renderDocLink("Final Weight Ticket", detail.final_weight_scale_ticket)}
                            {renderDocLink("Final Quality Report", detail.final_quality_report)}
                            {renderDocLink("Deduction Calc", detail.deduction_discount_calculation)}
                          </div>
                        </div>
                      </div>
                    )}

                    {sellerCanChooseLiability && (
                      <div className="rounded-3 p-4 mb-4" style={{ background: "#fff", border: "1px solid #e9ecef" }}>
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                          <div>
                            <div className="fw-semibold" style={{ color: "#1a1f36" }}>Seller liability choice</div>
                            <div className="text-muted" style={{ fontSize: 13 }}>Choose who bears the shortfall amount before the 2-hour deadline.</div>
                          </div>
                          {submittingLiabilityChoice && <Spinner size="sm" color="primary" />}
                        </div>
                        <Row className="g-3">
                          <Col md={6}>
                            <button type="button" className="w-100 text-start rounded-3 p-3" onClick={() => handleLiabilityChoice("transporter_payable")} disabled={submittingLiabilityChoice} style={{ border: "1px solid #d9e8ff", background: "#f7fbff" }}>
                              <div className="fw-semibold mb-1" style={{ color: "#50a5f1" }}>Transporter / vehicle owner pays</div>
                              <div className="text-muted" style={{ fontSize: 13 }}>Use this when shortfall is attributable to transport handling.</div>
                            </button>
                          </Col>
                          <Col md={6}>
                            <button type="button" className="w-100 text-start rounded-3 p-3" onClick={() => handleLiabilityChoice("seller_payable")} disabled={submittingLiabilityChoice} style={{ border: "1px solid #ffd8d8", background: "#fff9f9" }}>
                              <div className="fw-semibold mb-1" style={{ color: "#f46a6a" }}>Seller pays</div>
                              <div className="text-muted" style={{ fontSize: 13 }}>Use this when the seller accepts responsibility for the shortfall.</div>
                            </button>
                          </Col>
                        </Row>
                      </div>
                    )}

                    {buyerCanSubmitFinalReport && (
                      <div className="rounded-3 p-4 mb-4" style={{ background: "#fff", border: "1px solid #e9ecef" }}>
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                          <div>
                            <div className="fw-semibold" style={{ color: "#1a1f36" }}>Stage B: submit final report</div>
                            <div className="text-muted" style={{ fontSize: 13 }}>Upload final documents and break the claim into head-wise amounts for seller review.</div>
                          </div>
                          <div className="rounded-pill px-3 py-1" style={{ background: "#eef6ff", color: "#50a5f1", fontWeight: 700, fontSize: 12 }}>
                            Draft total: {fmtAmount(claimHeadsTotal)}
                          </div>
                        </div>

                        <Row className="g-3 mb-4">
                          <Col md={4}>{renderSingleUploadField("Final Weight Scale Ticket", "stageBWeightUpload", weightFile, setWeightFile, true)}</Col>
                          <Col md={4}>{renderSingleUploadField("Final Quality Report", "stageBQualityUpload", qualityFile, setQualityFile, true)}</Col>
                          <Col md={4}>{renderSingleUploadField("Deduction Calculation", "stageBDeductionUpload", deductionFile, setDeductionFile, true)}</Col>
                        </Row>

                        <div className="d-flex flex-wrap gap-2 mb-3">
                          <Button size="sm" color="primary" outline onClick={addShortfallHead} disabled={claimHeadsDraft.some(head => head.claim_head_code === "SHORTFALL")}>
                            <i className="mdi mdi-plus me-1" />Add SHORTFALL
                          </Button>
                          <Button size="sm" color="primary" outline onClick={addQualityHead} disabled={claimHeadsDraft.some(head => head.claim_head_code === "QUALITY")}>
                            <i className="mdi mdi-plus me-1" />Add QUALITY
                          </Button>
                          <Button size="sm" color="secondary" outline onClick={addCustomHead}>
                            <i className="mdi mdi-plus me-1" />Add Custom Head
                          </Button>
                        </div>

                        <div className="d-flex flex-column gap-3 mb-4">
                          {claimHeadsDraft.length === 0 && (
                            <div className="rounded-3 p-3 text-muted" style={{ border: "1px dashed #d9dee7", background: "#fafbfc", fontSize: 13 }}>
                              No claim heads added yet.
                            </div>
                          )}
                          {claimHeadsDraft.map(head => {
                            const isShortfallHead = head.claim_head_code === "SHORTFALL"
                            return (
                              <div key={head.localId} className="rounded-3 p-3" style={{ border: "1px solid #e9ecef", background: "#fafbfd" }}>
                                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                                  <div className="fw-semibold" style={{ color: "#1a1f36" }}>{head.claim_head_name || head.claim_head_code}</div>
                                  <button type="button" className="btn btn-link p-0 text-danger" onClick={() => removeClaimHead(head.localId)}>
                                    <i className="mdi mdi-delete-outline me-1" />Remove
                                  </button>
                                </div>
                                <Row className="g-3 mb-3">
                                  <Col md={3}>
                                    <Label style={{ fontSize: 13 }}>Head Code</Label>
                                    <Input type="select" value={head.claim_head_code} onChange={event => updateClaimHeadDraft(head.localId, "claim_head_code", event.target.value)}>
                                      <option value="SHORTFALL">SHORTFALL</option>
                                      <option value="QUALITY">QUALITY</option>
                                      {head.claim_head_code.startsWith("CUSTOM_") && <option value={head.claim_head_code}>{head.claim_head_code}</option>}
                                    </Input>
                                  </Col>
                                  <Col md={5}>
                                    <Label style={{ fontSize: 13 }}>Head Name</Label>
                                    <Input type="text" value={head.claim_head_name} readOnly={isShortfallHead} onChange={event => updateClaimHeadDraft(head.localId, "claim_head_name", event.target.value)} />
                                  </Col>
                                  <Col md={4}>
                                    <Label style={{ fontSize: 13 }}>Claim Amount</Label>
                                    <Input type="number" min="0" value={head.claim_amount} readOnly={isShortfallHead} onChange={event => updateClaimHeadDraft(head.localId, "claim_amount", event.target.value)} />
                                  </Col>
                                </Row>
                                <Row className="g-3 align-items-end">
                                  <Col md={8}>
                                    <Label style={{ fontSize: 13 }}>Basis for Claim</Label>
                                    <Input type="textarea" rows={2} value={head.basis_for_claim} onChange={event => updateClaimHeadDraft(head.localId, "basis_for_claim", event.target.value)} placeholder="Reason or calculation basis" />
                                  </Col>
                                  <Col md={4}>
                                    {renderSingleUploadField("Supporting Document", `supporting-${head.localId}`, head.supportingFile, fileValue => updateClaimHeadDraft(head.localId, "supportingFile", fileValue), false)}
                                  </Col>
                                </Row>
                              </div>
                            )
                          })}
                        </div>

                        <Button color="primary" disabled={submittingFinalReport || uploadingFinalReport} onClick={handleFinalReportSubmit}>
                          {(submittingFinalReport || uploadingFinalReport) ? <><Spinner size="sm" className="me-2" />Submitting Stage B…</> : <><i className="mdi mdi-send me-1" />Submit Final Report</>}
                        </Button>
                      </div>
                    )}

                    {hasFinalReport && (
                      <div className="rounded-3 p-4 mb-3" style={{ background: "#fff", border: "1px solid #e9ecef" }}>
                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                          <div>
                            <div className="fw-semibold" style={{ color: "#1a1f36" }}>Claim Heads</div>
                            <div className="text-muted" style={{ fontSize: 13 }}>Each claim head is decided independently by the seller within 5 days.</div>
                          </div>
                          {submittingClaimHeadResponse && <Spinner size="sm" color="primary" />}
                        </div>

                        <div className="d-flex flex-column gap-3">
                          {(detail.claimHeads || []).map(head => {
                            const headStatus = CLAIM_HEAD_STATUS[head.seller_response_status] || CLAIM_HEAD_STATUS.pending
                            const responseDraft = claimResponseDrafts[head.id] || {}
                            const isPending = head.seller_response_status === "pending"
                            const isPartialOpen = partialResponseHeadId === head.id

                            return (
                              <div key={head.id} className="rounded-3 p-3" style={{ border: "1px solid #e9ecef", background: isPending ? "#fffdf7" : "#fafbfd" }}>
                                <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-2">
                                  <div>
                                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                      <span className="fw-semibold" style={{ color: "#1a1f36" }}>{head.claim_head_name}</span>
                                      <span className="rounded-pill px-2 py-1" style={{ background: headStatus.bg, color: headStatus.color, fontSize: 11, fontWeight: 700 }}>{headStatus.label}</span>
                                      <span className="text-muted" style={{ fontSize: 12 }}>{head.claim_head_code}</span>
                                    </div>
                                    {head.basis_for_claim && <div className="text-muted" style={{ fontSize: 13 }}>{head.basis_for_claim}</div>}
                                  </div>
                                  <div className="text-end">
                                    <div className="fw-semibold" style={{ color: "#1a1f36" }}>{fmtAmount(head.claim_amount)}</div>
                                    <div className="text-muted" style={{ fontSize: 12 }}>Seller amount: {fmtAmount(head.seller_response_amount)}</div>
                                  </div>
                                </div>

                                <div className="d-flex flex-wrap gap-2 mb-2">
                                  {renderDocLink("Supporting Document", head.supporting_documents)}
                                </div>

                                {(head.seller_remarks || head.response_received_at) && (
                                  <div className="rounded-3 p-2 mb-2" style={{ background: "#f8f9fa", border: "1px solid #eef2f7" }}>
                                    {head.seller_remarks && <div className="text-muted" style={{ fontSize: 13 }}>{head.seller_remarks}</div>}
                                    {head.response_received_at && <div style={{ fontSize: 12, color: "#9ca3af" }}>Responded at {fmtDateTime(head.response_received_at)}</div>}
                                  </div>
                                )}

                                {sellerCanRespondToClaimHeads && isPending && (
                                  <div className="pt-2 border-top mt-3">
                                    <Label style={{ fontSize: 13 }}>Seller Remarks</Label>
                                    <Input type="textarea" rows={2} value={responseDraft.seller_remarks || ""} onChange={event => updateClaimResponseDraft(head.id, "seller_remarks", event.target.value)} placeholder="Optional remarks" className="mb-3" />
                                    <div className="d-flex flex-wrap gap-2">
                                      <Button size="sm" color="success" outline onClick={() => submitClaimHeadResponse(head, "accept")}>
                                        <i className="mdi mdi-check-circle me-1" />Accept Full
                                      </Button>
                                      <Button size="sm" color="danger" outline onClick={() => submitClaimHeadResponse(head, "reject")}>
                                        <i className="mdi mdi-close-circle me-1" />Reject
                                      </Button>
                                      <Button size="sm" color="info" outline onClick={() => setPartialResponseHeadId(isPartialOpen ? null : head.id)}>
                                        <i className="mdi mdi-tune-variant me-1" />Partial
                                      </Button>
                                    </div>

                                    {isPartialOpen && (
                                      <div className="rounded-3 p-3 mt-3" style={{ background: "#eef6ff", border: "1px solid #d9e9ff" }}>
                                        <Row className="g-3 align-items-end">
                                          <Col md={4}>
                                            <Label style={{ fontSize: 13 }}>Accepted Amount</Label>
                                            <Input type="number" min="0" max={Number(head.claim_amount || 0)} value={responseDraft.accepted_amount || ""} onChange={event => updateClaimResponseDraft(head.id, "accepted_amount", event.target.value)} />
                                          </Col>
                                          <Col md={8}>
                                            <Button size="sm" color="info" onClick={() => submitClaimHeadResponse(head, "partial")}>
                                              <i className="mdi mdi-send me-1" />Submit Partial Decision
                                            </Button>
                                          </Col>
                                        </Row>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {myRole === "buyer" && detail.lifecycle_stage === "stage_a" && !detail.seller_liability_choice && (
                      <div className="rounded-3 p-3 mb-3 d-flex align-items-center gap-2" style={{ background: "#fff8ec", border: "1px solid #ffe0a3" }}>
                        <i className="mdi mdi-clock-outline" style={{ color: "#f1b44c", fontSize: 20 }} />
                        <span style={{ color: "#b9841c", fontSize: 13 }}>Stage A is complete. Waiting for seller liability choice before Stage B can be submitted.</span>
                      </div>
                    )}
                  </>
                )}

                {!detail && myRole === "buyer" && (
                  <div className="rounded-3 p-4" style={{ background: "#fff", border: "1px solid #e9ecef" }}>
                    <div className="d-flex align-items-center gap-2 mb-4">
                      <i className="mdi mdi-file-plus-outline font-size-18" style={{ color: "#556ee6" }} />
                      <div>
                        <h5 className="mb-0 fw-semibold">Stage A: buyer initiation</h5>
                        <div className="text-muted" style={{ fontSize: 13 }}>Capture destination quantities and shortfall amount first. Final documents will be submitted later in Stage B.</div>
                      </div>
                    </div>

                    {renderCommoditiesTable(selectedCommodities, false)}

                    <Row className="g-3 mb-4">
                      <Col md={4}>
                        <Label style={{ fontSize: 13 }}>Date of Completion</Label>
                        <Input type="date" value={stageAForm.date_of_completion_of_unloading} onChange={event => setStageAForm(previous => ({ ...previous, date_of_completion_of_unloading: event.target.value }))} />
                      </Col>
                      <Col md={4}>
                        <Label style={{ fontSize: 13 }}>Quantity at Destination</Label>
                        <Input type="text" readOnly value={`${stageASummary.quantityAtDestination.toFixed(2)} ${stageASummary.quantityUnit}`} style={{ background: "#f8f9fa" }} />
                      </Col>
                      <Col md={4}>
                        <Label style={{ fontSize: 13 }}>Shortfall Quantity</Label>
                        <Input type="text" readOnly value={`${stageASummary.shortfallQuantity.toFixed(2)} ${stageASummary.quantityUnit}`} style={{ background: "#f8f9fa" }} />
                      </Col>
                      <Col md={6}>
                        <Label style={{ fontSize: 13 }}>Total Shortfall Amount</Label>
                        <Input type="text" readOnly value={fmtAmount(stageASummary.totalShortfallAmount)} style={{ background: "#f8f9fa" }} />
                      </Col>
                      <Col md={6}>
                        <Label style={{ fontSize: 13 }}>Remarks</Label>
                        <Input type="textarea" rows={2} placeholder="Awaiting seller liability choice" value={stageAForm.remarks} onChange={event => setStageAForm(previous => ({ ...previous, remarks: event.target.value }))} />
                      </Col>
                    </Row>

                    <Button color="primary" disabled={creatingUnloading || submittingStageA || pendingStageASubmit} onClick={handleStageASubmit}>
                      {(creatingUnloading || submittingStageA || pendingStageASubmit) ? <><Spinner size="sm" className="me-2" />Saving Stage A…</> : <><i className="mdi mdi-send me-1" />Submit Stage A</>}
                    </Button>
                  </div>
                )}

                {!detail && myRole === "seller" && (
                  <div className="p-5 text-center">
                    <i className="mdi mdi-clipboard-text-off-outline text-muted" style={{ fontSize: 40 }} />
                    <div className="fw-semibold mt-2" style={{ fontSize: 15 }}>No Post-Unloading Details Yet</div>
                    <div className="text-muted mt-1" style={{ fontSize: 13 }}>The buyer has not submitted Stage A details for this truck yet.</div>
                  </div>
                )}
              </>
            )}
          </ModalBody>
        </Modal>
      </Container>
    </div>
  )
}

export default PostUnloadingDetails
