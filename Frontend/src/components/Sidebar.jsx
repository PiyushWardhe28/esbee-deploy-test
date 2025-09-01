// src/components/Sidebar.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const [showTeamDetails, setShowTeamDetails] = useState(false);
    const [engineers, setEngineers] = useState([]);
    const navigate = useNavigate();
    const { setToken } = useAuth();

    const handleAddEngineer = () => {
        const newEngineer = `Engineer ${engineers.length + 1}`;
        setEngineers([...engineers, newEngineer]);
    };

    const handleRemoveEngineer = () => {
        if (engineers.length > 0) {
            setEngineers(engineers.slice(0, -1));
        }
    };

    // Define styles for CFT Team link
    const cftMenuItemStyle = {
        ...menuItemStyle,
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                right: isOpen ? 0 : '-400px',
                width: '300px',
                height: '100%',
                backgroundColor: '#f9f9f9',
                boxShadow: '-2px 0 8px rgba(0,0,0,0.2)',
                transition: 'right 0.4s ease',
                zIndex: 2000,
                padding: '1rem',
                fontFamily: 'Segoe UI, sans-serif'
            }}
        >
            <button
                style={{
                    backgroundColor: '#0ABAB5',
                    color: 'white',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginBottom: '1rem',
                }}
                onClick={onClose}
            >
                Close
            </button>

            <h2 style={{ color: '#007755' }}>Settings</h2>

            <ul style={{ listStyleType: 'none', padding: 0 }}>
                <li style={menuItemStyle} onClick={() => alert("Update Profile clicked")}>
                    Update Profile
                </li>
                <li
                    style={menuItemStyle}
                    onClick={() => {
                        navigate('/project-running-review');
                        onClose();
                    }}
                >
                    Project Running Review
                </li>
                <li
                    style={menuItemStyle}
                    onClick={() => {
                        navigate('/tasks');
                        onClose();
                    }}
                >
                    User Activity
                </li>

                <li
                    style={menuItemStyle}
                    onClick={() => {
                        navigate('/project-follow-up');
                        onClose();
                    }}
                >
                    Project Follow-up
                </li>
                <li style={cftMenuItemStyle} onClick={() => {
                    navigate('/cft-team');
                    onClose();
                }}>
                    <span>CFT Team</span>
                </li>
                <li style={menuItemStyle} onClick={() => {
                    navigate('/customer-details');
                    onClose();
                }}>
                    Customer Details
                </li>
                <li style={menuItemStyle} onClick={() => {
                    navigate('/team-details');
                    onClose();
                }}>
                    Team Details
                </li>
                <li style={menuItemStyle} onClick={() => {
                    localStorage.removeItem('token');
                    setToken(null);
                    toast.success('Logged out successfully!', { position: 'top-center', autoClose: 1500 });
                    navigate('/login');
                    onClose();
                }}>
                    Log out
                </li>
            </ul>

            {showTeamDetails && (
                <div style={{ marginTop: '1rem' }}>
                    <h3 style={{ marginTop: 0, color: '#007755' }}>Manage Team</h3>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            onClick={handleAddEngineer}
                            style={buttonStyle}
                        >
                            + Add Engineer
                        </button>
                        {engineers.length > 0 && (
                            <button
                                onClick={handleRemoveEngineer}
                                style={{ ...buttonStyle, backgroundColor: '#e74c3c' }}
                            >
                                - Remove Engineer
                            </button>
                        )}
                    </div>
                    <ul style={{ marginTop: '1rem', paddingLeft: '1rem' }}>
                        {engineers.map((eng, idx) => (
                            <li key={idx}>{eng}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const menuItemStyle = {
    padding: '0.6rem 0',
    cursor: 'pointer',
    borderBottom: '1px solid #ddd',
    color: '#333',
    transition: 'color 0.3s ease',
    userSelect: 'none',
};

const buttonStyle = {
    backgroundColor: '#0ABAB5',
    color: 'white',
    border: 'none',
    padding: '6px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
};

export default Sidebar;