import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormGroup, Label, Input, Button, Row, Col,
  Spinner, Alert, Card, CardBody
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import Swal from "sweetalert2"
import { counterProposal, clearCounterProposalState } from "../../store/actions"

const CounterProposalModal = ({ isOpen, toggle, proposal, request, onSuccess }) => {
  const dispatch = useDispatch()
  const rateUnit = proposal?.rate_unit || request?.quantity_unit || "unit"

  // Unit conversion is required when request quantity unit differs from proposal rate unit.
  const TO_MT = {
    mt: 1,
    mts: 1,
    "metric tons": 1,
    "metric tonne": 1,
    "metric ton": 1,
    tonne: 1,
    tonnes: 1,
    t: 1,
    ton: 0.907185,
    "short ton": 0.907185,
    quintal: 0.1,
    quintals: 0.1,
    qtl: 0.1,
    qtls: 0.1,
    qntl: 0.1,
    q: 0.1,
    kg: 0.001,
    kilogram: 0.001,
    kgs: 0.001,
    g: 0.000001,
    gram: 0.000001,
    maund: 0.04,
    md: 0.04,
    bag: 0.05,
  }

  const toMT = (qty, unit) => {
    const q = parseFloat(qty) || 0
    if (!q) return 0
    const key = (unit || "mt").toString().toLowerCase().trim()
    const factor = TO_MT[key] ?? 1
    return q * factor
  }

  const convertQuantity = (qty, fromUnit, toUnit) => {
    const qtyInMT = toMT(qty, fromUnit)
    if (!qtyInMT) return 0
    const toKey = (toUnit || "mt").toString().toLowerCase().trim()
    const toFactor = TO_MT[toKey] ?? 1
    return qtyInMT / toFactor
  }

  const getCommodityDetails = () => {
    if (Array.isArray(request?.commodity_details)) return request.commodity_details
    if (typeof request?.commodity_details === "string") {
      try {
        return JSON.parse(request.commodity_details)
      } catch {
        return []
      }
    }
    return []
  }

  const getBaseRequestQuantity = () => {
    const requestQty = parseFloat(request?.total_quantity)
    const requestUnit = request?.quantity_unit
    const commodities = getCommodityDetails()

    if (!commodities.length) return requestQty || 0

    const commodityTotal = commodities.reduce((sum, c) => {
      const qty = parseFloat(c?.quantity) || 0
      if (!qty) return sum
      const fromUnit = c?.quantity_unit || requestUnit
      const toUnit = requestUnit || fromUnit
      return sum + convertQuantity(qty, fromUnit, toUnit)
    }, 0)

    // Prefer commodity-derived quantity when available because backend total may be stale.
    return commodityTotal || requestQty || 0
  }

  const getImpliedChargeableQuantityFromProposal = () => {
    const proposalTotal = parseFloat(proposal?.total_freight_cost)
    const proposalRate = parseFloat(proposal?.transport_rate)
    if (isNaN(proposalTotal) || isNaN(proposalRate) || proposalRate <= 0) return 0
    return proposalTotal / proposalRate
  }

  const getChargeableQuantityMeta = () => {
    const impliedQuantity = getImpliedChargeableQuantityFromProposal()
    if (impliedQuantity > 0) {
      return {
        quantity: impliedQuantity,
        source: "proposal",
      }
    }

    return {
      quantity: convertQuantity(getBaseRequestQuantity(), request?.quantity_unit, rateUnit),
      source: "converted",
    }
  }

  const getChargeableQuantity = () =>
    getChargeableQuantityMeta().quantity

  // Redux state
  const { counterLoading, counterError, counterSuccess } = useSelector(
    state => state.TransportRequest || {}
  )

  // Handle success
  useEffect(() => {
    if (counterSuccess) {
      console.log("✅ Counter proposal sent successfully")
      Swal.fire({
        icon: "success",
        title: "Counter Proposal Submitted",
        text: "Your counter offer has been sent successfully.",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
        dispatch(clearCounterProposalState())
        onSuccess()
      })
    }
  }, [counterSuccess, dispatch, onSuccess])

  // Handle error
  useEffect(() => {
    if (counterError) {
      console.error("❌ Error sending counter proposal:", counterError)
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: counterError || "Failed to send counter proposal",
        timer: 2500,
        showConfirmButton: false,
      })
    }
  }, [counterError])

  // Formik validation
  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      counter_transport_rate: proposal?.transport_rate || "",
      counter_advance_percentage: proposal?.advance_percentage || "",
      counter_payment_terms: proposal?.payment_terms || "",
      counter_notes: ""
    },
    validationSchema: Yup.object({
      counter_transport_rate: Yup.number()
        .positive("Rate must be positive")
        .required("Transport rate is required"),
      counter_advance_percentage: Yup.number()
        .min(0, "Minimum 0%")
        .max(100, "Maximum 100%")
        .required("Advance percentage is required"),
      counter_payment_terms: Yup.string()
        .min(3, "Payment terms should be at least 3 characters")
        .required("Payment terms are required"),
      counter_notes: Yup.string()
        .min(0)
    }),
    onSubmit: (values) => {
      // Calculate counter costs
      const chargeableQuantity = getChargeableQuantity()
      const counterTotalCost = (parseFloat(values.counter_transport_rate) * chargeableQuantity).toFixed(2)
      const counterAdvanceAmount = ((parseFloat(counterTotalCost) * parseFloat(values.counter_advance_percentage)) / 100).toFixed(2)

      const counterPayload = {
        transport_rate: parseFloat(values.counter_transport_rate),
        rate_unit: rateUnit,
        advance_percentage: parseFloat(values.counter_advance_percentage),
        advance_amount: parseFloat(counterAdvanceAmount),
        total_freight_cost: parseFloat(counterTotalCost),
        payment_terms: values.counter_payment_terms,
        counter_proposal_reason: values.counter_notes
      }

      dispatch(
        counterProposal(request?.id, proposal?.id, counterPayload)
      )
    }
  })

  // Calculate original costs
  const originalTotalCost = () => {
    if (!proposal || !request) return 0
    const proposalTotalCost = parseFloat(proposal.total_freight_cost)
    if (!isNaN(proposalTotalCost)) return proposalTotalCost.toFixed(2)
    return ((parseFloat(proposal.transport_rate) || 0) * (parseFloat(request.total_quantity) || 0)).toFixed(2)
  }

  const originalAdvanceAmount = () => {
    const proposalAdvance = parseFloat(proposal?.advance_amount)
    if (!isNaN(proposalAdvance)) return proposalAdvance.toFixed(2)
    const total = parseFloat(originalTotalCost())
    const advancePercent = parseFloat(proposal?.advance_percentage) || 0
    return ((total * advancePercent) / 100).toFixed(2)
  }

  // Calculate counter costs in real-time
  const counterTotalCost = () => {
    const rate = parseFloat(validation.values.counter_transport_rate) || 0
    const quantity = getChargeableQuantity()
    return (rate * quantity).toFixed(2)
  }

  const counterAdvanceAmount = () => {
    const total = parseFloat(counterTotalCost())
    const advancePercent = parseFloat(validation.values.counter_advance_percentage) || 0
    return ((total * advancePercent) / 100).toFixed(2)
  }

  const handleClose = () => {
    validation.resetForm()
    dispatch(clearCounterProposalState())
    toggle()
  }

  const handleSubmitForm = async e => {
    if (e?.preventDefault) e.preventDefault()

    validation.setTouched(
      {
        counter_transport_rate: true,
        counter_advance_percentage: true,
        counter_payment_terms: true,
        counter_notes: true,
      },
      true
    )

    const errors = await validation.validateForm()
    if (Object.keys(errors).length > 0) {
      const firstError =
        errors.counter_transport_rate ||
        errors.counter_advance_percentage ||
        errors.counter_payment_terms ||
        errors.counter_notes ||
        "Please fill all required fields"

      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: firstError,
        timer: 2200,
        showConfirmButton: false,
      })
      return false
    }

    validation.handleSubmit()
    return false
  }

  if (!proposal || !request) return null

  return (
    <Modal isOpen={isOpen} toggle={handleClose} size="lg" backdrop="static" zIndex={1058}>
      <ModalHeader toggle={handleClose}>
        <i className="mdi mdi-refresh me-2 text-primary"></i>
        Counter Proposal
      </ModalHeader>

      <Form onSubmit={handleSubmitForm}>
        <ModalBody style={{ maxHeight: "70vh", overflowY: "auto" }}>
          {/* Original Proposal */}
          <Card className="border-secondary mb-3">
            <CardBody className="bg-light">
              <h6 className="mb-3">
                <i className="mdi mdi-file-document me-2 text-secondary"></i>
                Original Proposal from <strong>{proposal.transporter_name || proposal.company_name}</strong>
              </h6>
              <Row>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Rate:</strong> ₹{parseFloat(proposal.transport_rate || 0).toFixed(2)} per {rateUnit}
                  </p>
                  <p className="mb-2">
                    <strong>Total Cost:</strong> ₹{originalTotalCost()}
                  </p>
                </Col>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Advance:</strong> {proposal.advance_percentage || 0}%
                  </p>
                  <p className="mb-2">
                    <strong>Advance Amount:</strong> ₹{originalAdvanceAmount()}
                  </p>
                </Col>
              </Row>
            </CardBody>
          </Card>

          {/* Counter Offer */}
          <h6 className="mb-3 text-primary">
            <i className="mdi mdi-arrow-right me-2"></i>
            Your Counter Offer
          </h6>

          <Row>
            {/* Counter Transport Rate */}
            <Col md={6}>
              <FormGroup>
                <Label className="form-label">
                  Counter Transport Rate (₹) <span className="text-danger">*</span>
                </Label>
                <Input
                  name="counter_transport_rate"
                  type="number"
                  step="0.01"
                  placeholder="Enter your counter rate"
                  value={validation.values.counter_transport_rate}
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  invalid={
                    validation.touched.counter_transport_rate && validation.errors.counter_transport_rate
                      ? true
                      : false
                  }
                />
                {validation.touched.counter_transport_rate && validation.errors.counter_transport_rate ? (
                  <div className="invalid-feedback">{validation.errors.counter_transport_rate}</div>
                ) : null}
                <small className="text-muted">
                  Per {rateUnit} | Original: ₹{parseFloat(proposal.transport_rate || 0).toFixed(2)}
                </small>
              </FormGroup>
            </Col>

            {/* Counter Advance Percentage */}
            <Col md={6}>
              <FormGroup>
                <Label className="form-label">
                  Counter Advance Percentage (%) <span className="text-danger">*</span>
                </Label>
                <Input
                  name="counter_advance_percentage"
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  placeholder="Enter advance percentage"
                  value={validation.values.counter_advance_percentage}
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  invalid={
                    validation.touched.counter_advance_percentage && validation.errors.counter_advance_percentage
                      ? true
                      : false
                  }
                />
                {validation.touched.counter_advance_percentage && validation.errors.counter_advance_percentage ? (
                  <div className="invalid-feedback">{validation.errors.counter_advance_percentage}</div>
                ) : null}
                <small className="text-muted">
                  Original: {proposal.advance_percentage || 0}%
                </small>
              </FormGroup>
            </Col>
          </Row>

          {/* Calculated Counter Values */}
          <Card className="border-primary mb-3">
            <CardBody className="bg-light">
              <h6 className="mb-2 text-primary">Counter Offer Summary</h6>
              <Row>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Total Cost:</strong>{" "}
                    <span className="text-success font-size-15">₹{counterTotalCost()}</span>
                  </p>
                </Col>
                <Col md={6}>
                  <p className="mb-2">
                    <strong>Advance Amount:</strong>{" "}
                    <span className="text-info font-size-15">₹{counterAdvanceAmount()}</span>
                  </p>
                </Col>
              </Row>
              <small className="text-muted">
                {getChargeableQuantityMeta().source === "proposal"
                  ? `Based on original proposal total/rate: ${(getChargeableQuantity() || 0).toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${rateUnit}`
                  : `Based on ${(getBaseRequestQuantity() || 0).toLocaleString("en-IN")} ${request?.quantity_unit || "unit"} = ${(getChargeableQuantity() || 0).toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${rateUnit}`}
              </small>
            </CardBody>
          </Card>

          {/* Counter Payment Terms */}
          <FormGroup>
            <Label className="form-label">
              Counter Payment Terms <span className="text-danger">*</span>
            </Label>
            <Input
              name="counter_payment_terms"
              type="textarea"
              rows="3"
              placeholder="Enter your payment terms (e.g., 30% advance, 70% on delivery...)"
              value={validation.values.counter_payment_terms}
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              invalid={
                validation.touched.counter_payment_terms && validation.errors.counter_payment_terms
                  ? true
                  : false
              }
            />
            {validation.touched.counter_payment_terms && validation.errors.counter_payment_terms ? (
              <div className="invalid-feedback">{validation.errors.counter_payment_terms}</div>
            ) : null}
          </FormGroup>

          {/* Counter Notes */}
          <FormGroup>
            <Label className="form-label">
              Counter Notes <span className="text-muted fw-normal">(optional)</span>
            </Label>
            <Input
              name="counter_notes"
              type="textarea"
              rows="3"
              placeholder="Explain why you're making this counter offer and any additional requirements..."
              value={validation.values.counter_notes}
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              invalid={
                validation.touched.counter_notes && validation.errors.counter_notes
                  ? true
                  : false
              }
            />
            {validation.touched.counter_notes && validation.errors.counter_notes ? (
              <div className="invalid-feedback">{validation.errors.counter_notes}</div>
            ) : null}
          </FormGroup>

          {/* Info Alert */}
          <Alert color="info" className="border-info">
            <i className="mdi mdi-information-outline me-2"></i>
            The transporter can accept your counter offer, reject it, or send a new proposal.
          </Alert>

          {counterError && (
            <Alert color="danger">
              <i className="mdi mdi-alert-circle me-2"></i>
              {counterError}
            </Alert>
          )}
        </ModalBody>

        <ModalFooter>
          <Button color="secondary" onClick={handleClose} disabled={counterLoading}>
            <i className="mdi mdi-close me-1"></i>
            Cancel
          </Button>
          <Button color="primary" type="button" onClick={handleSubmitForm} disabled={counterLoading}>
            {counterLoading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Sending...
              </>
            ) : (
              <>
                <i className="mdi mdi-send me-1"></i>
                Send Counter Offer
              </>
            )}
          </Button>
        </ModalFooter>
      </Form>
    </Modal>
  )
}

export default CounterProposalModal
