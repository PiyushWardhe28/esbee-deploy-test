import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { setToken } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post('/api/auth/login', { username, password });
            sessionStorage.setItem('token', res.data.token);
            sessionStorage.setItem('userId', res.data.userId);
            setToken(res.data.token); // update app state
            toast.success('Login successful!', { position: 'top-center', autoClose: 1500 });
            setTimeout(() => navigate('/home'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
            toast.error(err.response?.data?.message || 'Login failed', { position: 'top-center', autoClose: 2000 });
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'url(ntw-bg.jpg)', // Replace with your image path
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            position: 'relative'
        }}>
            {/* Overlay for better readability */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.01)', // Semi-transparent overlay
                zIndex: 0
            }}></div>

            {/* Login form */}
            <div style={{
                width: 400,
                background: '#fff',
                borderRadius: 16,
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                overflow: 'hidden',
                position: 'relative',
                zIndex: 1
            }}>
                {/* Body section */}
                <div style={{
                    background: '#e8f5f5',
                    padding: '40px 32px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                }}>
                    <img src="/ESBEE-Logo-BR.png" alt="Logo" style={{ width: 80, marginBottom: 18 }} />
                    <h2 style={{ textAlign: 'center', marginBottom: 24, color: '#0ABAB5', fontWeight: 700, letterSpacing: 1 }}>Sign In</h2>

                    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                        {/* Email field */}
                        <div style={{ marginBottom: 24 }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                borderBottom: '2px solid #e0e0e0',
                                paddingBottom: 8,
                                marginBottom: 8,
                                transition: 'border-color 0.3s ease',
                                cursor: 'text'
                            }}
                                onMouseEnter={(e) => e.currentTarget.style.borderBottomColor = '#0ABAB5'}
                                onMouseLeave={(e) => e.currentTarget.style.borderBottomColor = '#e0e0e0'}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: 12, color: '#666' }}>
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Email ID"
                                    required
                                    style={{
                                        flex: 1,
                                        border: 'none',
                                        background: 'transparent',
                                        fontSize: 15,
                                        color: '#333',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Password field */}
                        <div style={{ marginBottom: 24 }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                borderBottom: '2px solid #e0e0e0',
                                paddingBottom: 8,
                                marginBottom: 8,
                                transition: 'border-color 0.3s ease',
                                cursor: 'text'
                            }}
                                onMouseEnter={(e) => e.currentTarget.style.borderBottomColor = '#0ABAB5'}
                                onMouseLeave={(e) => e.currentTarget.style.borderBottomColor = '#e0e0e0'}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: 12, color: '#666' }}>
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" />
                                    <circle cx="12" cy="16" r="1" stroke="currentColor" strokeWidth="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Password"
                                    required
                                    style={{
                                        flex: 1,
                                        border: 'none',
                                        background: 'transparent',
                                        fontSize: 15,
                                        color: '#333',
                                        outline: 'none',
                                        transition: 'all 0.3s ease'
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: 4,
                                        color: '#666',
                                        transition: 'color 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => e.target.style.color = '#0ABAB5'}
                                    onMouseLeave={(e) => e.target.style.color = '#666'}
                                >
                                    {showPassword ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                                        </svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Remember me and Forgot Password */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 32,
                            fontSize: 14,
                            color: '#666'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <input
                                    type="checkbox"
                                    id="remember"
                                    style={{ marginRight: 8 }}
                                />
                                <label htmlFor="remember">Remember me</label>
                            </div>
                            <a href="#" style={{ color: '#666', textDecoration: 'none', transition: 'color 0.3s ease' }}
                                onMouseEnter={(e) => e.target.style.color = '#0ABAB5'}
                                onMouseLeave={(e) => e.target.style.color = '#666'}>
                                Forgot Password?
                            </a>
                        </div>

                        {error && <div style={{ color: 'red', marginBottom: 16, textAlign: 'center', fontWeight: 500 }}>{error}</div>}

                        {/* Login button */}
                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '14px 0',
                                background: '#0ABAB5',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 8,
                                fontWeight: 700,
                                fontSize: 16,
                                letterSpacing: 1,
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 2px 8px rgba(10,186,181,0.2)'
                            }}
                            onMouseOver={(e) => {
                                e.target.style.background = '#099e9a';
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(10,186,181,0.3)';
                            }}
                            onMouseOut={(e) => {
                                e.target.style.background = '#0ABAB5';
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(10,186,181,0.2)';
                            }}
                        >
                            Login
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;