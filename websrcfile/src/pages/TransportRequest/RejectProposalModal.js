import React, { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormGroup, Label, Input, Button,
  Spinner, Alert, Card, CardBody
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import Swal from "sweetalert2"
import { rejectProposal, clearRejectProposalState } from "../../store/actions"

const RejectProposalModal = ({ isOpen, toggle, proposal, request, onSuccess }) => {
  const dispatch = useDispatch()
  const rateUnit = proposal?.rate_unit || request?.quantity_unit || "unit"

  const totalCost = () => {
    const proposalTotalCost = parseFloat(proposal?.total_freight_cost)
    if (!isNaN(proposalTotalCost)) return proposalTotalCost.toFixed(2)
    return ((parseFloat(proposal?.transport_rate) || 0) * (parseFloat(request?.total_quantity) || 0)).toFixed(2)
  }

  // Redux state
  const { rejectLoading, rejectError, rejectSuccess } = useSelector(
    state => state.TransportRequest || {}
  )

  // Handle success
  useEffect(() => {
    if (rejectSuccess) {
      console.log("✅ Proposal rejected successfully")
      Swal.fire({
        icon: "success",
        title: "Proposal Rejected",
        text: "The transporter has been notified about the rejection.",
        timer: 2000
      }).then(() => {
        dispatch(clearRejectProposalState())
        onSuccess()
      })
    }
  }, [rejectSuccess, dispatch, onSuccess])

  // Handle error
  useEffect(() => {
    if (rejectError) {
      console.error("❌ Error rejecting proposal:", rejectError)
      Swal.fire({
        icon: "error",
        title: "Error",
        text: rejectError || "Failed to reject proposal"
      })
    }
  }, [rejectError])

  // Formik validation
  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      rejection_reason: ""
    },
    validationSchema: Yup.object({
      rejection_reason: Yup.string()
        .min(10, "Please provide detailed rejection reason (minimum 10 characters)")
        .required("Rejection reason is required")
    }),
    onSubmit: (values) => {
      Swal.fire({
        title: "Reject Proposal?",
        text: `Are you sure you want to reject the proposal from ${proposal?.transporter_name || proposal?.company_name}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#f46a6a",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Yes, Reject It",
        cancelButtonText: "Cancel"
      }).then((result) => {
        if (result.isConfirmed) {
          console.log("📤 Rejecting proposal:", proposal?.id, values)
          dispatch(
            rejectProposal(request?.id, proposal?.id, {
              rejection_reason: values.rejection_reason
            })
          )
        }
      })
    }
  })

  const handleClose = () => {
    validation.resetForm()
    dispatch(clearRejectProposalState())
    toggle()
  }

  if (!proposal || !request) return null

  return (
    <Modal isOpen={isOpen} toggle={handleClose} size="md" backdrop="static" zIndex={1058}>
      <ModalHeader toggle={handleClose}>
        <i className="mdi mdi-close-circle me-2 text-danger"></i>
        Reject Proposal
      </ModalHeader>

      <Form onSubmit={(e) => {
        e.preventDefault()
        validation.handleSubmit()
        return false
      }}>
        <ModalBody>
          {/* Proposal Info */}
          <Card className="border-danger mb-3">
            <CardBody className="bg-light">
              <h6 className="mb-2">
                <i className="mdi mdi-truck me-2 text-danger"></i>
                Transporter: <strong>{proposal.transporter_name || proposal.company_name}</strong>
              </h6>
              <p className="mb-1 text-muted">
                <strong>Rate:</strong> ₹{parseFloat(proposal.transport_rate || 0).toFixed(2)} per {rateUnit}
              </p>
              <p className="mb-0 text-muted">
                <strong>Total Cost:</strong> ₹{totalCost()}
              </p>
            </CardBody>
          </Card>

          {/* Rejection Reason */}
          <FormGroup>
            <Label className="form-label">
              Rejection Reason <span className="text-danger">*</span>
            </Label>
            <Input
              name="rejection_reason"
              type="textarea"
              rows="4"
              placeholder="Please provide a clear reason for rejection (e.g., rate too high, better offer available, terms not acceptable...)"
              value={validation.values.rejection_reason}
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              invalid={
                validation.touched.rejection_reason && validation.errors.rejection_reason
                  ? true
                  : false
              }
            />
            {validation.touched.rejection_reason && validation.errors.rejection_reason ? (
              <div className="invalid-feedback">{validation.errors.rejection_reason}</div>
            ) : null}
          </FormGroup>

          {/* Info Alert */}
          <Alert color="info" className="border-info">
            <i className="mdi mdi-information-outline me-2"></i>
            The transporter will be notified about the rejection along with your reason.
          </Alert>

          {rejectError && (
            <Alert color="danger">
              <i className="mdi mdi-alert-circle me-2"></i>
              {rejectError}
            </Alert>
          )}
        </ModalBody>

        <ModalFooter>
          <Button color="secondary" onClick={handleClose} disabled={rejectLoading}>
            <i className="mdi mdi-close me-1"></i>
            Cancel
          </Button>
          <Button color="danger" type="submit" disabled={rejectLoading}>
            {rejectLoading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Rejecting...
              </>
            ) : (
              <>
                <i className="mdi mdi-close-circle me-1"></i>
                Reject Proposal
              </>
            )}
          </Button>
        </ModalFooter>
      </Form>
    </Modal>
  )
}

export default RejectProposalModal
