import React from 'react';
import { Container } from 'reactstrap';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Privacy = () => {
    return (
        <Layout>
        <div className="py-5" style={{ minHeight: '80vh', backgroundColor: 'var(--color-lightBg)' }}>
            <Container style={{ maxWidth: '56rem' }}>
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-4">Privacy Policy</h1>
                    <p className="lead text-muted">
                        Transparency is key to our relationship.
                    </p>
                    <p className="small text-muted mt-2">
                        Last updated: {new Date().toLocaleDateString()}
                    </p>
                </div>

                <div className="bg-white rounded shadow-lg border p-5">
                    <div>
                        <section className="mb-5 pb-4 border-bottom">
                            <h2 className="h4 fw-bold mb-3 d-flex align-items-center">
                                <span className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '32px', height: '32px', backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)', fontSize: '0.875rem' }}>1</span>
                                Information We Collect
                            </h2>
                            <p className="text-muted mb-3" style={{ lineHeight: '1.7' }}>
                                We collect information that you provide directly to us, such as when you create an account, fill out a form, or communicate with us. This includes:
                            </p>
                            <ul className="mt-2 text-muted" style={{ paddingLeft: '1.25rem' }}>
                                <li className="mb-2">Personal identification information (Name, email address, phone number, etc.)</li>
                                <li className="mb-2">Account credentials and security details</li>
                                <li className="mb-2">Communication preferences and history</li>
                            </ul>
                        </section>

                        <section className="mb-5 pb-4 border-bottom">
                            <h2 className="h4 fw-bold mb-3 d-flex align-items-center">
                                <span className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '32px', height: '32px', backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)', fontSize: '0.875rem' }}>2</span>
                                How We Use Information
                            </h2>
                            <p className="text-muted" style={{ lineHeight: '1.7' }}>
                                We use the information we collect to provide, maintain, and improve our services, and to communicate with you. Specifically, we use it to:
                            </p>
                            <ul className="mt-2 text-muted" style={{ paddingLeft: '1.25rem' }}>
                                <li className="mb-2">Process transactions and manage your orders</li>
                                <li className="mb-2">Send you technical notices, updates, and support messages</li>
                                <li className="mb-2">Respond to your comments, questions, and requests</li>
                            </ul>
                        </section>

                        <section className="mb-0">
                            <h2 className="h4 fw-bold mb-3 d-flex align-items-center">
                                <span className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '32px', height: '32px', backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)', fontSize: '0.875rem' }}>3</span>
                                Data Security
                            </h2>
                            <p className="text-muted" style={{ lineHeight: '1.7' }}>
                                We implement appropriate technical and organizational measures to protect the security of your personal information. However, please be aware that no method of transmission over the Internet or method of electronic storage is 100% secure.
                            </p>
                        </section>
                    </div>

                    <div className="mt-5 pt-4 border-top text-center">
                        <p className="text-muted mb-3">Have questions about our privacy practices?</p>
                        <a href="mailto:privacy@tradesetu.com" className="fw-semibold" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                            Contact our Privacy Team &rarr;
                        </a>
                    </div>
                </div>
            </Container>
        </div>
        </Layout>
    );
};

export default Privacy;
