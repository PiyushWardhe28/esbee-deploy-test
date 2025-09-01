// src/pages/CFTDetails.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CFTDetails = () => {
    const [members, setMembers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    const [formData, setFormData] = useState({
        prefix: 'Mr.', // default value
        name: '',
        engineerId: '',
        department: '',
        mobile: '',
        email: '',
    });

    const fetchMembers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/cft-details');
            setMembers(res.data);
        } catch (err) {
            console.error('❌ Error fetching CFT team details:', err);
        }
    };

    useEffect(() => {
        fetchMembers();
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
            const memberData = {
                prefix: formData.prefix,
                name: formData.name,
                engineerId: formData.engineerId,
                department: formData.department,
                mobile: formData.mobile,
                email: formData.email
            };

            if (editingMemberId) {
                // Update existing member
                await axios.put(`http://localhost:5000/api/cft-details/${editingMemberId}`, memberData);
                setSuccessMessage(`Information for CFT member ${formData.name} has been updated successfully.`);
            } else {
                // Add new member
                await axios.post('http://localhost:5000/api/cft-details', memberData);
                setSuccessMessage(`CFT member ${formData.name} has been added successfully.`);
            }

            setShowForm(false);
            setEditingMemberId(null);
            setFormData({
                prefix: 'Mr.',
                name: '',
                engineerId: '',
                department: '',
                mobile: '',
                email: ''
            });
            fetchMembers();
            setTimeout(() => setSuccessMessage(''), 2000);
        } catch (err) {
            console.error('❌ Error saving CFT member:', err);
            if (err.response) {
                console.error('Server response:', err.response.data);
                setSuccessMessage(`Error: ${err.response.data.message || 'Failed to save member'}`);
            } else {
                setSuccessMessage('Error: Failed to save member');
            }
        }
    };

    const handleEdit = (member) => {
        setFormData({
            prefix: member.prefix,
            name: member.name,
            engineerId: member.engineerId,
            department: member.department,
            mobile: member.mobile,
            email: member.email,
        });
        setEditingMemberId(member._id);
        setShowForm(true);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to remove CFT member ${name}?`)) {
            try {
                await axios.delete(`http://localhost:5000/api/cft-details/${id}`);
                setSuccessMessage(`CFT member ${name} has been removed successfully.`);
                fetchMembers();
                setTimeout(() => setSuccessMessage(''), 2000);
            } catch (err) {
                console.error('❌ Error deleting CFT member:', err);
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
        "Cross-Functional"
    ].sort();

    return (
        <div style={pageStyle}>
            <h2 style={headingStyle}>CFT Team Details</h2>

            <button
                style={addButtonStyle}
                onClick={() => {
                    setFormData({ name: '', engineerId: '', department: '', mobile: '', email: '' });
                    setEditingMemberId(null);
                    setShowForm(true);
                }}
            >
                + Add CFT Member
            </button>

            {showForm && (
                <form style={formStyle} onSubmit={handleSubmit}>
                    <label style={labelStyle}>Prefix:
                        <select
                            name="prefix"
                            value={formData.prefix}
                            onChange={handleInputChange}
                            required
                            style={inputStyle}
                        >
                            <option value="Mr.">Mr.</option>
                            <option value="Mrs.">Mrs.</option>
                            <option value="Miss">Miss</option>
                        </select>
                    </label>
                    <label style={labelStyle}>Member Name:
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <label style={labelStyle}>Member ID:
                        <input type="text" name="engineerId" value={formData.engineerId} onChange={handleInputChange} required style={inputStyle} />
                    </label>
                    <label style={labelStyle}>Department:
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
                    <button type="submit" style={submitStyle}>{editingMemberId ? "Save Changes" : "Add Member"}</button>
                </form>
            )}

            <ul style={listStyle}>
                {members.length > 0 ? members.map(member => (
                    <li key={member._id} style={memberItemStyle}>
                        <strong>{member.prefix} {member.name}</strong> - {member.department} <br />
                        ID: {member.engineerId} <br />
                        Contact: {member.mobile}, {member.email}
                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                            <button style={{ ...buttonStyle, backgroundColor: '#007755' }} onClick={() => handleEdit(member)}>Edit</button>
                            <button style={{ ...buttonStyle, backgroundColor: '#e74c3c' }} onClick={() => handleDelete(member._id, member.name)}>Remove</button>
                        </div>
                    </li>
                )) : <p>No CFT members added yet.</p>}
            </ul>

            {successMessage && (
                <div style={successPopupStyle}>
                    {successMessage}
                </div>
            )}
        </div>
    );
};

// Styles (customize as needed)
const pageStyle = {
    padding: '4rem',
    fontFamily: 'Segoe UI, sans-serif',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    position: 'relative'
};

const headingStyle = {
    fontSize: '2rem',
    color: '#0ABAB5',
    marginBottom: '1.5rem'
};

const buttonStyle = {
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1rem'
};

const addButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#0ABAB5',
    marginBottom: '1.5rem'
};

const formStyle = {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    marginBottom: '2rem',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
};

const labelStyle = {
    display: 'block',
    marginBottom: '1rem',
    fontWeight: '500'
};

const inputStyle = {
    width: '100%',
    padding: '0.6rem',
    borderRadius: '6px',
    border: '1px solid #ddd',
    marginTop: '0.3rem',
    fontSize: '1rem'
};

const submitStyle = {
    ...buttonStyle,
    backgroundColor: '#0ABAB5',
    padding: '0.8rem 1.5rem',
    fontSize: '1rem',
    marginTop: '1rem'
};

const listStyle = {
    listStyle: 'none',
    padding: 0,
    display: 'grid',
    gap: '1rem'
};

const memberItemStyle = {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
};

const successPopupStyle = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: '#0ABAB5',
    color: 'white',
    padding: '15px 25px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    zIndex: 3000
};

export default CFTDetails;