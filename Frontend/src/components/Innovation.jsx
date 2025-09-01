import React from 'react';
import { Lightbulb, Cpu, Atom, Zap } from 'lucide-react';

const Innovation = () => {
    const innovations = [
        {
            icon: Lightbulb,
            title: 'Smart Energy Management',
            description: 'AI-powered systems that optimize energy consumption across facilities in real-time.',
            impact: '35% reduction in energy usage',
            category: 'Energy'
        },
        {
            icon: Cpu,
            title: 'Digital Twin Technology',
            description: 'Virtual replicas of our operations for predictive maintenance and efficiency optimization.',
            impact: '50% reduction in unplanned downtime',
            category: 'Operations'
        },
        {
            icon: Atom,
            title: 'Green Chemistry',
            description: 'Developing eco-friendly materials and processes that minimize environmental impact.',
            impact: '60% reduction in harmful chemicals',
            category: 'Materials'
        },
        {
            icon: Zap,
            title: 'Carbon Capture Tech',
            description: 'Innovative solutions for capturing and storing carbon emissions from industrial processes.',
            impact: '1M tons CO2 captured annually',
            category: 'Climate'
        }
    ];

    const sectionStyle = {
        paddingTop: '5rem',
        paddingBottom: '5rem',
        background: 'linear-gradient(to bottom right, rgb(15 23 42), rgb(30 41 59), rgb(6 78 59))',
        color: 'white'
    };

    const containerStyle = {
        maxWidth: '80rem',
        marginLeft: 'auto',
        marginRight: 'auto',
        paddingLeft: '1rem',
        paddingRight: '1rem'
    };

    const headerStyle = {
        textAlign: 'center',
        marginBottom: '4rem'
    };

    const titleStyle = {
        fontSize: '2.25rem',
        fontWeight: 700,
        marginBottom: '1.5rem'
    };

    const subtitleStyle = {
        fontSize: '1.25rem',
        color: 'rgb(209 213 219)',
        maxWidth: '48rem',
        marginLeft: 'auto',
        marginRight: 'auto'
    };

    const gridStyle = {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '2rem'
    };

    const cardStyle = {
        position: 'relative',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
        borderRadius: '1rem',
        padding: '2rem',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        transition: 'all 300ms'
    };

    const cardHoverStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.15)'
    };

    const cardContentStyle = {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '1.5rem'
    };

    const iconContainerStyle = {
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        padding: '1rem',
        borderRadius: '0.75rem',
        border: '1px solid rgba(52, 211, 153, 0.3)'
    };

    const iconStyle = {
        height: '2rem',
        width: '2rem',
        color: 'rgb(52 211 153)'
    };

    const cardTitleStyle = {
        fontSize: '1.25rem',
        fontWeight: 700,
        color: 'white',
        marginBottom: '0.75rem'
    };

    const categoryTagStyle = {
        paddingLeft: '0.75rem',
        paddingRight: '0.75rem',
        paddingTop: '0.25rem',
        paddingBottom: '0.25rem',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        border: '1px solid rgba(52, 211, 153, 0.3)',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 500,
        color: 'rgb(134 239 172)'
    };

    const descriptionStyle = {
        color: 'rgb(209 213 219)',
        marginBottom: '1rem',
        lineHeight: '1.625'
    };

    const impactStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
    };

    const impactBulletStyle = {
        width: '0.5rem',
        height: '0.5rem',
        backgroundColor: 'rgb(52 211 153)',
        borderRadius: '9999px'
    };

    const impactTextStyle = {
        fontSize: '0.875rem',
        fontWeight: 600,
        color: 'rgb(134 239 172)'
    };

    const cardGradientStyle = {
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, rgba(16, 185, 129, 0.05), transparent)',
        borderRadius: '1rem',
        opacity: 0,
        transition: 'opacity 300ms'
    };

    const cardGradientHoverStyle = {
        opacity: 1
    };

    const statsContainerStyle = {
        marginTop: '4rem',
        textAlign: 'center'
    };

    const statsCardStyle = {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
        borderRadius: '1rem',
        padding: '2rem',
        border: '1px solid rgba(255, 255, 255, 0.2)'
    };

    const statsTitleStyle = {
        fontSize: '1.5rem',
        fontWeight: 700,
        marginBottom: '1rem'
    };

    const statsGridStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
    };

    const statItemStyle = {
        textAlign: 'center'
    };

    const statValueStyle = {
        fontSize: '2.25rem',
        fontWeight: 700,
        color: 'rgb(52 211 153)',
        marginBottom: '0.5rem'
    };

    const statLabelStyle = {
        color: 'rgb(209 213 219)'
    };

    return (
        <section id="innovation" style={sectionStyle}>
            <div style={containerStyle}>
                <div style={headerStyle}>
                    <h2 style={titleStyle}>
                        Innovation for Impact
                    </h2>
                    <p style={subtitleStyle}>
                        Cutting-edge technologies and breakthrough solutions driving our sustainability transformation.
                    </p>
                </div>

                <div style={gridStyle}>
                    {innovations.map((innovation, index) => {
                        const IconComponent = innovation.icon;
                        return (
                            <div
                                key={index}
                                style={cardStyle}
                                onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardHoverStyle)}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = cardStyle.backgroundColor;
                                }}
                            >
                                <div style={cardContentStyle}>
                                    <div style={iconContainerStyle}>
                                        <IconComponent style={iconStyle} />
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                            <h3 style={cardTitleStyle}>
                                                {innovation.title}
                                            </h3>
                                            <span style={categoryTagStyle}>
                                                {innovation.category}
                                            </span>
                                        </div>

                                        <p style={descriptionStyle}>
                                            {innovation.description}
                                        </p>

                                        <div style={impactStyle}>
                                            <div style={impactBulletStyle}></div>
                                            <span style={impactTextStyle}>
                                                {innovation.impact}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    style={cardGradientStyle}
                                    onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardGradientHoverStyle)}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.opacity = cardGradientStyle.opacity;
                                    }}
                                ></div>
                            </div>
                        );
                    })}
                </div>

                <div style={statsContainerStyle}>
                    <div style={statsCardStyle}>
                        <h3 style={statsTitleStyle}>R&D Investment</h3>
                        <div style={statsGridStyle}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', '@media (min-width: 640px)': { flexDirection: 'row', gap: '3rem' } }}>
                                <div style={statItemStyle}>
                                    <div style={statValueStyle}>$250M</div>
                                    <div style={statLabelStyle}>Annual Investment</div>
                                </div>
                                <div style={statItemStyle}>
                                    <div style={statValueStyle}>150+</div>
                                    <div style={statLabelStyle}>Active Projects</div>
                                </div>
                                <div style={statItemStyle}>
                                    <div style={statValueStyle}>50+</div>
                                    <div style={statLabelStyle}>Patents Filed</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Innovation;