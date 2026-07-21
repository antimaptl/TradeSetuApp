import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import '../../../assets/scss/custom/pages/home.css';

const Layout = ({ children }) => {
    return (
        <div className="d-flex flex-column" style={{ minHeight: '100vh' }}>
            <Navbar />
            <main className="flex-grow-1" style={{ paddingTop: '76px' }}>
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
