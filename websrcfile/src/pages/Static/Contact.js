import React, { useEffect } from 'react';
import { Container, Row, Col, Button as BsButton, Form, FormGroup, Label, Input } from 'reactstrap';
import { FiMapPin, FiPhone, FiMail } from 'react-icons/fi';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Contact = () => {
    useEffect(() => {
        // Set page title
        document.title = 'Contact Us - TradeSetu | Get in Touch with Our Team';
        
        // Set meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.setAttribute('content', 'Contact TradeSetu for inquiries about our agri-commodity trading platform. Reach out via email at hello@tradesetu.com or call us at +91 98765 43210. We are here to help you streamline your trading operations.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = 'Contact TradeSetu for inquiries about our agri-commodity trading platform. Reach out via email at hello@tradesetu.com or call us at +91 98765 43210. We are here to help you streamline your trading operations.';
            document.head.appendChild(meta);
        }

        // Set meta keywords
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) {
            metaKeywords.setAttribute('content', 'contact TradeSetu, agri-commodity trading support, trade platform contact, get in touch, customer support, trading platform help, TradeSetu contact information, sales inquiry');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'keywords';
            meta.content = 'contact TradeSetu, agri-commodity trading support, trade platform contact, get in touch, customer support, trading platform help, TradeSetu contact information, sales inquiry';
            document.head.appendChild(meta);
        }

        // Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
            ogTitle.setAttribute('content', 'Contact TradeSetu - Get in Touch');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:title');
            meta.content = 'Contact TradeSetu - Get in Touch';
            document.head.appendChild(meta);
        }

        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) {
            ogDescription.setAttribute('content', 'Have questions about TradeSetu? Contact our team for support, sales inquiries, or any questions about our agri-commodity trading platform.');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:description');
            meta.content = 'Have questions about TradeSetu? Contact our team for support, sales inquiries, or any questions about our agri-commodity trading platform.';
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
            twitterCard.setAttribute('content', 'summary');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:card';
            meta.content = 'summary';
            document.head.appendChild(meta);
        }
    }, []);
    return (
        <Layout>
        <div style={{ overflow: 'hidden' }}>
            {/* Hero Section */}
            <section style={{ paddingTop: '8rem', paddingBottom: '6rem', background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)' }}>
                <Container>
                    <Row className="justify-content-center">
                        <Col lg={10} className="text-center">
                            <h1 style={{ 
                                fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
                                fontWeight: '700',
                                lineHeight: '1.2',
                                color: '#0f172a',
                                letterSpacing: '-0.02em',
                                marginBottom: '1.5rem'
                            }}>
                                Get in Touch
                            </h1>
                            <p style={{ 
                                fontSize: '1.25rem',
                                lineHeight: '1.7',
                                color: '#475569',
                                maxWidth: '750px',
                                fontWeight: '400',
                                margin: '0 auto'
                            }}>
                                Have a question or want to work together? We'd love to hear from you.
                            </p>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Contact Content */}
            <section style={{ padding: '4rem 0 6rem' }}>
            <Container>
                <Row style={{ gap: '3rem 0' }}>

                    {/* Contact Info */}
                    <Col md={6}>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '12px',
                                    background: 'rgba(74, 0, 224, 0.08)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <FiMapPin style={{ color: '#4A00E0' }} size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#0f172a', marginBottom: '0.5rem' }}>Visit Us</h3>
                                    <p style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>204, Golden Palms, Niranjanpur, Vijay Nagar<br />Indore, MP 452010</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '12px',
                                    background: 'rgba(74, 0, 224, 0.08)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <FiPhone style={{ color: '#4A00E0' }} size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#0f172a', marginBottom: '0.5rem' }}>Call Us</h3>
                                    <p style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>+91 9425467670</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '12px',
                                    background: 'rgba(74, 0, 224, 0.08)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <FiMail style={{ color: '#4A00E0' }} size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#0f172a', marginBottom: '0.5rem' }}>Email Us</h3>
                                    <p style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0', lineHeight: '1.6' }}>tradesetuhub@gmail.com</p>
                                </div>
                            </div>
                        </div>

                        {/* Map Placeholder */}
                        <div style={{ 
                            marginTop: '2.5rem',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '18rem',
                            backgroundColor: '#f1f5f9',
                            border: '1px solid #e2e8f0'
                        }}>
                            <span style={{ color: '#94a3b8', fontWeight: '500', fontSize: '1rem' }}>Map Integration</span>
                        </div>
                    </Col>

                    {/* Contact Form */}
                    <Col md={6}>
                        <div style={{
                            background: '#ffffff',
                            padding: '2.5rem',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)'
                        }}>
                            <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', marginBottom: '2rem' }}>Send Message</h2>
                            <Form>
                                <FormGroup style={{ marginBottom: '1.5rem' }}>
                                    <Label style={{ fontWeight: '600', fontSize: '0.9375rem', color: '#1e293b', marginBottom: '0.5rem' }}>Name</Label>
                                    <Input
                                        type="text"
                                        placeholder="John Doe"
                                        style={{
                                            padding: '0.75rem 1rem',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </FormGroup>
                                <FormGroup style={{ marginBottom: '1.5rem' }}>
                                    <Label style={{ fontWeight: '600', fontSize: '0.9375rem', color: '#1e293b', marginBottom: '0.5rem' }}>Email</Label>
                                    <Input
                                        type="email"
                                        placeholder="john@example.com"
                                        style={{
                                            padding: '0.75rem 1rem',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            fontSize: '1rem'
                                        }}
                                    />
                                </FormGroup>
                                <FormGroup style={{ marginBottom: '1.5rem' }}>
                                    <Label style={{ fontWeight: '600', fontSize: '0.9375rem', color: '#1e293b', marginBottom: '0.5rem' }}>Message</Label>
                                    <Input
                                        type="textarea"
                                        rows="5"
                                        placeholder="How can we help you?"
                                        style={{
                                            padding: '0.75rem 1rem',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            fontSize: '1rem',
                                            resize: 'none'
                                        }}
                                    />
                                </FormGroup>
                                <BsButton 
                                    type="submit" 
                                    style={{
                                        width: '100%',
                                        background: '#4A00E0',
                                        border: 'none',
                                        borderRadius: '12px',
                                        padding: '14px',
                                        fontSize: '1.05rem',
                                        fontWeight: '600',
                                        boxShadow: '0 4px 14px rgba(74, 0, 224, 0.25)',
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Send Message
                                </BsButton>
                            </Form>
                        </div>
                    </Col>
                </Row>
            </Container>
            </section>
        </div>
        </Layout>
    );
};

export default Contact;
