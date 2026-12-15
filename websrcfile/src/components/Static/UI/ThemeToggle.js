import React from 'react';
import { FiSun, FiMoon } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { useTheme } from '../../../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
            style={{ 
                backgroundColor: theme === 'dark' ? '#2a3042' : '#f8f9fa',
                color: theme === 'dark' ? '#f8f9fa' : '#2a3042',
                border: 'none',
                width: '36px',
                height: '36px',
                padding: '0',
                transition: 'all 0.3s'
            }}
            aria-label="Toggle Theme"
        >
            <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="d-flex align-items-center justify-content-center"
            >
                {theme === 'dark' ? <FiMoon size={18} /> : <FiSun size={18} />}
            </motion.div>
        </button>
    );
};

export default ThemeToggle;
