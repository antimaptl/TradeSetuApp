import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Table,
  Button,
  Alert,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter
} from "reactstrap";
import Breadcrumb from "../../components/Common/Breadcrumb";
import {
  getJwtActiveSessions,
  postJwtRevokeAllSessions,
} from "../../helpers/fakebackend_helper";

const SessionManagement = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getJwtActiveSessions();
      setSessions(response.sessions || []);
    } catch (err) {
      console.error("Error fetching sessions:", err);
      setError(
        err.response?.data?.message || "Failed to load active sessions"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      await postJwtRevokeAllSessions();
      setSuccessMsg("Successfully logged out from all devices");
      setShowConfirm(false);
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err) {
      console.error("Error revoking sessions:", err);
      setError(
        err.response?.data?.message || "Failed to revoke all sessions"
      );
      setLoading(false);
      setShowConfirm(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumb title="Authentication" breadcrumbItem="Session Management" />

          <Row>
            <Col lg={12}>
              <Card>
                <CardBody>
                  <CardTitle className="mb-4">Active Login Sessions</CardTitle>
                  <p className="text-muted">
                    View and manage your active login sessions across different
                    devices. You can logout from all devices if you suspect
                    unauthorized access.
                  </p>

                  {error && (
                    <Alert color="danger" className="mb-3">
                      {error}
                    </Alert>
                  )}

                  {successMsg && (
                    <Alert color="success" className="mb-3">
                      {successMsg}
                    </Alert>
                  )}

                  <div className="mb-3">
                    <Button
                      color="danger"
                      onClick={() => setShowConfirm(true)}
                      disabled={loading}
                    >
                      <i className="mdi mdi-logout me-1"></i>
                      Logout from All Devices
                    </Button>
                  </div>

                  <Modal isOpen={showConfirm} toggle={() => setShowConfirm(false)} centered>
                    <ModalHeader toggle={() => setShowConfirm(false)}>
                      Confirm Logout from All Devices
                    </ModalHeader>
                    <ModalBody>
                      <div className="text-center">
                        <i className="mdi mdi-logout-variant text-danger" style={{fontSize: 48}}></i>
                        <p className="mt-3 mb-0">Are you sure you want to logout from <b>all devices</b>?<br/>You will be redirected to login.</p>
                      </div>
                    </ModalBody>
                    <ModalFooter>
                      <Button color="secondary" onClick={() => setShowConfirm(false)} disabled={loading}>
                        Cancel
                      </Button>
                      <Button color="danger" onClick={handleRevokeAllSessions} disabled={loading}>
                        Yes, Logout All
                      </Button>
                    </ModalFooter>
                  </Modal>

                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="sr-only">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <Table className="table table-bordered mb-0">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Device / Browser</th>
                            <th>IP Address</th>
                            <th>Last Used</th>
                            <th>Created At</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sessions.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="text-center">
                                No active sessions found
                              </td>
                            </tr>
                          ) : (
                            sessions.map((session, index) => (
                              <tr key={session.sessionId || index}>
                                <td>{index + 1}</td>
                                <td>
                                  <div>
                                    <i className="mdi mdi-monitor me-1"></i>
                                    {session.userAgent || "Unknown Device"}
                                  </div>
                                </td>
                                <td>{session.ipAddress || "N/A"}</td>
                                <td>{formatDate(session.lastUsedAt)}</td>
                                <td>{formatDate(session.created_at)}</td>
                                <td>
                                  <span className="badge bg-info">Active</span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </Table>
                    </div>
                  )}

                  <div className="mt-3">
                    <Button color="secondary" outline onClick={fetchSessions}>
                      <i className="mdi mdi-refresh me-1"></i>
                      Refresh Sessions
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default SessionManagement;
