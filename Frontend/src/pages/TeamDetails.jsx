// src/pages/TeamDetails.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TeamDetails = () => {
    const [engineers, setEngineers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingEngineerId, setEditingEngineerId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        engineerId: '',
        department: '',
        mobile: '',
        email: '',
    });

    const fetchEngineers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/team');
            setEngineers(res.data);
        } catch (err) {
            console.error('❌ Error fetching team details:', err);
        }
    };

    useEffect(() => {
        fetchEngineers();
    }, []);

    const handleInputChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            let response;
            if (editingEngineerId) {
                response = await axios.put(`http://localhost:5000/api/team/${editingEngineerId}`, formData);
                setSuccessMessage(`Information for engineer ${formData.name} has been updated successfully.`);
            } else {
                response = await axios.post('http://localhost:5000/api/team', formData);
                setSuccessMessage(`Team detail for engineer ${formData.name} has been added successfully.`);
            }
            console.log("API Response:", response.data); // Debug
            setShowForm(false);
            setEditingEngineerId(null);
            setFormData({ name: '', engineerId: '', department: '', mobile: '', email: '' });
            await fetchEngineers(); // ✅ Force refresh
            setTimeout(() => setSuccessMessage(''), 2000);
        } catch (err) {
            console.error('❌ Error saving engineer:', err);
        }
    };

    const handleEdit = (engineer) => {
        setFormData({
            name: engineer.name,
            engineerId: engineer.engineerId, // ✅ Fixed typo (was `engineer.engineerId`)
            department: engineer.department,
            mobile: engineer.mobile,
            email: engineer.email,
        });
        setEditingEngineerId(engineer._id); // ✅ Correct (no typo here)
        setShowForm(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to remove engineer ${name}?`)) {
            try {
                await axios.delete(`http://localhost:5000/api/team/${id}`);
                setSuccessMessage(`Engineer ${name} has been removed successfully.`);
                fetchEngineers();
                setTimeout(() => setSuccessMessage(''), 2000);
            } catch (err) {
                console.error('❌ Error deleting engineer:', err);
            }
        }
    };

    const departments = [
        "Design",
        "Marketing",
        "Production",
        "Quality",
        "Reliability",
        "Sourcing",
        "Testing",
    ].sort();

    return (
        <div style={pageStyle}>
            <h2 style={headingStyle}>Team Details</h2>

            <button
                style={addButtonStyle}
                onClick={() => {
                    setFormData({ name: '', engineerId: '', department: '', mobile: '', email: '' });
                    setEditingEngineerId(null);
                    setShowForm(true);
                }}
            >
                + Add an Engineer
            </button>

            {showForm && (
                <form style={formStyle} onSubmit={handleSubmit}>
                    <label style={labelStyle}>Engineer Name:
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <label style={labelStyle}>Engineer ID:
                        <input type="text" name="engineerId" value={formData.engineerId} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <label style={labelStyle}>Engineer Department:
                        <select name="department" value={formData.department} onChange={handleInputChange} required style={inputStyle}>
                            <option value="">Select department</option>
                            {departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                        </select>
                    </label>
                    <label style={labelStyle}>Mobile Number:
                        <input type="text" name="mobile" value={formData.mobile} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <label style={labelStyle}>Email ID:
                        <input type="email" name="email" value={formData.email} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <button type="submit" style={submitStyle}>{editingEngineerId ? "Save Changes" : "Submit"}</button>
                </form>
            )}

            <ul style={listStyle}>
                {engineers.length > 0 ? engineers.map(e => (
                    <li key={e._id} style={engineerItemStyle}>
                        <strong>{e.name}</strong> - {e.department} <br />
                        ID: {e.engineerId} <br />
                        Contact: {e.mobile}, {e.email}
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                            <button style={{ ...buttonStyle, backgroundColor: '#007755' }} onClick={() => handleEdit(e)}>Edit Details</button>
                            <button style={{ ...buttonStyle, backgroundColor: '#e74c3c' }} onClick={() => handleDelete(e._id, e.name)}>- Remove</button>
                        </div>
                    </li>
                )) : <p>No engineers added yet.</p>}
            </ul>

            {/*  Success popup */}
            {successMessage && (
                <div style={successPopupStyle}>
                    {successMessage}
                </div>
            )}
        </div>
    );
};

const pageStyle = {
    padding: '4rem',
    fontFamily: 'Segoe UI, sans-serif',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    position: 'relative'
};

const headingStyle = { fontSize: '2rem', color: '#0ABAB5' };
const buttonStyle = {
    backgroundColor: '#0ABAB5',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1rem'
};
const addButtonStyle = { ...buttonStyle, marginBottom: '1rem' };
const formStyle = {
    backgroundColor: 'white',
    padding: '1rem',
    borderRadius: '10px',
    marginBottom: '2rem',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
    animation: 'fadeIn 0.5s'
};
const labelStyle = { display: 'block', marginBottom: '0.8rem' };
const inputStyle = { width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #ddd', marginTop: '0.3rem' };
const submitStyle = { ...buttonStyle, width: '20%', marginTop: '1rem' };
const listStyle = { listStyle: 'none', padding: 0 };
const engineerItemStyle = { backgroundColor: 'white', padding: '1rem', marginBottom: '1rem', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' };
const successPopupStyle = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: '#0ABAB5',
    color: 'white',
    padding: '15px 25px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    animation: 'fadePopup 0.5s',
    zIndex: 3000
};

export default TeamDetails;
