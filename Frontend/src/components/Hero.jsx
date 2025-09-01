import React, { useEffect, useRef, useMemo } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import Typed from 'typed.js';

const Hero = () => {
    const typedRef = useRef(null);

    // Memoize Typed.js options to prevent unnecessary re-creation
    const typedOptions = useMemo(() => ({
        strings: ['Innovation', 'Solution', ' Design'],
        typeSpeed: 80,
        backSpeed: 40,
        loop: true,
        showCursor: false,
        smartBackspace: true, // Only backspace what doesn't match
        fadeOut: false,
        fadeOutClass: 'typed-fade-out',
        fadeOutDelay: 500,
        autoInsertCss: false, // Prevent auto-insertion of CSS
    }), []);

    useEffect(() => {
        if (typedRef.current) {
            const typed = new Typed(typedRef.current, typedOptions);
            return () => {
                typed.destroy();
            };
        }
    }, [typedOptions]);

    return (
        <>
            {/* Optimized CSS with will-change and transform3d */}
            <style>{`
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translateY(20px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes bounce {
                    0%, 100% { transform: translate3d(0, 0, 0); }
                    50% { transform: translate3d(0, -10px, 0); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.6; }
                    50% { opacity: 1; }
                }

                .fade-in {
                    animation: fadeIn 0.8s ease-out forwards;
                    will-change: opacity, transform;
                }
                .scroll-indicator {
                    animation: bounce 2s infinite;
                    will-change: transform;
                    transform: translate3d(0, 0, 0);
                }
                .scroll-indicator-dot {
                    animation: pulse 2s infinite;
                    will-change: opacity;
                }
                .btn {
                    font-weight: 600;
                    border-radius: 0.5rem;
                    padding: 1rem 2rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    border: none;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    will-change: transform, box-shadow;
                    transform: translate3d(0, 0, 0);
                }
                .btn-explore {
                    background-color: #059669;
                    color: white;
                }
                .btn-explore:hover {
                    background-color: #047857;
                    box-shadow: 0 10px 20px -3px rgba(0, 0, 0, 0.2);
                    transform: translate3d(0, -2px, 0);
                }
                .btn-watch {
                    background-color: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(4px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: white;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .btn-watch:hover {
                    background-color: rgba(255, 255, 255, 0.2);
                    border-color: rgba(255, 255, 255, 0.3);
                    box-shadow: 0 10px 20px -3px rgba(0, 0, 0, 0.2);
                    transform: translate3d(0, -2px, 0);
                }
                .icon-arrow {
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    will-change: transform;
                }
                .btn-explore:hover .icon-arrow {
                    transform: translate3d(3px, 0, 0);
                }
                .icon-play {
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    will-change: transform;
                }
                .btn-watch:hover .icon-play {
                    transform: scale3d(1.1, 1.1, 1.1);
                }
                .hero-background {
                    position: absolute;
                    inset: 0;
                    z-index: 0;
                    background-image: url(/Hero-pic.png);
                    background-size: cover;
                    background-position: center;
                    background-repeat: no-repeat;
                    will-change: transform;
                    transform: translate3d(0, 0, 0);
                }
                .hero-overlay {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to right, rgba(0,0,0,0.7), rgba(0,0,0,0.5), rgba(5,150,105,0.4));
                }
                .hero-content {
                    position: relative;
                    z-index: 10;
                    max-width: 72rem;
                    margin: 0 auto;
                    padding: 0 1rem;
                    text-align: center;
                }
                .typed-text {
                    display: block;
                    background: linear-gradient(to right, #34d399, #6ee7b7);
                    -webkit-background-clip: text;
                    background-clip: text;
                    color: transparent;
                    min-height: 4rem;
                    will-change: transform;
                }
            `}</style>

            <section
                style={{
                    position: 'relative',
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                }}
            >
                {/* Optimized Background */}
                <div className="hero-background">
                    <div className="hero-overlay"></div>
                </div>

                {/* Optimized Content */}
                <div className="hero-content">
                    <div
                        className="fade-in"
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2rem',
                        }}
                    >
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '0.35rem 0.8rem',
                                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                borderRadius: '100px',
                                border: '1px solid rgba(52, 211, 153, 0.3)',
                                backdropFilter: 'blur(4px)',
                                margin: '0 auto',
                                marginTop: '5rem',
                            }}
                        >
                            <span
                                style={{
                                    color: '#a7f3d0',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    lineHeight: '1',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                Switch To Perfection
                            </span>
                        </div>

                        <h1
                            style={{
                                fontSize: '3rem',
                                lineHeight: 1,
                                fontWeight: 700,
                                color: 'white',
                            }}
                        >
                            Empowering Tomorrow
                            <p style={{ margin: '1.25rem 0', fontSize: '2.5rem' }}>
                                with
                            </p>
                            <span className="typed-text">
                                Sustainable{' '}
                                <span ref={typedRef} />
                            </span>
                        </h1>

                        <p
                            style={{
                                fontSize: '1.25rem',
                                color: '#e5e7eb',
                                maxWidth: '48rem',
                                margin: '0',
                                lineHeight: 1.75,
                            }}
                        >
                            We drive progress through cutting-edge electrical solutions, eco-conscious
                            practices, and a culture rooted in integrity, safety, and long-term partnerships
                        </p>

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.5rem',
                                justifyContent: 'center',
                                alignItems: 'center',
                                paddingTop: '2rem',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    gap: '3.5rem',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    paddingTop: '2rem',
                                }}
                            >
                                {/* Button 1 - Explore Our Impact */}
                                <button className="btn btn-explore" type="button">
                                    <span>Explore Our Impact</span>
                                    <ArrowRight className="icon-arrow" style={{ height: '1.25rem', width: '1.25rem' }} />
                                </button>

                                {/* Button 2 - Watch Our Story */}
                                <button className="btn btn-watch" type="button">
                                    <Play className="icon-play" style={{ height: '1.25rem', width: '1.25rem' }} />
                                    <span>Watch Our Story</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Optimized Scroll Indicator */}
                <div
                    className="scroll-indicator"
                    style={{
                        position: 'absolute',
                        bottom: '2rem',
                        left: '50%',
                        transform: 'translate3d(-50%, 0, 0)',
                        marginLeft: '-0.5rem',
                    }}
                >
                    <div
                        style={{
                            width: '1.5rem',
                            height: '2.5rem',
                            border: '2px solid rgba(255, 255, 255, 0.3)',
                            borderRadius: '9999px',
                            display: 'flex',
                            justifyContent: 'center',
                        }}
                    >
                        <div
                            className="scroll-indicator-dot"
                            style={{
                                width: '0.25rem',
                                height: '0.75rem',
                                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                                borderRadius: '9999px',
                                marginTop: '0.5rem',
                            }}
                        />
                    </div>
                </div>
            </section>
        </>
    );
};

export default Hero;
