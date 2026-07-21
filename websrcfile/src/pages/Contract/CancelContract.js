import Breadcrumb from "components/Common/Breadcrumb"
import ContractFilterBar from "components/Common/ContractFilterBar"
import ContractDetailModal from "./ContractDetailModal"
import React, { useState, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"
import { get } from "helpers/api_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import {
  Col,
  Container,
  Form,
  Input,
  Label,
  Row,
  CardBody,
  Card,
  Modal,
  ModalHeader,
  ModalBody,
  Button,
  Badge,
  Spinner as BootstrapSpinner,
  Alert,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Swal from "sweetalert2"

import { useFormik } from "formik"
import * as Yup from "yup"

// Redux actions
import {
  checkContractLoading,
  submitCancellationRequest,
  clearCancelState,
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
  const {
    loadingCheckData, loadingCheckLoading, loadingCheckError,
    cancellationRequestLoading, cancellationRequestSuccess, cancellationRequestError,
  } = useSelector(state => state.CancelContract)
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { contracts, loading: allContractsLoading } = useSelector(state => state.AllContracts)

  const authUser = useMemo(() => JSON.parse(localStorage.getItem("authUser") || "{}"), [])
  const loggedInCompanyId = authUser?.company_id

  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions]       = useState([])
  const [buyerOptions, setBuyerOptions]         = useState([])
  const [selectedContract, setSelectedContract] = useState(null)
  const [showModal, setShowModal]               = useState(false)
  const [showCancellationModal, setShowCancellationModal] = useState(false)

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

  useEffect(() => {
    dispatch(getAllParties())
    dispatch(getAllContracts())
    if (authUser.company_id) dispatch(getCategories(authUser.company_id))
  }, [dispatch])

  useEffect(() => {
    if (parties?.length) {
      const opts = parties.map(p => ({ value: p.party_name, label: p.party_name }))
      setSellerOptions(opts)
      setBuyerOptions(opts)
    }
  }, [parties])

  useEffect(() => {
    if (categories?.length) {
      setCommodityOptions(categories.map(c => ({ value: c.category_name, label: c.category_name })))
    }
  }, [categories])

  // Cancellation request success / failure
  useEffect(() => {
    if (cancellationRequestSuccess) {
      Swal.fire({
        icon: "success",
        title: "Request Submitted!",
        text: "Cancellation request has been submitted successfully.",
        confirmButtonColor: "#556ee6",
        timer: 3000,
        timerProgressBar: true,
      })
      setShowCancellationModal(false)
      cancellationValidation.resetForm()
      dispatch(getAllContracts())
      dispatch(clearCancelState())
    }
    if (cancellationRequestError) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: cancellationRequestError || "Failed to submit cancellation request",
        confirmButtonColor: "#556ee6",
      })
      dispatch(clearCancelState())
    }
  }, [cancellationRequestSuccess, cancellationRequestError])

  const clearAdvanced = () => {
    setAdvSeller(null); setAdvBuyer(null); setAdvCommodity(null)
    setAdvContractNo(""); setAdvDateFrom(""); setAdvDateTo("")
  }

  /* ── filtered contracts ── */
  const filteredContracts = useMemo(() => {
    if (!contracts) return []
    let list = [...contracts]
    if (statusFilter === "active") list = list.filter(c => ["active", "cancellation_requested"].includes(c.status?.toLowerCase()))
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

  const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"

  const STATUS_CFG = {
    active:                 { color: "#0ab39c", bg: "#e6f9f6", label: "Active" },
    pending:                { color: "#fd7e14", bg: "#fff3e0", label: "Pending" },
    completed:              { color: "#556ee6", bg: "#eef0fb", label: "Completed" },
    cancelled:              { color: "#f46a6a", bg: "#fff0f0", label: "Cancelled" },
    cancellation_requested: { color: "#f46a6a", bg: "#fff5f5", label: "Cancel Req." },
    amendment_pending:      { color: "#f1b44c", bg: "#fff8e6", label: "Amend Pending" },
  }

  const handleSelect = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  const handleCancellation = contract => {
    setSelectedContract(contract)
    setShowModal(false)
    dispatch({ type: "CLEAR_CANCEL_STATE" })
    dispatch(checkContractLoading(contract.id))
    setShowCancellationModal(true)
  }

  // Cancellation reason form
  const cancellationValidation = useFormik({
    enableReinitialize: true,
    initialValues: { cancellation_reason: "" },
    validationSchema: Yup.object({
      cancellation_reason: Yup.string().required("Please enter the reason for cancellation"),
    }),
    onSubmit: values => {
      dispatch(submitCancellationRequest({
        contract_id: selectedContract.id,
        cancellation_reason: values.cancellation_reason,
      }))
    },
  })

  const [roleCheckLoading, setRoleCheckLoading] = useState(false)

  const checkRoleAndCancel = async contract => {
    setRoleCheckLoading(true)
    try {
      const url = GET_CONTRACT_MY_ROLE.replace(":id", contract.id)
      const res = await get(url)
      if (res?.permissions?.can_cancel) {
        setShowModal(false)
        handleCancellation(contract)
      } else {
        const roleName = (res?.my_roles || []).join(", ") || "Your role"
        Swal.fire({
          icon: "warning",
          title: "Not Permitted",
          text: `${roleName} doesn't have permission to cancel this contract, only Contract Creator can cancel contract.`,
          confirmButtonColor: "#556ee6",
        })
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Permission Check Failed",
        text: err?.response?.data?.message || "Unable to verify permissions. Please try again.",
        confirmButtonColor: "#556ee6",
      })
    } finally {
      setRoleCheckLoading(false)
    }
  }

  const loading = allContractsLoading

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>

          {/* ── Page Header ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#f46a6a,#ff8e8e)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(244,106,106,0.35)" }}>
                <i className="mdi mdi-file-cancel-outline" style={{ fontSize: 24, color: "#fff" }} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontWeight: 800, color: "#1a1f36", fontSize: 20 }}>Cancel Contract</h4>
                <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
                  {loading ? "Loading..." : `${filteredContracts.length} contract${filteredContracts.length !== 1 ? "s" : ""} shown`}
                </p>
              </div>
            </div>
          </div>

          {/* ── Filter Bar ── */}
          <ContractFilterBar
            statusOptions={[
              { key: "all",                    label: "All",           color: "#556ee6", bg: "#eef0fb" },
              { key: "active",                 label: "Active",        color: "#0ab39c", bg: "#e6f9f6" },
              { key: "pending",                label: "Pending",       color: "#fd7e14", bg: "#fff3e0" },
              { key: "completed",              label: "Completed",     color: "#6f42c1", bg: "#f0ebff" },
              { key: "cancellation_requested", label: "Cancel Req.",   color: "#f46a6a", bg: "#fff5f5" },
            ]}
            quickSearch={quickSearch}           onQuickSearch={setQuickSearch}
            statusFilter={statusFilter}         onStatusFilter={setStatusFilter}
            showAdvanced={showAdvanced}         onToggleAdvanced={() => setShowAdvanced(p => !p)}
            advContractNo={advContractNo}       onAdvContractNo={setAdvContractNo}
            advSeller={advSeller}               onAdvSeller={setAdvSeller}
            advBuyer={advBuyer}                 onAdvBuyer={setAdvBuyer}
            advCommodity={advCommodity}         onAdvCommodity={setAdvCommodity}
            advDateFrom={advDateFrom}           onAdvDateFrom={setAdvDateFrom}
            advDateTo={advDateTo}               onAdvDateTo={setAdvDateTo}
            onClearAdvanced={clearAdvanced}
            sellerOptions={sellerOptions}
            buyerOptions={buyerOptions}
            commodityOptions={commodityOptions}
            resultCount={filteredContracts.length}
          />

          {/* ── Loading ── */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <BootstrapSpinner style={{ width: 40, height: 40, color: "#f46a6a" }} />
              <p style={{ marginTop: 14, color: "#9ca3af", fontSize: 14 }}>Loading contracts...</p>
            </div>

          ) : filteredContracts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px dashed #f5c6cb" }}>
              <div style={{ width: 70, height: 70, borderRadius: "50%", background: "#fff0f0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <i className="mdi mdi-file-cancel-outline" style={{ fontSize: 34, color: "#f46a6a" }} />
              </div>
              <h5 style={{ fontWeight: 700, color: "#2c3e50", marginBottom: 6 }}>No contracts found</h5>
              <p style={{ color: "#9ca3af", fontSize: 13 }}>Try adjusting your search or filters.</p>
            </div>

          ) : (
            /* ── Contract Cards ── */
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {filteredContracts.map((contract, index) => {
                const commodityCount = Array.isArray(contract.commodityDetails) ? contract.commodityDetails.length : 0
                const totalQty = Array.isArray(contract.commodityDetails)
                  ? contract.commodityDetails.reduce((sum, c) => sum + (parseFloat(c.quantity) || parseFloat(c.qty) || 0), 0)
                  : 0
                const s = STATUS_CFG[contract.status?.toLowerCase()] || { color: "#74788d", bg: "#f3f4f8", label: contract.status || "Unknown" }

                return (
                  <div
                    key={contract.id || contract._id || index}
                    style={{ background: "#fff", border: "1px solid #e9ecef", borderLeft: `4px solid ${s.color}`, borderRadius: 12, padding: "16px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "box-shadow .2s, transform .15s" }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.10)"; e.currentTarget.style.transform = "translateY(-1px)" }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "none" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 16 }}>

                      {/* Icon + Contract No. */}
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 180, flex: "0 0 auto" }}>
                        <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <i className="bx bx-file" style={{ fontSize: 22, color: s.color }} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: "#1a1f36" }}>{contract.contract_number || `#${contract.id}`}</p>
                          <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>
                            <i className="bx bx-calendar" style={{ marginRight: 3 }} />{fmtDate(contract.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Seller → Buyer */}
                      <div style={{ flex: "1 1 220px", display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Seller</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{contract.seller_name || "—"}</p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#d1d5db", flexShrink: 0 }}>
                          <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
                          <i className="bx bx-right-arrow-alt" style={{ fontSize: 18 }} />
                          <div style={{ width: 16, height: 1, background: "#d1d5db" }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
                          <p style={{ margin: 0, fontSize: 10, color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Buyer</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#374151", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{contract.buyer_name || "—"}</p>
                        </div>
                      </div>

                      {/* Commodity list */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "0 0 auto" }}>
                        {Array.isArray(contract.commodityDetails) && contract.commodityDetails.map((c, ci) => (
                          <span key={ci} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#f3f4f8", color: "#556ee6", fontSize: 11, fontWeight: 600, border: "1px solid #e9ecef" }}>
                            <i className="bx bx-package" style={{ fontSize: 12 }} />
                            {c.commodity_name || 'Commodity'}
                            {c.price ? <span style={{ color: "#374151", fontWeight: 500 }}>&nbsp;·&nbsp;₹{c.price}{c.price_unit ? `/${c.price_unit}` : ''}</span> : null}
                          </span>
                        ))}
                      </div>

                      {/* Total Qty */}
                      {totalQty > 0 && (
                        <div style={{ flex: "0 0 auto" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 20, background: "#fdf6e3", color: "#f1b44c", fontSize: 11, fontWeight: 600, border: "1px solid #f1b44c20" }}>
                            <i className="bx bx-cube" style={{ fontSize: 12 }} />
                            {totalQty % 1 === 0 ? totalQty.toLocaleString("en-IN") : totalQty.toLocaleString("en-IN", { maximumFractionDigits: 2 })} MT
                          </span>
                        </div>
                      )}

                      {/* Status + Action buttons */}
                      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", marginLeft: "auto" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 11px", borderRadius: 20, backgroundColor: s.bg, color: s.color, fontWeight: 700, fontSize: 11, border: `1px solid ${s.color}30` }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: s.color }} />{s.label}
                        </span>
                        {/* View button */}
                        <button
                          type="button" title="View contract details"
                          onClick={e => { e.stopPropagation(); handleSelect(contract) }}
                          style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #e9ecef", background: "#f3f4f8", color: "#556ee6", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#556ee6"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#556ee6" }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#f3f4f8"; e.currentTarget.style.color = "#556ee6"; e.currentTarget.style.borderColor = "#e9ecef" }}
                        >
                          <i className="mdi mdi-eye" style={{ fontSize: 17 }} />
                        </button>
                        {/* Cancel button */}
                        <button
                          type="button" title="Cancel contract"
                          onClick={e => { e.stopPropagation(); checkRoleAndCancel(contract) }}
                          style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #f5c6cb", background: "#fff0f0", color: "#f46a6a", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all .15s", flexShrink: 0 }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#f46a6a"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#f46a6a" }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#fff0f0"; e.currentTarget.style.color = "#f46a6a"; e.currentTarget.style.borderColor = "#f5c6cb" }}
                        >
                          <i className="mdi mdi-close-circle-outline" style={{ fontSize: 17 }} />
                        </button>
                      </div>

                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ══ MODAL — Contract Details ══ */}
          <ContractDetailModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            contract={selectedContract}
            onAction={(actionId, contract) => {
              if (actionId === "cancel") {
                checkRoleAndCancel(contract)
              }
            }}
            actionLoading={roleCheckLoading}
          />

          {/* ══ MODAL — Cancellation Form (unchanged) ══ */}
          <Modal
            isOpen={showCancellationModal}
            toggle={() => { setShowCancellationModal(false); cancellationValidation.resetForm(); dispatch({ type: "CLEAR_CANCEL_STATE" }) }}
            size="md"
          >
            <ModalHeader toggle={() => { setShowCancellationModal(false); cancellationValidation.resetForm(); dispatch({ type: "CLEAR_CANCEL_STATE" }) }}>
              <i className="mdi mdi-cancel me-2 text-danger"></i>
              Cancel Contract – {selectedContract?.contract_number}
            </ModalHeader>
            <ModalBody>
              {loadingCheckLoading && (
                <div className="text-center py-4">
                  <BootstrapSpinner color="primary" />
                  <p className="mt-2 text-muted">Checking contract loading status...</p>
                </div>
              )}
              {loadingCheckError && !loadingCheckLoading && (
                <Alert color="danger"><i className="mdi mdi-alert-circle me-2"></i>{loadingCheckError}</Alert>
              )}
              {loadingCheckData && loadingCheckData.total_loadings > 0 && !loadingCheckLoading && (
                <div className="text-center py-3">
                  <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: 64, height: 64, backgroundColor: "#fff3cd" }}>
                    <i className="mdi mdi-truck-check font-size-24 text-warning"></i>
                  </div>
                  <h5 className="text-warning mb-2">Cancellation Not Allowed</h5>
                  <p className="text-muted mb-1">This contract already has <strong>{loadingCheckData.total_loadings}</strong> loading(s) recorded.</p>
                  <p className="text-muted mb-3">A contract with active loadings cannot be cancelled.</p>
                  <Button color="secondary" onClick={() => { setShowCancellationModal(false); dispatch({ type: "CLEAR_CANCEL_STATE" }) }}>Close</Button>
                </div>
              )}
              {loadingCheckData && loadingCheckData.total_loadings === 0 && !loadingCheckLoading && (
                <Form onSubmit={e => { e.preventDefault(); cancellationValidation.handleSubmit(); return false }}>
                  <div className="alert alert-soft-danger d-flex align-items-start mb-4" style={{ backgroundColor: "#fff5f5", border: "1px solid #f5c6cb", borderRadius: 6 }}>
                    <i className="mdi mdi-information-outline me-2 mt-1 text-danger"></i>
                    <div>
                      <strong>No loadings found.</strong> You may proceed with cancellation.
                      <br />
                      <span className="text-muted font-size-12">Contract: <strong>{selectedContract?.contract_number}</strong></span>
                    </div>
                  </div>
                  <Row>
                    <Col lg={12}>
                      <div className="form-group mb-4">
                        <Label>Cancellation Reason <span className="text-danger">*</span></Label>
                        <Input
                          type="textarea" name="cancellation_reason" rows={4}
                          placeholder="Enter the reason for cancellation..."
                          value={cancellationValidation.values.cancellation_reason}
                          onChange={cancellationValidation.handleChange}
                          onBlur={cancellationValidation.handleBlur}
                          invalid={cancellationValidation.touched.cancellation_reason && !!cancellationValidation.errors.cancellation_reason}
                        />
                        {cancellationValidation.touched.cancellation_reason && cancellationValidation.errors.cancellation_reason && (
                          <div className="text-danger mt-1 font-size-12">{cancellationValidation.errors.cancellation_reason}</div>
                        )}
                      </div>
                    </Col>
                  </Row>
                  <div className="d-flex gap-2 mt-2">
                    <Button color="danger" type="submit" disabled={cancellationRequestLoading}>
                      {cancellationRequestLoading ? <><BootstrapSpinner size="sm" className="me-1" />Submitting...</> : <><i className="mdi mdi-check me-1"></i>Submit Cancellation Request</>}
                    </Button>
                    <Button color="secondary" type="button" disabled={cancellationRequestLoading}
                      onClick={() => { setShowCancellationModal(false); cancellationValidation.resetForm(); dispatch({ type: "CLEAR_CANCEL_STATE" }) }}>
                      <i className="mdi mdi-close me-1"></i>Cancel
                    </Button>
                  </div>
                </Form>
              )}
            </ModalBody>
          </Modal>

        </Container>
      </div>
    </React.Fragment>
  )
}

export default CancelContract

