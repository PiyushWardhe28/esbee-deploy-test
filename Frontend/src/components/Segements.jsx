import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Leaf, Globe, Users, Target, ChevronLeft, ChevronRight } from 'lucide-react';

const Segments = () => {
    const initiatives = useMemo(() => [
        {
            icon: Leaf,
            title: 'Electrical Appliances',
            description: 'Delivering energy-efficient appliances that enhance modern living while reducing environmental impact through sustainable manufacturing and smart technology integration.',
            image: '/appli-seg-pic.jpg',
            achievements: ['45% energy efficiency improvement', 'Smart appliance integration', 'ISO 50001 energy management compliance']
        },
        {
            icon: Globe,
            title: 'Automotive Industry',
            description: 'Powering the future of mobility with reliable electrical components, designed for durability, safety, and support of electric vehicle transformation.',
            image: '/auto-seg-pic.jpg',
            achievements: ['95% product reliability rate', 'EV-ready component systems', 'Long-term OEM partnerships']
        },
        {
            icon: Users,
            title: 'Elevator Industry',
            description: 'Supplying precision-engineered electrical systems that ensure safety, energy savings, and seamless integration for vertical mobility solutions.',
            image: '/elevator-seg-pic.jpg',
            achievements: ['40% reduction in energy use', 'Fail-safe electrical systems', 'Integrated IoT diagnostics']
        },
        {
            icon: Target,
            title: 'Industrial Solutions',
            description: 'Driving industrial transformation with custom electrical solutions built for scalability, efficiency, and compliance with global sustainability goals.',
            image: '/industrial-seg-pic.jpg',
            achievements: ['60% operational efficiency gain', 'Modular & scalable systems', 'Green factory certifications']
        }
    ], []);

    const containerRef = useRef(null);
    const autoScrollRef = useRef(null);
    const tickingRef = useRef(false);
    const rafRef = useRef(null);

    const [centerIndex, setCenterIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    // Optimized scroll to card function
    const scrollToCard = useCallback((index, behavior = 'smooth') => {
        if (containerRef.current) {
            const container = containerRef.current;
            const cardWidth = container.children[0]?.clientWidth || 0;
            const gap = 24;
            const scrollPosition = index * (cardWidth + gap);

            container.scrollTo({
                left: scrollPosition,
                behavior
            });

            setCenterIndex(index);
        }
    }, []);

    // Optimized handlers with useCallback
    const handlePrev = useCallback(() => {
        setCenterIndex(prevIndex => {
            const newIndex = prevIndex - 1 < 0 ? initiatives.length - 1 : prevIndex - 1;
            scrollToCard(newIndex);
            return newIndex;
        });
    }, [initiatives.length, scrollToCard]);

    const handleNext = useCallback(() => {
        setCenterIndex(prevIndex => {
            const newIndex = (prevIndex + 1) % initiatives.length;
            scrollToCard(newIndex);
            return newIndex;
        });
    }, [initiatives.length, scrollToCard]);

    // Optimized scroll event handler with RAF
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const onScroll = () => {
            if (!tickingRef.current) {
                rafRef.current = window.requestAnimationFrame(() => {
                    const scrollLeft = container.scrollLeft;
                    const cardWidth = container.children[0]?.clientWidth || 0;
                    const gap = 24;
                    const newCenterIndex = Math.round(scrollLeft / (cardWidth + gap));
                    
                    setCenterIndex(prev => {
                        if (prev !== newCenterIndex) {
                            return newCenterIndex;
                        }
                        return prev;
                    });
                    tickingRef.current = false;
                });
                tickingRef.current = true;
            }
        };

        container.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            container.removeEventListener('scroll', onScroll);
            if (rafRef.current) {
                window.cancelAnimationFrame(rafRef.current);
            }
        };
    }, []);

    // Optimized auto-scroll with cleanup
    useEffect(() => {
        if (autoScrollRef.current) {
            clearInterval(autoScrollRef.current);
        }

        if (!isHovered) {
            autoScrollRef.current = setInterval(() => {
                handleNext();
            }, 3000); // Slightly slower for better UX
        }

        return () => {
            if (autoScrollRef.current) {
                clearInterval(autoScrollRef.current);
            }
        };
    }, [isHovered, handleNext]);

    // Memoized styles for better performance
    const styles = useMemo(() => ({
        section: {
            paddingTop: '5rem',
            paddingBottom: '5rem',
            backgroundColor: 'white',
            position: 'relative'
        },
        container: {
            maxWidth: '80rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            position: 'relative'
        },
        header: {
            textAlign: 'center',
            marginBottom: '4rem'
        },
        title: {
            fontSize: '2.25rem',
            fontWeight: 700,
            color: 'rgb(17 24 39)',
            marginBottom: '1rem'
        },
        subtitle: {
            fontSize: '1.25rem',
            color: 'rgb(75 85 99)',
            maxWidth: '48rem',
            marginLeft: 'auto',
            marginRight: 'auto',
            marginBottom: '0'
        },
        scrollContainer: {
            display: 'flex',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            gap: '1.5rem',
            padding: '1rem 0',
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch',
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
            scrollbarColor: 'transparent transparent',
            willChange: 'scroll-position'
        },
        card: (isCentered) => ({
            backgroundColor: 'white',
            borderRadius: '1.5rem',
            overflow: 'hidden',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            border: '1px solid rgb(243 244 246)',
            transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
            minWidth: 'calc(100% - 2rem)',
            scrollSnapAlign: 'center',
            transform: isCentered ? 'scale3d(1.05, 1.05, 1.05)' : 'scale3d(0.95, 0.95, 0.95)',
            opacity: isCentered ? 1 : 0.9,
            flex: '0 0 auto',
            width: '80%',
            maxWidth: '400px',
            margin: '0 0.5rem',
            willChange: 'transform, opacity'
        }),
        imageContainer: {
            position: 'relative',
            height: '25rem',
            overflow: 'hidden'
        },
        image: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            transition: 'transform 700ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform'
        },
        gradient: {
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent, transparent)'
        },
        iconContainer: {
            position: 'absolute',
            top: '1.5rem',
            left: '1.5rem',
            backgroundColor: 'rgb(5 150 105)',
            padding: '0.75rem',
            borderRadius: '9999px'
        },
        icon: {
            height: '1.5rem',
            width: '1.5rem',
            color: 'white'
        },
        content: {
            padding: '2rem'
        },
        cardTitle: {
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'rgb(17 24 39)',
            marginBottom: '0.5rem'
        },
        cardDescription: {
            color: 'rgb(75 85 99)',
            marginBottom: '1.5rem',
            lineHeight: '1.625'
        },
        achievementsTitle: {
            fontWeight: 600,
            color: 'rgb(17 24 39)',
            fontSize: '0.875rem',
            marginBottom: '0'
        },
        achievementsList: {
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
        },
        achievementItem: {
            display: 'flex',
            alignItems: 'center',
            fontSize: '0.875rem',
            color: 'rgb(75 85 99)'
        },
        bullet: {
            width: '0.5rem',
            height: '0.5rem',
            backgroundColor: 'rgb(16 185 129)',
            borderRadius: '9999px',
            marginRight: '0.75rem'
        },
        arrow: {
            position: 'absolute',
            top: '50%',
            transform: 'translate3d(0, -50%, 0)',
            backgroundColor: 'transparent',
            width: '3rem',
            height: '3rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            opacity: 0.7,
            zIndex: 10,
            border: 'none',
            outline: 'none',
            willChange: 'transform, opacity'
        },
        leftArrow: {
            left: '-3.5rem'
        },
        rightArrow: {
            right: '-3.5rem'
        }
    }), []);

    return (
        <section
            id="initiatives"
            style={styles.section}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Areas Of Impact</h2>
                    <p style={styles.subtitle}>
                        Comprehensive programs driving meaningful environmental and social impact across our global operations.
                    </p>
                </div>

                <div style={{ position: 'relative' }}>
                    <button
                        style={{ ...styles.arrow, ...styles.leftArrow }}
                        onClick={handlePrev}
                        aria-label="Previous card"
                        onMouseEnter={e => e.currentTarget.style.transform = 'translate3d(0, -50%, 0) scale3d(1.3, 1.3, 1.3)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translate3d(0, -50%, 0) scale3d(1, 1, 1)'}
                    >
                        <ChevronLeft size={32} color="rgb(5 150 105)" />
                    </button>

                    <div
                        style={styles.scrollContainer}
                        ref={containerRef}
                        className="scroll-container"
                    >
                        {initiatives.map((initiative, index) => {
                            const IconComponent = initiative.icon;
                            const isCentered = index === centerIndex;
                            return (
                                <div
                                    key={index}
                                    style={styles.card(isCentered)}
                                >
                                    <div style={styles.imageContainer}>
                                        <img
                                            src={initiative.image}
                                            alt={initiative.title}
                                            style={styles.image}
                                            loading="lazy"
                                        />
                                        <div style={styles.gradient}></div>
                                        <div style={styles.iconContainer}>
                                            <IconComponent style={styles.icon} />
                                        </div>
                                    </div>

                                    <div style={styles.content}>
                                        <h3 style={styles.cardTitle}>{initiative.title}</h3>
                                        <p style={styles.cardDescription}>{initiative.description}</p>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                            <h4 style={styles.achievementsTitle}>Key Achievements:</h4>
                                            <ul style={styles.achievementsList}>
                                                {initiative.achievements.map((achievement, i) => (
                                                    <li key={i} style={styles.achievementItem}>
                                                        <div style={styles.bullet}></div>
                                                        {achievement}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        style={{ ...styles.arrow, ...styles.rightArrow }}
                        onClick={handleNext}
                        aria-label="Next card"
                        onMouseEnter={e => e.currentTarget.style.transform = 'translate3d(0, -50%, 0) scale3d(1.3, 1.3, 1.3)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translate3d(0, -50%, 0) scale3d(1, 1, 1)'}
                    >
                        <ChevronRight size={32} color="rgb(5 150 105)" />
                    </button>
                </div>
            </div>
        </section>
    );
};

export default Segments;
