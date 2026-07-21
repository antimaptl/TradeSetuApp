import React from 'react';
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
    const services = [
        { icon: FiTrendingUp, title: 'Business Growth', description: 'Strategies to scale your operations and increase market reach effectively.' },
        { icon: FiShield, title: 'Secure Trading', description: 'Advanced security protocols to ensure safe and reliable transactions every time.' },
        { icon: FiGlobe, title: 'Global Reach', description: 'Connect with international markets and expand your business horizons.' },
    ];

    return (
        <Layout>
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section className="position-relative py-5" style={{ paddingTop: '5rem', paddingBottom: '8rem' }}>
                <div className="position-absolute w-100 h-100 hero-gradient-bg" style={{ top: 0, left: 0, zIndex: -1 }} />

                <Container>
                    <Row className="justify-content-center">
                        <Col lg={10} className="text-center">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="display-3 fw-bold mb-4"
                            >
                                Bridge the Gap to <br />
                                <span className="gradient-text d-inline-block">
                                    Endless Possibilities
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lead text-muted mb-5 mx-auto"
                                style={{ maxWidth: '700px' }}
                            >
                                TradeSetu connects businesses with opportunities. We provide the digital infrastructure you need to thrive in the modern economy.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="d-flex flex-column flex-sm-row gap-3 justify-content-center"
                            >
                                <Link to="/register">
                                    <BsButton color="primary" size="lg" className="px-4 py-2 btn-hover-arrow">
                                        Get Started
                                        <FiArrowRight className="ms-2 arrow-icon" />
                                    </BsButton>
                                </Link>
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Intro Section */}
            <section className="py-5 bg-white">
                <Container>
                    <Row className="align-items-center g-5">
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <h2 className="display-5 fw-bold mb-4">Who We Are</h2>
                                <p className="text-muted mb-4 fs-5 lh-lg">
                                    TradeSetu is a digital platform created to make Agri-commodity and allied products trading simpler, faster and more transparent.
                                </p>
                                <ul className="list-unstyled">
                                    {['Trusted by 5000+ Customers', '24/7 Expert Support', '99.9% Uptime Guarantee'].map((item, index) => (
                                        <li key={index} className="d-flex align-items-center mb-2">
                                            <FiCheckCircle className="text-success me-2" size={20} /> 
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        </Col>
                        <Col md={6}>
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="position-relative rounded shadow-lg overflow-hidden"
                                style={{ height: '400px' }}
                            >
                                <img
                                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                                    alt="About TradeSetu Team"
                                    className="w-100 h-100 object-fit-cover"
                                />
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Mission & Vision Section */}
            <section className="py-5 bg-light">
                <Container>
                    <Row className="justify-content-center mb-5">
                        <Col lg={8} className="text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                            >
                                <h2 className="display-5 fw-bold mb-3">Our Purpose & Direction</h2>
                                <p className="text-muted fs-5">
                                    Empowering the agri-commodity trading community with trust, transparency, and technology
                                </p>
                            </motion.div>
                        </Col>
                    </Row>

                    <Row className="g-4 mb-5">
                        {/* Our Objective */}
                        <Col lg={12}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                            >
                                <div 
                                    className="bg-white rounded shadow-sm p-5"
                                    style={{
                                        borderLeft: '5px solid #4A00E0'
                                    }}
                                >
                                    <div className="d-flex align-items-start mb-4">
                                        <div 
                                            className="rounded-circle d-flex align-items-center justify-content-center me-4"
                                            style={{
                                                width: '70px',
                                                height: '70px',
                                                minWidth: '70px',
                                                background: 'linear-gradient(135deg, #4A00E0, #007BFF)'
                                            }}
                                        >
                                            <FiTarget className="text-white" size={32} />
                                        </div>
                                        <div>
                                            <h3 className="fw-bold mb-3">Our Objective</h3>
                                            <p className="text-muted mb-0 lh-lg" style={{ fontSize: '1.05rem' }}>
                                                The objective of TradeSetu is to create a <strong>simple and reliable digital platform</strong> for the agri-commodity and allied products trading industry, where buyers, sellers, brokers, transporters, and service providers can record, manage, and track their trade transactions in one place.
                                            </p>
                                            <p className="text-muted mt-3 mb-0 lh-lg" style={{ fontSize: '1.05rem' }}>
                                                TradeSetu aims to reduce paperwork, delays, confusion, and disputes by providing digital records, transaction tracking, communication tools, and market information, while ensuring that all trade terms remain strictly between the trading parties. The platform acts only as a <strong>facilitator</strong>, helping stakeholders conduct business in a more organized, transparent, and efficient manner.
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
                                <div 
                                    className="bg-white rounded shadow-sm p-5"
                                    style={{
                                        borderLeft: '5px solid #f5576c'
                                    }}
                                >
                                    <div className="d-flex align-items-start mb-4">
                                        <div 
                                            className="rounded-circle d-flex align-items-center justify-content-center me-4"
                                            style={{
                                                width: '70px',
                                                height: '70px',
                                                minWidth: '70px',
                                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                                            }}
                                        >
                                            <FiShield className="text-white" size={32} />
                                        </div>
                                        <div className="flex-grow-1">
                                            <h3 className="fw-bold mb-3">Our Mission</h3>
                                            <p className="text-muted mb-4 lh-lg" style={{ fontSize: '1.05rem' }}>
                                                Our mission is to support agri-commodity traders with <strong>easy-to-use digital tools</strong> that make day-to-day trading smoother, safer, and more dependable.
                                            </p>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-start">
                                                        <div 
                                                            className="rounded d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                background: 'rgba(74, 0, 224, 0.1)'
                                                            }}
                                                        >
                                                            <FiCheckCircle className="text-primary" size={20} />
                                                        </div>
                                                        <div>
                                                            <h6 className="fw-semibold mb-1">Clear & Secure Records</h6>
                                                            <p className="text-muted mb-0 small">Make trade records clear, secure, and easily accessible</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-start">
                                                        <div 
                                                            className="rounded d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                background: 'rgba(74, 0, 224, 0.1)'
                                                            }}
                                                        >
                                                            <FiCheckCircle className="text-primary" size={20} />
                                                        </div>
                                                        <div>
                                                            <h6 className="fw-semibold mb-1">Save Time & Reduce Disputes</h6>
                                                            <p className="text-muted mb-0 small">Help traders save time and minimize conflicts</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-start">
                                                        <div 
                                                            className="rounded d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                background: 'rgba(74, 0, 224, 0.1)'
                                                            }}
                                                        >
                                                            <FiCheckCircle className="text-primary" size={20} />
                                                        </div>
                                                        <div>
                                                            <h6 className="fw-semibold mb-1">Better Coordination</h6>
                                                            <p className="text-muted mb-0 small">Improve coordination between all stakeholders</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-start">
                                                        <div 
                                                            className="rounded d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                background: 'rgba(74, 0, 224, 0.1)'
                                                            }}
                                                        >
                                                            <FiCheckCircle className="text-primary" size={20} />
                                                        </div>
                                                        <div>
                                                            <h6 className="fw-semibold mb-1">Market Price Insights</h6>
                                                            <p className="text-muted mb-0 small">Provide useful insights without sharing trade details</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-start">
                                                        <div 
                                                            className="rounded d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                                                            style={{
                                                                width: '40px',
                                                                height: '40px',
                                                                background: 'rgba(74, 0, 224, 0.1)'
                                                            }}
                                                        >
                                                            <FiCheckCircle className="text-primary" size={20} />
                                                        </div>
                                                        <div>
                                                            <h6 className="fw-semibold mb-1">Build Trust</h6>
                                                            <p className="text-muted mb-0 small">Foster transparency in agri-commodity transactions</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-4 pt-4 border-top">
                                                <p className="text-muted mb-0 fst-italic">
                                                    Through continuous improvement and phased development, TradeSetu strives to become a <strong>trusted digital companion</strong> for the agri-commodity trading community, helping stakeholders trade with confidence and peace of mind.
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
            <section className="py-5 bg-light">
                <Container>
                    <Row className="justify-content-center">
                        <Col lg={8} className="text-center">
                            <h2 className="display-5 fw-bold mb-4">Ready to Transform Your Business?</h2>
                            <p className="lead mb-4">Join thousands of businesses that trust TradeSetu for their digital needs.</p>
                            <Link to="/contact">
                                <BsButton 
                                    color="primary" 
                                    size="lg" 
                                    className="px-5 py-3 rounded-pill shadow scale-hover"
                                >
                                    Contact Us Today
                                </BsButton>
                            </Link>
                        </Col>
                    </Row>
                </Container>
            </section>
        </div>
        </Layout>
    );
};

export default Home;
