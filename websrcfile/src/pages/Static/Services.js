import React from 'react';
import { Container, Row, Col } from 'reactstrap';
import { FiMonitor, FiSmartphone, FiCloud, FiDatabase, FiLock, FiCpu } from 'react-icons/fi';
import ServiceCard from '../../components/Static/UI/ServiceCard';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Services = () => {
    const allServices = [
        { icon: FiMonitor, title: 'Web Development', description: 'Custom websites built with modern technologies for speed and SEO.' },
        { icon: FiSmartphone, title: 'App Development', description: 'Native and cross-platform mobile applications for iOS and Android.' },
        { icon: FiCloud, title: 'Cloud Solutions', description: 'Scalable cloud infrastructure and migration services.' },
        { icon: FiDatabase, title: 'Data Analytics', description: 'Turn data into actionable insights with our analytics tools.' },
        { icon: FiLock, title: 'Cybersecurity', description: 'Protect your digital assets with our advanced security audits.' },
        { icon: FiCpu, title: 'AI Integration', description: 'Leverage artificial intelligence to automate and optimize workflows.' },
    ];

    return (
        <Layout>
        <div className="py-5" style={{ minHeight: '80vh', backgroundColor: 'var(--color-lightBg)' }}>
            <Container>
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-4">Our Services</h1>
                    <p className="text-muted mx-auto" style={{ maxWidth: '42rem' }}>
                        Comprehensive digital solutions tailored to your unique business needs.
                    </p>
                </div>

                <Row className="g-4">
                    {allServices.map((service, index) => (
                        <Col key={index} md={6} lg={4}>
                            <ServiceCard {...service} />
                        </Col>
                    ))}
                </Row>
            </Container>
        </div>
        </Layout>
    );
};

export default Services;
