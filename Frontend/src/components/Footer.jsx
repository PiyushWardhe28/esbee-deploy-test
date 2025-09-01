import React, { useMemo, useCallback } from 'react';
import { Facebook, Twitter, Linkedin, Instagram, ArrowUp } from 'lucide-react';

const Footer = () => {
    const scrollToTop = useCallback(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const footerLinks = useMemo(() => ({
        'About': ['Our Story', 'Leadership', 'Careers', 'News'],
        'Sustainability': ['Our Approach', 'Climate Action', 'Circular Economy', 'Social Impact'],
        'Resources': ['Reports', 'Data Center', 'Case Studies', 'Blog'],
        'Connect': ['Contact Us', 'Partnerships', 'Media Kit', 'Investor Relations']
    }), []);

    const socialLinks = useMemo(() => [
        { icon: Facebook, href: '#', label: 'Facebook' },
        { icon: Twitter, href: '#', label: 'Twitter' },
        { icon: Linkedin, href: '#', label: 'LinkedIn' },
        { icon: Instagram, href: '#', label: 'Instagram' }
    ], []);

    const styles = useMemo(() => ({
        footer: {
            backgroundColor: '#111827',
            color: 'white',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
        },
        container: {
            maxWidth: '80rem',
            margin: '0 auto',
            padding: '4rem 1rem'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: '2fr repeat(4, 1fr)',
            gap: '2rem',
            alignItems: 'flex-start'
        },
        companyInfo: {
            minWidth: '300px'
        },
        companyLogo: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
        },
        logoImage: {
            height: '2.5rem',
            width: 'auto',
            filter: 'brightness(0) invert(1)'
        },
        companyName: {
            fontSize: '1.25rem',
            fontWeight: 700,
            letterSpacing: '-0.025em'
        },
        companyTagline: {
            color: '#34d399',
            fontSize: '0.875rem',
            fontWeight: 500
        },
        companyDescription: {
            color: '#d1d5db',
            marginBottom: '1.5rem',
            lineHeight: '1.625',
            fontSize: '1rem'
        },
        socialLinks: {
            display: 'flex',
            gap: '1rem'
        },
        socialIcon: {
            backgroundColor: '#1f2937',
            padding: '0.75rem',
            borderRadius: '9999px',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'pointer',
            willChange: 'background-color, transform'
        },
        socialIconHover: {
            backgroundColor: '#059669',
            transform: 'scale3d(1.1, 1.1, 1.1)'
        },
        socialIconSvg: {
            height: '1.25rem',
            width: '1.25rem',
            color: 'rgb(55 65 81)',
            transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), color 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform, color'
        },
        socialIconSvgHover: {
            color: 'white',
            transform: 'scale3d(1.2, 1.2, 1.2)'
        },
        footerLinksTitle: {
            fontSize: '1.125rem',
            fontWeight: 600,
            marginBottom: '1rem',
            letterSpacing: '-0.025em',
            transition: 'color 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'color'
        },
        footerLinksTitleHover: {
            color: 'rgb(55 65 81)'
        },
        footerLinksList: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            listStyle: 'none',
            padding: 0,
            margin: 0
        },
        footerLink: {
            color: '#d1d5db',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            textDecoration: 'none',
            cursor: 'pointer',
            willChange: 'color, padding-left'
        },
        footerLinkHover: {
            color: 'rgb(55 65 81)',
            paddingLeft: '4px'
        },
        newsletter: {
            marginTop: '3rem',
            paddingTop: '2rem',
            borderTop: '1px solid #374151'
        },
        newsletterCard: {
            backgroundColor: '#1f2937',
            borderRadius: '1rem',
            padding: '2rem',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform, box-shadow'
        },
        newsletterCardHover: {
            transform: 'translate3d(0, -2px, 0)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        },
        newsletterHeader: {
            textAlign: 'center',
            marginBottom: '1.5rem'
        },
        newsletterTitle: {
            fontSize: '1.5rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
            letterSpacing: '-0.025em'
        },
        newsletterDescription: {
            color: '#d1d5db',
            fontSize: '1rem'
        },
        newsletterForm: {
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '28rem',
            margin: '0 auto',
            gap: '1rem'
        },
        newsletterInput: {
            flex: 1,
            padding: '0.75rem 1rem',
            backgroundColor: '#374151',
            border: '1px solid #4b5563',
            borderRadius: '0.5rem',
            color: 'white',
            outline: 'none',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'border-color, box-shadow'
        },
        newsletterInputFocus: {
            borderColor: '#059669',
            boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.5)'
        },
        newsletterInputPlaceholder: {
            color: '#9ca3af'
        },
        newsletterButton: {
            backgroundColor: '#059669',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            border: 'none',
            cursor: 'pointer',
            color: 'white',
            willChange: 'background-color, transform'
        },
        newsletterButtonHover: {
            backgroundColor: '#047857',
            transform: 'translate3d(0, -1px, 0)'
        },
        footerBottom: {
            marginTop: '3rem',
            paddingTop: '2rem',
            borderTop: '1px solid #374151',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem'
        },
        footerLegal: {
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '1.5rem',
            fontSize: '0.875rem',
            color: '#9ca3af'
        },
        legalLinks: {
            display: 'flex',
            gap: '1.5rem'
        },
        legalLink: {
            color: '#9ca3af',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
            textDecoration: 'none',
            cursor: 'pointer',
            willChange: 'color'
        },
        legalLinkHover: {
            color: '#34d399',
            textDecoration: 'underline'
        },
        scrollTop: {
            backgroundColor: '#059669',
            padding: '0.75rem',
            borderRadius: '9999px',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            border: 'none',
            cursor: 'pointer',
            willChange: 'background-color, transform'
        },
        scrollTopHover: {
            backgroundColor: '#047857',
            transform: 'translate3d(0, -2px, 0)'
        },
        arrowUp: {
            height: '1.25rem',
            width: '1.25rem'
        }
    }), []);

    return (
        <footer style={styles.footer}>
            <style>
                {`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                @keyframes bounce {
                    0%, 100% { transform: translate3d(0, -25%, 0); }
                    50% { transform: translate3d(0, 0, 0); }
                }
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translate3d(0, 20px, 0); }
                    100% { opacity: 1; transform: translate3d(0, 0, 0); }
                }
                `}
            </style>

            <div style={styles.container}>
                <div style={styles.grid}>
                    {/* Company Info */}
                    <div style={{ ...styles.companyInfo, animation: 'fadeIn 0.5s ease-out' }}>
                        <div style={styles.companyLogo}>
                            <img
                                src="/ESBEE-Logo-BR.png"
                                alt="ESBEE Logo"
                                style={styles.logoImage}
                            />
                            <div>
                                <p style={styles.companyTagline}>ELECTROTECH LLP</p>
                            </div>
                        </div>
                        <p style={styles.companyDescription}>
                            Advancing the world through precision technologies that accelerate transformation, improve outcomes, and create a better future for all.
                        </p>
                        <div style={styles.socialLinks}>
                            {socialLinks.map((social, index) => {
                                const IconComponent = social.icon;
                                return (
                                    <a
                                        key={index}
                                        href={social.href}
                                        aria-label={social.label}
                                        style={styles.socialIcon}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = styles.socialIconHover.backgroundColor;
                                            e.currentTarget.style.transform = styles.socialIconHover.transform;
                                            e.currentTarget.querySelector('svg').style.color = styles.socialIconSvgHover.color;
                                            e.currentTarget.querySelector('svg').style.transform = styles.socialIconSvgHover.transform;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = styles.socialIcon.backgroundColor;
                                            e.currentTarget.style.transform = 'scale3d(1, 1, 1)';
                                            e.currentTarget.querySelector('svg').style.color = styles.socialIconSvg.color;
                                            e.currentTarget.querySelector('svg').style.transform = 'scale3d(1, 1, 1)';
                                        }}
                                    >
                                        <IconComponent style={styles.socialIconSvg} />
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Footer Links */}
                    {Object.entries(footerLinks).map(([category, links], index) => (
                        <div key={category} style={{ animation: 'fadeIn 0.5s ease-out', animationDelay: `${index * 0.1}s` }}>
                            <h4 
                                style={styles.footerLinksTitle}
                                onMouseEnter={(e) => e.currentTarget.style.color = styles.footerLinksTitleHover.color}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'white'}
                            >
                                {category}
                            </h4>
                            <ul style={styles.footerLinksList}>
                                {links.map((link) => (
                                    <li key={link}>
                                        <a
                                            href="#"
                                            style={styles.footerLink}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.color = styles.footerLinkHover.color;
                                                e.currentTarget.style.paddingLeft = styles.footerLinkHover.paddingLeft;
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.color = styles.footerLink.color;
                                                e.currentTarget.style.paddingLeft = '0';
                                            }}
                                        >
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Newsletter Signup */}
                <div style={{ ...styles.newsletter, animation: 'fadeIn 0.5s ease-out', animationDelay: '0.4s' }}>
                    <div 
                        style={styles.newsletterCard}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = styles.newsletterCardHover.transform;
                            e.currentTarget.style.boxShadow = styles.newsletterCardHover.boxShadow;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
                            e.currentTarget.style.boxShadow = styles.newsletterCard.boxShadow;
                        }}
                    >
                        <div style={styles.newsletterHeader}>
                            <h3 style={styles.newsletterTitle}>Stay Updated</h3>
                            <p style={styles.newsletterDescription}>
                                Subscribe to our sustainability newsletter for the latest updates and insights.
                            </p>
                        </div>
                        <div style={styles.newsletterForm}>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                style={styles.newsletterInput}
                                onFocus={(e) => {
                                    e.currentTarget.style.borderColor = styles.newsletterInputFocus.borderColor;
                                    e.currentTarget.style.boxShadow = styles.newsletterInputFocus.boxShadow;
                                }}
                                onBlur={(e) => {
                                    e.currentTarget.style.borderColor = '#4b5563';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            />
                            <button 
                                style={styles.newsletterButton}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = styles.newsletterButtonHover.backgroundColor;
                                    e.currentTarget.style.transform = styles.newsletterButtonHover.transform;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = styles.newsletterButton.backgroundColor;
                                    e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
                                }}
                            >
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div style={styles.footerBottom}>
                    <div style={styles.footerLegal}>
                        <p>&copy; 2025 ESBEE ELECTROTECH LLP. All rights reserved.</p>
                        <div style={styles.legalLinks}>
                            <a 
                                href="#" 
                                style={styles.legalLink}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.color = styles.legalLinkHover.color;
                                    e.currentTarget.style.textDecoration = styles.legalLinkHover.textDecoration;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.color = styles.legalLink.color;
                                    e.currentTarget.style.textDecoration = 'none';
                                }}
                            >
                                Privacy Policy
                            </a>
                            <a 
                                href="#" 
                                style={styles.legalLink}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.color = styles.legalLinkHover.color;
                                    e.currentTarget.style.textDecoration = styles.legalLinkHover.textDecoration;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.color = styles.legalLink.color;
                                    e.currentTarget.style.textDecoration = 'none';
                                }}
                            >
                                Terms of Service
                            </a>
                            <a 
                                href="#" 
                                style={styles.legalLink}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.color = styles.legalLinkHover.color;
                                    e.currentTarget.style.textDecoration = styles.legalLinkHover.textDecoration;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.color = styles.legalLink.color;
                                    e.currentTarget.style.textDecoration = 'none';
                                }}
                            >
                                Cookie Policy
                            </a>
                        </div>
                    </div>

                    <button
                        onClick={scrollToTop}
                        style={styles.scrollTop}
                        aria-label="Scroll to top"
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = styles.scrollTopHover.backgroundColor;
                            e.currentTarget.style.transform = styles.scrollTopHover.transform;
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = styles.scrollTop.backgroundColor;
                            e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
                        }}
                    >
                        <ArrowUp style={styles.arrowUp} />
                    </button>
                </div>
            </div>
        </footer>
    );
};

export default Footer;