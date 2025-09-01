import React, { useMemo } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact = () => {
    const contactInfo = useMemo(() => [
        {
            icon: Mail,
            title: 'Email Us',
            content: 'info@esbee-electrotech.com',
            description: 'General inquiries and get connected'
        },
        {
            icon: Phone,
            title: 'Call Us',
            content: '+91 20 46907300',
            description: 'ESBEE ELECTROTECH LLP landline'
        },
        {
            icon: MapPin,
            title: 'Plant 1',
            content: 'S-42/1, M.I.D.C Bhosari, Pune - 411026, Maharashtra, India',
            description: 'ESBEE ELECTROTECH LLP main office'
        },
        {
            icon: MapPin,
            title: 'Plant 2',
            content: 'J-159, M.I.D.C Bhosari, Pune - 411026, Maharashtra, India',
            description: 'ESBEE ELECTROTECH LLP Production Plant'
        },
        {
            icon: MapPin,
            title: 'Plant 3',
            content: 'C-29, M.I.D.C Ahmednagar - 414111, Maharashtra, India',
            description: 'ESBEE ELECTROTECH LLP Production Plant'
        }
    ], []);

    const styles = useMemo(() => ({
        section: {
            padding: '5rem 0',
            backgroundColor: '#f9fafb'
        },
        container: {
            maxWidth: '80rem',
            margin: '0 auto',
            padding: '0 1rem'
        },
        header: {
            textAlign: 'center',
            marginBottom: '4rem'
        },
        title: {
            fontSize: '2.25rem',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '1.5rem'
        },
        subtitle: {
            fontSize: '1.25rem',
            color: '#4b5563',
            maxWidth: '48rem',
            margin: '0 auto'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '3rem'
        },
        contactSection: {
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
        },
        contactTitle: {
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '1.5rem'
        },
        mapContainer: {
            width: '100%',
            height: '300px',
            marginBottom: '2rem',
            borderRadius: '0.5rem',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            willChange: 'transform'
        },
        contactGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem'
        },
        contactItem: {
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem'
        },
        iconContainer: {
            backgroundColor: '#d1fae5',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            willChange: 'transform'
        },
        icon: {
            height: '1.5rem',
            width: '1.5rem',
            color: '#059669'
        },
        contactContent: {
            flex: 1
        },
        contactHeading: {
            fontSize: '1.125rem',
            fontWeight: 600,
            color: '#111827',
            marginBottom: '0.25rem'
        },
        contactText: {
            color: '#059669',
            fontWeight: 500,
            marginBottom: '0.25rem'
        },
        contactDescription: {
            color: '#4b5563',
            fontSize: '0.875rem'
        },
        partnershipSection: {
            backgroundColor: '#059669',
            borderRadius: '1rem',
            padding: '2rem',
            color: 'white'
        },
        partnershipTitle: {
            fontSize: '1.25rem',
            fontWeight: 700,
            marginBottom: '1rem'
        },
        partnershipDescription: {
            color: '#a7f3d0',
            marginBottom: '1.5rem'
        },
        partnershipList: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            color: '#a7f3d0'
        }
    }), []);

    return (
        <section id="contact" style={styles.section}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2 style={styles.title}>
                        Get in Touch
                    </h2>
                    <p style={styles.subtitle}>
                        Have questions about our sustainability initiatives? Want to partner with us? We'd love to hear from you.
                    </p>
                </div>

                <div style={styles.grid}>
                    {/* Contact Information */}
                    <div style={styles.contactSection}>
                        <div>
                            <h3 style={styles.contactTitle}>
                                Contact Information
                            </h3>

                            {/* Optimized Google Map iframe */}
                            <div style={styles.mapContainer}>
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3485.4682331207555!2d73.83886607482134!3d18.62595488248821!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2b944a84e1bcf%3A0x138437cf37bdef2d!2sEsbee%20Electrotech%20LLP!5e1!3m2!1sen!2sin!4v1753694328448!5m2!1sen!2sin"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="ESBEE ELECTROTECH LLP Location"
                                ></iframe>
                            </div>

                            <div style={styles.contactGrid}>
                                {contactInfo.map((info, index) => {
                                    const IconComponent = info.icon;
                                    return (
                                        <div key={index} style={styles.contactItem}>
                                            <div style={styles.iconContainer}>
                                                <IconComponent style={styles.icon} />
                                            </div>
                                            <div style={styles.contactContent}>
                                                <h4 style={styles.contactHeading}>
                                                    {info.title}
                                                </h4>
                                                <p style={styles.contactText}>
                                                    {info.content}
                                                </p>
                                                <p style={styles.contactDescription}>
                                                    {info.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={styles.partnershipSection}>
                            <h3 style={styles.partnershipTitle}>
                                Partnership Opportunities
                            </h3>
                            <p style={styles.partnershipDescription}>
                                Interested in collaborating on sustainability initiatives? We're always looking for innovative partners to drive positive change.
                            </p>
                            <ul style={styles.partnershipList}>
                                <li>Research & Development Partnerships</li>
                                <li>Supply Chain Collaborations</li>
                                <li>Community Impact Programs</li>
                                <li>Technology Innovation Projects</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;