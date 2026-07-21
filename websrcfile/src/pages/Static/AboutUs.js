import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Container, Row, Col } from 'reactstrap';
import { FiTarget, FiEye, FiAward, FiTrendingUp, FiShield, FiUsers } from 'react-icons/fi';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const AboutUs = () => {
    useEffect(() => {
        // Set page title
        document.title = 'About Us - TradeSetu | Empowering Agri-Commodity Traders';
        
        // Set meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.setAttribute('content', 'Learn about TradeSetu - A cutting-edge digital platform revolutionizing agri-commodity trading. Our mission is to simplify trade operations, enhance transparency, and drive sustainable growth for businesses of all sizes.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = 'Learn about TradeSetu - A cutting-edge digital platform revolutionizing agri-commodity trading. Our mission is to simplify trade operations, enhance transparency, and drive sustainable growth for businesses of all sizes.';
            document.head.appendChild(meta);
        }

        // Set meta keywords
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) {
            metaKeywords.setAttribute('content', 'about TradeSetu, agri-commodity trading platform, trade management mission, digital trade solutions, agricultural technology, commodity trading company, trade platform vision, TradeSetu mission');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'keywords';
            meta.content = 'about TradeSetu, agri-commodity trading platform, trade management mission, digital trade solutions, agricultural technology, commodity trading company, trade platform vision, TradeSetu mission';
            document.head.appendChild(meta);
        }

        // Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
            ogTitle.setAttribute('content', 'About TradeSetu - Empowering Agri-Commodity Traders');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:title');
            meta.content = 'About TradeSetu - Empowering Agri-Commodity Traders';
            document.head.appendChild(meta);
        }

        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) {
            ogDescription.setAttribute('content', 'Discover how TradeSetu is transforming agri-commodity trading with innovative technology, user-friendly platform, and comprehensive features.');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:description');
            meta.content = 'Discover how TradeSetu is transforming agri-commodity trading with innovative technology, user-friendly platform, and comprehensive features.';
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

        const twitterTitle = document.querySelector('meta[name="twitter:title"]');
        if (twitterTitle) {
            twitterTitle.setAttribute('content', 'About TradeSetu - Empowering Agri-Commodity Traders');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:title';
            meta.content = 'About TradeSetu - Empowering Agri-Commodity Traders';
            document.head.appendChild(meta);
        }
    }, []);

    const coreValues = [
        {
            icon: FiShield,
            title: 'Integrity',
            description: 'Upholding transparency and trust in every transaction and relationship.'
        },
        {
            icon: FiTrendingUp,
            title: 'Innovation',
            description: 'Embracing technology to deliver smarter, faster solutions.'
        },
        {
            icon: FiUsers,
            title: 'Customer-Centricity',
            description: 'Prioritizing the needs of our users in every decision.'
        },
        {
            icon: FiAward,
            title: 'Excellence',
            description: 'Striving for quality and continuous improvement in all we do.'
        }
    ];

    const fadeInUp = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    return (
        <Layout>
            <div style={{ overflow: 'hidden' }}>
                {/* Hero Section */}
                <section style={{ paddingTop: '8rem', paddingBottom: '6rem', background: 'linear-gradient(180deg, #f8f9ff 0%, #ffffff 100%)' }}>
                    <Container>
                        <Row className="justify-content-center">
                            <Col lg={10} className="text-center">
                                <motion.h1
                                    {...fadeInUp}
                                    style={{ 
                                        fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
                                        fontWeight: '700',
                                        lineHeight: '1.2',
                                        color: '#0f172a',
                                        letterSpacing: '-0.02em',
                                        marginBottom: '1.5rem'
                                    }}
                                >
                                    About <span style={{ 
                                        background: 'linear-gradient(135deg, #4A00E0 0%, #00D4FF 100%)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        backgroundClip: 'text'
                                    }}>TradeSetu</span>
                                </motion.h1>
                                <motion.p
                                    {...fadeInUp}
                                    transition={{ delay: 0.1 }}
                                    style={{ 
                                        fontSize: '1.25rem',
                                        lineHeight: '1.7',
                                        color: '#475569',
                                        maxWidth: '750px',
                                        fontWeight: '400',
                                        margin: '0 auto'
                                    }}
                                >
                                    Empowering businesses through smart, secure, and efficient trading solutions
                                </motion.p>
                            </Col>
                        </Row>
                    </Container>
                </section>

                {/* Who We Are Section */}
                <section style={{ padding: '6rem 0', backgroundColor: '#ffffff' }}>
                    <Container>
                        <Row className="align-items-center" style={{ gap: '4rem 0' }}>
                            <Col lg={6}>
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
                                        marginBottom: '1.5rem',
                                        fontWeight: '400'
                                    }}>
                                        TradeSetu is a cutting-edge digital platform designed to revolutionize trade operations for businesses of all sizes. We bridge the gap between traditional trading practices and modern technology, providing an all-in-one solution for contract management, logistics, and business operations.
                                    </p>
                                    <p style={{ 
                                        fontSize: '1.125rem',
                                        lineHeight: '1.8',
                                        color: '#475569',
                                        marginBottom: '0',
                                        fontWeight: '400'
                                    }}>
                                        Our innovative platform empowers businesses to manage contracts, parties, commodities, and logistics with unprecedented ease and precision. From small-scale traders to large enterprises, TradeSetu serves as your trusted partner in navigating the complexities of modern trade.
                                    </p>
                                </motion.div>
                            </Col>
                            <Col lg={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: 30 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <div style={{
                                        borderRadius: '16px',
                                        padding: '2.5rem',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)'
                                    }}>
                                        <h3 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.5rem', fontSize: '1.5rem' }}>Why Choose TradeSetu?</h3>
                                        <p style={{ color: '#ffffff', fontSize: '1.0625rem', lineHeight: '1.8', marginBottom: '1.25rem', opacity: 0.95 }}>
                                            <strong>Smart Trading:</strong> Intelligent automation and data-driven insights to optimize your operations.
                                        </p>
                                        <p style={{ color: '#ffffff', fontSize: '1.0625rem', lineHeight: '1.8', marginBottom: '1.25rem', opacity: 0.95 }}>
                                            <strong>Secure Platform:</strong> Enterprise-grade security protecting your sensitive business data.
                                        </p>
                                        <p style={{ color: '#ffffff', fontSize: '1.0625rem', lineHeight: '1.8', marginBottom: '0', opacity: 0.95 }}>
                                            <strong>Time Efficiency:</strong> Streamlined processes that save hours of manual work every day.
                                        </p>
                                    </div>
                                </motion.div>
                            </Col>
                        </Row>
                    </Container>
                </section>

                {/* Mission & Vision Section */}
                <section style={{ padding: '6rem 0', backgroundColor: '#f8fafc' }}>
                    <Container>
                        <Row style={{ gap: '2rem 0' }}>
                            <Col lg={6}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                    style={{ height: '100%' }}
                                >
                                    <div style={{
                                        background: '#ffffff',
                                        borderRadius: '16px',
                                        padding: '2.5rem',
                                        height: '100%',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <div style={{
                                            width: '56px',
                                            height: '56px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: '1.5rem',
                                            boxShadow: '0 8px 16px rgba(102, 126, 234, 0.2)'
                                        }}>
                                            <FiTarget style={{ color: '#ffffff' }} size={28} />
                                        </div>
                                        <h3 style={{ fontWeight: '700', fontSize: '1.5rem', color: '#0f172a', marginBottom: '1rem', letterSpacing: '-0.01em' }}>Our Mission</h3>
                                        <p style={{ fontSize: '1.0625rem', lineHeight: '1.8', color: '#475569', marginBottom: '0', fontWeight: '400' }}>
                                            To empower businesses with a comprehensive, user-friendly platform that simplifies trade operations, enhances transparency, and drives sustainable growth. We are committed to transforming the way businesses manage their trading activities by leveraging cutting-edge technology and delivering exceptional value at every step of the trade lifecycle.
                                        </p>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={6}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.1 }}
                                    style={{ height: '100%' }}
                                >
                                    <div style={{
                                        background: '#ffffff',
                                        borderRadius: '16px',
                                        padding: '2.5rem',
                                        height: '100%',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                                        transition: 'all 0.3s ease'
                                    }}>
                                        <div style={{
                                            width: '56px',
                                            height: '56px',
                                            borderRadius: '12px',
                                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: '1.5rem',
                                            boxShadow: '0 8px 16px rgba(245, 87, 108, 0.2)'
                                        }}>
                                            <FiEye style={{ color: '#ffffff' }} size={28} />
                                        </div>
                                        <h3 style={{ fontWeight: '700', fontSize: '1.5rem', color: '#0f172a', marginBottom: '1rem', letterSpacing: '-0.01em' }}>Our Vision</h3>
                                        <p style={{ fontSize: '1.0625rem', lineHeight: '1.8', color: '#475569', marginBottom: '0', fontWeight: '400' }}>
                                            To become the world's most trusted and innovative trade management platform, setting new benchmarks for efficiency, reliability, and user experience. We envision a future where every business, regardless of size or industry, can seamlessly manage their trade operations and unlock new opportunities for growth in the global marketplace.
                                        </p>
                                    </div>
                                </motion.div>
                            </Col>
                        </Row>
                    </Container>
                </section>

                {/* Core Values Section */}
                <section style={{ padding: '6rem 0', backgroundColor: '#ffffff' }}>
                    <Container>
                        <Row className="justify-content-center" style={{ marginBottom: '4rem' }}>
                            <Col lg={9} className="text-center">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <h2 style={{ 
                                        fontSize: 'clamp(2rem, 4vw, 2.75rem)', 
                                        fontWeight: '700',
                                        color: '#0f172a',
                                        marginBottom: '1rem',
                                        letterSpacing: '-0.02em'
                                    }}>
                                        Our Core Values
                                    </h2>
                                    <p style={{ 
                                        fontSize: '1.125rem',
                                        lineHeight: '1.7',
                                        color: '#64748b',
                                        marginBottom: '0',
                                        fontWeight: '400'
                                    }}>
                                        The principles that guide everything we do
                                    </p>
                                </motion.div>
                            </Col>
                        </Row>
                        <Row style={{ gap: '1.5rem 0' }}>
                            {coreValues.map((value, index) => (
                                <Col lg={3} md={6} key={index}>
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.6, delay: index * 0.1 }}
                                        style={{ height: '100%' }}
                                    >
                                        <div style={{
                                            background: '#f8fafc',
                                            borderRadius: '16px',
                                            padding: '2rem',
                                            textAlign: 'center',
                                            height: '100%',
                                            border: '1px solid #e2e8f0',
                                            transition: 'all 0.3s ease'
                                        }}>
                                            <div style={{
                                                width: '56px',
                                                height: '56px',
                                                borderRadius: '12px',
                                                background: 'rgba(74, 0, 224, 0.08)',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginBottom: '1.25rem'
                                            }}>
                                                <value.icon style={{ color: '#4A00E0' }} size={26} />
                                            </div>
                                            <h5 style={{ fontWeight: '700', fontSize: '1.125rem', color: '#0f172a', marginBottom: '0.75rem' }}>{value.title}</h5>
                                            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6', color: '#64748b', marginBottom: '0' }}>
                                                {value.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                </Col>
                            ))}
                        </Row>
                    </Container>
                </section>

                {/* What Sets Us Apart Section */}
                <section style={{ padding: '6rem 0', backgroundColor: '#f8fafc' }}>
                    <Container>
                        <Row className="justify-content-center" style={{ marginBottom: '4rem' }}>
                            <Col lg={9} className="text-center">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <h2 style={{ 
                                        fontSize: 'clamp(2rem, 4vw, 2.75rem)', 
                                        fontWeight: '700',
                                        color: '#0f172a',
                                        marginBottom: '1rem',
                                        letterSpacing: '-0.02em'
                                    }}>
                                        What Sets Us Apart
                                    </h2>
                                    <p style={{ 
                                        fontSize: '1.125rem',
                                        lineHeight: '1.7',
                                        color: '#64748b',
                                        marginBottom: '0',
                                        fontWeight: '400'
                                    }}>
                                        Why businesses choose TradeSetu
                                    </p>
                                </motion.div>
                            </Col>
                        </Row>
                        <Row style={{ gap: '1.5rem 0' }}>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>1</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">Comprehensive Features</h5>
                                            <p className="text-muted mb-0">
                                                From contract management to logistics, we cover every aspect of trade operations in one platform.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.1 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>2</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">User-Friendly Interface</h5>
                                            <p className="text-muted mb-0">
                                                Intuitive design that makes complex operations simple and accessible for all users.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>3</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">Real-Time Updates</h5>
                                            <p className="text-muted mb-0">
                                                Stay informed with instant notifications and live tracking of all your operations.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.3 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #06a763 0%, #11998e 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>4</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">Scalability</h5>
                                            <p className="text-muted mb-0">
                                                Grow your business without limitations - our platform scales with your needs.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.4 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>5</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">Dedicated Support</h5>
                                            <p className="text-muted mb-0">
                                                Our team is always ready to assist you with any questions or challenges.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </Col>
                            <Col lg={4} md={6}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: 0.5 }}
                                >
                                    <div className="d-flex mb-4">
                                        <div className="flex-shrink-0 me-3">
                                            <div 
                                                className="rounded d-flex align-items-center justify-content-center"
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                }}
                                            >
                                                <span className="text-white fw-bold" style={{ fontSize: '1.25rem' }}>6</span>
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h5 className="fw-bold mb-2">Data Security</h5>
                                            <p className="text-muted mb-0">
                                                Enterprise-grade security measures to protect your sensitive business information.
                                            </p>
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
                        <Row className="justify-content-center text-center">
                            <Col lg={8}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <h2 style={{ 
                                        fontSize: 'clamp(2rem, 4vw, 2.75rem)',
                                        fontWeight: '700',
                                        color: '#ffffff',
                                        marginBottom: '1.25rem',
                                        letterSpacing: '-0.02em'
                                    }}>
                                        Ready to Transform Your Trade Operations?
                                    </h2>
                                    <p style={{ 
                                        fontSize: '1.25rem',
                                        lineHeight: '1.7',
                                        color: 'rgba(255, 255, 255, 0.9)',
                                        marginBottom: '2rem',
                                        fontWeight: '400'
                                    }}>
                                        Join hundreds of businesses already using TradeSetu to streamline their operations
                                    </p>
                                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <a href="/register" style={{
                                            background: '#ffffff',
                                            color: '#4A00E0',
                                            border: 'none',
                                            borderRadius: '12px',
                                            padding: '14px 32px',
                                            fontSize: '1.05rem',
                                            fontWeight: '600',
                                            textDecoration: 'none',
                                            display: 'inline-block',
                                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                                            transition: 'all 0.3s ease'
                                        }}>
                                            Get Started Free
                                        </a>
                                        <a href="/contact" style={{
                                            background: 'transparent',
                                            color: '#ffffff',
                                            border: '2px solid #ffffff',
                                            borderRadius: '12px',
                                            padding: '14px 32px',
                                            fontSize: '1.05rem',
                                            fontWeight: '600',
                                            textDecoration: 'none',
                                            display: 'inline-block',
                                            transition: 'all 0.3s ease'
                                        }}>
                                            Contact Sales
                                        </a>
                                    </div>
                                </motion.div>
                            </Col>
                        </Row>
                    </Container>
                </section>
            </div>
        </Layout>
    );
};

export default AboutUs;
