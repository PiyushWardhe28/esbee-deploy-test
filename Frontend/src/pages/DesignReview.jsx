import { useParams } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const DesignReview = () => {
    const { activityId } = useParams();
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [showFilesModal, setShowFilesModal] = useState(false);
    const [teamMembers, setTeamMembers] = useState([]);
    const [activeButton, setActiveButton] = useState(null);
    const [customDepartment, setCustomDepartment] = useState('');

    // State for each review type
    const [tables, setTables] = useState({
        initial: [{ srNo: 1, personPresent: '', department: '', signature: null, signatureFile: '', customPersonPresent: '', customDepartment: '', isOtherSelected: false }],
        intermediate: [{ srNo: 1, personPresent: '', department: '', signature: null, signatureFile: '', customPersonPresent: '', customDepartment: '', isOtherSelected: false }],
        final: [{ srNo: 1, personPresent: '', department: '', signature: null, signatureFile: '', customPersonPresent: '', customDepartment: '', isOtherSelected: false }]
    });

    const [points, setPoints] = useState({
        initial: [''],
        intermediate: [''],
        final: ['']
    });

    const [conclusions, setConclusions] = useState({
        initial: '',
        intermediate: '',
        final: ''
    });

    const [submittedReviews, setSubmittedReviews] = useState({
        initial: null,
        intermediate: null,
        final: null
    });

    const departmentOptions = ['Marketing', 'Design', 'Purchase', 'Sourcing', 'Production', 'Other'];

    // for page style
    const pageStyle = {
        maxWidth: '95%',
        margin: '50px auto',
        padding: '30px',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
        fontFamily: 'Poppins, sans-serif'
    };

    // Handle signature upload
    const handleSignatureUpload = async (reviewType, index, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('activityId', activityId);

        try {
            setUploading(true);
            const res = await axios.post(
                'http://localhost:5000/api/design-review/upload-signature',
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            // Update the specific row with signature data
            const updatedTable = tables[reviewType].map((row, i) => {
                if (i === index) {
                    return {
                        ...row,
                        signature: res.data.signatureUrl,
                        signatureFile: res.data.filename
                    };
                }
                return row;
            });

            setTables({ ...tables, [reviewType]: updatedTable });
            alert('✅ Signature uploaded successfully!');
        } catch (err) {
            console.error('Signature upload failed!', err);
            alert('Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    // New function for general file uploads
    const handleGeneralFileUpload = async (e) => {
        if (e) e.preventDefault();
        if (!file) {
            alert('Please select a file first');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('activityId', activityId);

        try {
            setUploading(true);
            const res = await axios.post(
                'http://localhost:5000/api/design-review-files/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            // Refresh the uploaded files list
            try {
                const filesResponse = await axios.get(
                    `http://localhost:5000/api/design-review-files/${activityId}`
                );
                setUploadedFiles(filesResponse.data);
            } catch (fetchError) {
                console.error('Failed to refresh files list', fetchError);
                setUploadedFiles(prev => [...prev, {
                    _id: res.data._id,
                    filename: res.data.filename,
                    originalName: res.data.originalName,
                    path: res.data.path,
                    size: res.data.size,
                    mimetype: res.data.mimetype,
                    activityId: res.data.activityId,
                    uploadedAt: res.data.uploadedAt
                }]);
            }

            alert('✅ File uploaded successfully!');
            setFile(null);
        } catch (err) {
            console.error('File upload failed!', err);
            const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Upload failed. Please try again.';
            alert(`Upload failed: ${errorMessage}`);
        } finally {
            setUploading(false);
        }
    };

    // Files Modal Component
    const FilesModal = ({ files, onClose }) => {
        const handleView = async (fileId, filename) => {
            try {
                const response = await axios.get(
                    `http://localhost:5000/api/design-review-files/download/${fileId}`,
                    {
                        responseType: 'blob'
                    }
                );

                const fileExtension = filename.split('.').pop().toLowerCase();
                let fileType = 'application/octet-stream';

                const mimeTypes = {
                    'pdf': 'application/pdf',
                    'jpg': 'image/jpeg',
                    'jpeg': 'image/jpeg',
                    'png': 'image/png',
                    'gif': 'image/gif',
                    'bmp': 'image/bmp',
                    'txt': 'text/plain',
                    'html': 'text/html',
                    'htm': 'text/html',
                    'csv': 'text/csv',
                    'doc': 'application/msword',
                    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'xls': 'application/vnd.ms-excel',
                    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'ppt': 'application/vnd.ms-powerpoint',
                    'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
                };

                if (mimeTypes[fileExtension]) {
                    fileType = mimeTypes[fileExtension];
                } else if (response.headers['content-type']) {
                    fileType = response.headers['content-type'];
                }

                const blob = new Blob([response.data], { type: fileType });
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');

            } catch (err) {
                console.error('File opening failed!', err);
                const errorMessage = err.response?.data?.error || 'Failed to open file. Please try again.';
                alert(`Failed to open file: ${errorMessage}`);
            }
        };

        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 1000
            }}>
                <div style={{
                    backgroundColor: 'white',
                    padding: '20px',
                    borderRadius: '8px',
                    width: '80%',
                    maxWidth: '600px',
                    maxHeight: '80vh',
                    overflow: 'auto'
                }}>
                    <h3>Uploaded Design Review Files</h3>
                    {files.length === 0 ? (
                        <p>No files uploaded yet</p>
                    ) : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {files.map((file, index) => (
                                <li key={index} style={{
                                    padding: '12px',
                                    border: '1px solid #ddd',
                                    marginBottom: '10px',
                                    borderRadius: '4px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    backgroundColor: '#f9f9f9'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 'bold' }}>{file.originalName || file.filename}</div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>
                                            {file.size ? Math.round(file.size / 1024) + ' KB' : ''}
                                            {file.uploadedAt ? ' • ' + new Date(file.uploadedAt).toLocaleDateString() : ''}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleView(file._id, file.originalName || file.filename)}
                                        style={{
                                            backgroundColor: '#0ABAB5',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '14px'
                                        }}
                                    >
                                        View
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    <button
                        onClick={onClose}
                        style={{
                            marginTop: '20px',
                            backgroundColor: '#6c757d',
                            color: 'white',
                            border: 'none',
                            padding: '10px 20px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            width: '100%'
                        }}
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    };

    // Signature preview component
    const SignaturePreview = ({ signature }) => {
        if (!signature) {
            return <div style={{ fontSize: '12px', color: '#666' }}>No signature</div>;
        }

        return (
            <div style={{ marginTop: '5px' }}>
                <img
                    src={`http://localhost:5000${signature}`}
                    alt="Signature Preview"
                    style={{
                        maxWidth: '80px',
                        maxHeight: '40px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        objectFit: 'contain'
                    }}
                    onError={(e) => {
                        e.target.style.display = 'none';
                    }}
                />
            </div>
        );
    };

    // Fetch design review data
    const fetchDesignReview = async () => {
        if (!activityId) return;

        try {
            const response = await axios.get(`http://localhost:5000/api/design-review/activity/${activityId}`);
            const designReview = response.data;

            if (designReview) {
                ['initial', 'intermediate', 'final'].forEach(reviewType => {
                    if (designReview[reviewType]?.attendees) {
                        const updatedAttendees = designReview[reviewType].attendees.map((attendee, index) => ({
                            srNo: index + 1,
                            personPresent: attendee.personPresent || '',
                            department: attendee.department || '',
                            signature: attendee.signature || null,
                            signatureFile: attendee.signatureFile || '',
                            customPersonPresent: ''
                        }));

                        setTables(prev => ({
                            ...prev,
                            [reviewType]: updatedAttendees.length > 0 ? updatedAttendees : [{ srNo: 1, personPresent: '', department: '', signature: null, customPersonPresent: '' }]
                        }));

                        setPoints(prev => ({
                            ...prev,
                            [reviewType]: designReview[reviewType].reviewPoints || ['']
                        }));

                        setConclusions(prev => ({
                            ...prev,
                            [reviewType]: designReview[reviewType].conclusion || ''
                        }));
                    }
                });

                setSubmittedReviews({
                    initial: designReview.initial || null,
                    intermediate: designReview.intermediate || null,
                    final: designReview.final || null
                });
            }
        } catch (error) {
            console.error('Error fetching design review:', error);
        }
    };

    // Fetch project and initial data
    useEffect(() => {
        const fetchData = async () => {
            try {
                if (activityId) {
                    // Fetch activity to get project ID
                    const activityResponse = await axios.get(`http://localhost:5000/api/activities/${activityId}`);
                    const projectId = activityResponse.data.projectId;

                    if (projectId) {
                        const projectResponse = await axios.get(`http://localhost:5000/api/projects/${projectId}`);
                        setSelectedProject(projectResponse.data);
                    }

                    // Fetch team members
                    const teamResponse = await axios.get('http://localhost:5000/api/team');
                    setTeamMembers(teamResponse.data);

                    // Fetch design review data
                    await fetchDesignReview();

                    // Fetch uploaded files
                    try {
                        const filesResponse = await axios.get(
                            `http://localhost:5000/api/design-review-files/${activityId}`
                        );
                        setUploadedFiles(filesResponse.data);
                    } catch (err) {
                        console.error('Failed to fetch uploaded files', err);
                        setUploadedFiles([]);
                    }
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [activityId]);

    // Button click handler
    const handleButtonClick = (buttonType) => {
        setActiveButton(buttonType);
    };

    // Add a new row to the table
    const addRow = (reviewType) => {
        const currentTable = [...tables[reviewType]];
        const newRow = {
            srNo: currentTable.length + 1,
            personPresent: '',
            department: '',
            signature: null,
            signatureFile: '',
            customPersonPresent: '',
            customDepartment: '',
            isOtherSelected: false
        };
        setTables({
            ...tables,
            [reviewType]: [...currentTable, newRow]
        });
    };

    // Handle table cell changes
    const handleTableChange = (reviewType, index, field, value) => {
        const updatedTable = [...tables[reviewType]];

        if (field === 'personPresent') {
            // If selecting a team member (not "Other"), auto-fetch their department
            if (value !== 'Other') {
                const selectedMember = teamMembers.find(member => member.name === value);
                if (selectedMember) {
                    updatedTable[index].department = selectedMember.department;
                }
                updatedTable[index].isOtherSelected = false;
                updatedTable[index].customDepartment = ''; // Reset custom department
            } else {
                updatedTable[index].isOtherSelected = true;
                updatedTable[index].department = ''; // Reset department when selecting Other
                updatedTable[index].customDepartment = ''; // Reset custom department
            }
        }

        // Handle department selection
        if (field === 'department' && value === 'Other') {
            updatedTable[index].customDepartment = ''; // Reset when selecting "Other"
        }


        updatedTable[index][field] = value;
        setTables({
            ...tables,
            [reviewType]: updatedTable
        });
    };

    // Add a new review point
    const addPoint = (reviewType) => {
        setPoints({
            ...points,
            [reviewType]: [...points[reviewType], '']
        });
    };

    // Handle point changes
    const handlePointChange = (reviewType, index, value) => {
        const updatedPoints = [...points[reviewType]];
        updatedPoints[index] = value;
        setPoints({
            ...points,
            [reviewType]: updatedPoints
        });
    };

    // Handle conclusion changes
    const handleConclusionChange = (reviewType, value) => {
        setConclusions({
            ...conclusions,
            [reviewType]: value
        });
    };

    // Submit form data
    const handleSubmit = async (reviewType) => {
        try {
            const formData = {
                type: reviewType,
                projectId: selectedProject?._id,
                attendees: tables[reviewType].map(row => ({
                    personPresent: row.personPresent === 'Other' ? row.customPersonPresent : row.personPresent,
                    department: row.department === 'Other' ? row.customDepartment : row.department,
                    signature: row.signature,
                    signatureFile: row.signatureFile
                })),
                reviewPoints: points[reviewType].filter(point => point.trim() !== ''),
                conclusion: conclusions[reviewType],
                date: new Date()
            };

            const response = await axios.put(
                `http://localhost:5000/api/design-review/${activityId}`,
                formData
            );

            alert(`${reviewType.charAt(0).toUpperCase() + reviewType.slice(1)} review submitted successfully!`);

            // Refresh the submitted reviews
            await fetchDesignReview();

        } catch (error) {
            console.error('Submission error:', error);
            alert(`Error: ${error.response?.data?.error || error.message}`);
        }
    };

    // Button style function
    const buttonStyle = (type) => {
        return {
            backgroundColor: activeButton === type ? '#0ABAB5' : '#CCC',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '6px',
            marginRight: '-20px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            marginLeft: '40px'
        };
    };
    return (
        <>
            <Navbar />
            <div style={pageStyle}>
                <div>
                    <div style={{ paddingTop: 120, textAlign: 'center' }}>
                        {loading ? (
                            <div style={{ padding: '40px', color: '#007755' }}>
                                <div style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Loading projects...</div>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                    <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite' }}></div>
                                    <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }}></div>
                                    <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }}></div>
                                </div>
                            </div>
                        ) : !selectedProject ? (
                            <div style={{ padding: '40px', color: '#007755' }}>
                                <div style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Project not found</div>
                                <div style={{ color: '#6b7280' }}>Please select a valid project to view the design reviews.</div>
                            </div>
                        ) : (
                            <>
                                {/* Project Information Header */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '1.5rem',
                                    flexWrap: 'wrap',
                                    gap: '1rem',
                                    backgroundColor: '#fff',
                                    padding: '1.5rem',
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                                    maxWidth: '1400px',
                                    margin: '-6rem auto 1.5rem auto'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '2rem',
                                        alignItems: 'center',
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            minWidth: '150px',
                                        }}>
                                            <span style={{
                                                fontSize: '0.8rem',
                                                color: '#666',
                                                marginBottom: '0.2rem',
                                                fontWeight: '500',
                                            }}>Product Name</span>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: '600',
                                                color: '#333',
                                            }}>{selectedProject.name || 'Not specified'}</span>
                                        </div>

                                        {selectedProject.category && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: '150px',
                                            }}>
                                                <span style={{
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                    marginBottom: '0.2rem',
                                                    fontWeight: '500',
                                                }}>Product Category</span>
                                                <span style={{
                                                    fontSize: '1rem',
                                                    fontWeight: '600',
                                                    color: '#333',
                                                }}>{selectedProject.category}</span>
                                            </div>
                                        )}

                                        {selectedProject.commodity && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: '150px',
                                            }}>
                                                <span style={{
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                    marginBottom: '0.2rem',
                                                    fontWeight: '500',
                                                }}>Commodity</span>
                                                <span style={{
                                                    fontSize: '1rem',
                                                    fontWeight: '600',
                                                    color: '#333',
                                                }}>
                                                    {selectedProject.commodity}
                                                </span>
                                            </div>
                                        )}

                                        {selectedProject.customer && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: '150px',
                                            }}>
                                                <span style={{
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                    marginBottom: '0.2rem',
                                                    fontWeight: '500',
                                                }}>Customer</span>
                                                <span style={{
                                                    fontSize: '1rem',
                                                    fontWeight: '600',
                                                    color: '#333',
                                                }}>
                                                    {selectedProject.customer?.name || 'Not specified'}
                                                </span>
                                            </div>
                                        )}

                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            minWidth: '150px',
                                        }}>
                                            <span style={{
                                                fontSize: '0.8rem',
                                                color: '#666',
                                                marginBottom: '0.2rem',
                                                fontWeight: '500',
                                            }}>Assigned Engineer</span>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: '600',
                                                color: '#333',
                                            }}>
                                                {selectedProject.assignedEngineer?.name || 'Not assigned'}
                                            </span>
                                        </div>

                                        {selectedProject.startDate && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: '150px',
                                            }}>
                                                <span style={{
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                    marginBottom: '0.2rem',
                                                    fontWeight: '500',
                                                }}>Start Date</span>
                                                <span style={{
                                                    fontSize: '1rem',
                                                    fontWeight: '600',
                                                    color: '#333',
                                                }}>
                                                    {new Date(selectedProject.startDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        )}

                                        {selectedProject.endDate && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minWidth: '150px',
                                            }}>
                                                <span style={{
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                    marginBottom: '0.2rem',
                                                    fontWeight: '500',
                                                }}>End Date</span>
                                                <span style={{
                                                    fontSize: '1rem',
                                                    fontWeight: '600',
                                                    color: '#333',
                                                }}>
                                                    {new Date(selectedProject.endDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {selectedProject.projectPicture && (
                                        <img
                                            src={`http://localhost:5000${selectedProject.projectPicture}`}
                                            alt="Product Preview"
                                            style={{
                                                width: '80px',
                                                height: '80px',
                                                objectFit: 'contain',
                                                borderRadius: '6px',
                                                border: '1px solid #eee',
                                                backgroundColor: '#f5f5f5',
                                            }}
                                        />
                                    )}
                                </div>

                                {/* Title section */}
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    textAlign: 'center',
                                    color: '#0ABAB5',
                                    marginLeft: '40px',
                                    position: 'absolute',
                                    left: '50px',
                                    top: '230px'
                                }}>
                                    <h1>Design Review Page</h1>
                                </div>

                                {/* File attachment component */}
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-end',
                                    gap: '10px',
                                    padding: '1.5rem 0',
                                    marginRight: '125px',
                                    position: 'absolute',
                                    right: '50px',
                                    top: '200px',
                                    marginTop: '50px'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        justifyContent: 'flex-end',
                                        flexWrap: 'wrap'
                                    }}>
                                        <input
                                            type="file"
                                            onChange={(e) => setFile(e.target.files[0])}
                                            style={{ fontSize: '14px', maxWidth: '200px' }}
                                        />
                                        <button
                                            onClick={handleGeneralFileUpload}
                                            disabled={uploading || !file}
                                            style={{
                                                backgroundColor: '#0ABAB5',
                                                color: '#fff',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '6px',
                                                cursor: uploading ? 'not-allowed' : 'pointer',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            {uploading ? 'Uploading...' : 'Upload File'}
                                        </button>
                                        <button
                                            onClick={() => setShowFilesModal(true)}
                                            style={{
                                                backgroundColor: '#4CAF50',
                                                color: '#fff',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            View Uploads
                                        </button>
                                    </div>
                                </div>

                                {showFilesModal && (
                                    <FilesModal
                                        files={uploadedFiles}
                                        onClose={() => setShowFilesModal(false)}
                                    />
                                )}

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    marginLeft: '0px',
                                    marginTop: '120px'
                                }}>
                                    <button
                                        onClick={() => handleButtonClick('initial')}
                                        style={{
                                            ...buttonStyle('initial'),
                                            ':hover': {
                                                backgroundColor: activeButton === 'initial' ? '#0ABAB5' : '#b3b3b3',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                            }
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                                            e.currentTarget.style.backgroundColor = activeButton === 'initial' ? '#0ABAB5' : '#b3b3b3';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = '';
                                            e.currentTarget.style.boxShadow = '';
                                            e.currentTarget.style.backgroundColor = activeButton === 'initial' ? '#0ABAB5' : '#CCC';
                                        }}
                                    >
                                        Initial Review
                                    </button>
                                    <button
                                        onClick={() => handleButtonClick('intermediate')}
                                        style={{
                                            ...buttonStyle('intermediate'),
                                            ':hover': {
                                                backgroundColor: activeButton === 'intermediate' ? '#0ABAB5' : '#b3b3b3',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                            }
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                                            e.currentTarget.style.backgroundColor = activeButton === 'intermediate' ? '#0ABAB5' : '#b3b3b3';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = '';
                                            e.currentTarget.style.boxShadow = '';
                                            e.currentTarget.style.backgroundColor = activeButton === 'intermediate' ? '#0ABAB5' : '#CCC';
                                        }}
                                    >
                                        Intermediate Review
                                    </button>
                                    <button
                                        onClick={() => handleButtonClick('final')}
                                        style={{
                                            ...buttonStyle('final'),
                                            ':hover': {
                                                backgroundColor: activeButton === 'final' ? '#0ABAB5' : '#b3b3b3',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                            }
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                                            e.currentTarget.style.backgroundColor = activeButton === 'final' ? '#0ABAB5' : '#b3b3b3';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = '';
                                            e.currentTarget.style.boxShadow = '';
                                            e.currentTarget.style.backgroundColor = activeButton === 'final' ? '#0ABAB5' : '#CCC';
                                        }}
                                    >
                                        Final Review
                                    </button>
                                </div>

                                {/* Render the selected table */}
                                {activeButton && (
                                    <div style={{ margin: '20px 40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
                                        <h2 style={{ textAlign: 'left', color: '#333' }}>
                                            {activeButton.charAt(0).toUpperCase() + activeButton.slice(1)} Review
                                        </h2>

                                        {/* Attendees Table */}
                                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#0ABAB5', color: 'white' }}>
                                                    <th style={{ padding: '10px', textAlign: 'left' }}>Sr.No.</th>
                                                    <th style={{ padding: '10px', textAlign: 'left' }}>Person Present</th>
                                                    <th style={{ padding: '10px', textAlign: 'left' }}>Department</th>
                                                    <th style={{ padding: '10px', textAlign: 'left' }}>Signature</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {tables[activeButton].map((row, index) => (
                                                    <tr key={index} style={{ borderBottom: '1px solid #ddd' }}>
                                                        <td style={{ padding: '10px' }}>{row.srNo}</td>
                                                        <td style={{ padding: '10px' }}>
                                                            <select
                                                                value={row.personPresent}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    handleTableChange(activeButton, index, 'personPresent', value);
                                                                }}
                                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                            >
                                                                <option value="">Select Person</option>
                                                                {teamMembers.map((member, i) => (
                                                                    <option key={i} value={member.name}>{member.name}</option>
                                                                ))}
                                                                <option value="Other">Other</option>
                                                            </select>
                                                            {row.personPresent === 'Other' && (
                                                                <input
                                                                    type="text"
                                                                    value={row.customPersonPresent || ''}
                                                                    onChange={(e) => handleTableChange(activeButton, index, 'customPersonPresent', e.target.value)}
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '8px',
                                                                        border: '1px solid #ddd',
                                                                        borderRadius: '4px',
                                                                        marginTop: '5px'
                                                                    }}
                                                                    placeholder="Specify person name"
                                                                />
                                                            )}
                                                        </td>
                                                        <td style={{ padding: '10px' }}>
                                                            {/* <select
                                                                value={row.department}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    if (value === 'Other') {
                                                                        setCustomDepartment('');
                                                                    }
                                                                    handleTableChange(activeButton, index, 'department', value);
                                                                }}
                                                                style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                            >
                                                                <option value="">Select Department</option>
                                                                {departmentOptions.map((option, i) => (
                                                                    <option key={i} value={option}>{option}</option>
                                                                ))}
                                                            </select>
                                                            {row.department === 'Other' && (
                                                                <input
                                                                    type="text"
                                                                    value={customDepartment}
                                                                    onChange={(e) => {
                                                                        setCustomDepartment(e.target.value);
                                                                        handleTableChange(activeButton, index, 'department', e.target.value);
                                                                    }}
                                                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', marginTop: '5px' }}
                                                                    placeholder="Specify department"
                                                                />
                                                            )} */}
                                                            {row.isOtherSelected ? (
                                                                // Show dropdown only when "Other" is selected for person
                                                                <>
                                                                    <select
                                                                        value={row.department}
                                                                        onChange={(e) => handleTableChange(activeButton, index, 'department', e.target.value)}
                                                                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                                                    >
                                                                        <option value="">Select Department</option>
                                                                        {departmentOptions.map((option, i) => (
                                                                            <option key={i} value={option}>{option}</option>
                                                                        ))}
                                                                    </select>
                                                                    {row.department === 'Other' && (
                                                                        <input
                                                                            type="text"
                                                                            value={row.customDepartment || ''} // Use row-specific custom department
                                                                            onChange={(e) => handleTableChange(activeButton, index, 'customDepartment', e.target.value)}
                                                                            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', marginTop: '5px' }}
                                                                            placeholder="Specify department"
                                                                        />
                                                                    )}
                                                                </>
                                                            ) : (
                                                                // Show the auto-populated department as read-only text
                                                                <input
                                                                    type="text"
                                                                    value={row.department || 'Department will auto-populate'}
                                                                    readOnly
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '8px',
                                                                        border: '1px solid #ddd',
                                                                        borderRadius: '4px',
                                                                        backgroundColor: '#f5f5f5',
                                                                        color: '#666'
                                                                    }}
                                                                />
                                                            )}
                                                        </td>
                                                        <td style={{ padding: '10px' }}>
                                                            <input
                                                                type="file"
                                                                id={`signature-${activeButton}-${index}`}
                                                                onChange={(e) => {
                                                                    const selectedFile = e.target.files[0];
                                                                    if (selectedFile) {
                                                                        handleSignatureUpload(activeButton, index, selectedFile);
                                                                    }
                                                                }}
                                                                accept="image/*"
                                                                style={{ display: 'none' }}
                                                            />
                                                            <button
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    document.getElementById(`signature-${activeButton}-${index}`).click();
                                                                }}
                                                                style={{
                                                                    backgroundColor: '#0ABAB5',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    padding: '8px 12px',
                                                                    borderRadius: '4px',
                                                                    cursor: 'pointer',
                                                                    marginBottom: '5px'
                                                                }}
                                                            >
                                                                {row.signature ? 'Change File' : 'Upload Signature'}
                                                            </button>

                                                            {/* Signature Preview */}
                                                            {row.signature && (
                                                                <SignaturePreview signature={row.signature} />
                                                            )}

                                                            {/* Upload status */}
                                                            {uploading && (
                                                                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                                                    Uploading...
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        {/* Add Row Button */}
                                        <button
                                            onClick={() => addRow(activeButton)}
                                            style={{
                                                backgroundColor: '#0ABAB5',
                                                color: 'white',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                marginBottom: '20px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                marginLeft: '20px'
                                            }}
                                        >
                                            <span style={{ marginRight: '8px' }}>+</span> Add Row
                                        </button>

                                        {/* Points to be Reviewed */}
                                        <div style={{ marginBottom: '20px' }}>
                                            <h3 style={{ color: '#333', marginBottom: '10px', textAlign: 'left' }}>Points to be Reviewed:</h3>
                                            {points[activeButton].map((point, index) => (
                                                <div key={index} style={{ display: 'flex', marginBottom: '10px' }}>
                                                    <span style={{ marginRight: '10px' }}>{index + 1}.</span>
                                                    <input
                                                        type="text"
                                                        value={point}
                                                        onChange={(e) => handlePointChange(activeButton, index, e.target.value)}
                                                        style={{ width: '800px', padding: '8px', border: '2px solid #ddd', borderRadius: '4px' }}
                                                        placeholder="Enter review point"
                                                    />
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => addPoint(activeButton)}
                                                style={{
                                                    backgroundColor: '#0ABAB5',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '8px 16px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    marginTop: '10px',
                                                    display: 'flex',
                                                    justifyContent: 'flex-start',
                                                    marginLeft: '20px'
                                                }}
                                            >
                                                Add Point
                                            </button>
                                        </div>

                                        {/* Conclusion */}
                                        <div style={{ marginBottom: '20px' }}>
                                            <h3 style={{ color: '#333', marginBottom: '10px', textAlign: 'left' }}>Conclusion:</h3>
                                            <textarea
                                                value={conclusions[activeButton]}
                                                onChange={(e) => handleConclusionChange(activeButton, e.target.value)}
                                                style={{
                                                    width: '100%',
                                                    padding: '8px',
                                                    border: '2px solid #ddd',
                                                    borderRadius: '4px',
                                                    minHeight: '80px',
                                                    color: 'red'
                                                }}
                                                placeholder="Enter conclusion"
                                            />
                                        </div>
                                        <button
                                            onClick={() => handleSubmit(activeButton)}
                                            style={{
                                                backgroundColor: '#0ABAB5',
                                                color: 'white',
                                                border: 'none',
                                                padding: '10px 20px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '16px',
                                                display: 'block',
                                                margin: '0 auto'
                                            }}
                                        >
                                            Submit {activeButton.charAt(0).toUpperCase() + activeButton.slice(1)} Review
                                        </button>
                                    </div>
                                )}

                                {/* Display Submitted Reviews */}
                                <div style={{ margin: '40px', padding: '20px', borderTop: '2px solid #0ABAB5' }}>
                                    <h2 style={{ color: '#0ABAB5', textAlign: 'center', marginBottom: '30px' }}>Submitted Reviews</h2>

                                    {submittedReviews && submittedReviews.initial && (
                                        <div style={{ marginBottom: '30px' }}>
                                            <h3 style={{ color: '#0ABAB5', marginBottom: '15px', paddingBottom: '5px', borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                                                1. Initial Review
                                                {submittedReviews.initial.date ?
                                                    ` (${new Date(submittedReviews.initial.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                    submittedReviews.initial._id ?
                                                        ` (${new Date(parseInt(submittedReviews.initial._id.substring(0, 8), 16) * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                        ' (Date not available)'
                                                }
                                            </h3>

                                            {submittedReviews.initial.attendees && submittedReviews.initial.attendees.length > 0 ? (
                                                <div style={{ marginTop: '20px' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd', marginBottom: '20px' }}>
                                                        <thead>
                                                            <tr style={{ backgroundColor: '#f0f9ff' }}>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Sr. No.</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Person Present</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Department</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Signature</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {submittedReviews.initial.attendees.map((attendee, index) => (
                                                                <tr key={index}>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{index + 1}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.personPresent || attendee.name || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.department || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                                                        {attendee.signature ? (
                                                                            <SignaturePreview
                                                                                reviewId={submittedReviews._id}
                                                                                attendeeIndex={index}
                                                                                signature={attendee.signature}
                                                                            />
                                                                        ) : (
                                                                            'N/A'
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>

                                                    {submittedReviews.initial.reviewPoints && submittedReviews.initial.reviewPoints.length > 0 && (
                                                        <div style={{ marginBottom: '15px' }}>
                                                            <p style={{ textAlign: 'left', fontWeight: 'bold' }}>Points to be Reviewed:</p>
                                                            <ol style={{ textAlign: 'left', marginTop: '5px', paddingLeft: '20px' }}>
                                                                {submittedReviews.initial.reviewPoints.map((point, index) => (
                                                                    <li key={index}>{point}</li>
                                                                ))}
                                                            </ol>
                                                        </div>
                                                    )}

                                                    <p style={{ textAlign: 'left', color: 'red' }}><strong>Conclusion:</strong> {submittedReviews.initial.conclusion || 'No conclusion provided'}</p>
                                                </div>
                                            ) : (
                                                <p style={{ textAlign: 'left', color: '#666', fontStyle: 'italic' }}>
                                                    No review has been submitted for this phase.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {submittedReviews && submittedReviews.intermediate && (
                                        <div style={{ marginBottom: '30px' }}>
                                            <h3 style={{ color: '#0ABAB5', marginBottom: '15px', paddingBottom: '5px', borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                                                2. Intermediate Review
                                                {submittedReviews.intermediate.date ?
                                                    ` (${new Date(submittedReviews.intermediate.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                    submittedReviews.intermediate._id ?
                                                        ` (${new Date(parseInt(submittedReviews.intermediate._id.substring(0, 8), 16) * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                        ' (Date not available)'
                                                }
                                            </h3>

                                            {submittedReviews.intermediate.attendees && submittedReviews.intermediate.attendees.length > 0 ? (
                                                <div style={{ marginTop: '20px' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd', marginBottom: '20px' }}>
                                                        <thead>
                                                            <tr style={{ backgroundColor: '#f0f9ff' }}>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Sr. No.</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Person Present</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Department</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Signature</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {submittedReviews.intermediate.attendees.map((attendee, index) => (
                                                                <tr key={index}>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{index + 1}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.personPresent || attendee.name || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.department || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                                                        {attendee.signature ? (
                                                                            <SignaturePreview
                                                                                reviewId={submittedReviews._id}
                                                                                attendeeIndex={index}
                                                                                signature={attendee.signature}
                                                                            />
                                                                        ) : (
                                                                            'N/A'
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>

                                                    {submittedReviews.intermediate.reviewPoints && submittedReviews.intermediate.reviewPoints.length > 0 && (
                                                        <div style={{ marginBottom: '15px' }}>
                                                            <p style={{ textAlign: 'left', fontWeight: 'bold' }}>Points to be Reviewed:</p>
                                                            <ol style={{ textAlign: 'left', marginTop: '5px', paddingLeft: '20px' }}>
                                                                {submittedReviews.intermediate.reviewPoints.map((point, index) => (
                                                                    <li key={index}>{point}</li>
                                                                ))}
                                                            </ol>
                                                        </div>
                                                    )}

                                                    <p style={{ textAlign: 'left', color: 'red' }}><strong>Conclusion:</strong> {submittedReviews.intermediate.conclusion || 'No conclusion provided'}</p>
                                                </div>
                                            ) : (
                                                <p style={{ textAlign: 'left', color: ' #666', fontStyle: 'italic' }}>
                                                    No review has been submitted for this phase.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {submittedReviews && submittedReviews.final && (
                                        <div style={{ marginBottom: '30px' }}>
                                            <h3 style={{ color: '#0ABAB5', marginBottom: '15px', paddingBottom: '5px', borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                                                3. Final Review
                                                {submittedReviews.final.date ?
                                                    ` (${new Date(submittedReviews.final.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                    submittedReviews.final._id ?
                                                        ` (${new Date(parseInt(submittedReviews.final._id.substring(0, 8), 16) * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-')})` :
                                                        ' (Date not available)'
                                                }
                                            </h3>

                                            {submittedReviews.final.attendees && submittedReviews.final.attendees.length > 0 ? (
                                                <div style={{ marginTop: '20px' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd', marginBottom: '20px' }}>
                                                        <thead>
                                                            <tr style={{ backgroundColor: '#f0f9ff' }}>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Sr. No.</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Person Present</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Department</th>
                                                                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'center' }}>Signature</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {submittedReviews.final.attendees.map((attendee, index) => (
                                                                <tr key={index}>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{index + 1}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.personPresent || attendee.name || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{attendee.department || 'N/A'}</td>
                                                                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                                                        {attendee.signature ? (
                                                                            <SignaturePreview
                                                                                reviewId={submittedReviews._id}
                                                                                attendeeIndex={index}
                                                                                signature={attendee.signature}
                                                                            />
                                                                        ) : (
                                                                            'N/A'
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>

                                                    {submittedReviews.final.reviewPoints && submittedReviews.final.reviewPoints.length > 0 && (
                                                        <div style={{ marginBottom: '15px' }}>
                                                            <p style={{ textAlign: 'left', fontWeight: 'bold' }}>Points to be Reviewed:</p>
                                                            <ol style={{ textAlign: 'left', marginTop: '5px', paddingLeft: '20px' }}>
                                                                {submittedReviews.final.reviewPoints.map((point, index) => (
                                                                    <li key={index}>{point}</li>
                                                                ))}
                                                            </ol>
                                                        </div>
                                                    )}

                                                    <p style={{ textAlign: 'left', color: 'red' }}><strong>Conclusion:</strong> {submittedReviews.final.conclusion || 'No conclusion provided'}</p>
                                                </div>
                                            ) : (
                                                <p style={{ textAlign: 'left', color: '#666', fontStyle: 'italic' }}>
                                                    No review has been submitted for this phase.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {(!submittedReviews || (!submittedReviews.initial && !submittedReviews.intermediate && !submittedReviews.final)) && (
                                        <p style={{ textAlign: 'center', color: '#666', marginTop: '20px', fontStyle: 'italic' }}>
                                            No reviews submitted yet. Submit a review to see it here!
                                        </p>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                    <style>{`
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-10px); }
                    }
                `}</style>
                </div>
            </div>
        </>
    );
};

export default DesignReview;