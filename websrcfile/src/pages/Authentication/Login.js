import PropTypes from "prop-types";
import React, { useState } from "react";

import { Row, Col, CardBody, Card, Alert, Container, Form, Input, FormFeedback, Label } from "reactstrap";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";
import { Link } from "react-router-dom";
import withRouter from "components/Common/withRouter";

// Formik validation
import * as Yup from "yup";
import { useFormik } from "formik";

// actions
import { loginUser, socialLogin } from "../../store/actions";

// import images
import profile from "assets/images/profile-img.png";
import logo from "assets/images/logo.svg";
import { FiActivity, FiEye, FiEyeOff } from "react-icons/fi";

const Login = props => {

  //meta title
  document.title = "Login | TradeSetu";

  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const validation = useFormik({
    // enableReinitialize : use this  flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().required("Please Enter Your Email"),
      password: Yup.string().required("Please Enter Your Password"),
    }),
    onSubmit: (values) => {
      dispatch(loginUser(values, props.router.navigate));
    }
  });


  const LoginProperties = createSelector(
    (state) => state.Login,
    (login) => ({
      error: login.error
    })
  );

  const {
    error
  } = useSelector(LoginProperties);

  const signIn = type => {
    dispatch(socialLogin(type, props.router.navigate));
  };

  //for facebook and google authentication
  const socialResponse = type => {
    signIn(type);
  };

  //handleTwitterLoginResponse
  // const twitterResponse = e => {}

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
                {/* Illustration SVG */}
                <svg width="500" height="500" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Background Elements */}
                  <circle cx="100" cy="100" r="60" fill="#ffffff" opacity="0.15"/>
                  <circle cx="400" cy="150" r="40" fill="#ffffff" opacity="0.15"/>
                  <circle cx="380" cy="380" r="50" fill="#ffffff" opacity="0.15"/>
                  
                  {/* Street Lamp */}
                  <rect x="80" y="200" width="8" height="180" fill="rgba(255, 255, 255, 0.8)"/>
                  <circle cx="84" cy="195" r="15" fill="#FDE68A"/>
                  <path d="M84 180 L74 195 L94 195 Z" fill="#FDE68A"/>
                  <circle cx="84" cy="195" r="8" fill="#FCD34D" opacity="0.6"/>
                  
                  {/* Bench */}
                  <rect x="100" y="360" width="180" height="8" rx="4" fill="rgba(255, 255, 255, 0.9)"/>
                  <rect x="110" y="320" width="8" height="48" fill="rgba(255, 255, 255, 0.9)"/>
                  <rect x="260" y="320" width="8" height="48" fill="rgba(255, 255, 255, 0.9)"/>
                  <rect x="100" y="315" width="180" height="6" rx="3" fill="rgba(255, 255, 255, 0.9)"/>
                  
                  {/* Person on Bench */}
                  <ellipse cx="200" cy="280" rx="25" ry="30" fill="rgba(255, 255, 255, 0.95)"/>
                  <circle cx="200" cy="250" r="22" fill="#FDE68A"/>
                  <path d="M200 272 Q185 285 185 310 L170 340 L180 342 L190 315 L210 315 L220 342 L230 340 L215 310 Q215 285 200 272" fill="rgba(255, 255, 255, 0.95)"/>
                  <rect x="210" y="260" width="35" height="30" rx="5" fill="rgba(255, 255, 255, 0.6)"/>
                  <rect x="215" y="265" width="25" height="20" rx="3" fill="rgba(255, 255, 255, 0.4)"/>
                  
                  {/* Plant Pot */}
                  <path d="M420 400 L460 400 L455 450 L425 450 Z" fill="rgba(255, 255, 255, 0.9)"/>
                  <ellipse cx="440" cy="400" rx="25" ry="8" fill="rgba(255, 255, 255, 0.7)"/>
                  <path d="M440 380 Q430 395 435 400" stroke="#10B981" strokeWidth="3" fill="none"/>
                  <path d="M440 375 Q445 390 442 400" stroke="#10B981" strokeWidth="3" fill="none"/>
                  <path d="M440 370 Q450 385 448 400" stroke="#10B981" strokeWidth="3" fill="none"/>
                  <ellipse cx="435" cy="385" rx="8" ry="12" fill="#34D399"/>
                  <ellipse cx="442" cy="388" rx="8" ry="12" fill="#34D399"/>
                  <ellipse cx="447" cy="383" rx="8" ry="12" fill="#34D399"/>
                  
                  {/* Floating Phone/Card */}
                  <g transform="translate(320, 120)">
                    <rect x="0" y="0" width="120" height="180" rx="15" fill="rgba(255, 255, 255, 0.95)" filter="drop-shadow(0 10px 30px rgba(0,0,0,0.2))"/>
                    <rect x="10" y="15" width="100" height="150" rx="10" fill="rgba(248, 250, 252, 0.95)"/>
                    
                    {/* Email Icon */}
                    <rect x="25" y="40" width="20" height="15" rx="2" fill="#E0E7FF"/>
                    <path d="M25 40 L35 48 L45 40" stroke="#667eea" strokeWidth="1.5" fill="none"/>
                    
                    {/* Email Input */}
                    <rect x="50" y="40" width="50" height="4" rx="2" fill="#E0E7FF"/>
                    <rect x="50" y="48" width="35" height="3" rx="1.5" fill="#C7D2FE"/>
                    
                    {/* Lock Icon */}
                    <rect x="28" y="75" width="14" height="12" rx="2" fill="#E0E7FF"/>
                    <path d="M31 75 L31 72 Q31 68 35 68 Q39 68 39 72 L39 75" stroke="#667eea" strokeWidth="1.5" fill="none"/>
                    
                    {/* Password Input */}
                    <rect x="50" y="75" width="50" height="4" rx="2" fill="#E0E7FF"/>
                    <circle cx="55" cy="83" r="1.5" fill="#A5B4FC"/>
                    <circle cx="60" cy="83" r="1.5" fill="#A5B4FC"/>
                    <circle cx="65" cy="83" r="1.5" fill="#A5B4FC"/>
                    
                    {/* Login Button */}
                    <defs>
                      <linearGradient id="btnGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#667eea"/>
                        <stop offset="100%" stopColor="#764ba2"/>
                      </linearGradient>
                    </defs>
                    <rect x="25" y="110" width="70" height="18" rx="9" fill="url(#btnGradient)"/>
                    <text x="60" y="122" fontSize="8" fill="white" textAnchor="middle" fontWeight="600">Sign In</text>
                    
                    {/* Decorative Elements */}
                    <circle cx="30" cy="140" r="2" fill="#C7D2FE" opacity="0.5"/>
                    <circle cx="90" cy="145" r="2" fill="#C7D2FE" opacity="0.5"/>
                  </g>
                  
                  {/* Time Icon (top left) */}
                  <circle cx="180" cy="80" r="30" fill="rgba(255, 255, 255, 0.3)" filter="drop-shadow(0 4px 12px rgba(0,0,0,0.1))"/>
                  <circle cx="180" cy="80" r="20" fill="white"/>
                  <path d="M180 70 L180 80 L188 85" stroke="#667eea" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="180" cy="80" r="3" fill="#667eea"/>
                </svg>
              </div>
            </Col>

            {/* Right Side - Login Form */}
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
                    Welcome Back
                  </h2>
                  <p style={{ 
                    fontSize: '1.0625rem',
                    color: '#64748b',
                    marginBottom: '0',
                    lineHeight: '1.6'
                  }}>
                    Sign in to continue to your account
                  </p>
                </div>

                {/* Login Form */}
                <Form
                  onSubmit={(e) => {
                    e.preventDefault();
                    validation.handleSubmit();
                    return false;
                  }}
                >
                  {error ? (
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
                      {error}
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

                  {/* Remember me & Forgot Password */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '2rem'
                  }}>
                    <div className="form-check" style={{ display: 'flex', alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="remember-me"
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          border: '2px solid #cbd5e1'
                        }}
                      />
                      <label
                        className="form-check-label"
                        htmlFor="remember-me"
                        style={{
                          fontSize: '0.9375rem',
                          color: '#475569',
                          marginLeft: '0.625rem',
                          cursor: 'pointer',
                          userSelect: 'none',
                          fontWeight: '500'
                        }}
                      >
                        Remember me
                      </label>
                    </div>
                    <Link 
                      to="/forgot-password" 
                      style={{ 
                        fontSize: '0.9375rem',
                        color: '#667eea',
                        textDecoration: 'none',
                        fontWeight: '600',
                        transition: 'color 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#764ba2'}
                      onMouseLeave={(e) => e.target.style.color = '#667eea'}
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  {/* Sign In Button */}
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
                    Sign In
                  </button>

                  {/* Sign Up Link */}
                  <p style={{ 
                    textAlign: 'center',
                    fontSize: '1rem',
                    color: '#64748b',
                    margin: 0,
                    fontWeight: '500'
                  }}>
                    Don't have an account?{' '}
                    <Link 
                      to="/register" 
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
                      Sign Up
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

export default withRouter(Login);

Login.propTypes = {
  history: PropTypes.object,
};
