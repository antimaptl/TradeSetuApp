import React from 'react';
import { Container } from 'reactstrap';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const Terms = () => {
    return (
        <Layout>
        <div className="py-5" style={{ minHeight: '80vh', backgroundColor: 'var(--color-lightBg)' }}>
            <Container style={{ maxWidth: '56rem' }}>
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-4">Terms & Conditions</h1>
                    <p className="lead text-muted">
                        Please read these terms carefully before using our service.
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
                                Acceptance of Terms
                            </h2>
                            <p className="text-muted" style={{ lineHeight: '1.7' }}>
                                By accessing and using TradeSetu ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you disagree with any part of the terms, then you may not access the Service.
                            </p>
                        </section>

                        <section className="mb-5 pb-4 border-bottom">
                            <h2 className="h4 fw-bold mb-3 d-flex align-items-center">
                                <span className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '32px', height: '32px', backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)', fontSize: '0.875rem' }}>2</span>
                                Use License
                            </h2>
                            <p className="text-muted mb-3" style={{ lineHeight: '1.7' }}>
                                Permission is granted to temporarily download one copy of the materials (information or software) on TradeSetu's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
                            </p>
                            <ul className="mt-2 text-muted" style={{ paddingLeft: '1.25rem' }}>
                                <li className="mb-2">Modify or copy the materials;</li>
                                <li className="mb-2">Use the materials for any commercial purpose, or for any public display;</li>
                                <li className="mb-2">Attempt to decompile or reverse engineer any software contained on TradeSetu's website;</li>
                            </ul>
                        </section>

                        <section className="mb-0">
                            <h2 className="h4 fw-bold mb-3 d-flex align-items-center">
                                <span className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '32px', height: '32px', backgroundColor: 'rgba(74, 0, 224, 0.1)', color: 'var(--color-primary)', fontSize: '0.875rem' }}>3</span>
                                Disclaimer
                            </h2>
                            <p className="text-muted" style={{ lineHeight: '1.7' }}>
                                The materials on TradeSetu's website are provided on an 'as is' basis. TradeSetu makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
                            </p>
                        </section>
                    </div>

                    <div className="mt-5 pt-4 border-top text-center">
                        <p className="text-muted mb-3">Questions about our Terms?</p>
                        <a href="mailto:legal@tradesetu.com" className="fw-semibold" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                            Contact our Legal Team &rarr;
                        </a>
                    </div>
                </div>
            </Container>
        </div>
        </Layout>
    );
};

export default Terms;
