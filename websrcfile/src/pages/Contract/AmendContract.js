import ContractDetailModal from "./ContractDetailModal"
import React, { useState, useEffect, useMemo, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { get } from "helpers/api_helper"
import { GET_CONTRACT_MY_ROLE } from "helpers/url_helper"
import {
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
  Spinner as BootstrapSpinner,
} from "reactstrap"
import { useTranslation } from "react-i18next"
import Swal from "sweetalert2"
import ContractFilterBar from "components/Common/ContractFilterBar"
import AmendContractModal from "./AmendContractModal"

// Redux actions
import {
  clearSearchAmendContractsState,
} from "store/Contract/amendContract/actions"
import {
  getAllParties,
  getCategories,
  getAllContracts,
} from "store/actions"

const AmendContract = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  // Redux state
  const { parties } = useSelector(state => state.AllParties)
  const { categories } = useSelector(state => state.QualityRebate)
  const { contracts, loading: allContractsLoading } = useSelector(state => state.AllContracts)

  // Get logged in company ID for ownership check — parsed once, not on every render
  const authUser = useMemo(() => JSON.parse(localStorage.getItem("authUser") || "{}"), [])
  const loggedInCompanyId = authUser?.company_id

  const [commodityOptions, setCommodityOptions] = useState([])
  const [sellerOptions, setSellerOptions] = useState([])
  const [buyerOptions, setBuyerOptions] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [selectedContract, setSelectedContract] = useState(null)
  const [showAmendModal, setShowAmendModal] = useState(false)
  const [amendingContract, setAmendingContract] = useState(null)

  // Search / filter state
  const [quickSearch, setQuickSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('active')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [advSeller, setAdvSeller] = useState(null)
  const [advBuyer, setAdvBuyer] = useState(null)
  const [advCommodity, setAdvCommodity] = useState(null)
  const [advContractNo, setAdvContractNo] = useState('')
  const [advDateFrom, setAdvDateFrom] = useState('')
  const [advDateTo, setAdvDateTo] = useState('')

  // Fetch initial data
  useEffect(() => {
    dispatch(getAllParties())
    dispatch(getAllContracts())
    if (authUser.company_id) {
      dispatch(getCategories(authUser.company_id))
    }
  }, [dispatch])

  // (contracts from AllContracts are shown directly — no dispatch trick needed)

  // Clean up on unmount
  useEffect(() => {
    return () => {
      dispatch(clearSearchAmendContractsState())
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

  // Update commodity options
  useEffect(() => {
    if (categories && categories.length > 0) {
      const options = categories.map(category => ({
        value: category.category_name,
        label: category.category_name
      }))
      setCommodityOptions(options)
    }
  }, [categories])

  const handleSelect = contract => {
    setSelectedContract(contract)
    setShowModal(true)
  }

  const handleAmend = contract => {
    dispatch({ type: 'CLEAR_AMEND_STATE' })
    setAmendingContract(contract)
    setShowAmendModal(true)
  }

  const clearAdvanced = () => {
    setAdvSeller(null)
    setAdvBuyer(null)
    setAdvCommodity(null)
    setAdvContractNo('')
    setAdvDateFrom('')
    setAdvDateTo('')
  }

  /* ── filtered contracts ── */
  const filteredContracts = useMemo(() => {
    if (!contracts) return []
    let list = [...contracts]
    if (statusFilter !== 'all') list = list.filter(c => c.status?.toLowerCase() === statusFilter)
    if (quickSearch.trim()) {
      const q = quickSearch.toLowerCase()
      list = list.filter(c =>
        (c.contract_number || '').toLowerCase().includes(q) ||
        (c.seller_name || '').toLowerCase().includes(q) ||
        (c.buyer_name || '').toLowerCase().includes(q)
      )
    }
    if (advContractNo.trim()) list = list.filter(c => (c.contract_number || '').toLowerCase().includes(advContractNo.toLowerCase()))
    if (advSeller) list = list.filter(c => (c.seller_name || '') === advSeller.value)
    if (advBuyer) list = list.filter(c => (c.buyer_name || '') === advBuyer.value)
    if (advCommodity) list = list.filter(c => {
      const cmds = c.commodityDetails || c.commodity_details || []
      return cmds.some(cd => cd.commodity_name === advCommodity.value)
    })
    if (advDateFrom) list = list.filter(c => c.delivery_period_from && new Date(c.delivery_period_from) >= new Date(advDateFrom))
    if (advDateTo) list = list.filter(c => c.delivery_period_to && new Date(c.delivery_period_to) <= new Date(advDateTo))
    return list
  }, [contracts, statusFilter, quickSearch, advContractNo, advSeller, advBuyer, advCommodity, advDateFrom, advDateTo])

  const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

  const STATUS_CFG = {
    active:                 { color: '#0ab39c', bg: '#e6f9f6', label: 'Active' },
    pending:                { color: '#fd7e14', bg: '#fff3e0', label: 'Pending' },
    completed:              { color: '#556ee6', bg: '#eef0fb', label: 'Completed' },
    cancelled:              { color: '#f46a6a', bg: '#fff0f0', label: 'Cancelled' },
    cancellation_requested: { color: '#f46a6a', bg: '#fff5f5', label: 'Cancel Req.' },
    amendment_pending:      { color: '#f1b44c', bg: '#fff8e6', label: 'Amend Pending' },
  }

  const loading = allContractsLoading

  const [roleCheckLoading, setRoleCheckLoading] = useState(false)

  const checkRoleAndAmend = async contract => {
    setRoleCheckLoading(true)
    try {
      const url = GET_CONTRACT_MY_ROLE.replace(":id", contract.id)
      const res = await get(url)
      if (res?.permissions?.can_amend) {
        setShowModal(false)
        handleAmend(contract)
      } else {
        const roleName = (res?.my_roles || []).join(", ") || "Your role"
        Swal.fire({
          icon: "warning",
          title: "Not Permitted",
          text: `${roleName} doesn't have permission to amend this contract, only Contract Creator can amend contract.`,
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

  return (
    <React.Fragment>
      <div className="page-content">

        <Container fluid>

          {/* ── Page Header ── */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#f1b44c,#f9c96e)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(241,180,76,0.35)' }}>
                <i className="mdi mdi-file-edit-outline" style={{ fontSize: 24, color: '#fff' }} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontWeight: 800, color: '#1a1f36', fontSize: 20 }}>Amend Contract</h4>
                <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>
                  {loading ? 'Loading...' : `${filteredContracts.length} contract${filteredContracts.length !== 1 ? 's' : ''} shown`}
                </p>
              </div>
            </div>
          </div>

          {/* ── Search & Filter Bar + Advanced Panel ── */}
          <ContractFilterBar
            quickSearch={quickSearch}
            onQuickSearch={setQuickSearch}
            statusFilter={statusFilter}
            onStatusFilter={setStatusFilter}
            showAdvanced={showAdvanced}
            onToggleAdvanced={() => setShowAdvanced(p => !p)}
            advContractNo={advContractNo}   onAdvContractNo={setAdvContractNo}
            advSeller={advSeller}           onAdvSeller={setAdvSeller}
            advBuyer={advBuyer}             onAdvBuyer={setAdvBuyer}
            advCommodity={advCommodity}     onAdvCommodity={setAdvCommodity}
            advDateFrom={advDateFrom}       onAdvDateFrom={setAdvDateFrom}
            advDateTo={advDateTo}           onAdvDateTo={setAdvDateTo}
            onClearAdvanced={clearAdvanced}
            sellerOptions={sellerOptions}
            buyerOptions={buyerOptions}
            commodityOptions={commodityOptions}
            resultCount={filteredContracts.length}
          />

          {/* ── Loading ── */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <BootstrapSpinner style={{ width: 40, height: 40, color: '#556ee6' }} />
              <p style={{ marginTop: 14, color: '#9ca3af', fontSize: 14 }}>Loading contracts...</p>
            </div>

          ) : filteredContracts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, border: '1px dashed #ffe0a3' }}>
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#fff8e6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <i className="mdi mdi-file-edit-outline" style={{ fontSize: 34, color: '#f1b44c' }} />
              </div>
              <h5 style={{ fontWeight: 700, color: '#2c3e50', marginBottom: 6 }}>No contracts found</h5>
              <p style={{ color: '#9ca3af', fontSize: 13 }}>Try adjusting your search or filters.</p>
            </div>

          ) : (
            /* ── Contract Cards ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredContracts.map((contract, index) => {
                const commodityCount = Array.isArray(contract.commodityDetails) ? contract.commodityDetails.length : 0
                const totalQty = Array.isArray(contract.commodityDetails)
                  ? contract.commodityDetails.reduce((sum, c) => sum + (parseFloat(c.quantity) || parseFloat(c.qty) || 0), 0)
                  : 0
                const s = STATUS_CFG[contract.status?.toLowerCase()] || { color: '#74788d', bg: '#f3f4f8', label: contract.status || 'Unknown' }

                return (
                  <div
                    key={contract.id || contract._id || index}
                    style={{
                      background: '#fff',
                      border: '1px solid #e9ecef',
                      borderLeft: `4px solid ${s.color}`,
                      borderRadius: 12,
                      padding: '16px 20px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      transition: 'box-shadow .2s, transform .15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'none' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>

                      {/* Icon + Contract No. */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 180, flex: '0 0 auto' }}>
                        <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="bx bx-file" style={{ fontSize: 22, color: s.color }} />
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: 800, fontSize: 14, color: '#1a1f36' }}>
                            {contract.contract_number || `#${contract.id}`}
                          </p>
                          <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>
                            <i className="bx bx-calendar" style={{ marginRight: 3 }} />
                            {fmtDate(contract.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Seller → Buyer */}
                      <div style={{ flex: '1 1 220px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Seller</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {contract.seller_name || '—'}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#d1d5db', flexShrink: 0 }}>
                          <div style={{ width: 16, height: 1, background: '#d1d5db' }} />
                          <i className="bx bx-right-arrow-alt" style={{ fontSize: 18 }} />
                          <div style={{ width: 16, height: 1, background: '#d1d5db' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, textAlign: 'right' }}>
                          <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Buyer</p>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {contract.buyer_name || '—'}
                          </p>
                        </div>
                      </div>

                      {/* Commodity list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '0 0 auto' }}>
                        {Array.isArray(contract.commodityDetails) && contract.commodityDetails.map((c, ci) => (
                          <span key={ci} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: '#f3f4f8', color: '#556ee6', fontSize: 11, fontWeight: 600, border: '1px solid #e9ecef' }}>
                            <i className="bx bx-package" style={{ fontSize: 12 }} />
                            {c.commodity_name || 'Commodity'}
                            {c.price ? <span style={{ color: '#374151', fontWeight: 500 }}>&nbsp;·&nbsp;₹{c.price}{c.price_unit ? `/${c.price_unit}` : ''}</span> : null}
                          </span>
                        ))}
                      </div>

                      {/* Total Qty */}
                      {totalQty > 0 && (
                        <div style={{ flex: '0 0 auto' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 20, background: '#fdf6e3', color: '#f1b44c', fontSize: 11, fontWeight: 600, border: '1px solid #f1b44c20' }}>
                            <i className="bx bx-cube" style={{ fontSize: 12 }} />
                            {totalQty % 1 === 0 ? totalQty.toLocaleString('en-IN') : totalQty.toLocaleString('en-IN', { maximumFractionDigits: 2 })} MT
                          </span>
                        </div>
                      )}

                      {/* Status + Action buttons */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '0 0 auto', marginLeft: 'auto' }}>
                        {/* Status pill */}
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          padding: '3px 11px', borderRadius: 20,
                          backgroundColor: s.bg, color: s.color,
                          fontWeight: 700, fontSize: 11,
                          border: `1px solid ${s.color}30`,
                        }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: s.color }} />
                          {s.label}
                        </span>

                        {/* View icon button */}
                        <button
                          type="button"
                          title="View contract details"
                          onClick={e => { e.stopPropagation(); handleSelect(contract) }}
                          style={{
                            width: 36, height: 36, borderRadius: 8, border: '1px solid #e9ecef',
                            background: '#f3f4f8', color: '#556ee6',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', transition: 'all .15s', flexShrink: 0,
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#556ee6'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#556ee6' }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#f3f4f8'; e.currentTarget.style.color = '#556ee6'; e.currentTarget.style.borderColor = '#e9ecef' }}
                        >
                          <i className="mdi mdi-eye" style={{ fontSize: 17 }} />
                        </button>

                        {/* Amend icon button */}
                        <button
                          type="button"
                          title="Amend contract"
                          onClick={e => { e.stopPropagation(); checkRoleAndAmend(contract) }}
                          style={{
                            width: 36, height: 36, borderRadius: 8, border: '1px solid #ffe0a3',
                            background: '#fff8e6', color: '#f1b44c',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', transition: 'all .15s', flexShrink: 0,
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#f1b44c'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#f1b44c' }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#fff8e6'; e.currentTarget.style.color = '#f1b44c'; e.currentTarget.style.borderColor = '#ffe0a3' }}
                        >
                          <i className="mdi mdi-pencil" style={{ fontSize: 17 }} />
                        </button>
                      </div>

                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Contract Details Modal */}
          <ContractDetailModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            contract={selectedContract}
            onAction={(actionId, contract) => {
              if (actionId === "amend") {
                checkRoleAndAmend(contract)
              }
            }}
            actionLoading={roleCheckLoading}
          />
          {false && <Modal
            isOpen={false}
            toggle={() => setShowModal(!showModal)}
            size="xl"
            backdrop="static"
          >
            <ModalHeader toggle={() => setShowModal(!showModal)} className="bg-warning text-white">
              <i className="bx bx-file me-2"></i>
              Contract Details
            </ModalHeader>
            <ModalBody className="p-4">
              {selectedContract && (
                <div>
                  {/* Header Card */}
                  <Card className="border-0 shadow-sm mb-4">
                    <CardBody className="bg-soft-warning">
                      <Row className="align-items-center">
                        <Col md={8}>
                          <div className="d-flex align-items-center">
                            <div className="me-3">
                              <i className="bx bx-file text-warning font-size-48"></i>
                            </div>
                            <div>
                              <h4 className="mb-1 text-warning">{selectedContract.contract_number}</h4>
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
                      <h5 className="text-warning mb-3">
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
                      <h5 className="text-warning mb-3">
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
                        <h5 className="text-warning mb-3">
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
                        <h5 className="text-warning mb-3">
                          <i className="mdi mdi-text-box-outline me-2"></i>
                          Other Terms & Conditions
                        </h5>
                        <p className="mb-0">{selectedContract.others_terms}</p>
                      </CardBody>
                    </Card>
                  )}

                  {/* Action Button */}
                  <Card className="border-0 shadow-sm bg-soft-warning">
                    <CardBody>
                      <div className="text-end">
                        <Button
                          color="warning"
                          size="lg"
                          onClick={() => {
                            checkRoleAndAmend(selectedContract)
                          }}
                        >
                          <i className="mdi mdi-pencil me-2"></i>
                          Proceed to Amend Contract
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                </div>
              )}
            </ModalBody>
          </Modal>}

          {/* Amend Contract Modal */}
          <AmendContractModal
            isOpen={showAmendModal}
            contract={amendingContract}
            onClose={() => { setShowAmendModal(false); setAmendingContract(null) }}
            onSuccess={() => dispatch(getAllContracts())}
          />
        </Container>
      </div>
    </React.Fragment>
  )
}

export default AmendContract
