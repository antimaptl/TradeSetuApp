import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiTrendingUp, FiShield, FiGlobe, FiTarget } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Button as BsButton } from 'reactstrap';
import ServiceCard from '../../components/Static/UI/ServiceCard';
import ImageServiceCard from '../../components/Static/UI/ImageServiceCard';
import businessConsultingImg from '../../assets/images/static/business-consulting.png';
import { FiUsers, FiBarChart2 } from 'react-icons/fi';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Home = () => {
    useEffect(() => {
        // Set page title
        document.title = 'TradeSetu - Smart Agri-Commodity Trading Platform | Digital Trade Management';
        
        // Set meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.setAttribute('content', 'TradeSetu is a comprehensive digital platform for agri-commodity trading. Manage contracts, track shipments, generate invoices, and streamline your entire trading workflow in one place.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = 'TradeSetu is a comprehensive digital platform for agri-commodity trading. Manage contracts, track shipments, generate invoices, and streamline your entire trading workflow in one place.';
            document.head.appendChild(meta);
        }

        // Set meta keywords
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) {
            metaKeywords.setAttribute('content', 'agri-commodity trading, trade management software, contract management, invoice generation, shipment tracking, agricultural trading platform, commodity trading system, digital trade platform, TradeSetu');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'keywords';
            meta.content = 'agri-commodity trading, trade management software, contract management, invoice generation, shipment tracking, agricultural trading platform, commodity trading system, digital trade platform, TradeSetu';
            document.head.appendChild(meta);
        }

        // Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
            ogTitle.setAttribute('content', 'TradeSetu - Smart Agri-Commodity Trading Platform');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:title');
            meta.content = 'TradeSetu - Smart Agri-Commodity Trading Platform';
            document.head.appendChild(meta);
        }

        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) {
            ogDescription.setAttribute('content', 'Streamline your agri-commodity trading with TradeSetu. Manage contracts, track shipments, and generate invoices - all in one powerful platform.');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:description');
            meta.content = 'Streamline your agri-commodity trading with TradeSetu. Manage contracts, track shipments, and generate invoices - all in one powerful platform.';
            document.head.appendChild(meta);
        }

        const ogType = document.querySelector('meta[property="og:type"]');
        if (ogType) {
            ogType.setAttribute('content', 'website');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:type');
            meta.content = 'website';
            document.head.appendChild(meta);
        }

        // Twitter Card tags
        const twitterCard = document.querySelector('meta[name="twitter:card"]');
        if (twitterCard) {
            twitterCard.setAttribute('content', 'summary_large_image');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:card';
            meta.content = 'summary_large_image';
            document.head.appendChild(meta);
        }

        const twitterTitle = document.querySelector('meta[name="twitter:title"]');
        if (twitterTitle) {
            twitterTitle.setAttribute('content', 'TradeSetu - Smart Agri-Commodity Trading Platform');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:title';
            meta.content = 'TradeSetu - Smart Agri-Commodity Trading Platform';
            document.head.appendChild(meta);
        }

        const twitterDescription = document.querySelector('meta[name="twitter:description"]');
        if (twitterDescription) {
            twitterDescription.setAttribute('content', 'Streamline your agri-commodity trading with TradeSetu. Manage contracts, track shipments, and generate invoices - all in one powerful platform.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:description';
            meta.content = 'Streamline your agri-commodity trading with TradeSetu. Manage contracts, track shipments, and generate invoices - all in one powerful platform.';
            document.head.appendChild(meta);
        }
    }, []);
    const services = [
        { icon: FiTrendingUp, title: 'Business Growth', description: 'Strategies to scale your operations and increase market reach effectively.' },
        { icon: FiShield, title: 'Secure Trading', description: 'Advanced security protocols to ensure safe and reliable transactions every time.' },
        { icon: FiGlobe, title: 'Global Reach', description: 'Connect with international markets and expand your business horizons.' },
    ];

    return (
        <Layout>
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section className="position-relative" style={{ paddingTop: '8rem', paddingBottom: '8rem', background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)' }}>
                <Container>
                    <Row className="justify-content-center">
                        <Col lg={10} className="text-center">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{ 
                                    fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
                                    fontWeight: '700',
                                    lineHeight: '1.2',
                                    color: '#0f172a',
                                    letterSpacing: '-0.02em'
                                }}
                                className="mb-4"
                            >
                                Simple, Powerful Platform for
                                <br />
                                <span style={{ 
                                    background: 'linear-gradient(135deg, #4A00E0 0%, #00D4FF 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text'
                                }}>
                                    Agri-Commodity Trading
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                style={{ 
                                    fontSize: '1.25rem',
                                    lineHeight: '1.7',
                                    color: '#475569',
                                    maxWidth: '750px',
                                    fontWeight: '400'
                                }}
                                className="mb-5 mx-auto"
                            >
                                Trade smarter with TradeSetu. Manage contracts, track shipments, and generate invoices - all in one place.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="d-flex flex-column flex-sm-row gap-3 justify-content-center"
                            >
                                <Link to="/register" style={{ textDecoration: 'none' }}>
                                    <BsButton 
                                        style={{
                                            background: '#4A00E0',
                                            border: 'none',
                                            borderRadius: '12px',
                                            padding: '14px 32px',
                                            fontSize: '1.05rem',
                                            fontWeight: '600',
                                            boxShadow: '0 4px 14px rgba(74, 0, 224, 0.25)',
                                            transition: 'all 0.3s ease'
                                        }}
                                        className="btn-hover-lift"
                                    >
                                        Get Started Free
                                        <FiArrowRight className="ms-2" style={{ verticalAlign: 'middle' }} />
                                    </BsButton>
                                </Link>
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Intro Section */}
            <section style={{ padding: '6rem 0', backgroundColor: '#ffffff' }}>
                <Container>
                    <Row className="align-items-center" style={{ gap: '4rem 0' }}>
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                            >
                                <h2 style={{ 
                                    fontSize: 'clamp(2rem, 4vw, 2.75rem)', 
                                    fontWeight: '700',
                                    color: '#0f172a',
                                    marginBottom: '1.5rem',
                                    letterSpacing: '-0.02em'
                                }}>
                                    Who We Are
                                </h2>
                                <p style={{ 
                                    fontSize: '1.125rem',
                                    lineHeight: '1.8',
                                    color: '#475569',
                                    marginBottom: '2rem',
                                    fontWeight: '400'
                                }}>
                                    TradeSetu is a digital platform created to make agri-commodity and allied products trading simpler, faster and more transparent.
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {[
                                        { text: 'Trusted by 5000+ Customers', icon: FiCheckCircle },
                                        { text: '24/7 Expert Support', icon: FiCheckCircle },
                                        { text: '99.9% Uptime Guarantee', icon: FiCheckCircle }
                                    ].map((item, index) => (
                                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '50%',
                                                background: 'rgba(34, 197, 94, 0.1)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0
                                            }}>
                                                <item.icon style={{ color: '#22c55e' }} size={16} />
                                            </div>
                                            <span style={{ fontSize: '1rem', color: '#1e293b', fontWeight: '500' }}>
                                                {item.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </Col>
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                style={{ 
                                    position: 'relative',
                                    borderRadius: '20px',
                                    overflow: 'hidden',
                                    height: '420px',
                                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08)'
                                }}
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                                    alt="About TradeSetu Team"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Mission & Vision Section */}
            <section style={{ padding: '6rem 0', backgroundColor: '#f8fafc' }}>
                <Container>
                    <Row className="justify-content-center" style={{ marginBottom: '4rem' }}>
                        <Col lg={9} className="text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                            >
                                <h2 style={{ 
                                    fontSize: 'clamp(2rem, 4vw, 2.75rem)', 
                                    fontWeight: '700',
                                    color: '#0f172a',
                                    marginBottom: '1rem',
                                    letterSpacing: '-0.02em'
                                }}>
                                    Our Purpose & Direction
                                </h2>
                                <p style={{ 
                                    fontSize: '1.125rem',
                                    lineHeight: '1.7',
                                    color: '#64748b',
                                    fontWeight: '400'
                                }}>
                                    Empowering the agri-commodity trading community with trust, transparency, and technology
                                </p>
                            </motion.div>
                        </Col>
                    </Row>

                    <Row style={{ gap: '2rem 0' }}>
                        {/* Our Objective */}
                        <Col lg={12}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                            >
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    padding: '2.5rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
                                        <div style={{
                                            width: '56px',
                                            height: '56px',
                                            minWidth: '56px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #4A00E0, #00D4FF)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 8px 16px rgba(74, 0, 224, 0.2)'
                                        }}>
                                            <FiTarget style={{ color: '#ffffff' }} size={28} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ 
                                                fontSize: '1.5rem',
                                                fontWeight: '700',
                                                color: '#0f172a',
                                                marginBottom: '1rem',
                                                letterSpacing: '-0.01em'
                                            }}>
                                                Our Objective
                                            </h3>
                                            <p style={{ 
                                                fontSize: '1.0625rem',
                                                lineHeight: '1.8',
                                                color: '#475569',
                                                marginBottom: '1rem',
                                                fontWeight: '400'
                                            }}>
                                                The objective of TradeSetu is to create a <strong style={{ color: '#1e293b', fontWeight: '600' }}>simple and reliable digital platform</strong> for the agri-commodity and allied products trading industry, where buyers, sellers, brokers, transporters, and service providers can record, manage, and track their trade transactions in one place.
                                            </p>
                                            <p style={{ 
                                                fontSize: '1.0625rem',
                                                lineHeight: '1.8',
                                                color: '#475569',
                                                marginBottom: '0',
                                                fontWeight: '400'
                                            }}>
                                                TradeSetu aims to reduce paperwork, delays, confusion, and disputes by providing digital records, transaction tracking, communication tools, and market information, while ensuring that all trade terms remain strictly between the trading parties. The platform acts only as a <strong style={{ color: '#1e293b', fontWeight: '600' }}>facilitator</strong>, helping stakeholders conduct business in a more organized, transparent, and efficient manner.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </Col>

                        {/* Our Mission */}
                        <Col lg={12}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                            >
                                <div style={{
                                    background: '#ffffff',
                                    borderRadius: '16px',
                                    padding: '2.5rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
                                        <div style={{
                                            width: '56px',
                                            height: '56px',
                                            minWidth: '56px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 8px 16px rgba(245, 87, 108, 0.2)'
                                        }}>
                                            <FiShield style={{ color: '#ffffff' }} size={28} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ 
                                                fontSize: '1.5rem',
                                                fontWeight: '700',
                                                color: '#0f172a',
                                                marginBottom: '1rem',
                                                letterSpacing: '-0.01em'
                                            }}>
                                                Our Mission
                                            </h3>
                                            <p style={{ 
                                                fontSize: '1.0625rem',
                                                lineHeight: '1.8',
                                                color: '#475569',
                                                marginBottom: '1.5rem',
                                                fontWeight: '400'
                                            }}>
                                                Our mission is to support agri-commodity traders with <strong style={{ color: '#1e293b', fontWeight: '600' }}>easy-to-use digital tools</strong> that make day-to-day trading smoother, safer, and more dependable.
                                            </p>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        minWidth: '36px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(74, 0, 224, 0.08)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <FiCheckCircle style={{ color: '#4A00E0' }} size={18} />
                                                    </div>
                                                    <div>
                                                        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>Clear & Secure Records</h6>
                                                        <p style={{ fontSize: '0.9375rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>Make trade records clear, secure, and easily accessible</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        minWidth: '36px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(74, 0, 224, 0.08)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <FiCheckCircle style={{ color: '#4A00E0' }} size={18} />
                                                    </div>
                                                    <div>
                                                        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>Save Time & Reduce Disputes</h6>
                                                        <p style={{ fontSize: '0.9375rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>Help traders save time and minimize conflicts</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        minWidth: '36px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(74, 0, 224, 0.08)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <FiCheckCircle style={{ color: '#4A00E0' }} size={18} />
                                                    </div>
                                                    <div>
                                                        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>Better Coordination</h6>
                                                        <p style={{ fontSize: '0.9375rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>Improve coordination between all stakeholders</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        minWidth: '36px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(74, 0, 224, 0.08)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <FiCheckCircle style={{ color: '#4A00E0' }} size={18} />
                                                    </div>
                                                    <div>
                                                        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>Market Price Insights</h6>
                                                        <p style={{ fontSize: '0.9375rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>Provide useful insights without sharing trade details</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        minWidth: '36px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(74, 0, 224, 0.08)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        <FiCheckCircle style={{ color: '#4A00E0' }} size={18} />
                                                    </div>
                                                    <div>
                                                        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.25rem' }}>Build Trust</h6>
                                                        <p style={{ fontSize: '0.9375rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>Foster transparency in agri-commodity transactions</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
                                                <p style={{ 
                                                    fontSize: '1rem',
                                                    color: '#64748b',
                                                    marginBottom: '0',
                                                    lineHeight: '1.7',
                                                    fontStyle: 'italic'
                                                }}>
                                                    Through continuous improvement and phased development, TradeSetu strives to become a <strong style={{ color: '#1e293b', fontWeight: '600' }}>trusted digital companion</strong> for the agri-commodity trading community, helping stakeholders trade with confidence and peace of mind.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

                       

            {/* CTA Section */}
            <section style={{ 
                padding: '6rem 0',
                background: 'linear-gradient(135deg, #4A00E0 0%, #00D4FF 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <Container>
                    <Row className="justify-content-center">
                        <Col lg={8} className="text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                            >
                                <h2 style={{ 
                                    fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                                    fontWeight: '700',
                                    color: '#ffffff',
                                    marginBottom: '1.25rem',
                                    letterSpacing: '-0.02em'
                                }}>
                                    Ready to Transform Your Business?
                                </h2>
                                <p style={{ 
                                    fontSize: '1.25rem',
                                    lineHeight: '1.7',
                                    color: 'rgba(255, 255, 255, 0.9)',
                                    marginBottom: '2rem',
                                    fontWeight: '400'
                                }}>
                                    Join thousands of traders who trust TradeSetu for their agri-commodity business.
                                </p>
                                <Link to="/contact" style={{ textDecoration: 'none' }}>
                                    <BsButton
                                        style={{
                                            background: '#ffffff',
                                            color: '#4A00E0',
                                            border: 'none',
                                            borderRadius: '12px',
                                            padding: '14px 40px',
                                            fontSize: '1.05rem',
                                            fontWeight: '600',
                                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                                            transition: 'all 0.3s ease'
                                        }}
                                        className="btn-hover-lift"
                                    >
                                        Get Started Today
                                    </BsButton>
                                </Link>
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>
        </div>
        </Layout>
    );
};

export default Home;
