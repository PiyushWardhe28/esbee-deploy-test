import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';

const Navbar = () => {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const navigate = useNavigate();

    const menuItems = ['Home', 'Project List', 'About', 'Settings'];

    const dropdownItems = [
        { label: 'Document Traceability', path: '/project-list' },
        { label: 'Main Project List', path: '/home' }, // Changed from 'Customer-wise'
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleNavigation = (item) => {
        if (item === 'Home') {
            navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (item === 'Settings') {
            setSidebarOpen(true);
        } else if (item === 'About') { // Explicitly handle "About"
            navigate('/about');
        } else if (item === 'Project List') {
            navigate('/home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            navigate(`/${item.toLowerCase()}`);
        }
    };

    const handleDropdownClick = (path) => {
        navigate(path);
        setIsDropdownOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('userId');
        navigate('/');
    };

    return (
        <>
            <nav
                style={{
                    position: 'fixed',
                    top: 0,
                    width: '100%',
                    zIndex: 1000,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem 2rem',
                    backdropFilter: isScrolled ? 'blur(10px)' : 'none',
                    backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.8)' : 'white',
                    boxShadow: isScrolled ? '0 2px 10px rgba(0, 0, 0, 0.1)' : 'none',
                    transition: 'all 0.3s ease',
                    fontFamily: 'Arial, sans-serif',
                }}
            >
                {/* Logo */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    flex: 1,
                }}>
                    <img
                        src="/logo.bmp"
                        alt="Logo"
                        style={{ height: '60px', marginRight: '8px' }}
                    />
                    <b style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#007755' }}>
                        ELECTROTECH LLP
                    </b>
                </div>

                {/* Menu */}
                <ul style={{
                    display: 'flex',
                    gap: '1.5rem',
                    listStyleType: 'none',
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    margin: '0 60px',
                    padding: 0,
                    flexShrink: 0,
                    position: 'relative',
                    alignItems: 'center',
                }}>
                    {menuItems.map((item, index) => (
                        <React.Fragment key={item}>
                            {item === 'Settings' ? (
                                <>
                                    <li
                                        onMouseEnter={() => setHoveredIndex(index)}
                                        onMouseLeave={() => setHoveredIndex(null)}
                                        onClick={() => handleNavigation(item)}
                                        style={{
                                            color: hoveredIndex === index ? '#007755' : '#0ABAB5',
                                            textDecoration: 'none',
                                            transition: 'all 0.3s ease',
                                            transform: hoveredIndex === index ? 'scale(1.1)' : 'scale(1)',
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                        }}
                                    >
                                        {item}
                                    </li>
                                </>
                            ) : item === 'Project List' ? (
                                <li
                                    key={item}
                                    style={{
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.3rem',
                                        color: hoveredIndex === index ? '#007755' : '#0ABAB5',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s ease',
                                        transform: hoveredIndex === index ? 'scale(1.1)' : 'scale(1)',
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                    onMouseEnter={() => setHoveredIndex(index)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                >
                                    {/* Project List Text and Arrow grouped */}
                                    <span
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                        onClick={() => setIsDropdownOpen(prev => !prev)}
                                    >
                                        {item}
                                        {isDropdownOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                                    </span>

                                    {/* Dropdown Menu */}
                                    {isDropdownOpen && (
                                        <ul
                                            style={{
                                                position: 'absolute',
                                                top: '2.5rem',
                                                left: 0,
                                                backgroundColor: 'white',
                                                boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
                                                borderRadius: '0.5rem',
                                                padding: '0.5rem 0',
                                                listStyle: 'none',
                                                zIndex: 999,
                                            }}
                                        >
                                            {dropdownItems.map((dItem) => (
                                                <li
                                                    key={dItem.label}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDropdownClick(dItem.path);
                                                    }}
                                                    style={{
                                                        padding: '0.5rem 1.5rem',
                                                        cursor: 'pointer',
                                                        whiteSpace: 'nowrap',
                                                        color: '#007755',
                                                        transition: 'background 0.2s',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.backgroundColor = '#f0f0f0';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.backgroundColor = 'transparent';
                                                    }}
                                                >
                                                    {dItem.label}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            ) : (
                                <li
                                    key={item}
                                    onMouseEnter={() => setHoveredIndex(index)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    onClick={() => handleNavigation(item)}
                                    style={{
                                        color: hoveredIndex === index ? '#007755' : '#0ABAB5',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s ease',
                                        transform: hoveredIndex === index ? 'scale(1.1)' : 'scale(1)',
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {item}
                                </li>
                            )}
                        </React.Fragment>
                    ))}
                </ul>
            </nav>

            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </>
    );
};

export default Navbar;
