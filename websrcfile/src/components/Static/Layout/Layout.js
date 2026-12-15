import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { ThemeProvider } from '../../../context/ThemeContext';
import '../../../assets/scss/custom/pages/home.css';

const Layout = ({ children }) => {
    return (
        <ThemeProvider>
            <div className="d-flex flex-column" style={{ minHeight: '100vh' }}>
                <Navbar />
                <main className="flex-grow-1" style={{ paddingTop: '76px' }}>
                    {children}
                </main>
                <Footer />
            </div>
        </ThemeProvider>
    );
};

export default Layout;
