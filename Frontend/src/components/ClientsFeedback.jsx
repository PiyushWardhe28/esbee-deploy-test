import React, { useMemo } from 'react';
import { CheckCircle, Circle } from 'lucide-react';

const ClientsFeedback = () => {
    const testimonials = useMemo(() => [
        {
            color: 'emerald',
            items: [
                {
                    heading: 'WIRPOOL OF INDIA LIMITED',
                    content: <i>"We appreciate prompt response and support in GEBM RC/FC Lens supply. NPI-goods inventory level needs to be increased. Look forward to working with ESBEE as it has great work culture."</i>,
                    logo: '/whirlpool-logo.png'
                },
                {
                    heading: 'GODEREJ APPLIANCES',
                    content: <i>"Overall superb performance! Spot on delivery with expected quantity and minimum lead time. Meticulous in quality of parts, quick development and competitive pricing."</i>,
                    logo: '/godrej-logo.png'
                }
            ]
        },
        {
            color: 'blue',
            items: [
                {
                    heading: 'SCHINDLER INDIA PVT.LTD.',
                    content: <i>"In general response and product quality from ESBEE is the best , including new part development. For few components."</i>,
                    logo: '/schindler-logo.png'
                },
                {
                    heading: 'CHARTER CONTROLS',
                    content: <i>"Delivery time is satisfactory and quantity is satisfactory. Products quality, packing and aesthetics are at par. On a whole satisfied with delivery, quality parameters, service and support."</i>,
                    logo: '/charter-logo.png'
                },
                {
                    heading: 'GENERAL PUMP COMPANY',
                    content: <i>"We are indeed very happy with ESBEE products. UV stabilization of plastics is desirable."</i>,
                    logo: '/gp-logo.png'
                }
            ]
        },
        {
            color: 'purple',
            items: [
                {
                    heading: 'PUNE INSTITUTE OF BUSINESS MANAGEMENT',
                    content: <i>"Thank you so much for the opportunity to visit One of its kind ESBEE plant with state-of-the-art infrastructure and facilities and the entire ESBEE family. I express my deep gratidute on behalf of enitre PIBM family."</i>,
                    logo: '/pibm-logo.png'
                },
                {
                    heading: 'TOLANI MARITIME INSTITUTE',
                    content: <i>"Thanks to ESBEE for the extended hospitality and indeed it was a great learning experience for all of us. We are indebted to all the staff members for sparing their valuable time for our visit despite their busy schedule."</i>,
                    logo: '/tmi-logo.png'
                }
            ]
        }
    ], []);

    const getColorStyles = useMemo(() => (color) => {
        const colors = {
            emerald: {
                bg: { backgroundColor: 'rgb(236 253 245)' },
                border: { borderColor: 'rgb(167 243 208)', borderWidth: '2px' },
                text: { color: 'rgb(6 95 70)' },
                icon: { color: 'rgb(5 150 105)' },
                card: { transform: 'translate3d(0, -1rem, 0)' }
            },
            blue: {
                bg: { backgroundColor: 'rgb(239 246 255)' },
                border: { borderColor: 'rgb(191 219 254)', borderWidth: '2px' },
                text: { color: 'rgb(30 64 175)' },
                icon: { color: 'rgb(37 99 235)' },
                card: { transform: 'translate3d(0, 1rem, 0)' }
            },
            purple: {
                bg: { backgroundColor: 'rgb(245 243 255)' },
                border: { borderColor: 'rgb(216 180 254)', borderWidth: '2px' },
                text: { color: 'rgb(88 28 135)' },
                icon: { color: 'rgb(126 34 206)' },
                card: { transform: 'translate3d(0, -1rem, 0)' }
            }
        };
        return colors[color] || colors.emerald;
    }, []);

    const styles = useMemo(() => ({
        section: {
            paddingTop: '5rem',
            paddingBottom: '5rem',
            backgroundColor: 'rgb(249 250 251)'
        },
        container: {
            maxWidth: '80rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: '1rem',
            paddingRight: '1rem'
        },
        header: {
            textAlign: 'center',
            marginBottom: '4rem'
        },
        title: {
            fontSize: '2.25rem',
            fontWeight: 700,
            color: 'rgb(17 24 39)',
            marginBottom: '1.5rem'
        },
        subtitle: {
            fontSize: '1.25rem',
            color: 'rgb(75 85 99)',
            maxWidth: '48rem',
            marginLeft: 'auto',
            marginRight: 'auto'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            alignItems: 'start'
        },
        testimonialCard: {
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '1.5rem',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            marginBottom: '1.5rem',
            willChange: 'transform, box-shadow'
        },
        testimonialHeading: {
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'rgb(17 24 39)',
            marginBottom: '0.25rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
        },
        testimonialContent: {
            color: 'rgb(17 24 39)',
            fontWeight: 500,
            lineHeight: '1.375',
            marginBottom: '0.5rem'
        },
        logo: {
            height: '3.5rem',
            width: '4.95rem',
            objectFit: 'contain'
        }
    }), []);

    return (
        <section id="testimonials" style={styles.section}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2 style={styles.title}>
                        Hear What Our Partners Say!
                    </h2>
                    <p style={styles.subtitle}>
                        Dedicated to delivering impactful solutions that align with global sustainability and governance standards.
                    </p>
                </div>

                <div style={styles.grid}>
                    {testimonials.map((column, index) => {
                        const colorStyles = getColorStyles(column.color);
                        return (
                            <div
                                key={index}
                                style={{
                                    ...colorStyles.bg,
                                    ...colorStyles.border,
                                    ...colorStyles.card,
                                    borderRadius: '1.5rem',
                                    padding: '2rem',
                                    transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                                    willChange: 'transform'
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {column.items.map((testimonial, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                ...styles.testimonialCard,
                                                transform: i % 2 === 0 ? 'translate3d(0, -0.5rem, 0)' : 'translate3d(0, 0.5rem, 0)'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                                                {testimonial.logo ? (
                                                    <img
                                                        src={testimonial.logo}
                                                        alt={testimonial.heading}
                                                        style={styles.logo}
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <Circle style={{ height: '1.5rem', width: '1.5rem', color: 'rgb(156 163 175)' }} />
                                                )}
                                                <div style={{ flex: 1 }}>
                                                    {testimonial.heading && (
                                                        <p style={{ ...styles.testimonialHeading, ...colorStyles.text }}>
                                                            {testimonial.heading}
                                                        </p>
                                                    )}
                                                    <p style={styles.testimonialContent}>
                                                        {testimonial.content}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default ClientsFeedback;