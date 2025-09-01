// src/pages/ActivityDetailsPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import FreezeUnfreezeButtons from '../components/FreezeUnfreezeButtons';
import { FaEdit, FaTrash, FaCheck, FaFilePdf, FaFileAlt, FaGripVertical } from 'react-icons/fa';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DesignNDevPage = () => {
    // All useState and useEffect hooks
    const { activityId } = useParams();
    const [activity, setActivity] = useState(null);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [file, setFile] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [showFilesModal, setShowFilesModal] = useState(false);
    const [hoveredBtn, setHoveredBtn] = useState({});
    const [activitiesMap, setActivitiesMap] = useState({});
    const [loadingActivities, setLoadingActivities] = useState(false);
    const [tableRows, setTableRows] = useState([]);
    const [savedActivities, setSavedActivities] = useState([]);
    const [loadingSavedActivities, setLoadingSavedActivities] = useState(false);
    const [signatureUploads, setSignatureUploads] = useState({});
    const [inputFocus, setInputFocus] = useState({});
    const [inputHover, setInputHover] = useState({});
    // Add state for signature file info
    const [activitySignatures, setActivitySignatures] = useState({});
    const [uploadingAttachmentIdx, setUploadingAttachmentIdx] = useState(null);
    const [attachmentUploadStatus, setAttachmentUploadStatus] = useState({});
    const [editRowIdx, setEditRowIdx] = useState(null);
    const [editRowData, setEditRowData] = useState(null);
    const [showDeleteIdx, setShowDeleteIdx] = useState(null);
    const [deletingIdx, setDeletingIdx] = useState(null);
    const [savingOrder, setSavingOrder] = useState(false);

    // State for custom input fields
    const [customInputs, setCustomInputs] = useState({
        saved: {},
        new: {}
    });

    // Helper function to clear custom input state for a specific row
    const clearCustomInputState = (rowType, rowIdx) => {
        setCustomInputs(prev => ({
            ...prev,
            [rowType]: Object.keys(prev[rowType]).reduce((acc, key) => {
                if (!key.includes(`phase_${rowIdx}`) && !key.includes(`interface_${rowIdx}`)) {
                    acc[key] = prev[rowType][key];
                }
                return acc;
            }, {})
        }));
    };

    // All style objects
    const thStyle = {
        padding: '16px 18px',
        textAlign: 'center',
        borderBottom: '1px solid #ddd',
        verticalAlign: 'middle',
        fontSize: '1rem',
        whiteSpace: 'nowrap',
    };
    const tdStyle = {
        padding: '14px 16px',
        borderBottom: '1px solid #ddd',
        verticalAlign: 'middle',
        textAlign: 'center',
        fontSize: '1rem',
        maxWidth: 220,
        overflow: 'visible',
        whiteSpace: 'normal',
        wordBreak: 'break-word',
    };
    const pageStyle = {
        maxWidth: '95%',
        margin: '50px auto',
        padding: '30px',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
        fontFamily: 'Poppins, sans-serif',
    };
    const baseBtnStyle = {
        marginTop: '4px',
        background: '#0ABAB5',
        color: '#fff',
        border: 'none',
        borderRadius: '6px',
        padding: '7px 18px',
        fontWeight: 'bold',
        fontSize: '15px',
        boxShadow: '0 2px 8px rgba(10,186,181,0.08)',
        transition: 'background 0.2s, box-shadow 0.2s',
        outline: 'none',
    };
    const disabledBtnStyle = {
        ...baseBtnStyle,
        background: '#b2dfdb',
        color: '#eee',
        cursor: 'not-allowed',
    };
    const hoverBtnStyle = {
        ...baseBtnStyle,
        background: '#007755',
        boxShadow: '0 4px 16px rgba(0,123,85,0.12)',
    };
    const uploadedBtnStyle = {
        ...baseBtnStyle,
        background: '#4CAF50',
    };
    const successMsgStyle = {
        color: '#388e3c',
        fontSize: '13px',
        fontWeight: 500,
        marginTop: '2px',
        display: 'inline-block',
    };
    const errorMsgStyle = {
        color: '#d32f2f',
        fontSize: '13px',
        fontWeight: 500,
        marginTop: '2px',
        display: 'inline-block',
    };
    const baseInputStyle = {
        width: '100%',
        padding: '8px',
        borderRadius: '6px',
        border: '1.5px solid #b2dfdb',
        background: '#f8fafc',
        fontSize: '15px',
        color: '#222',
        outline: 'none',
        transition: 'border 0.2s, box-shadow 0.2s',
        boxSizing: 'border-box',
    };
    const focusInputStyle = {
        ...baseInputStyle,
        border: '2px solid #0ABAB5',
        boxShadow: '0 0 0 2px #b2dfdb',
        background: '#fff',
    };
    const hoverInputStyle = {
        ...baseInputStyle,
        border: '1.5px solid #007755',
        background: '#e0f7fa',
    };

    // Project header styles
    const headerContainerStyle = {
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
    };

    const projectInfoStyle = {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '2rem',
        alignItems: 'center',
    };

    const infoItemStyle = {
        display: 'flex',
        flexDirection: 'column',
        minWidth: '150px',
    };

    const infoLabelStyle = {
        fontSize: '0.8rem',
        color: '#666',
        marginBottom: '0.2rem',
        fontWeight: '500',
    };

    const infoValueStyle = {
        fontSize: '1rem',
        fontWeight: '600',
        color: '#333',
    };

    const projectImageStyle = {
        width: '80px',
        height: '80px',
        objectFit: 'contain',
        borderRadius: '6px',
        border: '1px solid #eee',
        backgroundColor: '#f5f5f5',
    };

    // All useEffect hooks
    // Move fetchSavedActivities definition here
    const fetchSavedActivities = async () => {
        if (!activity?.projectId) return;

        setLoadingSavedActivities(true);
        try {
            console.log('🔍 Fetching activities for projectId:', activity.projectId);
            const res = await axios.get(`http://localhost:5000/api/activities/designdevactivities?projectId=${activity.projectId}`);
            console.log('🔍 All saved activities for this project:', res.data);

            setSavedActivities(res.data);
        } catch (err) {
            console.error('❌ Error fetching saved activities:', err);
            setSavedActivities([]);
        } finally {
            setLoadingSavedActivities(false);
        }
    };

    useEffect(() => {
        if (activity?.projectId) {
            fetchSavedActivities();
        }
    }, [activity?.projectId]);

    useEffect(() => {
        const fetchActivityAndSpecs = async () => {
            try {
                // Fetch activity details from the old Activity model
                const activityResponse = await axios.get(`http://localhost:5000/api/activities/${activityId}`);
                setActivity(activityResponse.data);

                // Fetch project details
                if (activityResponse.data?.projectId) {
                    const projectResponse = await axios.get(`http://localhost:5000/api/projects/${activityResponse.data.projectId}`);
                    setProject(projectResponse.data);
                }

                // Fetch uploaded files from the old endpoint
                const filesResponse = await axios.get(`http://localhost:5000/api/marketing-input-files/${activityId}`);
                setUploadedFiles(filesResponse.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchActivityAndSpecs();
    }, [activityId]);

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('activityId', activityId);

        try {
            setUploading(true);
            const res = await axios.post(
                'http://localhost:5000/api/marketing-input-files/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            alert('✅ File uploaded successfully!');
            // Update the uploaded files list
            setUploadedFiles(prev => [...prev, res.data]);
            setFile(null);
        } catch (err) {
            console.error('File upload failed!', err);
            alert('Upload failed. Check console for errors!');
        } finally {
            setUploading(false);
        }
    };

    // Removed projects fetching since we only need current project activities

    useEffect(() => {
        // Fetch activities for the current project only
        const fetchActivities = async () => {
            if (!activity?.projectId) return;

            setLoadingActivities(true);
            try {
                const res = await axios.get(`http://localhost:5000/api/projects/${activity.projectId}/activities`);
                // Only get the Design and Development Plan activity
                const designDevActivity = res.data.find(act => act.name === 'Design and Development Plan');
                if (designDevActivity) {
                    setActivitiesMap({ [activity.projectId]: [designDevActivity] });
                } else {
                    setActivitiesMap({ [activity.projectId]: [] });
                }
            } catch (err) {
                console.error('Error fetching activities for current project:', err);
                setActivitiesMap({ [activity.projectId]: [] });
            } finally {
                setLoadingActivities(false);
            }
        };

        if (activity?.projectId) {
            fetchActivities();
        }
    }, [activity?.projectId]);

    // Initialize table rows with only unfilled activities when component loads
    useEffect(() => {
        console.log('🔍 useEffect triggered - savedActivities length:', savedActivities.length, 'tableRows length:', tableRows.length);
        console.log('🔍 Saved activities details:', savedActivities.map(act => ({ name: act.activityName || act.name, projectId: act.projectId })));

        // Always run this logic when savedActivities changes, regardless of tableRows length
        // This ensures it works correctly after page refresh
        if (savedActivities.length >= 0) {
            // Get the names of already saved activities
            const savedActivityNames = savedActivities.map(activity => activity.activityName || activity.name);

            console.log('🔍 Saved activity names:', savedActivityNames);
            console.log('🔍 Total saved activities:', savedActivities.length);

            // Show form fields only for activities that haven't been saved yet
            const unsavedActivities = activityOptions.filter(activity =>
                !savedActivityNames.includes(activity)
            );

            console.log('🔍 Unsaved activities:', unsavedActivities);

            if (unsavedActivities.length > 0) {
                console.log('✅ Showing form fields for unsaved activities:', unsavedActivities.length);
                const initialRows = unsavedActivities.map(activity => ({
                    activityDetail: activity,
                    phase: '',
                    interface: '',
                    targetDate: '',
                    finishDate: '',
                    finishRemark: '',
                    review1Date: '',
                    review1Remark: '',
                    review2Date: '',
                    review2Remark: '',
                    attachment: null,
                    attachmentPreview: null
                }));
                setTableRows(initialRows);
                console.log('✅ Set table rows for unsaved activities:', initialRows.length);
            } else {
                console.log('✅ All activities are saved - keeping tableRows empty');
                setTableRows([]);
            }
        }
    }, [savedActivities]);

    const activityOptions = [
        'Marketing Input',
        'Feasibility Study',
        'Discussion & Conclusion of Feasibility Study with CFT Team (Review -1 )',
        'Preparation of Design & Development Plan',
        'Project Concept Designing Mechanical (3D) / Electronics OR By considering Manufacturing Feasibility (Review - 2)',
        'DFMA',
        'Review of 3D concept with CFT and Manufacturing Team (Review - 3)',
        'Preparation of BOM for Costing',
        'Release for Prototyping Rev_00',
        'Verification of Proto Model with CFT Team Rev_00 ',
        'Release for Prototyping Rev_01 (if required based on Rev_00 observations)',
        'Verification of Proto Model with CFT Team Rev_01',
        'Customer Approval for Proto (If Applicable)',
        'Finalizing Product Specification',
        'Product Component & Coding',
        'Component & Product 2D Drawing',
        'Review and Release of Component Drawing and 3D data for Manufacturing OR PCB Data',
        'Mold/Tool/PCB/Jig Fixture/Wave Pallet/Stencile released data to supplier',
        'Mold Trial: T0',
        'Mold Trail: T1',
        'Finalizing CTQ Dimensions & Preparation of Acceptance Norms',
        'Samples Submission after Mold trails for Customer Approval (Rev_04)',
        'Updating of 2D Drawing (Rvision) as per Mold & Tool Trail (if Required)',
        'Preparation of Layout Inspection Report of Child Components',
        'Product Reliability based on T0',
        'Product Reliability based on T0 observations (if Required)',
        'Samples submission after mold trails for Customer Approval',
        'Preparation APQP Documents',
        'Preparation of Process Guidelines',
        'Purchase Order to supplier for the Pilot Batch',
        'Training of the People',
        'FPA',
        'Finish Product quality Checking as per acceptance Norms',
        'Product Certification',
    ];

    const handleAddRow = () => {
        setTableRows(prev => [
            ...prev,
            {
                activityDetail: '',
                phase: '',
                interface: '',
                targetDate: '',
                finishDate: '',
                finishRemark: '',
                review1Date: '',
                review1Remark: '',
                review2Date: '',
                review2Remark: '',
                attachment: null,
                attachmentPreview: null
            }
        ]);
    };

    const handleTableRowChange = (idx, field, value) => {
        setTableRows(prev => prev.map((row, i) => i === idx ? { ...row, [field]: value } : row));
    };

    // Helper to handle file selection
    const handleSignatureFileChange = (rowIdx, field, file) => {
        setTableRows(prev => prev.map((row, i) => i === rowIdx ? { ...row, [field]: file } : row));
        setSignatureUploads(prev => ({ ...prev, [`${rowIdx}-${field}`]: { status: '', url: '' } }));
    };

    // Helper to handle file upload
    const handleSignatureUpload = async (rowIdx, field, activityId) => {
        const file = tableRows[rowIdx][field];
        if (!file || !activityId) return;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('field', field === 'dateSign1File' ? 'signature1' : 'signature2');
        try {
            setSignatureUploads(prev => ({ ...prev, [`${rowIdx}-${field}`]: { status: 'uploading', url: '' } }));
            const res = await axios.post(`http://localhost:5000/api/activities/designdevactivities/${activityId}/upload-signature`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSignatureUploads(prev => ({ ...prev, [`${rowIdx}-${field}`]: { status: 'success', url: res.data.file[field === 'dateSign1File' ? 'signature1' : 'signature2'] } }));
        } catch (err) {
            setSignatureUploads(prev => ({ ...prev, [`${rowIdx}-${field}`]: { status: 'error', url: '' } }));
            if (err.response?.data?.frozen) {
                alert('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                console.error('Signature upload failed:', err.response?.data || err.message);
            }
        }
    };

    // Fetch signature files for all saved activities
    useEffect(() => {
        if (savedActivities.length === 0) return;
        const ids = savedActivities.map(a => a._id).join(',');
        axios.get(`http://localhost:5000/api/activities/designdevactivities/files?ids=${ids}`)
            .then(res => {
                // Map by activityId for quick lookup
                const map = {};
                res.data.forEach(fileDoc => {
                    map[fileDoc.activityId] = fileDoc;
                });
                setActivitySignatures(map);
            })
            .catch(() => setActivitySignatures({}));
    }, [savedActivities]);

    // Helper: reorder array
    const reorder = (list, startIndex, endIndex) => {
        const result = Array.from(list);
        const [removed] = result.splice(startIndex, 1);
        result.splice(endIndex, 0, removed);
        return result;
    };

    // Auto-save order to backend
    const saveOrder = async (newOrder) => {
        console.log('Sending IDs:', newOrder.map(a => a._id));
        setSavingOrder(true);
        try {
            // Send new order (array of IDs) to backend
            const response = await axios.put('http://localhost:5000/api/activities/designdevactivities/reorder', {
                orderedIds: newOrder.map(a => a._id),
            }, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 10000 // 10 second timeout
            });

            if (response.data.activities) {
                // Update with the server response to ensure consistency
                setSavedActivities(response.data.activities);
            }

            toast.success('Order saved successfully!');
        } catch (err) {
            console.error('Reorder error:', err.response?.data || err.message);
            toast.error(`Failed to save order: ${err.response?.data?.message || 'Server error'}`);

            // Revert to original order on error
            // fetchSavedActivities(); // This line is removed as per the edit hint
        } finally {
            setSavingOrder(false);
        }
    };

    // Handle drag end
    const onDragEnd = (result) => {
        if (!result.destination) return;
        if (result.destination.index === result.source.index) return;

        const newOrder = reorder(savedActivities, result.source.index, result.destination.index);
        setSavedActivities(newOrder);

        // Save order without blocking the UI
        saveOrder(newOrder);
    };

    // When adding a new activity, POST to the current project's endpoint
    const handleSaveActivities = async () => {
        try {
            // Save activities first
            const mappedRows = await Promise.all(tableRows.map(async (row, idx) => {
                let attachmentMeta = null;
                if (row.attachment) {
                    const formData = new FormData();
                    formData.append('file', row.attachment);
                    const res = await axios.post('http://localhost:5000/api/activities/designdevactivities/upload-attachment', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                    attachmentMeta = res.data.attachment;
                }
                return {
                    name: row.activityDetail, // <-- ensure 'name' is sent
                    activityName: row.activityDetail, // keep for UI compatibility
                    phase: row.phase,
                    interface: row.interface,
                    targetDate: row.targetDate,
                    finishDate: row.finishDate,
                    finishRemark: row.finishRemark,
                    review1Date: row.review1Date,
                    review1Remark: row.review1Remark,
                    review2Date: row.review2Date,
                    review2Remark: row.review2Remark,
                    attachment: attachmentMeta
                };
            }));
            // POST to Design & Development activities endpoint
            await axios.post('http://localhost:5000/api/activities/designdevactivities/bulk', { activities: mappedRows });
            setTableRows([]); // Clear form
            // Clear custom input state for new rows
            setCustomInputs(prev => ({
                ...prev,
                new: {}
            }));
            // Refresh saved list
            fetchSavedActivities();
        } catch (err) {
            alert('Error saving activities or signatures!');
        }
    };

    // Save individual activity
    const handleSaveIndividualActivity = async (idx) => {
        try {
            const row = tableRows[idx];
            if (!row.activityDetail) {
                alert('Please select an activity first!');
                return;
            }

            let attachmentMeta = null;
            if (row.attachment) {
                const formData = new FormData();
                formData.append('file', row.attachment);
                const res = await axios.post('http://localhost:5000/api/activities/designdevactivities/upload-attachment', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                attachmentMeta = res.data.attachment;
            }

            const activityData = {
                name: row.activityDetail,
                activityName: row.activityDetail,
                phase: row.phase,
                interface: row.interface,
                targetDate: row.targetDate,
                finishDate: row.finishDate,
                finishRemark: row.finishRemark,
                review1Date: row.review1Date,
                review1Remark: row.review1Remark,
                review2Date: row.review2Date,
                review2Remark: row.review2Remark,
                attachment: attachmentMeta,
                projectId: activity?.projectId,
                activityId: activity?._id,
                order: savedActivities.length + idx // Maintain position in the list
            };

            console.log('🔍 Saving individual activity:', activityData);
            const response = await axios.post('http://localhost:5000/api/activities/designdevactivities', activityData);
            console.log('✅ Activity saved successfully:', response.data);

            // Remove the saved row from tableRows and also remove any other rows with the same activityDetail
            setTableRows(prev => prev.filter((row, i) => {
                // Remove the current row being saved
                if (i === idx) return false;
                // Also remove any other rows with the same activityDetail to prevent duplicates
                if (row.activityDetail === activityData.name) return false;
                return true;
            }));

            // Clear custom input state for the saved row
            clearCustomInputState('new', idx);

            // Refresh saved activities
            await fetchSavedActivities();

            alert('✅ Activity saved successfully!');
        } catch (err) {
            console.error('❌ Error saving individual activity:', err);
            if (err.response?.data?.frozen) {
                alert('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                alert('❌ Failed to save activity: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    return (
        <div style={pageStyle}>
            {/* Project Information Header */}
            {project && (
                <div style={headerContainerStyle}>
                    <div style={projectInfoStyle}>
                        <div style={infoItemStyle}>
                            <span style={infoLabelStyle}>Product Name</span>
                            <span style={infoValueStyle}>{project.name || 'Not specified'}</span>
                        </div>

                        {project.category && (
                            <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>Product Category</span>
                                <span style={infoValueStyle}>{project.category}</span>
                            </div>
                        )}

                        {project.commodity && (
                            <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>Commodity</span>
                                <span style={infoValueStyle}>
                                    {project.commodity || 'Not specified'}
                                </span>
                            </div>
                        )}

                        {project.customer && (
                            <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>Customer</span>
                                <span style={infoValueStyle}>
                                    {project.customer?.name || 'Not specified'}
                                </span>
                            </div>
                        )}

                        <div style={infoItemStyle}>
                            <span style={infoLabelStyle}>Assigned Engineer</span>
                            <span style={infoValueStyle}>
                                {project.assignedEngineer?.name || 'Not assigned'}
                            </span>
                        </div>

                        {project.startDate && (
                            <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>Start Date</span>
                                <span style={infoValueStyle}>
                                    {new Date(project.startDate).toLocaleDateString()}
                                </span>
                            </div>
                        )}

                        {project.endDate && (
                            <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>End Date</span>
                                <span style={infoValueStyle}>
                                    {new Date(project.endDate).toLocaleDateString()}
                                </span>
                            </div>
                        )}
                    </div>

                    {project.projectPicture && (
                        <img
                            src={`http://localhost:5000${project.projectPicture}`}
                            alt="Product Preview"
                            style={projectImageStyle}
                        />
                    )}
                </div>
            )}

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
            }}>
                <h2 style={{ color: '#0ABAB5', margin: 0 }}>
                    Activity Details: {activity?.name || '(Unnamed)'}
                </h2>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <form
                        onSubmit={handleFileUpload}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                        encType="multipart/form-data"
                    >
                        <input
                            type="file"
                            onChange={(e) => setFile(e.target.files[0])}
                            style={{ fontSize: '14px' }}
                        />
                        <button
                            type="submit"
                            disabled={uploading || !file}
                            style={{
                                backgroundColor: '#0ABAB5',
                                color: '#fff',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                cursor: uploading ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {uploading ? 'Uploading...' : 'Upload File'}
                        </button>
                    </form>
                    <button
                        onClick={() => setShowFilesModal(true)}
                        style={{
                            backgroundColor: '#4CAF50',
                            color: '#fff',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer'
                        }}
                    >
                        View Uploads
                    </button>
                </div>
            </div>

            {/* Project List Table (copied from ProjectList.jsx) */}
            <div style={{ padding: '2rem 0', fontFamily: 'Arial' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#007755' }}>
                            All Activities
                        </h2>
                        <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '14px' }}>
                            Drag and drop activities to reorder them. The serial numbers will update automatically.
                            {savingOrder && <span style={{ color: '#0ABAB5', marginLeft: '8px' }}>⏳ Saving order...</span>}
                        </p>
                    </div>
                    <Link
                        to={activity?.projectId ? `/roadmap/${activity.projectId}` : "/roadmap"}
                        style={{
                            textDecoration: 'none',
                            color: '#007755',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            padding: '6px 18px',
                            borderRadius: '6px',
                            transition: 'all 0.2s',
                            cursor: 'pointer',
                            border: '1.5px solid #007755',
                            marginLeft: '1.5rem',
                            display: 'inline-block',
                        }}
                        onMouseEnter={e => {
                            e.target.style.backgroundColor = '#007755';
                            e.target.style.color = '#fff';
                            e.target.style.transform = 'scale(1.07)';
                        }}
                        onMouseLeave={e => {
                            e.target.style.backgroundColor = '';
                            e.target.style.color = '#007755';
                            e.target.style.transform = 'scale(1)';
                        }}
                    >
                        Go to roadmap
                    </Link>
                </div>
                <div style={{
                    width: '100%',
                    overflowX: 'auto',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    position: 'relative',
                }}>
                    <table style={{
                        width: '100%',
                        minWidth: '1200px',
                        borderCollapse: 'collapse',
                    }}>
                        <thead style={{
                            backgroundColor: '#007755',
                            color: 'white',
                            position: 'sticky',
                            top: 0,
                            zIndex: 10
                        }}>
                            <tr>
                                <th style={thStyle}>SR. NO</th>
                                <th style={thStyle}>ACTIVITY DETAILS</th>
                                <th style={thStyle}>PHASE</th>
                                <th style={thStyle}>INTER-FACE</th>
                                <th style={{ ...thStyle, whiteSpace: 'nowrap', textAlign: 'center', verticalAlign: 'middle' }}>TARGET DATE</th>
                                <th style={{ ...thStyle, whiteSpace: 'nowrap', textAlign: 'center', verticalAlign: 'middle' }}>FINISH DATE & REMARK</th>
                                <th style={{ ...thStyle, whiteSpace: 'nowrap', textAlign: 'center', verticalAlign: 'middle' }}>REVISION 1</th>
                                <th style={{ ...thStyle, whiteSpace: 'nowrap', textAlign: 'center', verticalAlign: 'middle' }}>REVISION 2</th>
                                <th style={{ ...thStyle, whiteSpace: 'nowrap', textAlign: 'center', verticalAlign: 'middle' }}>ATTACHMENT</th>
                            </tr>
                        </thead>
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable droppableId="activities-droppable">
                                {(provided, snapshot) => (
                                    <tbody
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        style={{
                                            background: snapshot.isDraggingOver ? '#e0f7fa' : undefined,
                                            transition: snapshot.isDraggingOver ? 'none' : 'background 0.2s',
                                            minHeight: snapshot.isDraggingOver ? '200px' : 'auto',
                                        }}
                                    >
                                        {savedActivities.map((row, idx) => (
                                            <Draggable key={row._id || idx} draggableId={row._id || String(idx)} index={idx}>
                                                {(provided, snapshot) => (
                                                    <tr
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        style={{
                                                            ...provided.draggableProps.style,
                                                            backgroundColor: snapshot.isDragging ? '#b2dfdb' : (idx % 2 === 0 ? '#f9f9f9' : 'white'),
                                                            transition: snapshot.isDragging ? 'none' : 'background 0.2s',
                                                            cursor: snapshot.isDragging ? 'grabbing' : 'default',
                                                            transform: snapshot.isDragging ? 'rotate(1deg)' : 'none',
                                                            boxShadow: snapshot.isDragging ? '0 8px 25px rgba(0,0,0,0.15)' : 'none',
                                                            zIndex: snapshot.isDragging ? 1000 : 'auto',
                                                        }}
                                                    >
                                                        <td style={tdStyle}>
                                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                                <div
                                                                    {...provided.dragHandleProps}
                                                                    style={{
                                                                        cursor: 'grab',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        padding: '4px',
                                                                        borderRadius: '4px',
                                                                        transition: 'background-color 0.2s'
                                                                    }}
                                                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                                                                >
                                                                    <FaGripVertical
                                                                        style={{
                                                                            color: '#0ABAB5',
                                                                            fontSize: '16px'
                                                                        }}
                                                                    />
                                                                </div>
                                                                <span>{idx + 1}</span>
                                                            </div>
                                                        </td>
                                                        {/* ACTIVITY DETAILS - READ ONLY */}
                                                        <td style={{
                                                            ...tdStyle,
                                                            textAlign: 'left',
                                                            fontWeight: '500',
                                                            padding: '12px 16px',
                                                            lineHeight: '1.4',
                                                            wordBreak: 'break-word',
                                                            whiteSpace: 'normal',
                                                            minWidth: '250px',
                                                            maxWidth: '300px',
                                                            verticalAlign: 'top'
                                                        }}>
                                                            {row.activityName || row.activityDetail}
                                                        </td>
                                                        {/* PHASE */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <>
                                                                    <select
                                                                        value={customInputs.saved[`phase_${idx}`] ? 'Other' : (editRowData.phase || '')}
                                                                        onChange={e => {
                                                                            const value = e.target.value;
                                                                            if (value === 'Other') {
                                                                                setCustomInputs(prev => ({
                                                                                    ...prev,
                                                                                    saved: {
                                                                                        ...prev.saved,
                                                                                        [`phase_${idx}`]: true
                                                                                    }
                                                                                }));
                                                                            } else {
                                                                                setCustomInputs(prev => ({
                                                                                    ...prev,
                                                                                    saved: {
                                                                                        ...prev.saved,
                                                                                        [`phase_${idx}`]: false
                                                                                    }
                                                                                }));
                                                                                setEditRowData({ ...editRowData, phase: value });
                                                                            }
                                                                        }}
                                                                        style={baseInputStyle}
                                                                    >
                                                                        <option value="">Select...</option>
                                                                        <option value="DESIGN I/P">DESIGN I/P</option>
                                                                        <option value="DESIGN O/P">DESIGN O/P</option>
                                                                        <option value="PRODUCTION">PRODUCTION</option>
                                                                        <option value="Other">Other</option>
                                                                    </select>
                                                                    {customInputs.saved[`phase_${idx}`] && (
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Enter custom phase..."
                                                                            value={editRowData.phase || ''}
                                                                            onChange={e => setEditRowData({ ...editRowData, phase: e.target.value })}
                                                                            style={{ ...baseInputStyle, marginTop: '8px' }}
                                                                        />
                                                                    )}
                                                                </>
                                                            ) : (
                                                                row.phase
                                                            )}
                                                        </td>
                                                        {/* INTERFACE */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <>
                                                                    <select
                                                                        value={customInputs.saved[`interface_${idx}`] ? 'Other' : (editRowData.interface || '')}
                                                                        onChange={e => {
                                                                            const value = e.target.value;
                                                                            if (value === 'Other') {
                                                                                setCustomInputs(prev => ({
                                                                                    ...prev,
                                                                                    saved: {
                                                                                        ...prev.saved,
                                                                                        [`interface_${idx}`]: true
                                                                                    }
                                                                                }));
                                                                            } else {
                                                                                setCustomInputs(prev => ({
                                                                                    ...prev,
                                                                                    saved: {
                                                                                        ...prev.saved,
                                                                                        [`interface_${idx}`]: false
                                                                                    }
                                                                                }));
                                                                                setEditRowData({ ...editRowData, interface: value });
                                                                            }
                                                                        }}
                                                                        style={baseInputStyle}
                                                                    >
                                                                        <option value="">Select...</option>
                                                                        <option value="DESIGN">DESIGN</option>
                                                                        <option value="CFT">CFT</option>
                                                                        <option value="MARKETING">MARKETING</option>
                                                                        <option value="DESIGN & MARKETING">DESIGN & MARKETING</option>
                                                                        <option value="PURCHASE">PURCHASE</option>
                                                                        <option value="DESIGN & PURCHASE">DESIGN & PURCHASE</option>
                                                                        <option value="QUALITY">QUALITY</option>
                                                                        <option value="QC">QC</option>
                                                                        <option value="PRODUCTION">PRODUCTION</option>
                                                                        <option value="DESIGN & QC">DESIGN & QC</option>
                                                                        <option value="DESIGN, QUALITY & PRODUCTION">DESIGN, QUALITY & PRODUCTION</option>
                                                                        <option value="ALL">ALL</option>
                                                                        <option value="Other">Other</option>
                                                                    </select>
                                                                    {customInputs.saved[`interface_${idx}`] && (
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Enter custom interface..."
                                                                            value={editRowData.interface || ''}
                                                                            onChange={e => setEditRowData({ ...editRowData, interface: e.target.value })}
                                                                            style={{ ...baseInputStyle, marginTop: '8px' }}
                                                                        />
                                                                    )}
                                                                </>
                                                            ) : (
                                                                row.interface
                                                            )}
                                                        </td>
                                                        {/* TARGET DATE */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <input
                                                                    type="date"
                                                                    value={editRowData.targetDate ? editRowData.targetDate.slice(0, 10) : ''}
                                                                    onChange={e => setEditRowData({ ...editRowData, targetDate: e.target.value })}
                                                                    style={baseInputStyle}
                                                                />
                                                            ) : (
                                                                row.targetDate ? new Date(row.targetDate).toLocaleDateString() : ''
                                                            )}
                                                        </td>
                                                        {/* FINISH DATE & REMARK */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <>
                                                                    <input
                                                                        type="date"
                                                                        value={editRowData.finishDate ? editRowData.finishDate.slice(0, 10) : ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, finishDate: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Remark"
                                                                        value={editRowData.finishRemark || ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, finishRemark: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {row.finishDate ? new Date(row.finishDate).toLocaleDateString() : ''}<br />{row.finishRemark}
                                                                </>
                                                            )}
                                                        </td>
                                                        {/* REVIEW 1 */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <>
                                                                    <input
                                                                        type="date"
                                                                        value={editRowData.review1Date ? editRowData.review1Date.slice(0, 10) : ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, review1Date: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Remark"
                                                                        value={editRowData.review1Remark || ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, review1Remark: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {row.review1Date ? new Date(row.review1Date).toLocaleDateString() : ''}<br />{row.review1Remark}
                                                                </>
                                                            )}
                                                        </td>
                                                        {/* REVIEW 2 */}
                                                        <td style={{ ...tdStyle, textAlign: 'left' }}>
                                                            {editRowIdx === idx ? (
                                                                <>
                                                                    <input
                                                                        type="date"
                                                                        value={editRowData.review2Date ? editRowData.review2Date.slice(0, 10) : ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, review2Date: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Remark"
                                                                        value={editRowData.review2Remark || ''}
                                                                        onChange={e => setEditRowData({ ...editRowData, review2Remark: e.target.value })}
                                                                        style={baseInputStyle}
                                                                    />
                                                                </>
                                                            ) : (
                                                                <>
                                                                    {row.review2Date ? new Date(row.review2Date).toLocaleDateString() : ''}<br />{row.review2Remark}
                                                                </>
                                                            )}
                                                        </td>
                                                        {/* ATTACHMENT */}
                                                        <td style={{ ...tdStyle, textAlign: 'left', minWidth: 160 }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                                                                <div>
                                                                    {editRowIdx === idx ? (
                                                                        <>
                                                                            <input
                                                                                type="file"
                                                                                onChange={e => {
                                                                                    const file = e.target.files[0];
                                                                                    setEditRowData({ ...editRowData, newAttachment: file });
                                                                                }}
                                                                            />
                                                                            {editRowData.newAttachment ? (
                                                                                <span style={{ color: '#007755', fontWeight: 500, marginLeft: 8 }}>{editRowData.newAttachment.name}</span>
                                                                            ) : (
                                                                                row.attachment && row.attachment.path ? (
                                                                                    row.attachment.mimetype && row.attachment.mimetype.startsWith('image/') ? (
                                                                                        <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                            <img src={`http://localhost:5000/${row.attachment.path}`} alt={row.attachment.originalname} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, boxShadow: '0 1px 4px #bbb' }} />
                                                                                        </a>
                                                                                    ) : row.attachment.mimetype === 'application/pdf' ? (
                                                                                        <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                            <FaFilePdf style={{ fontSize: 32, color: '#d32f2f', verticalAlign: 'middle' }} />
                                                                                        </a>
                                                                                    ) : (
                                                                                        <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                            <FaFileAlt style={{ fontSize: 32, color: '#007755', verticalAlign: 'middle' }} />
                                                                                        </a>
                                                                                    )
                                                                                ) : (
                                                                                    <span style={{ color: '#bbb', fontStyle: 'italic' }}>No attachment</span>
                                                                                )
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        row.attachment && row.attachment.path ? (
                                                                            row.attachment.mimetype && row.attachment.mimetype.startsWith('image/') ? (
                                                                                <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                    <img src={`http://localhost:5000/${row.attachment.path}`} alt={row.attachment.originalname} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, boxShadow: '0 1px 4px #bbb' }} />
                                                                                </a>
                                                                            ) : row.attachment.mimetype === 'application/pdf' ? (
                                                                                <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                    <FaFilePdf style={{ fontSize: 32, color: '#d32f2f', verticalAlign: 'middle' }} />
                                                                                </a>
                                                                            ) : (
                                                                                <a href={`http://localhost:5000/${row.attachment.path}`} target="_blank" rel="noopener noreferrer">
                                                                                    <FaFileAlt style={{ fontSize: 32, color: '#007755', verticalAlign: 'middle' }} />
                                                                                </a>
                                                                            )
                                                                        ) : (
                                                                            <span style={{ color: '#bbb', fontStyle: 'italic' }}>No attachment</span>
                                                                        )
                                                                    )}
                                                                </div>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                                                                    {editRowIdx === idx ? (
                                                                        <FaCheck
                                                                            style={{ color: '#0ABAB5', fontSize: 20, cursor: 'pointer' }}
                                                                            title="Save"
                                                                            onClick={async () => {
                                                                                try {
                                                                                    let updated = { ...editRowData };
                                                                                    if (editRowData.newAttachment) {
                                                                                        const formData = new FormData();
                                                                                        formData.append('file', editRowData.newAttachment);
                                                                                        const res = await axios.post('http://localhost:5000/api/activities/designdevactivities/upload-attachment', formData, {
                                                                                            headers: { 'Content-Type': 'multipart/form-data' }
                                                                                        });
                                                                                        updated.attachment = res.data.attachment;
                                                                                        delete updated.newAttachment;
                                                                                    }
                                                                                    await axios.put(`http://localhost:5000/api/activities/designdevactivities/${row._id}`, updated);
                                                                                    setEditRowIdx(null);
                                                                                    setEditRowData(null);
                                                                                    // Clear custom input state for the edited row
                                                                                    clearCustomInputState('saved', idx);
                                                                                    fetchSavedActivities(); // <-- auto-refresh activities
                                                                                    alert('✅ Activity updated successfully!'); // <-- show alert
                                                                                } catch (err) {
                                                                                    if (err.response?.data?.frozen) {
                                                                                        alert('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
                                                                                    } else {
                                                                                        alert('❌ Failed to save changes: ' + (err.response?.data?.message || err.message));
                                                                                    }
                                                                                }
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <FaEdit
                                                                            style={{ color: '#0ABAB5', fontSize: 20, cursor: 'pointer' }}
                                                                            title="Edit"
                                                                            onClick={() => {
                                                                                setEditRowIdx(idx);
                                                                                setEditRowData(row);
                                                                            }}
                                                                        />
                                                                    )}
                                                                    <FaTrash
                                                                        style={{ color: '#d32f2f', fontSize: 20, cursor: 'pointer' }}
                                                                        title="Delete"
                                                                        onClick={() => setShowDeleteIdx(idx)}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </tbody>
                                )}
                            </Droppable>
                        </DragDropContext>
                        {/* Render new tableRows (unsaved) after the DragDropContext, outside the table body used by DnD */}
                        {tableRows.map((row, idx) => (
                            <tr key={"new-" + idx} style={{ backgroundColor: (savedActivities.length + idx) % 2 === 0 ? '#f9f9f9' : 'white' }}>
                                <td style={tdStyle}>{savedActivities.length + idx + 1}</td>
                                {/* ACTIVITY DETAILS - READ ONLY */}
                                <td style={{
                                    ...tdStyle,
                                    fontWeight: '500',
                                    textAlign: 'left',
                                    padding: '12px 16px',
                                    lineHeight: '1.4',
                                    wordBreak: 'break-word',
                                    whiteSpace: 'normal',
                                    minWidth: '250px',
                                    maxWidth: '300px',
                                    verticalAlign: 'top'
                                }}>
                                    <select
                                        value={customInputs.new[`activityDetail_${idx}`] ? 'Other' : (row.activityDetail || '')}
                                        onChange={e => {
                                            const value = e.target.value;
                                            if (value === 'Other') {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`activityDetail_${idx}`]: true
                                                    }
                                                }));
                                                handleTableRowChange(idx, 'activityDetail', '');
                                            } else {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`activityDetail_${idx}`]: false
                                                    }
                                                }));
                                                handleTableRowChange(idx, 'activityDetail', value);
                                            }
                                        }}
                                        style={baseInputStyle}
                                    >
                                        <option value="">Select...</option>
                                        {activityOptions.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                        <option value="Other">Other</option>
                                    </select>
                                    {customInputs.new[`activityDetail_${idx}`] && (
                                        <input
                                            type="text"
                                            placeholder="Enter custom activity detail..."
                                            value={row.activityDetail || ''}
                                            onChange={e => handleTableRowChange(idx, 'activityDetail', e.target.value)}
                                            style={{ ...baseInputStyle, marginTop: '8px' }}
                                        />
                                    )}
                                </td>
                                {/* PHASE */}
                                <td style={tdStyle}>
                                    <select
                                        value={customInputs.new[`phase_${idx}`] ? 'Other' : (row.phase || '')}
                                        onChange={e => {
                                            const value = e.target.value;
                                            if (value === 'Other') {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`phase_${idx}`]: true
                                                    }
                                                }));
                                            } else {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`phase_${idx}`]: false
                                                    }
                                                }));
                                                handleTableRowChange(idx, 'phase', value);
                                            }
                                        }}
                                        style={baseInputStyle}
                                    >
                                        <option value="">Select...</option>
                                        <option value="DESIGN I/P">DESIGN I/P</option>
                                        <option value="DESIGN O/P">DESIGN O/P</option>
                                        <option value="PRODUCTION">PRODUCTION</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    {customInputs.new[`phase_${idx}`] && (
                                        <input
                                            type="text"
                                            placeholder="Enter custom phase..."
                                            value={row.phase || ''}
                                            onChange={e => handleTableRowChange(idx, 'phase', e.target.value)}
                                            style={{ ...baseInputStyle, marginTop: '8px' }}
                                        />
                                    )}
                                </td>
                                {/* INTERFACE */}
                                <td style={tdStyle}>
                                    <select
                                        value={customInputs.new[`interface_${idx}`] ? 'Other' : (row.interface || '')}
                                        onChange={e => {
                                            const value = e.target.value;
                                            if (value === 'Other') {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`interface_${idx}`]: true
                                                    }
                                                }));
                                            } else {
                                                setCustomInputs(prev => ({
                                                    ...prev,
                                                    new: {
                                                        ...prev.new,
                                                        [`interface_${idx}`]: false
                                                    }
                                                }));
                                                handleTableRowChange(idx, 'interface', value);
                                            }
                                        }}
                                        style={baseInputStyle}
                                    >
                                        <option value="">Select...</option>
                                        <option value="DESIGN">DESIGN</option>
                                        <option value="CFT">CFT</option>
                                        <option value="MARKETING">MARKETING</option>
                                        <option value="DESIGN & MARKETING">DESIGN & MARKETING</option>
                                        <option value="PURCHASE">PURCHASE</option>
                                        <option value="DESIGN & PURCHASE">DESIGN & PURCHASE</option>
                                        <option value="QUALITY">QUALITY</option>
                                        <option value="QC">QC</option>
                                        <option value="PRODUCTION">PRODUCTION</option>
                                        <option value="DESIGN & QC">DESIGN & QC</option>
                                        <option value="DESIGN, QUALITY & PRODUCTION">DESIGN, QUALITY & PRODUCTION</option>
                                        <option value="ALL">ALL</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    {customInputs.new[`interface_${idx}`] && (
                                        <input
                                            type="text"
                                            placeholder="Enter custom interface..."
                                            value={row.interface || ''}
                                            onChange={e => handleTableRowChange(idx, 'interface', e.target.value)}
                                            style={{ ...baseInputStyle, marginTop: '8px' }}
                                        />
                                    )}
                                </td>
                                {/* TARGET DATE */}
                                <td style={tdStyle}>
                                    <input
                                        type="date"
                                        value={row.targetDate}
                                        onChange={e => handleTableRowChange(idx, 'targetDate', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                </td>
                                {/* FINISH DATE & REMARK */}
                                <td style={tdStyle}>
                                    <input
                                        type="date"
                                        value={row.finishDate}
                                        onChange={e => handleTableRowChange(idx, 'finishDate', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Remark"
                                        value={row.finishRemark}
                                        onChange={e => handleTableRowChange(idx, 'finishRemark', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                </td>
                                {/* REVIEW 1 */}
                                <td style={tdStyle}>
                                    <input
                                        type="date"
                                        value={row.review1Date}
                                        onChange={e => handleTableRowChange(idx, 'review1Date', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Remark"
                                        value={row.review1Remark}
                                        onChange={e => handleTableRowChange(idx, 'review1Remark', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                </td>
                                {/* REVIEW 2 */}
                                <td style={tdStyle}>
                                    <input
                                        type="date"
                                        value={row.review2Date}
                                        onChange={e => handleTableRowChange(idx, 'review2Date', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Remark"
                                        value={row.review2Remark}
                                        onChange={e => handleTableRowChange(idx, 'review2Remark', e.target.value)}
                                        style={baseInputStyle}
                                    />
                                </td>
                                {/* ATTACHMENT */}
                                <td style={tdStyle}>
                                    <input
                                        type="file"
                                        onChange={e => {
                                            const file = e.target.files[0];
                                            handleTableRowChange(idx, 'attachment', file);
                                            handleTableRowChange(idx, 'attachmentPreview', file ? file.name : null);
                                        }}
                                    />
                                    {row.attachmentPreview && (
                                        <span style={{ color: '#007755', fontWeight: 500, marginLeft: 8 }}>{row.attachmentPreview}</span>
                                    )}
                                </td>
                                <td style={{ ...tdStyle, textAlign: 'center', minWidth: 120 }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                        <FaCheck
                                            style={{ color: '#4CAF50', fontSize: 18, cursor: 'pointer' }}
                                            title="Save"
                                            onClick={() => handleSaveIndividualActivity(idx)}
                                        />
                                        <FaEdit
                                            style={{ color: '#0ABAB5', fontSize: 18, cursor: 'pointer' }}
                                            title="Edit"
                                            onClick={() => {
                                                setEditRowIdx(savedActivities.length + idx);
                                                setEditRowData(row);
                                            }}
                                        />
                                        <FaTrash
                                            style={{ color: '#d32f2f', fontSize: 18, cursor: 'pointer' }}
                                            title="Delete"
                                            onClick={() => setShowDeleteIdx(savedActivities.length + idx)}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
                    <button
                        onClick={handleAddRow}
                        style={{
                            backgroundColor: '#0ABAB5',
                            color: '#fff',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '16px'
                        }}
                    >
                        + Add Activity
                    </button>
                    <button
                        onClick={handleSaveActivities}
                        style={{
                            backgroundColor: '#007755',
                            color: '#fff',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '16px'
                        }}
                    >
                        Save Activity
                    </button>
                </div>
                {/* Removed Saved Activities Table below, as all activities are now in the main table */}
            </div>

            {/* Freeze/Unfreeze and Back to Dashboard buttons */}
            <div style={{ width: '100%', marginTop: '40px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: '100%', paddingRight: '40px' }}>
                    {activity && (
                        <FreezeUnfreezeButtons
                            activityId={activity._id}
                            frozen={activity.frozen}
                            onStatusChange={frozen => setActivity(prev => ({ ...prev, frozen }))}
                            activityName={activity.name}
                        />
                    )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: '10px' }}>
                    <Link to="/" style={{
                        textDecoration: 'none',
                        backgroundColor: '#0ABAB5',
                        color: '#fff',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        fontSize: '16px',
                    }}>
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>

            {showFilesModal && (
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
                        maxWidth: '800px',
                        maxHeight: '80vh',
                        overflow: 'auto'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '20px'
                        }}>
                            <h3 style={{ color: '#0ABAB5' }}>Uploaded Files</h3>
                            <button
                                onClick={() => setShowFilesModal(false)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '20px',
                                    cursor: 'pointer',
                                    color: '#666'
                                }}
                            >
                                ×
                            </button>
                        </div>

                        {uploadedFiles.length === 0 ? (
                            <p>No files uploaded yet.</p>
                        ) : (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                                gap: '15px'
                            }}>
                                {uploadedFiles.map((file, index) => (
                                    <div key={index} style={{
                                        border: '1px solid #ddd',
                                        borderRadius: '5px',
                                        padding: '10px',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                                            {file.originalname}
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                                            {new Date(file.uploadDate).toLocaleString()}
                                        </div>
                                        <a
                                            href={`http://localhost:5000${file.path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                backgroundColor: '#0ABAB5',
                                                color: 'white',
                                                padding: '5px 10px',
                                                borderRadius: '4px',
                                                textAlign: 'center',
                                                textDecoration: 'none',
                                                fontSize: '14px'
                                            }}
                                        >
                                            View/Download
                                        </a>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* Delete confirmation popup outside table */}
            {showDeleteIdx !== null && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0,0,0,0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    animation: 'fadeIn 0.3s'
                }}>
                    <div style={{
                        background: '#fff',
                        borderRadius: 16,
                        padding: 32,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                        minWidth: 320,
                        textAlign: 'center',
                        animation: 'popIn 0.3s'
                    }}>
                        <div style={{ fontSize: 20, color: '#d32f2f', marginBottom: 16 }}>Are you sure to delete this activity?</div>
                        <button
                            style={{
                                background: '#d32f2f',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 8,
                                padding: '8px 24px',
                                fontWeight: 'bold',
                                marginRight: 16,
                                cursor: 'pointer',
                                fontSize: 16
                            }}
                            onClick={async () => {
                                setDeletingIdx(showDeleteIdx);
                                try {
                                    const row = savedActivities[showDeleteIdx];
                                    await axios.delete(`http://localhost:5000/api/activities/designdevactivities/${row._id}`);
                                    setShowDeleteIdx(null);
                                    setDeletingIdx(null);
                                    fetchSavedActivities(); // <-- ensure this is called after delete
                                } catch (err) {
                                    alert('Failed to delete!');
                                    setDeletingIdx(null);
                                }
                            }}
                            disabled={deletingIdx === showDeleteIdx}
                        >
                            {deletingIdx === showDeleteIdx ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                        <button
                            style={{
                                background: '#0ABAB5',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 8,
                                padding: '8px 24px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: 16
                            }}
                            onClick={() => setShowDeleteIdx(null)}
                        >
                            Cancel
                        </button>
                    </div>
                    <style>{`
                        @keyframes fadeIn {
                            from { opacity: 0; }
                            to { opacity: 1; }
                        }
                        @keyframes popIn {
                            from { transform: scale(0.8); opacity: 0; }
                            to { transform: scale(1); opacity: 1; }
                        }
                    `}</style>
                </div>
            )}
            <ToastContainer position="top-center" autoClose={2000} hideProgressBar newestOnTop closeOnClick pauseOnFocusLoss={false} draggable pauseOnHover />
        </div>
    );
};

export default DesignNDevPage;