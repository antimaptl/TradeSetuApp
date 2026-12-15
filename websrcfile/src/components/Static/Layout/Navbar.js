import React, { useState, useEffect } from 'react';
import { Link, NavLink as RouterNavLink, useNavigate } from 'react-router-dom';
import { 
    Navbar as BsNavbar, 
    NavbarBrand, 
    NavbarToggler, 
    Collapse, 
    Nav, 
    NavItem, 
    NavLink, 
    Container,
    Button as BsButton
} from 'reactstrap';
import { FiActivity, FiLogOut } from 'react-icons/fi';
import ThemeToggle from '../UI/ThemeToggle';
import '../../../assets/scss/custom/pages/home.css';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const navigate = useNavigate();

    const checkAuth = () => {
        const authUser = localStorage.getItem("authUser");
        setIsAuthenticated(authUser !== null);
    };

    const handleLogout = () => {
        localStorage.removeItem("authUser");
        window.dispatchEvent(new Event('authChange'));
        navigate('/login');
    };

    useEffect(() => {
        // Check if user is logged in on mount
        checkAuth();

        // Listen for storage changes (login/logout from other tabs)
        window.addEventListener('storage', checkAuth);
        
        // Listen for custom auth change events
        window.addEventListener('authChange', checkAuth);

        return () => {
            window.removeEventListener('storage', checkAuth);
            window.removeEventListener('authChange', checkAuth);
        };
    }, []);

    const toggle = () => setIsOpen(!isOpen);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about-us' },
        /* { name: 'Services', path: '/services' }, */
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <BsNavbar 
            light 
            expand="lg" 
            fixed="top" 
            className="bg-white shadow-sm"
            style={{ 
                backdropFilter: 'blur(10px)', 
                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                zIndex: 1030,
                padding: '0.5rem 0'
            }}
        >
            <Container className="d-flex flex-wrap align-items-center">
                <NavbarBrand tag={Link} to="/" className="d-flex align-items-center gap-2 mb-0" style={{ lineHeight: 1 }}>
                    <div 
                        className="rounded d-flex align-items-center justify-content-center"
                        style={{ 
                            background: 'linear-gradient(135deg, #4A00E0, #007BFF)',
                            width: '36px',
                            height: '36px',
                            padding: '6px'
                        }}
                    >
                        <FiActivity size={20} color="white" />
                    </div>
                    <span className="fw-bold" style={{ fontSize: '1.25rem', color: '#1a1d29', lineHeight: 1 }}>
                        TradeSetu
                    </span>
                </NavbarBrand>

                <NavbarToggler onClick={toggle} className="border-0 ms-auto" />

                <Collapse isOpen={isOpen} navbar>
                    <Nav className="ms-auto align-items-lg-center" navbar>
                        {navLinks.map((link) => (
                            <NavItem key={link.name}>
                                <NavLink
                                    tag={RouterNavLink}
                                    to={link.path}
                                    className="nav-link px-3"
                                    style={({ isActive }) => ({
                                        color: isActive ? '#4A00E0' : '#6c757d',
                                        fontWeight: isActive ? '600' : '500',
                                        fontSize: '0.95rem',
                                        transition: 'color 0.2s'
                                    })}
                                >
                                    {link.name}
                                </NavLink>
                            </NavItem>
                        ))}
                    
                        {/* <NavItem>
                            <ThemeToggle />
                        </NavItem>
                         */}
                        {isAuthenticated ? (
                            <>
                                <NavItem>
                                    <BsButton 
                                        tag={Link} 
                                        to="/dashboard" 
                                        className="px-4 rounded-pill me-2"
                                        style={{
                                            background: '#4A00E0',
                                            border: 'none',
                                            fontSize: '0.95rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        Dashboard
                                    </BsButton>
                                </NavItem>
                                <NavItem>
                                    <BsButton 
                                        onClick={handleLogout}
                                        color="link" 
                                        className="text-decoration-none px-3"
                                        style={{ 
                                            color: '#6c757d',
                                            fontWeight: '500',
                                            fontSize: '0.95rem'
                                        }}
                                    >
                                        <FiLogOut size={16} className="me-1" />
                                        Logout
                                    </BsButton>
                                </NavItem>
                            </>
                        ) : (
                            <>
                                <NavItem>
                                    <BsButton 
                                        tag={Link} 
                                        to="/login" 
                                        color="link" 
                                        className="text-decoration-none px-3"
                                        style={{ 
                                            color: '#6c757d',
                                            fontWeight: '500',
                                            fontSize: '0.95rem'
                                        }}
                                    >
                                        Sign In
                                    </BsButton>
                                </NavItem>
                                
                                <NavItem>
                                    <BsButton 
                                        tag={Link} 
                                        to="/register" 
                                        className="px-4 rounded-pill"
                                        style={{
                                            background: '#4A00E0',
                                            border: 'none',
                                            fontSize: '0.95rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        Get Started
                                    </BsButton>
                                </NavItem>
                            </>
                        )}
                    </Nav>
                </Collapse>
            </Container>
        </BsNavbar>
    );
};

export default Navbar;
