import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Alert,
  CardBody,
  Button,
  Label,
  Input,
  FormFeedback,
  Form,
  Modal,
  ModalHeader,
  ModalBody,
  InputGroup,
  InputGroupText,
  Spinner,
} from "reactstrap";

// Formik Validation
import * as Yup from "yup";
import { useFormik } from "formik";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import withRouter from "components/Common/withRouter";

//Import Breadcrumb
import Breadcrumb from "../../components/Common/Breadcrumb";

// actions
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  clearUserProfileState,
} from "../../store/User/userProfile/actions";

const UserProfile = () => {
  //meta title
  document.title = "User Profile | TradeSetu";

  const dispatch = useDispatch();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const UserProfileProperties = createSelector(
    state => state.UserProfile,
    userProfile => ({
      profile: userProfile.profile,
      loading: userProfile.loading,
      error: userProfile.error,
      updateSuccess: userProfile.updateSuccess,
      updateLoading: userProfile.updateLoading,
      passwordChangeSuccess: userProfile.passwordChangeSuccess,
      passwordChangeLoading: userProfile.passwordChangeLoading,
      passwordChangeError: userProfile.passwordChangeError,
    })
  );

  const {
    profile,
    loading,
    error,
    updateSuccess,
    updateLoading,
    passwordChangeSuccess,
    passwordChangeLoading,
    passwordChangeError,
  } = useSelector(UserProfileProperties);

  useEffect(() => {
    dispatch(getUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (updateSuccess && profile) {
      setShowEditModal(false);
      
      // Update localStorage with new profile data
      const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
      const updatedAuthUser = {
        ...authUser,
        name: profile.name,
        email: profile.email,
      };
      localStorage.setItem("authUser", JSON.stringify(updatedAuthUser));
      
      // Trigger storage event for other tabs/components
      window.dispatchEvent(new Event('storage'));
      
      setTimeout(() => {
        dispatch(clearUserProfileState());
      }, 3000);
    }
  }, [updateSuccess, profile, dispatch]);

  useEffect(() => {
    if (passwordChangeSuccess) {
      setShowPasswordModal(false);
      passwordValidation.resetForm();
      setTimeout(() => {
        dispatch(clearUserProfileState());
      }, 3000);
    }
  }, [passwordChangeSuccess, dispatch]);

  // Edit Profile Validation
  const editValidation = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: profile?.name || "",
      email: profile?.email || "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Please enter your name"),
      email: Yup.string()
        .email("Invalid email format")
        .required("Please enter your email"),
    }),
    onSubmit: values => {
      dispatch(updateUserProfile(values));
    },
  });

  // Change Password Validation
  const passwordValidation = useFormik({
    enableReinitialize: true,
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      currentPassword: Yup.string().required("Please enter current password"),
      newPassword: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .required("Please enter new password"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
        .required("Please confirm your password"),
    }),
    onSubmit: values => {
      dispatch(
        changePassword({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        })
      );
    },
  });

  const handleEditProfile = () => {
    setShowEditModal(true);
    dispatch(clearUserProfileState());
  };

  const handleChangePassword = () => {
    setShowPasswordModal(true);
    dispatch(clearUserProfileState());
  };

  const formatDate = dateString => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getAssociatedEntities = () => {
    if (!profile?.associated_entities) return "All Entities";
    
    if (Array.isArray(profile.associated_entities) && profile.associated_entities.length > 0) {
      return profile.associated_entities.map(entity => entity.entity_name).join(", ");
    }
    
    return "All Entities";
  };

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          {/* Render Breadcrumb */}
          <Breadcrumb title="TradeSetu" breadcrumbItem="User Profile" />

          {updateSuccess && (
            <Alert color="success">Profile updated successfully!</Alert>
          )}
          {passwordChangeSuccess && (
            <Alert color="success">Password changed successfully!</Alert>
          )}
          {error && <Alert color="danger">{error}</Alert>}
          {passwordChangeError && (
            <Alert color="danger">{passwordChangeError}</Alert>
          )}
          {passwordChangeError && (
            <Alert color="danger">{passwordChangeError}</Alert>
          )}

          {loading ? (
            <div className="text-center py-5">
              <Spinner color="primary" />
              <p className="mt-2">Loading profile...</p>
            </div>
          ) : (
            <>
              {/* Profile Header Card */}
              <Card className="overflow-hidden">
                <div className="bg-primary bg-soft">
                  <Row>
                    <Col xs="7">
                      <div className="text-primary p-4">
                        <h5 className="text-primary">Welcome Back!</h5>
                        <p>Manage your account settings</p>
                      </div>
                    </Col>
                    <Col xs="5" className="align-self-end">
                      <img
                        src={require("../../assets/images/profile-img.png")}
                        alt=""
                        className="img-fluid"
                      />
                    </Col>
                  </Row>
                </div>
                <CardBody className="pt-0">
                  <Row>
                    <Col sm="12">
                      <div className="avatar-md profile-user-wid mb-4 mt-n5">
                        <span className="avatar-title rounded-circle bg-primary text-white" style={{ fontSize: "48px" }}>
                          <i className="bx bxs-user"></i>
                        </span>
                      </div>
                      <h5 className="font-size-20 text-truncate mb-1">
                        {profile?.name || "N/A"}
                      </h5>
                      <p className="text-muted mb-0 text-truncate">
                        <i className="bx bx-envelope me-1"></i>
                        {profile?.email || "N/A"}
                      </p>
                    </Col>
                  </Row>
                </CardBody>
              </Card>

              <Row>
                {/* Profile Information */}
                <Col lg="8">
                  <Card>
                    <CardBody>
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4 className="card-title mb-0">Profile Information</h4>
                        <Button
                          color="primary"
                          size="sm"
                          onClick={handleEditProfile}
                        >
                          <i className="bx bx-edit me-1"></i>
                          Edit Profile
                        </Button>
                      </div>

                      <div className="table-responsive">
                        <table className="table table-borderless mb-0">
                          <tbody>
                            <tr>
                              <th className="ps-0" scope="row" style={{ width: "200px" }}>
                                Full Name:
                              </th>
                              <td className="text-muted">{profile?.name || "N/A"}</td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Email:
                              </th>
                              <td className="text-muted">{profile?.email || "N/A"}</td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Company:
                              </th>
                              <td className="text-muted">{profile?.Company?.name || "N/A"}</td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Role:
                              </th>
                              <td>
                                <span className="badge badge-soft-primary font-size-12">
                                  {profile?.role ? profile.role.toUpperCase() : "N/A"}
                                </span>
                              </td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Associated Entities:
                              </th>
                              <td className="text-muted">
                                {getAssociatedEntities()}
                              </td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Account Created:
                              </th>
                              <td className="text-muted">
                                {formatDate(profile?.created_at)}
                              </td>
                            </tr>
                            <tr>
                              <th className="ps-0" scope="row">
                                Last Updated:
                              </th>
                              <td className="text-muted">
                                {formatDate(profile?.updated_at)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardBody>
                  </Card>
                </Col>

                {/* Security Settings */}
                <Col lg="4">
                  <Card>
                    <CardBody>
                      <h4 className="card-title mb-4">Security Settings</h4>
                      <div className="d-grid gap-3">
                        <Button
                          color="danger"
                          outline
                          className="w-100"
                          onClick={handleChangePassword}
                        >
                          <i className="bx bx-lock-alt me-1"></i>
                          Change Password
                        </Button>
                        <div className="border-top pt-3">
                          <p className="text-muted mb-2">
                            <i className="bx bx-shield-quarter text-success me-2"></i>
                            Two-Factor Authentication
                          </p>
                          <small className="text-muted">
                            Coming soon...
                          </small>
                        </div>
                      </div>
                    </CardBody>
                  </Card>

                  <Card className="bg-soft-warning">
                    <CardBody>
                      <h5 className="text-warning">
                        <i className="bx bx-info-circle me-1"></i>
                        Security Tips
                      </h5>
                      <ul className="mb-0 ps-3 text-muted" style={{ fontSize: "13px" }}>
                        <li>Use a strong, unique password</li>
                        <li>Change password regularly</li>
                        <li>Never share your credentials</li>
                        <li>Logout after use on shared devices</li>
                      </ul>
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            </>
          )}

          {/* Edit Profile Modal */}
          <Modal
            isOpen={showEditModal}
            toggle={() => setShowEditModal(false)}
            centered
          >
            <ModalHeader toggle={() => setShowEditModal(false)}>
              Edit Profile
            </ModalHeader>
            <ModalBody>
              <Form
                onSubmit={e => {
                  e.preventDefault();
                  editValidation.handleSubmit();
                  return false;
                }}
              >
                <div className="mb-3">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    type="text"
                    name="name"
                    id="name"
                    placeholder="Enter your full name"
                    value={editValidation.values.name || ""}
                    onChange={editValidation.handleChange}
                    onBlur={editValidation.handleBlur}
                    invalid={
                      editValidation.touched.name &&
                      editValidation.errors.name
                        ? true
                        : false
                    }
                  />
                  {editValidation.touched.name &&
                  editValidation.errors.name ? (
                    <FormFeedback type="invalid">
                      {editValidation.errors.name}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="mb-3">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    type="email"
                    name="email"
                    id="email"
                    placeholder="Enter your email"
                    value={editValidation.values.email || ""}
                    onChange={editValidation.handleChange}
                    onBlur={editValidation.handleBlur}
                    invalid={
                      editValidation.touched.email &&
                      editValidation.errors.email
                        ? true
                        : false
                    }
                  />
                  {editValidation.touched.email &&
                  editValidation.errors.email ? (
                    <FormFeedback type="invalid">
                      {editValidation.errors.email}
                    </FormFeedback>
                  ) : null}
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <Button
                    color="secondary"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button color="primary" type="submit" disabled={updateLoading}>
                    {updateLoading ? (
                      <>
                        <Spinner size="sm" className="me-1" />
                        Updating...
                      </>
                    ) : (
                      "Update Profile"
                    )}
                  </Button>
                </div>
              </Form>
            </ModalBody>
          </Modal>

          {/* Change Password Modal */}
          <Modal
            isOpen={showPasswordModal}
            toggle={() => setShowPasswordModal(false)}
            centered
          >
            <ModalHeader toggle={() => setShowPasswordModal(false)}>
              Change Password
            </ModalHeader>
            <ModalBody>
              <Form
                onSubmit={e => {
                  e.preventDefault();
                  passwordValidation.handleSubmit();
                  return false;
                }}
              >
                <div className="mb-3">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="currentPassword"
                      id="currentPassword"
                      placeholder="Enter current password"
                      value={passwordValidation.values.currentPassword || ""}
                      onChange={passwordValidation.handleChange}
                      onBlur={passwordValidation.handleBlur}
                      invalid={
                        passwordValidation.touched.currentPassword &&
                        passwordValidation.errors.currentPassword
                          ? true
                          : false
                      }
                    />
                    <InputGroupText
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i
                        className={
                          showPassword ? "bx bx-show" : "bx bx-hide"
                        }
                      ></i>
                    </InputGroupText>
                    {passwordValidation.touched.currentPassword &&
                    passwordValidation.errors.currentPassword ? (
                      <FormFeedback type="invalid">
                        {passwordValidation.errors.currentPassword}
                      </FormFeedback>
                    ) : null}
                  </InputGroup>
                </div>

                <div className="mb-3">
                  <Label htmlFor="newPassword">New Password</Label>
                  <InputGroup>
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      id="newPassword"
                      placeholder="Enter new password"
                      value={passwordValidation.values.newPassword || ""}
                      onChange={passwordValidation.handleChange}
                      onBlur={passwordValidation.handleBlur}
                      invalid={
                        passwordValidation.touched.newPassword &&
                        passwordValidation.errors.newPassword
                          ? true
                          : false
                      }
                    />
                    <InputGroupText
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      <i
                        className={
                          showNewPassword ? "bx bx-show" : "bx bx-hide"
                        }
                      ></i>
                    </InputGroupText>
                    {passwordValidation.touched.newPassword &&
                    passwordValidation.errors.newPassword ? (
                      <FormFeedback type="invalid">
                        {passwordValidation.errors.newPassword}
                      </FormFeedback>
                    ) : null}
                  </InputGroup>
                </div>

                <div className="mb-3">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <InputGroup>
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      id="confirmPassword"
                      placeholder="Confirm new password"
                      value={passwordValidation.values.confirmPassword || ""}
                      onChange={passwordValidation.handleChange}
                      onBlur={passwordValidation.handleBlur}
                      invalid={
                        passwordValidation.touched.confirmPassword &&
                        passwordValidation.errors.confirmPassword
                          ? true
                          : false
                      }
                    />
                    <InputGroupText
                      style={{ cursor: "pointer" }}
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      <i
                        className={
                          showConfirmPassword ? "bx bx-show" : "bx bx-hide"
                        }
                      ></i>
                    </InputGroupText>
                    {passwordValidation.touched.confirmPassword &&
                    passwordValidation.errors.confirmPassword ? (
                      <FormFeedback type="invalid">
                        {passwordValidation.errors.confirmPassword}
                      </FormFeedback>
                    ) : null}
                  </InputGroup>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <Button
                    color="secondary"
                    onClick={() => setShowPasswordModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    color="danger"
                    type="submit"
                    disabled={passwordChangeLoading}
                  >
                    {passwordChangeLoading ? (
                      <>
                        <Spinner size="sm" className="me-1" />
                        Changing...
                      </>
                    ) : (
                      "Change Password"
                    )}
                  </Button>
                </div>
              </Form>
            </ModalBody>
          </Modal>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default withRouter(UserProfile);