import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'reactstrap';
import { FiActivity, FiTwitter, FiLinkedin, FiGithub } from 'react-icons/fi';
import '../../../assets/scss/custom/pages/home.css';

const Footer = () => {
    return (
        <footer 
            className="text-light pt-5 pb-4" 
            style={{ 
                backgroundColor: '#1a1d29',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)'
            }}
        >
            <Container>
                <Row className="mb-4">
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
                            Empowering businesses with modern digital solutions. Bridging the gap between technology and trade.
                        </p>
                    </Col>

                    <Col md={2} sm={6} className="mb-4 mb-md-0">
                        <h6 className="fw-semibold text-white mb-3">Company</h6>
                        <ul className="list-unstyled small">
                            <li className="mb-2">
                                <Link 
                                    to="/faq" 
                                    className="text-muted text-decoration-none"
                                    onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                    onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                                >
                                    FAQ
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link 
                                    to="/services" 
                                    className="text-muted text-decoration-none"
                                    onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                    onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                                >
                                    Services
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link 
                                    to="/contact" 
                                    className="text-muted text-decoration-none"
                                    onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                    onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                                >
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </Col>

                    <Col md={2} sm={6} className="mb-4 mb-md-0">
                        <h6 className="fw-semibold text-white mb-3">Legal</h6>
                        <ul className="list-unstyled small">
                            <li className="mb-2">
                                <Link 
                                    to="/privacy" 
                                    className="text-muted text-decoration-none"
                                    onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                    onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                                >
                                    Privacy Policy
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link 
                                    to="/terms" 
                                    className="text-muted text-decoration-none"
                                    onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                    onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                                >
                                    Terms & Conditions
                                </Link>
                            </li>
                        </ul>
                    </Col>

                    <Col md={4}>
                        <h6 className="fw-semibold text-white mb-3">Connect</h6>
                        <div className="d-flex gap-3">
                            <a 
                                href="#" 
                                className="text-muted" 
                                style={{ transition: 'color 0.2s' }}
                                onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                            >
                                <FiTwitter size={20} />
                            </a>
                            <a 
                                href="#" 
                                className="text-muted" 
                                style={{ transition: 'color 0.2s' }}
                                onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                            >
                                <FiLinkedin size={20} />
                            </a>
                            <a 
                                href="#" 
                                className="text-muted" 
                                style={{ transition: 'color 0.2s' }}
                                onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'}
                                onMouseLeave={(e) => e.target.style.color = '#6c757d'}
                            >
                                <FiGithub size={20} />
                            </a>
                        </div>
                    </Col>
                </Row>

                <Row className="pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <Col className="text-center text-md-start">
                        <p className="small text-muted mb-0">
                            © {new Date().getFullYear()} TradeSetu. All rights reserved.
                        </p>
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;
