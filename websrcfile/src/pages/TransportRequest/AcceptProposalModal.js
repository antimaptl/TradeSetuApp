import React, { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormGroup, Label, Input, Button, Row, Col,
  Spinner, Alert, Card, CardBody, Table
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import Swal from "sweetalert2"
import { acceptProposal, clearAcceptProposalState } from "../../store/actions"

const AcceptProposalModal = ({ isOpen, toggle, proposal, request, onSuccess }) => {
  const dispatch = useDispatch()
  const rateUnit = proposal?.rate_unit || request?.quantity_unit || "unit"

  // Redux state
  const { acceptLoading, acceptError, acceptSuccess } = useSelector(
    state => state.TransportRequest || {}
  )

  const [confirmed, setConfirmed] = useState(false)

  // Reset confirmation when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConfirmed(false)
    }
  }, [isOpen])

  // Handle success
  useEffect(() => {
    if (acceptSuccess) {
      Swal.fire({
        icon: "success",
        title: "Proposal Accepted!",
        text: "The transporter has been notified and can now nominate a truck.",
        timer: 3000,
        confirmButtonColor: "#0ab39c"
      }).then(() => {
        dispatch(clearAcceptProposalState())
        if (onSuccess && typeof onSuccess === 'function') {
          onSuccess()
        } else {
          toggle()
        }
      })
    }
  }, [acceptSuccess, dispatch]) // onSuccess and toggle removed to prevent infinite loop

  // Handle error
  useEffect(() => {
    if (acceptError) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: acceptError || "Failed to accept proposal",
        confirmButtonColor: "#f46a6a"
      })
    }
  }, [acceptError])

  // Formik validation
  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      acceptance_notes: ""
    },
    validationSchema: Yup.object({
      acceptance_notes: Yup.string()
        .min(0)
    }),
    onSubmit: (values) => {
      if (!confirmed) {
        // Don't show SweetAlert while modal is open - just return
        return
      }

      // Store values before closing modal
      const notesToSend = values.acceptance_notes
      const reqId = request?.id
      const propId = proposal?.id

      // Close the modal first to avoid DOM conflicts
      toggle()

      // Wait for modal to fully close before showing SweetAlert
      setTimeout(() => {
        Swal.fire({
          title: "Accept Proposal?",
          html: `
            <div class="text-start">
              <p class="mb-2"><strong>⚠️ Important:</strong></p>
              <p class="mb-1">Accepting this proposal will automatically:</p>
              <ul class="text-muted small">
                <li>Cancel invitations to all other transporters</li>
                <li>Mark this transporter as selected</li>
                <li>Enable truck nomination for this transporter</li>
                <li>Update request status to "accepted"</li>
              </ul>
              <p class="mt-3 mb-0"><strong>Are you sure you want to proceed?</strong></p>
            </div>
          `,
          icon: "question",
          showCancelButton: true,
          confirmButtonColor: "#0ab39c",
          cancelButtonColor: "#6c757d",
          confirmButtonText: "Yes, Accept Proposal",
          cancelButtonText: "No, Cancel",
          allowOutsideClick: false,
          reverseButtons: true
        }).then((result) => {
          if (result.isConfirmed) {
            dispatch(
              acceptProposal(reqId, propId, {
                acceptance_notes: notesToSend
              })
            )
          }
        })
      }, 300)
    }
  })

  // Reset confirmation when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConfirmed(false)
    }
  }, [isOpen])

  // Calculate total cost
  const calculateTotalCost = () => {
    if (!proposal || !request) return 0
    const proposalTotalCost = parseFloat(proposal.total_freight_cost)
    if (!isNaN(proposalTotalCost)) return proposalTotalCost.toFixed(2)
    const rate = parseFloat(proposal.transport_rate) || 0
    const quantity = parseFloat(request.total_quantity) || 0
    return (rate * quantity).toFixed(2)
  }

  // Calculate advance amount
  const calculateAdvanceAmount = () => {
    const proposalAdvance = parseFloat(proposal?.advance_amount)
    if (!isNaN(proposalAdvance)) return proposalAdvance.toFixed(2)
    const totalCost = parseFloat(calculateTotalCost())
    const advancePercent = parseFloat(proposal?.advance_percentage) || 0
    return ((totalCost * advancePercent) / 100).toFixed(2)
  }

  const handleClose = () => {
    validation.resetForm()
    setConfirmed(false)
    dispatch(clearAcceptProposalState())
    toggle()
  }

  if (!proposal || !request) return null

  return (
    <Modal isOpen={isOpen} toggle={handleClose} size="lg" backdrop="static" zIndex={1058}>
      <ModalHeader toggle={handleClose}>
        <i className="mdi mdi-check-circle me-2 text-success"></i>
        Accept Proposal
      </ModalHeader>

      <Form onSubmit={(e) => {
        e.preventDefault()
        validation.handleSubmit()
        return false
      }}>
        <ModalBody style={{ maxHeight: "70vh", overflowY: "auto" }}>
          {/* Proposal Summary */}
          <Card className="border-success mb-3">
            <CardBody className="bg-light">
              <h5 className="mb-3">
                <i className="mdi mdi-file-document me-2 text-success"></i>
                Proposal Summary
              </h5>
              <Table bordered size="sm" className="mb-0">
                <tbody>
                  <tr>
                    <td width="40%"><strong>Transporter</strong></td>
                    <td>{proposal.transporter?.company_name || proposal.transporter_name || proposal.company_name}</td>
                  </tr>
                  <tr>
                    <td><strong>Company Code</strong></td>
                    <td>{proposal.transporter?.company_code || proposal.company_code || "N/A"}</td>
                  </tr>
                  <tr>
                    <td><strong>Transport Rate</strong></td>
                    <td className="text-primary">
                      <strong>₹{parseFloat(proposal.transport_rate || 0).toFixed(2)}</strong>
                      <small className="text-muted ms-1">per {rateUnit}</small>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Quantity</strong></td>
                    <td>{request.total_quantity} {request.quantity_unit}</td>
                  </tr>
                  <tr>
                    <td><strong>Total Cost</strong></td>
                    <td className="text-success">
                      <strong className="font-size-16">₹{calculateTotalCost()}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Advance Percentage</strong></td>
                    <td>{proposal.advance_percentage || 0}%</td>
                  </tr>
                  <tr>
                    <td><strong>Advance Amount</strong></td>
                    <td className="text-info">
                      <strong>₹{calculateAdvanceAmount()}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Payment Terms</strong></td>
                    <td><small>{proposal.payment_terms || "N/A"}</small></td>
                  </tr>
                  <tr>
                    <td><strong>Valid Until</strong></td>
                    <td>
                      {(proposal.validity_date || proposal.valid_until)
                        ? new Date(proposal.validity_date || proposal.valid_until).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>
                  </tr>
                </tbody>
              </Table>
            </CardBody>
          </Card>

          {/* Acceptance Notes */}
          <FormGroup>
            <Label className="form-label">
              Acceptance Notes <span className="text-muted fw-normal">(optional)</span>
            </Label>
            <Input
              name="acceptance_notes"
              type="textarea"
              rows="4"
              placeholder="Enter detailed acceptance notes (e.g., reason for selection, expectations, special instructions...)"
              value={validation.values.acceptance_notes}
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              invalid={
                validation.touched.acceptance_notes && validation.errors.acceptance_notes
                  ? true
                  : false
              }
            />
            {validation.touched.acceptance_notes && validation.errors.acceptance_notes ? (
              <div className="invalid-feedback">{validation.errors.acceptance_notes}</div>
            ) : null}
          </FormGroup>

          {/* Confirmation Checkbox */}
          <div 
            className="mb-3 p-3 border rounded bg-light"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setConfirmed(!confirmed)
            }}
            style={{ cursor: "pointer", userSelect: "none" }}
          >
            <div className="d-flex align-items-start">
              <div 
                className={`border rounded d-flex align-items-center justify-content-center ${confirmed ? 'bg-success border-success' : 'bg-white border-secondary'}`}
                style={{ 
                  width: "24px", 
                  height: "24px", 
                  minWidth: "24px",
                  transition: "all 0.2s"
                }}
              >
                {confirmed && (
                  <i className="mdi mdi-check text-white font-size-16"></i>
                )}
              </div>
              <div className="ms-3 flex-grow-1">
                <strong>I confirm to proceed with this transporter</strong>
                <br />
                <small className="text-muted">
                  I understand that accepting this proposal will cancel all other transporters
                </small>
              </div>
            </div>
            <div className="mt-2">
              <small className={confirmed ? "text-success" : "text-muted"}>
                <i className={`mdi ${confirmed ? 'mdi-check-circle' : 'mdi-checkbox-blank-circle-outline'} me-1`}></i>
                {confirmed ? "Confirmed ✓" : "Click anywhere in this box to confirm"}
              </small>
            </div>
          </div>

          {/* Warning Alert */}
          <Alert color="warning" className="border-warning">
            <i className="mdi mdi-alert-outline me-2"></i>
            <strong>Important:</strong> Once accepted, this action cannot be undone. The transporter
            will be notified immediately and can proceed with truck nomination.
          </Alert>

          {acceptError && (
            <Alert color="danger">
              <i className="mdi mdi-alert-circle me-2"></i>
              {acceptError}
            </Alert>
          )}
        </ModalBody>

        <ModalFooter>
          <Button color="secondary" onClick={handleClose} disabled={acceptLoading}>
            <i className="mdi mdi-close me-1"></i>
            Cancel
          </Button>
          <Button 
            color="success" 
            type="submit" 
            disabled={acceptLoading || !confirmed}
            title={!confirmed ? "Please check the confirmation checkbox first" : "Click to accept proposal"}
          >
            {acceptLoading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Accepting...
              </>
            ) : (
              <>
                <i className="mdi mdi-check me-1"></i>
                Accept Proposal {!confirmed && "(Confirm First)"}
              </>
            )}
          </Button>
          {!confirmed && (
            <small className="text-muted w-100 mt-2">
              <i className="mdi mdi-information me-1"></i>
              Button will be enabled once you check the confirmation checkbox above
            </small>
          )}
        </ModalFooter>
      </Form>
    </Modal>
  )
}

export default AcceptProposalModal
