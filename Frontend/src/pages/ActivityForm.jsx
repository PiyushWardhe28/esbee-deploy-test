import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

function SuccessModal({ activityName, formData, onClose }) {
    const navigate = useNavigate();

    const downloadPDF = () => {
        const doc = new jsPDF();
        doc.text(`Activity Submission Report`, 10, 10);
        doc.text(`Activity: ${activityName}`, 10, 20);
        Object.entries(formData).forEach(([key, value], index) => {
            doc.text(`${key}: ${value}`, 10, 30 + index * 10);
        });
        doc.save(`${activityName}_Report.pdf`);
    };

    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet([formData]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });
        const blob = new Blob([excelBuffer], {
            type: "application/octet-stream",
        });
        saveAs(blob, `${activityName}_Report.xlsx`);
    };

    const handleRedirect = () => {
        const userProjectId = prompt("Please enter your Project ID to view all activities:");
        if (userProjectId && userProjectId.trim()) {
            navigate(`/project/${userProjectId.trim()}/activities`);
        } else {
            alert("Project ID is required to continue!");
        }
    };

    const modalStyle = {
        backdrop: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
        },
        container: {
            backgroundColor: '#fff',
            padding: '30px',
            borderRadius: '15px',
            width: '100%',
            maxWidth: '500px',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        },
        button: {
            margin: '10px',
            padding: '10px 20px',
            fontSize: '14px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
        },
        closeBtn: {
            marginTop: '20px',
            fontSize: '13px',
            background: 'none',
            color: '#555',
            cursor: 'pointer',
            border: 'none',
        }
    };

    return (
        <div style={modalStyle.backdrop}>
            <div style={modalStyle.container}>
                <div>
                    <div style={{ fontSize: '40px', color: 'green' }}>✔️</div>
                    <h2 style={{ color: 'green' }}>Success!</h2>
                    <p>Form submitted successfully for <strong>{activityName}</strong>.</p>
                </div>
                <div>
                    <button onClick={downloadPDF} style={{ ...modalStyle.button, backgroundColor: '#ED3500', color: '#fff' }}>Download PDF</button>
                    <button onClick={downloadExcel} style={{ ...modalStyle.button, backgroundColor: '#06923E', color: '#fff' }}>Download Excel</button>
                </div>
                <div>
                    <button onClick={handleRedirect} style={{ ...modalStyle.button, backgroundColor: '#0ABAB5', color: '#fff' }}>Go to Activity Page</button>
                </div>
                <button onClick={onClose} style={modalStyle.closeBtn}>Close</button>
            </div>
        </div>
    );
}

const ActivityForm = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        projectName: '',
        startDate: '',
        endDate: '',
        productType: '',
        productCategory: '',
        application: '',
        proposedVolume: '',
        description: '',
        customerName: '',
        assignedEngineer: '',
    });

    const [engineers, setEngineers] = useState([]);
    const [errors, setErrors] = useState({});
    const [showSuccess, setShowSuccess] = useState(false);
    const [submittedData, setSubmittedData] = useState({});
    const [activityName, setActivityName] = useState("");

    useEffect(() => {
        const fetchEngineers = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/team');
                setEngineers(res.data);
            } catch (err) {
                console.error('❌ Error fetching engineers:', err);
            }
        };
        fetchEngineers();
    }, []);

    const isAlphanumeric = (value) => /^[a-zA-Z0-9\s\-\/]*$/.test(value);

    const validate = () => {
        const newErrors = {};
        Object.entries(formData).forEach(([key, value]) => {
            if (!value.trim()) {
                newErrors[key] = 'This field is required';
            } else if (!isAlphanumeric(value) && !['startDate', 'endDate', 'assignedEngineer'].includes(key)) {
                newErrors[key] = 'Only alphanumeric characters, space, hyphen, and slash are allowed';
            }
        });
        return newErrors;
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setErrors({
            ...errors,
            [e.target.name]: ''
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        const activityData = {
            name: formData.projectName,
            startDate: formData.startDate,
            endDate: formData.endDate,
            productType: formData.productType,
            productCategory: formData.productCategory,
            application: formData.application,
            proposedVolume: formData.proposedVolume,
            description: formData.description,
            customerName: formData.customerName,
            assignedEngineer: formData.assignedEngineer,
            projectId: projectId,
        };

        try {
            await axios.post(`http://localhost:5000/api/projects/${projectId}/activities`, activityData);
            setSubmittedData(formData);
            setActivityName(formData.projectName);
            setShowSuccess(true);
        } catch (error) {
            console.error('❌ Error submitting activity:', error);
            alert('Submission failed. See console for details.');
        }
    };

    const pageStyle = {
        page: {
            padding: '50px 20px',
            fontFamily: 'Arial, sans-serif',
            backgroundColor: '#ffffff',
            minHeight: '100vh',
        },
        heading: {
            textAlign: 'center',
            color: '#17a2b8',
            marginBottom: '30px',
            fontSize: '28px',
        },
        formContainer: {
            maxWidth: '700px',
            margin: '0 auto',
            padding: '30px',
            background: '#f9f9f9',
            borderRadius: '10px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
        label: {
            display: 'block',
            marginBottom: '6px',
            fontWeight: 'bold',
        },
        input: {
            width: '100%',
            padding: '10px',
            borderRadius: '5px',
            border: '1px solid #ccc',
            marginBottom: '10px',
        },
        select: {
            width: '100%',
            padding: '10px',
            borderRadius: '5px',
            border: '1px solid #ccc',
            marginBottom: '10px',
        },
        error: {
            color: 'red',
            fontSize: '12px',
            marginBottom: '10px',
        },
        submitBtn: {
            backgroundColor: '#17a2b8',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            cursor: 'pointer',
            marginTop: '20px',
        }
    };

    return (
        <div style={pageStyle.page}>
            <h2 style={pageStyle.heading}>Add a New Activity</h2>

            <form onSubmit={handleSubmit} style={pageStyle.formContainer} noValidate>
                {[['Activity Name', 'projectName'],
                ['Project Start Date', 'startDate', 'date'],
                ['Project End Date', 'endDate', 'date'],
                ['Product Application', 'application'],
                ['Product Proposed Volume (Qty)', 'proposedVolume', 'number'],
                ['Description', 'description'],
                ['Customer Name', 'customerName']
                ].map(([label, name, type = 'text']) => (
                    <div key={name}>
                        <label style={pageStyle.label}>{label}:</label>
                        <input
                            type={type}
                            name={name}
                            value={formData[name]}
                            onChange={handleChange}
                            style={pageStyle.input}
                        />
                        {errors[name] && <p style={pageStyle.error}>{errors[name]}</p>}
                    </div>
                ))}

                <div>
                    <label style={pageStyle.label}>Product Type:</label>
                    <select
                        name="productType"
                        value={formData.productType}
                        onChange={handleChange}
                        style={pageStyle.select}
                    >
                        <option value="">Select</option>
                        <option value="Industrial">Industrial</option>
                        <option value="Domestic">Domestic</option>
                        <option value="Other">Other</option>
                    </select>
                    {errors.productType && <p style={pageStyle.error}>{errors.productType}</p>}
                </div>

                <div>
                    <label style={pageStyle.label}>Product Segment:</label>
                    <select
                        name="productCategory"
                        value={formData.productCategory}
                        onChange={handleChange}
                        style={pageStyle.select}
                    >
                        <option value="">Select</option>
                        <option value="Appli">Appliances</option>
                        <option value="Auto">Automobile</option>
                        <option value="Switch">Switch & Gear</option>
                    </select>
                    {errors.productCategory && <p style={pageStyle.error}>{errors.productCategory}</p>}
                </div>

                <div>
                    <label style={pageStyle.label}>Assign Engineer:</label>
                    <select
                        name="assignedEngineer"
                        value={formData.assignedEngineer}
                        onChange={handleChange}
                        style={pageStyle.select}
                    >
                        <option value="">Select Engineer</option>
                        {engineers.map((eng) => (
                            <option key={eng._id} value={eng._id}>
                                {eng.name} - ({eng.department})
                            </option>
                        ))}
                    </select>
                    {errors.assignedEngineer && <p style={pageStyle.error}>{errors.assignedEngineer}</p>}
                </div>

                <button type="submit" style={pageStyle.submitBtn}>Submit Activity</button>
            </form>

            {showSuccess && (
                <SuccessModal
                    activityName={activityName}
                    formData={submittedData}
                    onClose={() => setShowSuccess(false)}
                />
            )}
        </div>
    );
};

export default ActivityForm;
