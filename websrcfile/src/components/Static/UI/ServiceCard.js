import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardBody } from 'reactstrap';
import '../../../assets/scss/custom/pages/home.css';

const ServiceCard = ({ icon: Icon, title, description }) => {
    return (
        <motion.div whileHover={{ y: -5 }}>
            <Card className="border shadow-lg h-100" style={{ borderRadius: '1rem', transition: 'all 0.3s' }}>
                <CardBody className="p-4">
                    <div 
                        className="d-flex align-items-center justify-content-center mb-3 rounded" 
                        style={{ 
                            width: '48px', 
                            height: '48px', 
                            backgroundColor: 'rgba(74, 0, 224, 0.1)',
                            color: 'var(--color-primary)'
                        }}
                    >
                        <Icon size={24} />
                    </div>
                    <h3 className="h5 fw-semibold mb-2">{title}</h3>
                    <p className="text-muted mb-0" style={{ lineHeight: '1.7' }}>
                        {description}
                    </p>
                </CardBody>
            </Card>
        </motion.div>
    );
};

export default ServiceCard;
