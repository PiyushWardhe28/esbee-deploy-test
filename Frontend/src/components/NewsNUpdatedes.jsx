import React, { useMemo } from 'react';
import { ExternalLink, Calendar, Award, MapPin } from 'lucide-react';

const NewsNUpdatedes = () => {
    const reports = useMemo(() => [
        {
            title: 'Glimpses of Elecrama 2025',
            type: 'Annual Report',
            date: 'Feb 28, 2025',
            time: '10:00 AM',
            location: ' Greater Noida, NCR, India',
            description: `As the curtains close on an incredible week, we look back with gratitude and pride. From our MD, Vijay sir's, vision to the dedication of every team member...`,
            featured: true,
            imageUrl: '/elecrama-img.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/16#'
        },
        {
            title: 'Hannover Messe 2024',
            type: 'Esbee Electrotech LLP',
            date: 'Apr 26 ,2024',
            time: '2:30 PM',
            location: 'Hannover, germany',
            description: `At Hannover Messe 2024, Esbee Electrotech LLP showcased its commitment to excellence and innovation, focusing on cutting-edge wireless solutions. Our wireless products, Air- Push Series, drew attention for their innovative design and functionality...`,
            featured: false,
            imageUrl: '/hannover-img.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/14'
        },
        {
            title: 'Esbee at Hannover Messe 2023',
            type: 'ESBEE ELECTROTECH LLP',
            date: 'Apr 18 ,2023',
            time: '11:45 AM',
            location: 'Hannover, germany',
            description: `Excellence is never an accident. It is always the result of a commitment to perform, intelligent planning, and focus on sustainability " Our team relentlessly worked on exhibiting exceptional possibilities at Hannover Messe 2023, a platform to showcase our innovative solutions...`,
            featured: false,
            imageUrl: '/hannover-img1.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/9'
        },
        {
            title: 'Grand success in Elecrama 2023',
            type: 'ELECRAMA',
            date: 'Feb 24 ,2023',
            time: '4:15 PM',
            location: 'Pune, India',
            description: `An exhibition to remember! Elecrama is a prime exhibition for Esbee and we love to exhibit all our offerings. From 18th to 22nd Feb our entire team interacted with customers, vendors, and suppliers for powering the future of energy...`,
            featured: true,
            imageUrl: '/elecrama-img1.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/8'
        },
        {
            title: 'Mr. Vijay Chordiya, our Designated Partner was invited as a panellist',
            type: 'Invitation',
            date: 'Aug 06 ,2022',
            time: '9:30 AM',
            location: 'PIBM, Pune',
            description: `Pune Institute of Business Management [PIBM], hosted its 5th season of CEO Charisma on Saturday, 6th August 2022 at PIBM's Pune campus...`,
            featured: false,
            imageUrl: '/pibm-img.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/6'
        },
        {
            title: 'Industrial visit of a marine engineering collage at Esbee',
            type: 'On-Campus',
            date: 'May 04 ,2022',
            time: '3:00 PM',
            location: 'ESBEE ELECTROTECH LLP, Pune',
            description: `We were pleased to host students of a marine engineering college for a comprehensive training. It was a detailed and interactive industrial visit. The students got an opportunity to interact with our key department heads...`,
            featured: false,
            imageUrl: '/visit-img.png',
            externalLink: 'https://www.esbee-electrotech.com/news-detail/5'
        }
    ], []);

    const handleExternalLinkClick = useMemo(() => (url) => {
        window.open(url, '_blank');
    }, []);

    const styles = useMemo(() => ({
        section: {
            padding: '5rem 0',
            backgroundColor: 'white'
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
            gap: '3rem',
            marginBottom: '4rem'
        },
        reportsSection: {
            // Empty object for clarity
        },
        reportsTitle: {
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '2rem'
        },
        reportsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.5rem'
        },
        newsCard: {
            borderRadius: '0.75rem',
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            transform: 'scale3d(1, 1, 1)',
            willChange: 'transform, box-shadow'
        },
        newsCardHover: {
            transform: 'scale3d(1.03, 1.03, 1.03)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        },
        imageContainer: {
            height: '200px',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative'
        },
        imageOverlay: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
            padding: '1rem',
            color: 'white'
        },
        cardTitle: {
            fontSize: '1.125rem',
            fontWeight: 600,
            marginBottom: '0.25rem'
        },
        featuredBadge: {
            padding: '0.25rem 0.5rem',
            backgroundColor: '#d1fae5',
            color: '#065f46',
            fontSize: '0.75rem',
            fontWeight: 500,
            borderRadius: '9999px'
        },
        cardContent: {
            padding: '1.5rem'
        },
        cardDescription: {
            color: '#4b5563',
            fontSize: '0.875rem',
            marginBottom: '1rem',
            minHeight: '60px'
        },
        metaInfo: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.75rem',
            color: '#6b7280',
            marginBottom: '0.5rem'
        },
        cardFooter: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        },
        cardType: {
            color: '#059669',
            fontWeight: 500,
            fontSize: '0.875rem'
        },
        viewButton: {
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            border: '1px solid #d1d5db',
            color: '#374151',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontWeight: 500,
            cursor: 'pointer',
            backgroundColor: 'transparent',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'background-color, border-color'
        },
        viewButtonHover: {
            backgroundColor: '#f3f4f6',
            borderColor: '#9ca3af'
        },
        stakeholderSection: {
            background: 'linear-gradient(to bottom right, #059669, #0f766e)',
            borderRadius: '0.75rem',
            padding: '2rem',
            color: 'white',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform'
        },
        stakeholderTitle: {
            fontSize: '1.25rem',
            fontWeight: 700,
            marginBottom: '1rem'
        },
        stakeholderDescription: {
            color: '#a7f3d0',
            marginBottom: '1.5rem'
        },
        feedbackButton: {
            backgroundColor: 'white',
            color: '#065f46',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            willChange: 'transform, box-shadow'
        },
        feedbackButtonHover: {
            transform: 'translate3d(0, -2px, 0)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
        }
    }), []);

    return (
        <section id="reports" style={styles.section}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2 style={styles.title}>
                        Corporate Updates
                    </h2>
                    <p style={styles.subtitle}>
                        Discover how ESBEE is driving innovation and shaping the future of electrical solutions.
                    </p>
                </div>

                <div style={styles.grid}>
                    {/* Reports Section */}
                    <div style={styles.reportsSection}>
                        <h3 style={styles.reportsTitle}>
                            Latest Reports
                        </h3>
                        <div style={styles.reportsGrid}>
                            {reports.map((report, index) => (
                                <div
                                    key={index}
                                    style={{
                                        ...styles.newsCard,
                                        backgroundColor: report.featured ? '#ecfdf5' : '#f9fafb'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = styles.newsCardHover.transform;
                                        e.currentTarget.style.boxShadow = styles.newsCardHover.boxShadow;
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = styles.newsCard.transform;
                                        e.currentTarget.style.boxShadow = styles.newsCard.boxShadow;
                                    }}
                                >
                                    <div style={{
                                        ...styles.imageContainer,
                                        backgroundImage: `url(${report.imageUrl})`
                                    }}>
                                        <div style={styles.imageOverlay}>
                                            <h4 style={styles.cardTitle}>
                                                {report.title}
                                            </h4>
                                            {report.featured && (
                                                <span style={styles.featuredBadge}>
                                                    Featured
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div style={styles.cardContent}>
                                        <p style={styles.cardDescription}>
                                            {report.description}
                                        </p>
                                        <div style={styles.metaInfo}>
                                            <Calendar style={{ height: '0.875rem', width: '0.875rem' }} />
                                            <span>{report.date} at {report.time}</span>
                                        </div>
                                        <div style={styles.metaInfo}>
                                            <MapPin style={{ height: '0.875rem', width: '0.875rem' }} />
                                            <span>{report.location}</span>
                                        </div>
                                        <div style={styles.cardFooter}>
                                            <span style={styles.cardType}>
                                                {report.type}
                                            </span>
                                            <button
                                                onClick={() => handleExternalLinkClick(report.externalLink)}
                                                style={styles.viewButton}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.backgroundColor = styles.viewButtonHover.backgroundColor;
                                                    e.currentTarget.style.borderColor = styles.viewButtonHover.borderColor;
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.backgroundColor = styles.viewButton.backgroundColor;
                                                    e.currentTarget.style.borderColor = styles.viewButton.borderColor;
                                                }}
                                            >
                                                <ExternalLink style={{ height: '1rem', width: '1rem' }} />
                                                <span>View Details</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Stakeholder Feedback Section */}
                    <div>
                        <div style={styles.stakeholderSection}>
                            <h4 style={styles.stakeholderTitle}>
                                Stakeholder Feedback
                            </h4>
                            <p style={styles.stakeholderDescription}>
                                We value transparency and welcome feedback from all stakeholders on our sustainability journey.
                            </p>
                            <button
                                onClick={() => window.open('https://forms.gle/s6frUH6D42Ne8EDU6', '_blank')}
                                style={styles.feedbackButton}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = styles.feedbackButtonHover.transform;
                                    e.currentTarget.style.boxShadow = styles.feedbackButtonHover.boxShadow;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = styles.feedbackButton.transform;
                                    e.currentTarget.style.boxShadow = styles.feedbackButton.boxShadow;
                                }}
                            >
                                Provide Feedback
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewsNUpdatedes;