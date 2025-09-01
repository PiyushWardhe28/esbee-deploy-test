import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [hoveredLinkIndex, setHoveredLinkIndex] = useState(null);
    const [isEmployeeLoginHovered, setIsEmployeeLoginHovered] = useState(false);

    // Optimized performance: prevent multiple re-renders by using refs and requestAnimationFrame
    const ticking = useRef(false);
    const rafRef = useRef(null);

    // Memoized nav items to prevent re-creation
    const navItems = useMemo(() => [
        { name: 'Home', id: 'home' },
        { name: 'Our Areas', id: 'segments' },
        { name: 'Reviews', id: 'clients-feedback' },
        { name: 'Updates', id: 'news-updates' },
        { name: 'Opinions', id: 'news-updates' },
        { name: 'Contact', id: 'contact' },
        { name: 'Setting', id: 'setting' }
    ], []);

    // Optimized scroll handler with RAF
    const handleScroll = useCallback(() => {
        if (!ticking.current) {
            rafRef.current = window.requestAnimationFrame(() => {
                const shouldScroll = window.scrollY > 50;
                setIsScrolled(prev => {
                    if (prev !== shouldScroll) return shouldScroll;
                    else return prev;
                });
                ticking.current = false;
            });
            ticking.current = true;
        }
    }, []);

    // Optimized resize handler
    const handleResize = useCallback(() => {
        const mobile = window.innerWidth < 1024;
        setIsMobile(prev => {
            if (prev !== mobile) return mobile;
            else return prev;
        });
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleResize, { passive: true });
        handleResize(); // Initial check

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
            if (rafRef.current) {
                window.cancelAnimationFrame(rafRef.current);
            }
        };
    }, [handleScroll, handleResize]);

    // Optimized scroll to section function
    const scrollToSection = useCallback((id) => {
        if (id === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        const element = document.getElementById(id);
        if (element) {
            const offset = 100;
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        } else {
            console.warn(`Element with ID ${id} not found`);
            window.location.hash = id;
        }
    }, []);

    // Memoized styles for better performance
    const styles = useMemo(() => ({
        header: {
            position: 'fixed',
            top: 0,
            width: '100%',
            zIndex: 50,
            transition: 'all 500ms cubic-bezier(0.4,0,0.2,1)',
            backgroundColor: isScrolled ? 'white' : 'transparent',
            boxShadow: isScrolled ? '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' : 'none',
            paddingTop: isScrolled ? '1rem' : '1.5rem',
            paddingBottom: isScrolled ? '1rem' : '1.5rem'
        },
        container: {
            maxWidth: '80rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            '@media (min-width: 640px)': {
                paddingLeft: '1.5rem',
                paddingRight: '1.5rem'
            },
            '@media (min-width: 1024px)': {
                paddingLeft: '2rem',
                paddingRight: '2rem'
            }
        },
        navContainer: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
        },
        logoContainer: {
            display: 'flex',
            alignItems: 'center',
            minWidth: '200px'
        },
        logo: {
            width: '150px',
            height: '40px',
            objectFit: 'contain',
            filter: isScrolled ? 'none' : 'brightness(0) invert(1)',
            willChange: 'filter'
        },
        subText: {
            marginLeft: '1.5rem',
            fontSize: '1.5rem',
            lineHeight: '1.25rem',
            transition: 'color 300ms cubic-bezier(0.4,0,0.2,1)',
            color: isScrolled ? 'rgb(5 150 105)' : 'rgb(187 247 208)',
            willChange: 'color'
        },
        nav: {
            display: isMobile ? 'none' : 'flex',
            gap: '2rem',
            alignItems: 'center'
        },
        navLink: {
            fontWeight: 500,
            fontSize: '1rem',
            transition: 'color 300ms cubic-bezier(0.4,0,0.2,1)',
            textDecoration: 'none',
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            outline: 'none',
            willChange: 'color'
        },
        employeeLoginButton: {
            fontWeight: 500,
            fontSize: '1rem',
            transition: 'color 300ms cubic-bezier(0.4,0,0.2,1), border-color 300ms cubic-bezier(0.4,0,0.2,1), background 200ms cubic-bezier(0.4,0,0.2,1)',
            textDecoration: 'none',
            background: 'transparent',
            border: `2px solid ${isEmployeeLoginHovered ? 'rgb(5 150 105)' : 'rgb(16 185 129)'}`,
            borderRadius: '1rem',
            padding: '0.375rem 0.75rem',
            marginLeft: '0.75rem',
            cursor: 'pointer',
            outline: 'none',
            color: isEmployeeLoginHovered
                ? 'rgb(5 150 105)'
                : (isScrolled ? 'rgb(55 65 81)' : 'white'),
            willChange: 'color, border-color, background'
        },
        mobileButton: {
            padding: '0.5rem',
            borderRadius: '0.375rem',
            transition: 'color 300ms cubic-bezier(0.4,0,0.2,1)',
            color: isScrolled ? 'rgb(55 65 81)' : 'white',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            display: isMobile ? 'block' : 'none',
            willChange: 'color'
        },
        mobileMenu: {
            transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
            maxHeight: isMenuOpen ? '24rem' : 0,
            opacity: isMenuOpen ? 1 : 0,
            overflow: 'hidden',
            backgroundColor: 'white',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            display: isMobile ? 'block' : 'none',
            willChange: 'max-height, opacity'
        },
        mobileMenuContainer: {
            paddingLeft: '1rem',
            paddingRight: '1rem',
            paddingTop: '1.5rem',
            paddingBottom: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
        },
        mobileLink: {
            display: 'block',
            color: 'rgb(55 65 81)',
            fontWeight: 500,
            fontSize: '1rem',
            transition: 'color 200ms cubic-bezier(0.4,0,0.2,1)',
            textDecoration: 'none',
            background: 'none',
            border: 'none',
            padding: 0,
            outline: 'none',
            cursor: 'pointer',
            willChange: 'color'
        },
        mobileEmployeeLogin: {
            display: 'block',
            color: isEmployeeLoginHovered ? 'rgb(5 150 105)' : 'rgb(55 65 81)',
            fontWeight: 500,
            fontSize: '1rem',
            transition: 'color 300ms cubic-bezier(0.4,0,0.2,1), border-color 300ms cubic-bezier(0.4,0,0.2,1), background 200ms cubic-bezier(0.4,0,0.2,1)',
            textDecoration: 'none',
            background: 'transparent',
            border: `2px solid ${isEmployeeLoginHovered ? 'rgb(5 150 105)' : 'rgb(16 185 129)'}`,
            borderRadius: '1rem',
            padding: '0.375rem 0.75rem',
            marginTop: '0.25rem',
            outline: 'none',
            cursor: 'pointer',
            willChange: 'color, border-color, background'
        }
    }), [isScrolled, isMobile, isMenuOpen, isEmployeeLoginHovered]);

    const navigate = useNavigate();

    return (
        <header style={styles.header}>
            <div style={styles.container}>
                <div style={styles.navContainer}>
                    <div style={styles.logoContainer}>
                        <img
                            src="/ESBEE-Logo-BR.png"
                            alt="ESBEE ELECTROTECH LLP Logo"
                            style={styles.logo}
                        />
                        <h1 style={styles.subText}>
                            ELECTROTECH LLP
                        </h1>
                    </div>

                    <nav style={styles.nav}>
                        {navItems.map((item, idx) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                style={{
                                    ...styles.navLink,
                                    color: hoveredLinkIndex === idx
                                        ? 'rgb(5 150 105)'
                                        : (isScrolled ? 'rgb(55 65 81)' : 'white')
                                }}
                                onMouseEnter={() => setHoveredLinkIndex(idx)}
                                onMouseLeave={() => setHoveredLinkIndex(null)}
                                onClick={(e) => {
                                    e.preventDefault();
                                    scrollToSection(item.id);
                                }}
                            >
                                {item.name}
                            </a>
                        ))}

                        {/* Employee Login Button (Desktop) */}
                        <a
                            href="#employee-login"
                            style={styles.employeeLoginButton}
                            onMouseEnter={() => setIsEmployeeLoginHovered(true)}
                            onMouseLeave={() => setIsEmployeeLoginHovered(false)}
                            onClick={e => {
                                e.preventDefault();
                                navigate('/login');
                            }}
                        >
                            Employee Login
                        </a>
                    </nav>

                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        style={styles.mobileButton}
                    >
                        {isMenuOpen ? <X style={{ height: '1.5rem', width: '1.5rem' }} /> :
                            <Menu style={{ height: '1.5rem', width: '1.5rem' }} />}
                    </button>
                </div>
            </div>

            <div style={styles.mobileMenu}>
                <div style={styles.mobileMenuContainer}>
                    {navItems.map((item) => (
                        <a
                            key={item.id}
                            href={`#${item.id}`}
                            style={styles.mobileLink}
                            onClick={(e) => {
                                e.preventDefault();
                                setIsMenuOpen(false);
                                scrollToSection(item.id);
                            }}
                        >
                            {item.name}
                        </a>
                    ))}

                    {/* Employee Login Button (Mobile) */}
                    <a
                        href="#employee-login"
                        style={styles.mobileEmployeeLogin}
                        onMouseEnter={() => setIsEmployeeLoginHovered(true)}
                        onMouseLeave={() => setIsEmployeeLoginHovered(false)}
                        onClick={e => {
                            e.preventDefault();
                            setIsMenuOpen(false);
                            // possible: scrollToSection('employee-login');
                        }}
                    >
                        Employee Login
                    </a>
                </div>
            </div>
        </header>
    );
};

export default Header;
