import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'reactstrap';
import { FiActivity, FiTwitter, FiLinkedin, FiGithub, FiMail, FiPhone } from 'react-icons/fi';
import '../../../assets/scss/custom/pages/home.css';

const Footer = () => {
    return (
        <footer 
            style={{ 
                backgroundColor: '#0f172a',
                color: '#cbd5e1',
                paddingTop: '4rem',
                paddingBottom: '2rem',
                borderTop: '1px solid #1e293b'
            }}
        >
            <Container>
                <Row style={{ marginBottom: '3rem', gap: '2rem 0' }}>
                    <Col md={4} className="mb-4 mb-md-0">
                        <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none mb-3">
                            <div 
                                className="p-2 rounded text-white"
                                style={{ 
                                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                                    width: '36px',
                                    height: '36px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <FiActivity size={20} />
                            </div>
                            <span className="fs-5 fw-bold text-white">TradeSetu</span>
                        </Link>
                        <p className="text-muted small">
                            TradeSetu is a digital platform created to make agri-commodity and allied products trading simpler, faster and more transparent.
                        </p>
                    </Col>

                    <Col lg={2} md={6} sm={6}>
                        <h6 style={{ 
                            fontSize: '0.875rem',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '1.25rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Product
                        </h6>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li>
                                <Link to="/about-us" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/features" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    Features
                                </Link>
                            </li>
                            <li>
                                <Link to="/faq" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </Col>

                    <Col lg={2} md={6} sm={6}>
                        <h6 style={{ 
                            fontSize: '0.875rem',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '1.25rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Company
                        </h6>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li>
                                <Link to="/contact" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacy" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" style={{ 
                                    fontSize: '0.9375rem',
                                    color: '#94a3b8',
                                    textDecoration: 'none'
                                }}>
                                    Terms of Service
                                </Link>
                            </li>
                        </ul>
                    </Col>

                    <Col lg={4} md={6}>
                        <h6 style={{ 
                            fontSize: '0.875rem',
                            fontWeight: '700',
                            color: '#ffffff',
                            marginBottom: '1.25rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Stay Connected
                        </h6>
                        <p style={{ 
                            fontSize: '0.9375rem',
                            lineHeight: '1.6',
                            color: '#94a3b8',
                            marginBottom: '1.25rem'
                        }}>
                            Follow us on social media for updates and insights
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <a href="#" style={{ 
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                backgroundColor: '#1e293b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#94a3b8',
                                transition: 'all 0.3s ease',
                                textDecoration: 'none'
                            }}>
                                <FiTwitter size={18} />
                            </a>
                            <a href="#" style={{ 
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                backgroundColor: '#1e293b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#94a3b8',
                                transition: 'all 0.3s ease',
                                textDecoration: 'none'
                            }}>
                                <FiLinkedin size={18} />
                            </a>
                            <a href="#" style={{ 
                                width: '40px',
                                height: '40px',
                                borderRadius: '10px',
                                backgroundColor: '#1e293b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#94a3b8',
                                transition: 'all 0.3s ease',
                                textDecoration: 'none'
                            }}>
                                <FiGithub size={18} />
                            </a>
                        </div>
                    </Col>
                </Row>

                <div style={{ 
                    paddingTop: '2rem',
                    borderTop: '1px solid #1e293b'
                }}>
                    <Row className="align-items-center">
                        <Col md={6} className="text-center text-md-start mb-3 mb-md-0">
                            <p style={{ 
                                fontSize: '0.875rem',
                                color: '#64748b',
                                margin: 0
                            }}>
                                © {new Date().getFullYear()} TradeSetu. All rights reserved.
                            </p>
                        </Col>
                        <Col md={6} className="text-center text-md-end">
                            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'end', flexWrap: 'wrap' }}>
                                <Link to="/privacy" style={{ 
                                    fontSize: '0.875rem',
                                    color: '#64748b',
                                    textDecoration: 'none'
                                }}>
                                    Privacy
                                </Link>
                                <Link to="/terms" style={{ 
                                    fontSize: '0.875rem',
                                    color: '#64748b',
                                    textDecoration: 'none'
                                }}>
                                    Terms
                                </Link>
                                <Link to="/cookies" style={{ 
                                    fontSize: '0.875rem',
                                    color: '#64748b',
                                    textDecoration: 'none'
                                }}>
                                    Cookies
                                </Link>
                            </div>
                        </Col>
                    </Row>
                </div>
            </Container>
        </footer>
    );
};

export default Footer;
