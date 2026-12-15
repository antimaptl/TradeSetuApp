import React, { useEffect, useState } from "react";
import { Row, Col, CardBody, Card, Alert, Container, Input, Label, Form, FormFeedback } from "reactstrap";

// Formik Validation
import * as Yup from "yup";
import { useFormik } from "formik";

// action
import { registerUser, apiError, clearRegisterState } from "../../store/actions";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";

import { Link, useNavigate } from "react-router-dom";

// import images
import profileImg from "../../assets/images/profile-img.png";
import logoImg from "../../assets/images/logo.svg";
import { FiActivity, FiEye, FiEyeOff } from "react-icons/fi";

const Register = props => {

  //meta title
  document.title = "Register | TradeSetu";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().email("Please enter a valid email").required("Please Enter Your Email"),
      password: Yup.string().min(8, "Password must be at least 8 characters").required("Please Enter Your Password"),
    }),
    onSubmit: (values) => {
      dispatch(registerUser(values));
    }
  });


  const AccountProperties = createSelector(
    (state) => state.Account,
    (account) => ({
      user: account.user,
      registrationError: account.registrationError,
      success: account.success
      // loading: account.loading,
    })
  );

  const {
    user,
    registrationError, success
    // loading
  } = useSelector(AccountProperties);

  useEffect(() => {
    dispatch(apiError(""));
  }, []);

  useEffect(() => {
    if (success) {
      validation.resetForm();
      dispatch(clearRegisterState());
      setShowSuccessAlert(true);
      setTimeout(() => {
        setShowSuccessAlert(false);
        navigate("/login");
      }, 3000);
    }
  }, [success])
  return (
    <React.Fragment>
      <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#f8fafc' }}>
        <Container fluid>
          <Row style={{ minHeight: '100vh' }}>
            {/* Left Side - Illustration */}
            <Col lg={6} className="d-none d-lg-flex align-items-center justify-content-center" style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '4rem 2rem',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Decorative Background Circles */}
              <div style={{
                position: 'absolute',
                width: '400px',
                height: '400px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)',
                top: '-100px',
                left: '-100px',
                backdropFilter: 'blur(60px)'
              }} />
              <div style={{
                position: 'absolute',
                width: '300px',
                height: '300px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.08)',
                bottom: '-80px',
                right: '-80px',
                backdropFilter: 'blur(60px)'
              }} />
              
              <div style={{ maxWidth: '600px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                {/* Illustration SVG - Registration themed */}
                <svg width="500" height="500" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Background Elements */}
                  <circle cx="100" cy="100" r="60" fill="#ffffff" opacity="0.15"/>
                  <circle cx="400" cy="150" r="40" fill="#ffffff" opacity="0.15"/>
                  <circle cx="380" cy="380" r="50" fill="#ffffff" opacity="0.15"/>
                  
                  {/* Desk */}
                  <rect x="150" y="350" width="250" height="10" rx="5" fill="rgba(255, 255, 255, 0.9)"/>
                  <rect x="160" y="300" width="8" height="60" fill="rgba(255, 255, 255, 0.8)"/>
                  <rect x="382" y="300" width="8" height="60" fill="rgba(255, 255, 255, 0.8)"/>
                  
                  {/* Person Standing */}
                  <ellipse cx="250" cy="240" rx="30" ry="35" fill="rgba(255, 255, 255, 0.95)"/>
                  <circle cx="250" cy="200" r="25" fill="#FDE68A"/>
                  <path d="M250 225 Q230 240 225 270 L210 310 L225 312 L240 275 L260 275 L275 312 L290 310 L285 270 Q270 240 250 225" fill="rgba(255, 255, 255, 0.95)"/>
                  
                  {/* Laptop on Desk */}
                  <rect x="200" y="315" width="120" height="8" rx="2" fill="rgba(255, 255, 255, 0.7)"/>
                  <path d="M210 315 L210 280 L310 280 L310 315 Z" fill="rgba(255, 255, 255, 0.6)"/>
                  <rect x="215" y="285" width="90" height="25" rx="2" fill="rgba(248, 250, 252, 0.9)"/>
                  
                  {/* Document/Form Icons on Screen */}
                  <rect x="225" y="292" width="15" height="2" rx="1" fill="#667eea"/>
                  <rect x="225" y="297" width="25" height="2" rx="1" fill="#C7D2FE"/>
                  <rect x="225" y="302" width="20" height="2" rx="1" fill="#C7D2FE"/>
                  <circle cx="287" cy="300" r="8" fill="#34D399"/>
                  <path d="M283 300 L286 303 L291 297" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  
                  {/* Plant */}
                  <path d="M350 340 L370 340 L368 360 L352 360 Z" fill="rgba(255, 255, 255, 0.9)"/>
                  <ellipse cx="360" cy="340" rx="12" ry="4" fill="rgba(255, 255, 255, 0.7)"/>
                  <path d="M360 330 Q355 337 358 340" stroke="#10B981" strokeWidth="2" fill="none"/>
                  <path d="M360 328 Q363 335 361 340" stroke="#10B981" strokeWidth="2" fill="none"/>
                  <ellipse cx="358" cy="333" rx="4" ry="6" fill="#34D399"/>
                  <ellipse cx="361" cy="334" rx="4" ry="6" fill="#34D399"/>
                  
                  {/* Coffee Cup */}
                  <rect x="180" y="330" width="25" height="20" rx="2" fill="rgba(255, 255, 255, 0.8)"/>
                  <ellipse cx="192.5" cy="330" rx="13" ry="4" fill="rgba(255, 255, 255, 0.6)"/>
                  <path d="M205 335 Q210 335 210 340 Q210 345 205 345" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="2" fill="none"/>
                  
                  {/* Floating Registration Card */}
                  <g transform="translate(320, 80)">
                    <rect x="0" y="0" width="140" height="200" rx="18" fill="rgba(255, 255, 255, 0.95)" filter="drop-shadow(0 10px 30px rgba(0,0,0,0.2))"/>
                    <rect x="12" y="18" width="116" height="164" rx="12" fill="rgba(248, 250, 252, 0.95)"/>
                    
                    {/* User Icon */}
                    <circle cx="70" cy="50" r="18" fill="#E0E7FF"/>
                    <path d="M70 45 Q75 45 75 50 Q75 55 70 55 Q65 55 65 50 Q65 45 70 45" fill="#667eea"/>
                    <path d="M58 70 Q58 60 70 60 Q82 60 82 70" stroke="#667eea" strokeWidth="2" fill="none"/>
                    
                    {/* Form Fields */}
                    <rect x="25" y="85" width="90" height="6" rx="3" fill="#E0E7FF"/>
                    <rect x="25" y="100" width="90" height="6" rx="3" fill="#E0E7FF"/>
                    <rect x="25" y="115" width="90" height="6" rx="3" fill="#E0E7FF"/>
                    
                    {/* Register Button */}
                    <defs>
                      <linearGradient id="regBtnGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#667eea"/>
                        <stop offset="100%" stopColor="#764ba2"/>
                      </linearGradient>
                    </defs>
                    <rect x="30" y="140" width="80" height="22" rx="11" fill="url(#regBtnGradient)"/>
                    <text x="70" y="155" fontSize="10" fill="white" textAnchor="middle" fontWeight="600">Sign Up</text>
                    
                    {/* Decorative Elements */}
                    <circle cx="35" cy="175" r="2" fill="#C7D2FE" opacity="0.5"/>
                    <circle cx="105" cy="175" r="2" fill="#C7D2FE" opacity="0.5"/>
                    <rect x="45" y="174" width="50" height="1.5" rx="1" fill="#C7D2FE" opacity="0.3"/>
                  </g>
                  
                  {/* Welcome Icon (top left) */}
                  <circle cx="120" cy="80" r="35" fill="rgba(255, 255, 255, 0.3)" filter="drop-shadow(0 4px 12px rgba(0,0,0,0.1))"/>
                  <circle cx="120" cy="80" r="24" fill="white"/>
                  <path d="M120 70 L120 80 M115 80 L125 80" stroke="#667eea" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M105 80 Q105 92 120 92 Q135 92 135 80" stroke="#667eea" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                </svg>
              </div>
            </Col>

            {/* Right Side - Register Form */}
            <Col lg={6} className="d-flex align-items-center justify-content-center" style={{ padding: '3rem 2rem', backgroundColor: '#ffffff' }}>
              <div style={{ width: '100%', maxWidth: '460px' }}>
                {/* Logo and Title */}
                <div className="text-center mb-5">
                  <div className="d-flex align-items-center justify-content-center mb-4">
                    <div style={{ 
                      background: 'linear-gradient(135deg, #667eea, #764ba2)',
                      width: '56px',
                      height: '56px',
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '14px',
                      boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
                    }}>
                      <FiActivity size={32} style={{ color: '#ffffff' }} />
                    </div>
                    <span style={{ 
                      fontSize: '1.875rem', 
                      fontWeight: '700', 
                      color: '#0f172a', 
                      letterSpacing: '-0.02em',
                      background: 'linear-gradient(135deg, #667eea, #764ba2)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}>
                      TradeSetu
                    </span>
                  </div>
                  
                  <h2 style={{ 
                    fontSize: 'clamp(1.875rem, 3vw, 2.5rem)', 
                    fontWeight: '700',
                    color: '#1e293b',
                    marginBottom: '0.875rem',
                    letterSpacing: '-0.03em',
                    lineHeight: '1.2'
                  }}>
                    Create Account
                  </h2>
                  <p style={{ 
                    fontSize: '1.0625rem',
                    color: '#64748b',
                    marginBottom: '0',
                    lineHeight: '1.6'
                  }}>
                    Get your free TradeSetu account now
                  </p>
                </div>

                {/* Register Form */}
                <Form
                  onSubmit={(e) => {
                    e.preventDefault();
                    validation.handleSubmit();
                    return false;
                  }}
                >
                  {showSuccessAlert && (
                    <Alert color="success" style={{ 
                      borderRadius: '14px',
                      border: '1px solid #86efac',
                      backgroundColor: '#f0fdf4',
                      color: '#166534',
                      marginBottom: '1.75rem',
                      padding: '1rem 1.25rem',
                      fontSize: '0.9375rem',
                      boxShadow: '0 2px 8px rgba(34, 197, 94, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <i className="mdi mdi-check-circle" style={{ fontSize: '22px', flexShrink: 0 }} />
                      <div>
                        <strong>Registration Successful! 🎉</strong>
                        <div style={{ fontSize: '13px', marginTop: '2px', opacity: 0.85 }}>
                          Your account has been created. Redirecting you to login...
                        </div>
                      </div>
                    </Alert>
                  )}

                  {registrationError && registrationError ? (
                    <Alert color="danger" style={{ 
                      borderRadius: '14px',
                      border: '1px solid #fecaca',
                      backgroundColor: '#fef2f2',
                      color: '#991b1b',
                      marginBottom: '1.75rem',
                      padding: '1rem 1.25rem',
                      fontSize: '0.9375rem',
                      boxShadow: '0 2px 8px rgba(220, 38, 38, 0.1)'
                    }}>
                      {registrationError}
                    </Alert>
                  ) : null}

                  {/* Email Input */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <Label style={{ 
                      fontWeight: '600',
                      fontSize: '0.9375rem',
                      color: '#0f172a',
                      marginBottom: '0.625rem',
                      display: 'block',
                      letterSpacing: '0.01em'
                    }}>
                      Email Address
                    </Label>
                    <div style={{ position: 'relative' }}>
                      <span style={{
                        position: 'absolute',
                        left: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b',
                        pointerEvents: 'none'
                      }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M3 4h14a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M18 5l-8 5.5L2 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      <Input
                        id="email"
                        name="email"
                        placeholder="name@example.com"
                        type="email"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        value={validation.values.email || ""}
                        invalid={validation.touched.email && validation.errors.email ? true : false}
                        style={{
                          padding: '1rem 1rem 1rem 3rem',
                          borderRadius: '14px',
                          border: '2px solid #e2e8f0',
                          fontSize: '1rem',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          backgroundColor: '#ffffff',
                          boxShadow: 'none'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                        }}
                      />
                      {validation.touched.email && validation.errors.email ? (
                        <FormFeedback type="invalid" style={{ fontSize: '0.875rem' }}>
                          {validation.errors.email}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </div>

                  {/* Password Input */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <Label style={{ 
                      fontWeight: '600',
                      fontSize: '0.9375rem',
                      color: '#0f172a',
                      marginBottom: '0.625rem',
                      display: 'block',
                      letterSpacing: '0.01em'
                    }}>
                      Password
                    </Label>
                    <div style={{ position: 'relative' }}>
                      <span style={{
                        position: 'absolute',
                        left: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b',
                        pointerEvents: 'none'
                      }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="9" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M6 9V6a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      </span>
                      <Input
                        name="password"
                        value={validation.values.password || ""}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        onChange={validation.handleChange}
                        onBlur={validation.handleBlur}
                        invalid={validation.touched.password && validation.errors.password ? true : false}
                        style={{
                          padding: '1rem 3rem 1rem 3rem',
                          borderRadius: '14px',
                          border: '2px solid #e2e8f0',
                          fontSize: '1rem',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          backgroundColor: '#ffffff',
                          boxShadow: 'none'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.1)';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '1rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#94a3b8',
                          cursor: 'pointer',
                          padding: '0.25rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'color 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#667eea'}
                        onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
                      >
                        {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                      </button>
                      {validation.touched.password && validation.errors.password ? (
                        <FormFeedback type="invalid" style={{ fontSize: '0.875rem' }}>
                          {validation.errors.password}
                        </FormFeedback>
                      ) : null}
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div style={{ marginBottom: '2rem' }}>
                    <p style={{ 
                      fontSize: '0.875rem',
                      color: '#64748b',
                      textAlign: 'center',
                      margin: 0,
                      lineHeight: '1.6'
                    }}>
                      By registering you agree to the TradeSetu{' '}
                      <Link 
                        to="#" 
                        style={{ 
                          color: '#667eea',
                          textDecoration: 'none',
                          fontWeight: '600'
                        }}
                      >
                        Terms of Use
                      </Link>
                    </p>
                  </div>

                  {/* Register Button */}
                  <button
                    type="submit"
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, #4A00E0, #8E2DE2)',
                      border: 'none',
                      borderRadius: '14px',
                      padding: '16px',
                      fontSize: '1.0625rem',
                      fontWeight: '600',
                      color: 'white',
                      boxShadow: '0 8px 24px rgba(74, 0, 224, 0.3)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      marginBottom: '2rem',
                      letterSpacing: '0.02em'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-3px)';
                      e.target.style.boxShadow = '0 12px 32px rgba(74, 0, 224, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 8px 24px rgba(74, 0, 224, 0.3)';
                    }}
                  >
                    Create Account
                  </button>

                  {/* Login Link */}
                  <p style={{ 
                    textAlign: 'center',
                    fontSize: '1rem',
                    color: '#64748b',
                    margin: 0,
                    fontWeight: '500'
                  }}>
                    Already have an account?{' '}
                    <Link 
                      to="/login" 
                      style={{ 
                        color: '#667eea',
                        textDecoration: 'none',
                        fontWeight: '700',
                        transition: 'color 0.2s ease',
                        borderBottom: '2px solid transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.color = '#764ba2';
                        e.target.style.borderBottomColor = '#764ba2';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.color = '#667eea';
                        e.target.style.borderBottomColor = 'transparent';
                      }}
                    >
                      Login
                    </Link>
                  </p>
                </Form>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  );
};

export default Register;