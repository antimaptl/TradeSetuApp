import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardBody } from 'reactstrap';
import '../../../assets/scss/custom/pages/home.css';

const ImageServiceCard = ({ image, icon: Icon, title, description }) => {
    return (
        <motion.div whileHover={{ y: -5 }}>
            <Card className="overflow-hidden shadow-lg border-0 h-100 image-service-card" style={{ borderRadius: '0.75rem' }}>
                <div className="position-relative overflow-hidden" style={{ height: '224px' }}>
                    <img
                        src={image}
                        alt={title}
                        className="w-100 h-100 object-fit-cover image-zoom"
                    />
                    <div 
                        className="position-absolute bg-danger p-3 rounded text-white shadow-lg"
                        style={{
                            bottom: '-24px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            zIndex: 10
                        }}
                    >
                        <Icon size={24} />
                    </div>
                </div>

                <CardBody className="text-center" style={{ paddingTop: '3rem', paddingBottom: '2rem' }}>
                    <h3 className="h5 fw-bold mb-3" style={{ fontFamily: 'serif' }}>{title}</h3>
                    <p className="text-muted small mx-auto" style={{ lineHeight: '1.7', maxWidth: '28rem' }}>
                        {description}
                    </p>
                </CardBody>
            </Card>
        </motion.div>
    );
};

export default ImageServiceCard;
