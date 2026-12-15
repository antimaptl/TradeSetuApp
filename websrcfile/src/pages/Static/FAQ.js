import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button as BsButton } from 'reactstrap';
import { FiHelpCircle, FiChevronDown } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../../components/Static/Layout/Layout';
import '../../assets/scss/custom/pages/home.css';

const FAQ = () => {
    const [activeIndex, setActiveIndex] = useState(null);

    useEffect(() => {
        // Set page title
        document.title = 'FAQ - TradeSetu | Frequently Asked Questions about Agri-Commodity Trading';
        
        // Set meta description
        const metaDescription = document.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.setAttribute('content', 'Find answers to frequently asked questions about TradeSetu agri-commodity trading platform. Learn about features, pricing, security, support, getting started, and technical requirements.');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = 'Find answers to frequently asked questions about TradeSetu agri-commodity trading platform. Learn about features, pricing, security, support, getting started, and technical requirements.';
            document.head.appendChild(meta);
        }

        // Set meta keywords
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) {
            metaKeywords.setAttribute('content', 'TradeSetu FAQ, agri-commodity trading questions, trade platform help, contract management FAQ, trading software questions, agricultural trading support, commodity platform guide, TradeSetu features');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'keywords';
            meta.content = 'TradeSetu FAQ, agri-commodity trading questions, trade platform help, contract management FAQ, trading software questions, agricultural trading support, commodity platform guide, TradeSetu features';
            document.head.appendChild(meta);
        }

        // Open Graph tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
            ogTitle.setAttribute('content', 'TradeSetu FAQ - Your Questions Answered');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:title');
            meta.content = 'TradeSetu FAQ - Your Questions Answered';
            document.head.appendChild(meta);
        }

        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) {
            ogDescription.setAttribute('content', 'Get answers to common questions about TradeSetu - features, pricing, security, support, and how to get started with our agri-commodity trading platform.');
        } else {
            const meta = document.createElement('meta');
            meta.setAttribute('property', 'og:description');
            meta.content = 'Get answers to common questions about TradeSetu - features, pricing, security, support, and how to get started with our agri-commodity trading platform.';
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
            twitterTitle.setAttribute('content', 'TradeSetu FAQ - Your Questions Answered');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'twitter:title';
            meta.content = 'TradeSetu FAQ - Your Questions Answered';
            document.head.appendChild(meta);
        }
    }, []);

    const toggleFAQ = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    const faqCategories = [
        {
            category: "General Questions",
            faqs: [
                {
                    question: "What is TradeSetu?",
                    answer: `TradeSetu is a comprehensive digital platform designed specifically for agri-commodity traders. It simplifies and organizes your entire trading workflow, from contract creation to final invoice generation.

• Manage contracts, parties, and shipments in one place
• Track commodity loadings and unloadings in real-time
• Generate invoices and maintain accurate records
• Access market insights and ensure transparency`
                },
                {
                    question: "Who can use TradeSetu?",
                    answer: `TradeSetu is ideal for:

• Agri-commodity traders (grains, pulses, spices, etc.)
• Commission agents and brokers
• Warehouse managers
• Transportation coordinators
• Anyone involved in agricultural commodity trading

Whether you're a small trader or manage large-scale operations, TradeSetu adapts to your needs.`
                },
                {
                    question: "Is TradeSetu free to use?",
                    answer: `We offer flexible pricing plans to suit different business sizes:

• Free Trial: Experience all features for a limited period
• Basic Plan: Perfect for small traders and startups
• Professional Plan: For growing businesses with advanced needs
• Enterprise Plan: Custom solutions for large-scale operations

Contact our sales team for detailed pricing information tailored to your requirements.`
                },
                {
                    question: "What makes TradeSetu different from other platforms?",
                    answer: `TradeSetu stands out because:

• Industry-Specific: Built exclusively for agri-commodity trading
• User-Friendly: Simple interface that requires minimal training
• Comprehensive: Covers the entire trading lifecycle
• Secure: Bank-grade security for your sensitive data
• Mobile-Ready: Manage your business on the go
• Real-Time Updates: Stay informed with instant notifications
• Cost-Effective: Affordable pricing with maximum value`
                }
            ]
        },
        {
            category: "Getting Started",
            faqs: [
                {
                    question: "How do I register on TradeSetu?",
                    answer: `Registration is quick and easy:

1. Click on "Sign Up" or "Get Started" button
2. Fill in your business details (name, email, phone)
3. Verify your email address and phone number
4. Complete your business profile
5. Start using TradeSetu immediately!

Our support team is available to help you through the setup process.`
                },
                {
                    question: "What information do I need to provide during registration?",
                    answer: `Basic information required:

• Business name and registration details
• Contact person name and designation
• Email address and phone number
• Business address and GSTIN (if applicable)
• Type of commodities you deal with

This helps us customize TradeSetu to your specific trading needs.`
                },
                {
                    question: "Is there a mobile app available?",
                    answer: `Yes! TradeSetu is available on:

• Web Browser: Access from any computer
• Android App: Available on Google Play Store
• iOS App: Available on Apple App Store
• Progressive Web App: Install directly from our website

All platforms sync seamlessly, so your data is always up-to-date across devices.`
                },
                {
                    question: "How long does it take to set up my account?",
                    answer: `Setup is remarkably fast:

• Initial registration: 5-10 minutes
• Basic profile completion: 10-15 minutes
• Adding parties and commodities: 15-30 minutes
• Complete onboarding: Under 1 hour

We provide quick-start guides and video tutorials to help you begin trading operations immediately.`
                }
            ]
        },
        {
            category: "Features & Functionality",
            faqs: [
                {
                    question: "What features does TradeSetu offer?",
                    answer: `TradeSetu provides a complete trading solution:

Contract Management:
• Create and manage purchase/sale contracts
• Track contract status and fulfillment
• Store all contract documents digitally

Party Management:
• Maintain detailed party database
• Track party-wise transactions
• Manage multiple contact persons

Loading & Unloading:
• Record commodity movements in real-time
• Track vehicle details and transportation
• Monitor quality parameters

Invoice Generation:
• Auto-generate invoices from contracts
• Track payment status
• Maintain complete financial records

Reports & Analytics:
• Generate comprehensive business reports
• Track profitability and performance
• Access market insights and trends`
                },
                {
                    question: "Can I track my shipments in real-time?",
                    answer: `Absolutely! TradeSetu offers comprehensive shipment tracking:

• Real-time loading/unloading updates
• Vehicle tracking and location monitoring
• Estimated arrival times and delays
• Quality inspection records
• Photo documentation of goods
• Digital weight slips and receipts

Get instant notifications at every stage of your shipment journey.`
                },
                {
                    question: "How does contract management work?",
                    answer: `Our contract management system is intuitive and powerful:

1. Create Contract: Enter commodity, quantity, price, and party details
2. Track Progress: Monitor loading/unloading against contract
3. Quality Checks: Record quality parameters and rebates
4. Documentation: Attach bills, receipts, and certificates
5. Invoice Generation: Automatically create invoices
6. Payment Tracking: Monitor payment status

All information is organized chronologically and easily accessible.`
                },
                {
                    question: "What types of reports can I generate?",
                    answer: `TradeSetu offers extensive reporting capabilities:

Financial Reports:
• Party-wise outstanding statements
• Profit & loss analysis
• Invoice summary reports

Operational Reports:
• Contract status reports
• Loading/unloading summary
• Commodity-wise transaction reports
• Vehicle and transportation logs

Analytical Reports:
• Market trend analysis
• Business performance metrics
• Seasonal trading patterns

All reports can be exported to PDF or Excel for further analysis.`
                }
            ]
        },
        {
            category: "Data Security & Privacy",
            faqs: [
                {
                    question: "How secure is my data on TradeSetu?",
                    answer: `We take security very seriously:

• SSL/TLS Encryption: All data transmitted is encrypted
• Secure Cloud Storage: Data stored on enterprise-grade servers
• Regular Backups: Automatic daily backups of all data
• Access Controls: Role-based permissions for team members
• Two-Factor Authentication: Optional 2FA for extra security
• Compliance: GDPR and industry standard compliance
• Regular Security Audits: Continuous monitoring and updates

Your business data is protected with bank-level security protocols.`
                },
                {
                    question: "Who can see my data?",
                    answer: `Your data privacy is paramount:

• Only you and your authorized team members can access your data
• Each user has specific permission levels you control
• TradeSetu staff cannot access your business data
• We never share your data with third parties
• You maintain complete ownership of your data
• You can export or delete your data anytime

We follow strict privacy policies and data protection regulations.`
                },
                {
                    question: "Can I delete my data if I stop using TradeSetu?",
                    answer: `Yes, you have complete control:

• Export all your data in standard formats (CSV, PDF, Excel)
• Request permanent deletion of your account and data
• We comply with your deletion request within 30 days
• Backups are also removed from our systems
• You receive confirmation once deletion is complete

We respect your right to data portability and deletion as per data protection laws.`
                },
                {
                    question: "Is my payment information safe?",
                    answer: `Payment security is our priority:

• We don't store your credit/debit card details
• All payments processed through secure payment gateways
• PCI-DSS compliant payment processing
• Encrypted transaction data
• Regular security audits of payment systems

We partner with trusted payment providers to ensure maximum security.`
                }
            ]
        },
        {
            category: "Support & Assistance",
            faqs: [
                {
                    question: "What kind of support do you provide?",
                    answer: `We offer comprehensive support:

• Email Support: Detailed responses to your queries
• Phone Support: Direct assistance from our team
• Live Chat: Instant help during business hours
• Video Tutorials: Step-by-step guides for all features
• Knowledge Base: Extensive documentation and FAQs
• Onboarding Assistance: Personal help for new users
• Training Sessions: Group or individual training available

Our support team understands agri-commodity trading and can provide industry-specific guidance.`
                },
                {
                    question: "What are your support hours?",
                    answer: `We're here when you need us:

• Email Support: 24/7 (responses within 24 hours)
• Phone Support: Monday-Saturday, 9 AM - 7 PM IST
• Live Chat: Monday-Friday, 10 AM - 6 PM IST
• Emergency Support: Available for Enterprise customers

For urgent issues outside business hours, email us and we'll respond as quickly as possible.`
                },
                {
                    question: "Do you provide training for new users?",
                    answer: `Yes, comprehensive training is available:

Free Resources:
• Video tutorial library
• Interactive user guides
• Quick-start documentation
• Webinar recordings

Paid Training:
• One-on-one training sessions
• Team training workshops
• Custom training for specific workflows
• Ongoing consultation and support

We ensure your team is comfortable using TradeSetu efficiently.`
                },
                {
                    question: "How can I report bugs or request new features?",
                    answer: `We value your feedback:

Report Bugs:
• Email: support@tradesetu.com
• In-app feedback form
• Live chat with support team

Request Features:
• Feature request form on our website
• Share suggestions via email
• Participate in user surveys

We actively consider user feedback and regularly release updates with new features and improvements.`
                }
            ]
        },
        {
            category: "Technical Questions",
            faqs: [
                {
                    question: "What are the system requirements?",
                    answer: `TradeSetu works on virtually any device:

Web Browser Requirements:
• Modern browsers: Chrome, Firefox, Safari, Edge
• Minimum screen resolution: 1024x768
• Stable internet connection (recommended 2 Mbps+)

Mobile Requirements:
• Android 6.0 or higher
• iOS 12.0 or higher
• 50 MB free storage space

No special hardware or expensive equipment needed!`
                },
                {
                    question: "Can I use TradeSetu on multiple devices?",
                    answer: `Absolutely! TradeSetu is fully multi-device:

• Use on computer, tablet, and smartphone simultaneously
• Data syncs instantly across all devices
• Same account works everywhere
• No additional charges for multiple devices
• Offline mode available (syncs when back online)

Access your business from anywhere, anytime!`
                },
                {
                    question: "Is my data backed up automatically?",
                    answer: `Yes, automatic backups ensure data safety:

• Daily automatic backups of all data
• Multiple backup locations for redundancy
• 30-day backup retention period
• One-click data restoration if needed
• Export backups to your own storage anytime

Your data is protected against accidental deletion or system failures.`
                },
                {
                    question: "Can TradeSetu integrate with other software?",
                    answer: `We offer integration capabilities:

Current Integrations:
• Accounting software (Tally, QuickBooks)
• Payment gateways
• SMS and email services
• Export to Excel and PDF

Coming Soon:
• ERP system integrations
• Custom API access for developers
• Third-party logistics platforms

Contact us to discuss specific integration requirements for your business.`
                }
            ]
        }
    ];

    let globalIndex = 0;

    return (
        <Layout>
            <div style={{ overflow: 'hidden' }}>
                {/* Hero Section */}
                <section style={{ 
                    paddingTop: '8rem',
                    paddingBottom: '6rem',
                    background: 'linear-gradient(135deg, #4A00E0 0%, #00D4FF 100%)',
                    color: 'white'
                }}>
                    <Container>
                        <Row className="justify-content-center">
                            <Col lg={10} className="text-center">
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                    backdropFilter: 'blur(10px)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '2rem'
                                }}>
                                    <FiHelpCircle size={40} />
                                </div>
                                <h1 style={{ 
                                    fontSize: 'clamp(2.5rem, 5vw, 4rem)', 
                                    fontWeight: '700',
                                    lineHeight: '1.2',
                                    marginBottom: '1.5rem',
                                    letterSpacing: '-0.02em'
                                }}>
                                    Frequently Asked Questions
                                </h1>
                                <p style={{ 
                                    fontSize: '1.25rem',
                                    lineHeight: '1.7',
                                    maxWidth: '750px',
                                    fontWeight: '400',
                                    margin: '0 auto',
                                    opacity: 0.95
                                }}>
                                    Everything you need to know about TradeSetu and how it can transform your agri-commodity trading business.
                                </p>
                            </Col>
                        </Row>
                    </Container>
                </section>

                {/* FAQ Content */}
                <section style={{ padding: '4rem 0 6rem', backgroundColor: '#f8fafc' }}>

                <Container style={{ maxWidth: '56rem' }}>
                    {faqCategories.map((category, categoryIndex) => (
                        <div key={categoryIndex} className="mb-5">
                            {/* Category Header */}
                            <div 
                                className="mb-3 pb-2" 
                                style={{ 
                                    borderLeft: '4px solid #4A00E0',
                                    paddingLeft: '1rem'
                                }}
                            >
                                <h3 className="fw-bold mb-0" style={{ color: '#4A00E0' }}>
                                    {category.category}
                                </h3>
                            </div>

                            {/* FAQ Items */}
                            <div className="bg-white rounded shadow-sm">
                                {category.faqs.map((faq, faqIndex) => {
                                    const currentIndex = globalIndex++;
                                    const isActive = activeIndex === currentIndex;

                                    return (
                                        <div 
                                            key={faqIndex} 
                                            className={`${faqIndex < category.faqs.length - 1 ? 'border-bottom' : ''}`}
                                            style={{
                                                border: isActive ? '2px solid #4A00E0' : '2px solid transparent',
                                                borderRadius: faqIndex === 0 ? '0.5rem 0.5rem 0 0' : faqIndex === category.faqs.length - 1 ? '0 0 0.5rem 0.5rem' : '0',
                                                transition: 'border-color 0.3s ease'
                                            }}
                                        >
                                            <button
                                                onClick={() => toggleFAQ(currentIndex)}
                                                className="w-100 py-3 px-4 d-flex justify-content-between align-items-start text-start border-0 bg-transparent"
                                                style={{ outline: 'none', cursor: 'pointer' }}
                                            >
                                                <span className="fw-semibold pe-4" style={{ fontSize: '1.05rem' }}>
                                                    {faq.question}
                                                </span>
                                                <span 
                                                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" 
                                                    style={{ 
                                                        backgroundColor: isActive ? '#4A00E0' : '#e9ecef',
                                                        color: isActive ? 'white' : '#6c757d',
                                                        transition: 'all 0.3s ease',
                                                        width: '32px',
                                                        height: '32px',
                                                        transform: isActive ? 'rotate(180deg)' : 'rotate(0deg)'
                                                    }}
                                                >
                                                    <FiChevronDown size={18} />
                                                </span>
                                            </button>
                                            <AnimatePresence>
                                                {isActive && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                                        style={{ overflow: 'hidden' }}
                                                    >
                                                        <div className="pb-4 px-4 text-muted" style={{ lineHeight: '1.8', whiteSpace: 'pre-line' }}>
                                                            {faq.answer}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    {/* CTA Section */}
                    <div style={{ 
                        marginTop: '4rem',
                        textAlign: 'center',
                        borderRadius: '16px',
                        padding: '3rem 2rem',
                        background: 'linear-gradient(135deg, #4A00E0 0%, #00D4FF 100%)',
                        color: 'white'
                    }}>
                        <h3 style={{ 
                            fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
                            fontWeight: '700',
                            marginBottom: '1rem',
                            letterSpacing: '-0.01em'
                        }}>
                            Still Have Questions?
                        </h3>
                        <p style={{ 
                            fontSize: '1.125rem',
                            lineHeight: '1.7',
                            marginBottom: '2rem',
                            maxWidth: '36rem',
                            margin: '0 auto 2rem',
                            opacity: 0.95
                        }}>
                            Can't find the answer you're looking for? Our friendly support team is here to help you get started.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <a 
                                href="/contact"
                                style={{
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
                                }}
                            >
                                Contact Support
                            </a>
                            <a 
                                href="mailto:support@tradesetu.com"
                                style={{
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
                                }}
                            >
                                Email Us
                            </a>
                        </div>
                    </div>
                </Container>
                </section>
            </div>
        </Layout>
    );
};

export default FAQ;
