import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ProjectContext } from '../context/ProjectContext';

const ProjectForm = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        commodity: '',
        assignedEngineer: '',
        customer: '',
        location: '',
        startDate: '',
        endDate: '',
        projectPicture: null,
        picturePreview: ''
    });

    const [engineers, setEngineers] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [errors, setErrors] = useState({});
    const { addProject } = useContext(ProjectContext);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch engineers
                // const engineersRes = await axios.get('/api/team');
                const engineersRes = await axios.get('/api/team');
                setEngineers(engineersRes.data);

                // Fetch customers
                // const customersRes = await axios.get('/api/customerdetails');
                const customersRes = await axios.get('/api/customerdetails');
                setCustomers(customersRes.data);
            } catch (err) {
                console.error('❌ Error fetching data:', err);
            }
        };
        fetchData();
    }, []);

    const validate = () => {
        const newErrors = {};
        if (!formData.name) newErrors.name = 'Required';
        if (!formData.category) newErrors.category = 'Required';
        if (!formData.commodity) newErrors.commodity = 'Required';
        if (!formData.assignedEngineer) newErrors.assignedEngineer = 'Required';
        return newErrors;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors({ ...errors, [name]: '' });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({
                ...formData,
                projectPicture: file,
                picturePreview: URL.createObjectURL(file)
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('category', formData.category);
            formDataToSend.append('commodity', formData.commodity);
            formDataToSend.append('assignedEngineer', formData.assignedEngineer);
            formDataToSend.append('customer', formData.customer);
            formDataToSend.append('location', formData.location);
            formDataToSend.append('startDate', formData.startDate);
            formDataToSend.append('endDate', formData.endDate);
            if (formData.projectPicture) {
                formDataToSend.append('projectPicture', formData.projectPicture);
            }

            // const response = await axios.post('/api/projects', formDataToSend, {
            const response = await axios.post('/api/projects', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            onSuccess(response.data);
            onClose();
        } catch (error) {
            console.error('❌ Error creating project:', error);
            alert('Error creating project.');
        }
    };

    const styles = {
        overlay: {
            position: 'fixed',
            top: 0, left: 0,
            width: '100vw', height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            zIndex: 9999,
            overflowY: 'auto',
        },
        modal: {
            background: '#fff',
            borderRadius: '12px',
            width: '90%',
            maxWidth: '700px',
            padding: '30px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            marginTop: '70px',
            fontFamily: 'Poppins, sans-serif',
        },
        heading: {
            color: '#0ABAB5',
            marginBottom: '1.5rem',
            textAlign: 'center',
        },
        input: {
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #ccc',
            fontSize: '14px',
            marginTop: '5px',
            outlineColor: '#0ABAB5',
            transition: 'border-color 0.3s',
        },
        label: {
            fontWeight: '600',
            fontSize: '14px',
        },
        error: {
            color: 'red',
            fontSize: '12px',
            marginTop: '5px',
        },
        button: {
            border: 'none',
            padding: '12px 20px',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.3s, transform 0.2s',
        },
        cancel: {
            background: '#999',
            color: '#fff',
        },
        submit: {
            background: '#0ABAB5',
            color: '#fff',
        },
    };

    return (
        <div style={styles.overlay}>
            <div style={styles.modal}>
                <h2 style={styles.heading}>Add New Project</h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Project Name:</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Project Name"
                            style={styles.input}
                        />
                        {errors.name && <p style={styles.error}>{errors.name}</p>}
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Category:</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="">Select Category</option>
                            <option value="Appliances">Appliances</option>
                            <option value="Industrial">Industrial</option>
                            <option value="Automobile">Automobile</option>
                            <option value="Elevators">Elevators</option>
                        </select>
                        {errors.category && <p style={styles.error}>{errors.category}</p>}
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Commodity:</label>
                        <select
                            name="commodity"
                            value={formData.commodity}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="">Select Commodity</option>
                            <option value="Lighting">Lighting</option>
                            <option value="Sound">Sound</option>
                            <option value="PBS">PBS</option>
                            <option value="PCBA">PCBA</option>
                        </select>
                        {errors.commodity && <p style={styles.error}>{errors.commodity}</p>}
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Assign Engineer:</label>
                        <select
                            name="assignedEngineer"
                            value={formData.assignedEngineer}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="">Select Engineer</option>
                            {engineers.map((eng) => (
                                <option key={eng._id} value={eng._id}>
                                    {eng.name} - ({eng.department})
                                </option>
                            ))}
                        </select>
                        {errors.assignedEngineer && <p style={styles.error}>{errors.assignedEngineer}</p>}
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Customer:</label>
                        <select
                            name="customer"
                            value={formData.customer}
                            onChange={handleChange}
                            style={styles.input}
                        >
                            <option value="">Select Customer</option>
                            {customers.map((customer) => (
                                <option key={customer._id} value={customer._id}>
                                    {customer.name} - ({customer.customerId})
                                </option>
                            ))}
                        </select>
                        {errors.customer && <p style={styles.error}>{errors.customer}</p>}
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Location:</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="File path (e.g., C:\Users\...) or URL"
                            style={styles.input}
                        />
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Start Date:</label>
                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            style={styles.input}
                        />
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>End Date:</label>
                        <input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            style={styles.input}
                        />
                    </div>

                    <div style={{ marginBottom: '1.2rem' }}>
                        <label style={styles.label}>Project Picture:</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={styles.input}
                        />
                        {formData.picturePreview && (
                            <div style={{ marginTop: '10px' }}>
                                <img
                                    src={formData.picturePreview}
                                    alt="Preview"
                                    style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '8px' }}
                                />
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{ ...styles.button, ...styles.cancel }}
                            onMouseOver={(e) => e.target.style.background = '#777'}
                            onMouseOut={(e) => e.target.style.background = '#999'}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{ ...styles.button, ...styles.submit }}
                            onMouseOver={(e) => e.target.style.background = '#099e9a'}
                            onMouseOut={(e) => e.target.style.background = '#0ABAB5'}
                        >
                            Create Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectForm;