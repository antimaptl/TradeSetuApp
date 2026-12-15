import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Card,
  CardBody,
  Progress,
  Row,
  Col,
  Label,
  Input,
  Alert,
  Spinner,
  Badge,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { getTransportRequestByContractIdAPI } from "helpers/fakebackend_helper";
import { putJwtUpdateInvoice } from "helpers/fakebackend_helper";

const LoadingPreCheckModal = ({
  isOpen,
  toggle,
  contract,
  onProceedToLoading,
}) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasProformaInvoice, setHasProformaInvoice] = useState(false);
  const [proformaInvoice, setProformaInvoice] = useState(null);
  const [advanceReceived, setAdvanceReceived] = useState(null);
  const [transportChoice, setTransportChoice] = useState(null); // "with" | "without"
  const [transportRequests, setTransportRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState("");
  const [selectedNominationId, setSelectedNominationId] = useState("");
  const [transportRequest, setTransportRequest] = useState(null);
  const [truckNomination, setTruckNomination] = useState(null);
  const [checkingTransport, setCheckingTransport] = useState(false);

  // Reset state when modal opens/closes or contract changes
  useEffect(() => {
    if (isOpen && contract) {
      console.log('LoadingPreCheckModal - Contract:', contract);
      console.log('LoadingPreCheckModal - Invoices:', contract.invoices);
      console.log('LoadingPreCheckModal - Invoice Details:', contract.invoice_details);
      
      // Check if contract has Proforma Invoice - check both invoices and invoice_details
      const invoicesList = contract.invoices || contract.invoice_details || [];
      console.log('LoadingPreCheckModal - Invoices List:', invoicesList);
      
      const proforma = invoicesList.find(
        inv => inv.type_of_invoice === "Proforma Invoice" || inv.invoice_type === "Proforma Invoice"
      );
      
      console.log('LoadingPreCheckModal - Proforma Invoice Found:', proforma);
      
      if (proforma) {
        setHasProformaInvoice(true);
        setProformaInvoice(proforma);
        
        // Check if invoice status is already "paid" - if yes, skip advance payment question
        const invoiceStatus = (proforma.status || '').toLowerCase();
        console.log('LoadingPreCheckModal - Invoice Status:', invoiceStatus);
        
        if (invoiceStatus === 'paid') {
          console.log('LoadingPreCheckModal - Invoice already paid, skipping to Step 2');
          setCurrentStep(2); // Skip to Step 2 (Transport Choice)
          setAdvanceReceived(true); // Mark as already received
        } else {
          console.log('LoadingPreCheckModal - Starting at Step 1 (Advance Payment)');
          setCurrentStep(1); // Start at Step 1 (Advance Payment)
        }
      } else {
        setHasProformaInvoice(false);
        setProformaInvoice(null);
        setCurrentStep(2); // Skip to Step 2 (Transport Choice)
        console.log('LoadingPreCheckModal - Starting at Step 2 (Transport Choice)');
      }
      
      setTransportChoice(null);
      setTransportRequests([]);
      setSelectedRequestId("");
      setSelectedNominationId("");
      setTransportRequest(null);
      setTruckNomination(null);
      setLoading(false);
      setCheckingTransport(false);
    }
  }, [isOpen, contract]);

  // Step 1: Handle advance payment confirmation
  const handleAdvancePaymentSubmit = async () => {
    if (advanceReceived === null) {
      Swal.fire({
        icon: "warning",
        title: "Selection Required",
        text: "Please select whether advance payment has been received.",
      });
      return;
    }

    // If advance received, update invoice status
    if (advanceReceived && proformaInvoice) {
      setLoading(true);
      try {
        // Update invoice status to 'paid' when advance is received for Proforma Invoice
        await putJwtUpdateInvoice(proformaInvoice.id, {
          status: "paid",
        });
        
        Swal.fire({
          icon: "success",
          title: "Invoice Updated",
          text: "Invoice status updated to Paid (Advance Received).",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error updating invoice:", error);
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: error.response?.data?.message || "Failed to update invoice status.",
        });
        setLoading(false);
        return;
      }
      setLoading(false);
    }

    // Move to Step 2 (Transport Choice)
    setCurrentStep(2);
  };

  // Step 2: Handle transport choice selection
  const handleTransportChoice = async (choice) => {
    setTransportChoice(choice);

    if (choice === "without") {
      // Manual Bility - proceed directly to loading form without transport data
      setCurrentStep(3);
      // Close wizard and open loading form with manual bility mode
      setTimeout(() => {
        toggle();
        onProceedToLoading("manual", null);
      }, 300);
      return;
    }

    // With Transporter - check if transport request exists
    setCurrentStep(3);
    setCheckingTransport(true);

    try {
      const response = await getTransportRequestByContractIdAPI(contract.id);
      
      if (response.exists && response.requests && response.requests.length > 0) {
        setTransportRequests(response.requests);
        if (response.requests.length === 1) {
          const singleReq = response.requests[0];
          setSelectedRequestId(String(singleReq.id));
          setTransportRequest(singleReq);
          
          const noms = singleReq.truck_nominations?.filter(n => n.status !== 'CANCELLED') || [];
          if (noms.length === 1) {
            setSelectedNominationId(String(noms[0].id));
            setTruckNomination(noms[0]);
          } else {
            setSelectedNominationId("");
            setTruckNomination(null);
          }
        }
        setCheckingTransport(false);
      } else if (response.exists && response.request) {
        // Fallback for older API format if any
        setTransportRequests([response.request]);
        setSelectedRequestId(String(response.request.id));
        setTransportRequest(response.request);
        setTruckNomination(response.truck_nomination || null);
        if (response.truck_nomination) {
          setSelectedNominationId(String(response.truck_nomination.id));
        }
        setCheckingTransport(false);
      } else {
        // No transport request found
        setTransportRequests([]);
        setTransportRequest(null);
        setTruckNomination(null);
        setCheckingTransport(false);
      }
    } catch (error) {
      console.error("Error checking transport request:", error);
      setTransportRequests([]);
      setTransportRequest(null);
      setTruckNomination(null);
      setCheckingTransport(false);
    }
  };

  // Step 3: Handle transport request result
  const handleTransportRequestResult = () => {
    if (!transportRequest) {
      // No transport request - navigate to create transport request page with contract pre-selection
      Swal.fire({
        icon: "info",
        title: "Create Transport Request",
        text: "No transport request found for this contract. Redirecting to create transport request...",
        timer: 2000,
        showConfirmButton: false,
      });
      
      setTimeout(() => {
        toggle();
        navigate("/transport-request", {
          state: {
            fromLoading: true,
            preSelectedContract: {
              id: contract.id,
              contract_number: contract.contract_number,
              commodity_details: contract.commodityDetails || contract.commodity_details || [],
              loading_location: contract.loading_location || contract.origin,
              unloading_location: contract.unloading_location || contract.destination,
            }
          }
        });
      }, 2000);
      return;
    }

    // Resolve latest selected nomination by ID to avoid stale object state.
    const selectedNomination =
      transportRequest?.truck_nominations?.find(
        n => String(n.id) === String(selectedNominationId)
      ) || truckNomination;

    // Transport request exists - check status
    if (transportRequest.status !== "TRUCK_NOMINATED" || !selectedNomination) {
      // Cannot proceed - show status message
      Swal.fire({
        icon: "warning",
        title: "Cannot Proceed",
        html: `Transport request status is <strong>${transportRequest.status}</strong>.<br/>Please wait for truck nomination and select it to proceed with loading.`,
        confirmButtonText: "OK",
      });
      toggle();
      return;
    }

    // Status is TRUCK_NOMINATED - proceed to loading with transport data
    toggle();
    setTimeout(() => {
      onProceedToLoading("online", {
        transportRequest,
        truckNomination: selectedNomination,
        truckNominationId: selectedNomination?.id,
      });
    }, 300);
  };

  // Get progress percentage based on current step
  const getProgressPercentage = () => {
    if (hasProformaInvoice) {
      // 3 steps total: Advance Payment -> Transport Choice -> Transport Check
      return ((currentStep - 1) / 2) * 100;
    } else {
      // 2 steps total: Transport Choice -> Transport Check
      return ((currentStep - 2) / 1) * 100;
    }
  };

  // Get step title
  const getStepTitle = () => {
    if (currentStep === 1) return "Advance Payment Confirmation";
    if (currentStep === 2) return "Transport Selection";
    if (currentStep === 3) return "Transport Request Verification";
    return "";
  };

  console.log('LoadingPreCheckModal Render - currentStep:', currentStep, 'hasProformaInvoice:', hasProformaInvoice);

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg" centered>
      <ModalHeader toggle={toggle}>
        Loading Pre-Check: {contract?.contract_number}
      </ModalHeader>
      <ModalBody>
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">
              Step {hasProformaInvoice ? currentStep : currentStep - 1} of{" "}
              {hasProformaInvoice ? 3 : 2}
            </span>
            <span className="text-muted">{getProgressPercentage()}%</span>
          </div>
          <Progress
            value={getProgressPercentage()}
            color="primary"
            className="mb-3"
            style={{ height: "8px" }}
          />
          <h5 className="text-center mb-4">{getStepTitle()}</h5>
        </div>

        {/* Step 1: Advance Payment (only if Proforma Invoice exists) */}
        {currentStep === 1 && hasProformaInvoice && (
          <Card className="border shadow-sm">
            <CardBody>
              <div className="mb-3">
                <Alert color="info" className="mb-3">
                  <i className="mdi mdi-information-outline me-2"></i>
                  A Proforma Invoice exists for this contract.
                </Alert>

                <Row className="mb-3">
                  <Col md={6}>
                    <p className="mb-1">
                      <strong>Invoice Number:</strong>
                    </p>
                    <p className="text-muted">
                      {proformaInvoice?.invoice_number || proformaInvoice?.invoice_no}
                    </p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-1">
                      <strong>Amount:</strong>
                    </p>
                    <p className="text-muted">
                      ₹{" "}
                      {(proformaInvoice?.invoiced_amount || proformaInvoice?.amount)?.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </Col>
                </Row>
              </div>

              <div className="border-top pt-3">
                <Label className="form-label fw-bold mb-3">
                  Have you received the advance payment? *
                </Label>
                <div className="d-flex gap-4">
                  <div 
                    className="form-check" 
                    onClick={() => setAdvanceReceived(true)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    <input
                      type="radio"
                      id="advanceYes"
                      name="advanceReceived"
                      checked={advanceReceived === true}
                      onChange={() => setAdvanceReceived(true)}
                      className="form-check-input"
                      style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                    />
                    <label 
                      className="form-check-label" 
                      htmlFor="advanceYes" 
                      style={{ cursor: 'pointer', marginLeft: '5px' }}
                    >
                      Yes, Received
                    </label>
                  </div>
                  <div 
                    className="form-check"
                    onClick={() => setAdvanceReceived(false)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    <input
                      type="radio"
                      id="advanceNo"
                      name="advanceReceived"
                      checked={advanceReceived === false}
                      onChange={() => setAdvanceReceived(false)}
                      className="form-check-input"
                      style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                    />
                    <label 
                      className="form-check-label" 
                      htmlFor="advanceNo" 
                      style={{ cursor: 'pointer', marginLeft: '5px' }}
                    >
                      No, Not Yet
                    </label>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Step 2: Transport Choice */}
        {currentStep === 2 && (
          <Card className="border shadow-sm">
            <CardBody>
              <Alert color="primary" className="mb-4">
                <i className="mdi mdi-truck-outline me-2"></i>
                How would you like to arrange transportation?
              </Alert>

              <Row className="g-3">
                <Col md={6}>
                  <Card
                    className={`border-2 cursor-pointer ${
                      transportChoice === "with" ? "border-primary" : ""
                    }`}
                    onClick={() => handleTransportChoice("with")}
                    style={{ cursor: "pointer", minHeight: "180px" }}
                  >
                    <CardBody className="text-center">
                      <div className="mb-3">
                        <i
                          className="mdi mdi-truck-check-outline"
                          style={{ fontSize: "48px", color: "#556ee6" }}
                        ></i>
                      </div>
                      <h5 className="mb-2">With Transporter</h5>
                      <p className="text-muted small">
                        Use transport request system to arrange transportation with verified transporters
                      </p>
                    </CardBody>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card
                    className={`border-2 cursor-pointer ${
                      transportChoice === "without" ? "border-primary" : ""
                    }`}
                    onClick={() => handleTransportChoice("without")}
                    style={{ cursor: "pointer", minHeight: "180px" }}
                  >
                    <CardBody className="text-center">
                      <div className="mb-3">
                        <i
                          className="mdi mdi-file-document-edit-outline"
                          style={{ fontSize: "48px", color: "#34c38f" }}
                        ></i>
                      </div>
                      <h5 className="mb-2">Manual Bility</h5>
                      <p className="text-muted small">
                        Manually enter truck and driver details without using transport request
                      </p>
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            </CardBody>
          </Card>
        )}

        {/* Step 3: Transport Request Check Result */}
        {currentStep === 3 && transportChoice === "with" && (
          <Card className="border shadow-sm">
            <CardBody>
              {checkingTransport ? (
                <div className="text-center py-5">
                  <Spinner color="primary" />
                  <p className="mt-3 text-muted">Checking transport request status...</p>
                </div>
              ) : !transportRequest && (!transportRequests || transportRequests.length === 0) ? (
                <div className="text-center py-4">
                  <div className="mb-3">
                    <i
                      className="mdi mdi-alert-circle-outline"
                      style={{ fontSize: "64px", color: "#f46a6a" }}
                    ></i>
                  </div>
                  <h5 className="mb-2">No Transport Request Found</h5>
                  <p className="text-muted mb-4">
                    No transport request exists for this contract.
                    <br />
                    You need to create a transport request first.
                  </p>
                  <Alert color="warning">
                    <i className="mdi mdi-information-outline me-2"></i>
                    You will be redirected to create a transport request.
                  </Alert>
                </div>
              ) : (
                <div>
                  {transportRequests && transportRequests.length > 1 && (
                    <div className="mb-4">
                      <label className="form-label fw-bold">Select Transport Request</label>
                      <Input
                        type="select"
                        value={selectedRequestId}
                        onChange={e => {
                          const valId = e.target.value;
                          setSelectedRequestId(valId);
                          const req = transportRequests.find(r => String(r.id) === String(valId));
                          setTransportRequest(req);
                          const nominations =
                            req?.truck_nominations?.filter(n => n.status !== "CANCELLED") || [];

                          if (nominations.length === 1) {
                            setSelectedNominationId(String(nominations[0].id));
                            setTruckNomination(nominations[0]);
                          } else {
                            setSelectedNominationId("");
                            setTruckNomination(null);
                          }
                        }}
                      >
                        <option value="">-- Select Request --</option>
                        {transportRequests.map(req => (
                          <option key={req.id} value={req.id}>
                            Request #{req.request_number} - {req.commodity_name || "N/A"} (Qty: {req.total_quantity} {req.quantity_unit})
                          </option>
                        ))}
                      </Input>
                    </div>
                  )}

                  {transportRequest && (
                    <>
                      <Alert
                        color={transportRequest.status === "TRUCK_NOMINATED" ? "success" : "warning"}
                        className="mb-4"
                      >
                        <Row className="align-items-center">
                          <Col md={8}>
                            <div className="d-flex align-items-center">
                              <i
                                className={`mdi ${
                                  transportRequest.status === "TRUCK_NOMINATED"
                                    ? "mdi-check-circle"
                                    : "mdi-clock-outline"
                                } me-2`}
                                style={{ fontSize: "24px" }}
                              ></i>
                              <div>
                                <strong>Request #{transportRequest.request_number}</strong>
                                <br />
                                <small>Status: {transportRequest.status}</small>
                              </div>
                            </div>
                          </Col>
                          <Col md={4} className="text-end">
                            <Badge
                              color={
                                transportRequest.status === "TRUCK_NOMINATED"
                                  ? "success"
                                  : transportRequest.status === "PENDING"
                                  ? "warning"
                                  : "info"
                              }
                              className="px-3 py-2"
                            >
                              {transportRequest.status}
                            </Badge>
                          </Col>
                        </Row>
                      </Alert>

                      {transportRequest.status !== "TRUCK_NOMINATED" ? (
                        <div className="text-center py-3">
                          <p className="text-muted mb-0">
                            Loading cannot proceed until a truck is nominated.
                            <br />
                            Current status: <strong>{transportRequest.status}</strong>
                          </p>
                        </div>
                      ) : (
                        <div>
                          {transportRequest.truck_nominations &&
                            transportRequest.truck_nominations.filter(n => n.status !== "CANCELLED").length > 1 && (
                              <div className="mb-4 p-3 bg-light rounded border">
                                <label className="form-label fw-bold">Select Valid Truck Nomination</label>
                                <Input
                                  type="select"
                                  value={selectedNominationId}
                                  onChange={e => {
                                    const valId = e.target.value;
                                    setSelectedNominationId(valId);
                                    const nomination = transportRequest.truck_nominations.find(
                                      n => String(n.id) === String(valId)
                                    );
                                    setTruckNomination(nomination || null);
                                  }}
                                >
                                  <option value="">-- Select Truck --</option>
                                  {transportRequest.truck_nominations
                                    .filter(n => n.status !== "CANCELLED")
                                    .map(nomination => (
                                      <option key={nomination.id} value={nomination.id}>
                                        {nomination.truck?.truck_number} - {nomination.transporter?.company_name} - Capacity: {nomination.loading_capacity || nomination.truck?.loading_capacity || "N/A"} {nomination.loading_capacity_unit || nomination.truck?.loading_capacity_unit || ""} (₹{nomination.accepted_proposal?.transport_rate})
                                      </option>
                                    ))}
                                </Input>
                              </div>
                            )}

                          {!truckNomination && (
                            <div className="text-center py-3">
                              <p className="text-danger fw-bold mb-0">
                                Please select a truck to proceed with loading.
                              </p>
                            </div>
                          )}

                          {truckNomination && (
                            <>
                              <h6 className="mb-3 text-success">
                                <i className="mdi mdi-check-circle me-2"></i>
                                Truck Nominated - Ready to Proceed
                              </h6>

                              {truckNomination.accepted_proposal && (
                                <Card className="bg-soft-primary border-primary mb-3">
                                  <CardBody className="p-3">
                                    <Row className="align-items-center">
                                      <Col xs={12} className="mb-2">
                                        <div className="d-flex align-items-center">
                                          <i
                                            className="mdi mdi-currency-inr text-primary me-2"
                                            style={{ fontSize: "24px" }}
                                          ></i>
                                          <div>
                                            <small className="text-muted d-block">Transport Rate</small>
                                            <h5 className="mb-0 text-primary">
                                              ₹
                                              {parseFloat(
                                                truckNomination.accepted_proposal.transport_rate
                                              ).toFixed(2)}
                                              <span className="text-muted font-size-14">
                                                {" "}/ {truckNomination.accepted_proposal.rate_unit}
                                              </span>
                                            </h5>
                                          </div>
                                        </div>
                                      </Col>
                                      <Col xs={12}>
                                        <small className="text-muted d-block mb-1">
                                          Advance ({truckNomination.accepted_proposal.advance_percentage}%)
                                        </small>
                                        <strong className="text-dark">
                                          ₹
                                          {parseFloat(
                                            truckNomination.accepted_proposal.advance_amount
                                          ).toLocaleString("en-IN")}
                                        </strong>
                                      </Col>
                                    </Row>
                                  </CardBody>
                                </Card>
                              )}

                              <Row className="g-3">
                                <Col md={6}>
                                  <Card className="bg-light border-0">
                                    <CardBody className="py-2">
                                      <small className="text-muted d-block mb-1">Truck Number</small>
                                      <strong>{truckNomination.truck?.truck_number}</strong>
                                    </CardBody>
                                  </Card>
                                </Col>
                                <Col md={6}>
                                  <Card className="bg-light border-0">
                                    <CardBody className="py-2">
                                      <small className="text-muted d-block mb-1">Driver Name</small>
                                      <strong>{truckNomination.driver?.name}</strong>
                                    </CardBody>
                                  </Card>
                                </Col>
                                <Col md={6}>
                                  <Card className="bg-light border-0">
                                    <CardBody className="py-2">
                                      <small className="text-muted d-block mb-1">Driver Mobile</small>
                                      <strong>{truckNomination.driver?.mobile}</strong>
                                    </CardBody>
                                  </Card>
                                </Col>
                                <Col md={6}>
                                  <Card className="bg-light border-0">
                                    <CardBody className="py-2">
                                      <small className="text-muted d-block mb-1">Transporter</small>
                                      <strong>{truckNomination.transporter?.company_name}</strong>
                                    </CardBody>
                                  </Card>
                                </Col>
                              </Row>
                            </>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </ModalBody>

      <ModalFooter>
        <Button color="secondary" outline onClick={toggle}>
          Cancel
        </Button>

        {/* Step 1 Footer */}
        {currentStep === 1 && (
          <Button
            color="primary"
            onClick={handleAdvancePaymentSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Updating...
              </>
            ) : (
              <>
                Next <i className="mdi mdi-arrow-right ms-1"></i>
              </>
            )}
          </Button>
        )}

        {/* Step 3 Footer (only show button if transport request exists and can proceed) */}
        {currentStep === 3 &&
          transportChoice === "with" &&
          !checkingTransport &&
          transportRequest && (
            <Button
              color={
                transportRequest.status === "TRUCK_NOMINATED" && truckNomination
                  ? "success"
                  : "primary"
              }
              onClick={handleTransportRequestResult}
            >
              {transportRequest.status === "TRUCK_NOMINATED" && truckNomination ? (
                <>
                  Proceed to Loading <i className="mdi mdi-arrow-right ms-1"></i>
                </>
              ) : (
                <>Close</>
              )}
            </Button>
          )}

        {/* No transport request - show redirect button */}
        {currentStep === 3 &&
          transportChoice === "with" &&
          !checkingTransport &&
          !transportRequest && (
            <Button color="primary" onClick={handleTransportRequestResult}>
              Create Transport Request <i className="mdi mdi-arrow-right ms-1"></i>
            </Button>
          )}
      </ModalFooter>
    </Modal>
  );
};

LoadingPreCheckModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  toggle: PropTypes.func.isRequired,
  contract: PropTypes.object,
  onProceedToLoading: PropTypes.func.isRequired,
};

export default LoadingPreCheckModal;
