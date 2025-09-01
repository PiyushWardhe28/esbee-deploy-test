// src/pages/FeasibilityStudyPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import RemarkBox from '../components/RemarkBox';
import useFeasibilityStudyRemarks from '../hooks/useFeasibilityStudyRemarks';
import FreezeUnfreezeButtons from '../components/FreezeUnfreezeButtons';

const FeasibilityStudyPage = () => {
    const { activityId } = useParams();
    const [loading, setLoading] = useState(true);
    const [activity, setActivity] = useState(null);
    const [project, setProject] = useState(null);
    const [editingField, setEditingField] = useState(null);
    const [fieldValue, setFieldValue] = useState('');

    const [submittedData, setSubmittedData] = useState({
        general: null,
        technical: null,
        test: null
    });
    const [status, setStatus] = useState({
        general: 'Pending',
        technical: 'Pending',
        test: 'Pending'
    });
    const [acknowledged, setAcknowledged] = useState({
        general: false,
        technical: false,
        test: false
    });
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [showFileUpload, setShowFileUpload] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [selectedSpecType, setSelectedSpecType] = useState(null);
    const [feasibilityStudyId, setFeasibilityStudyId] = useState(null);
    const [projectId, setProjectId] = useState(null);

    // Initial data structures for each specification type
    const initialGeneralData = {
        projectName: '',
        startDate: '',
        endDate: '',
        productType: '',
        productCategory: '',
        productApplication: '',
        proposedVolume: '',
        proposedPrice: '',
        customerType: '',
        availability: '',
        customerDrawingSupport: '',
        approvalRequired: [],
        safetyStandardsRef: '',
        protoSample: '',
    };

    const initialTechnicalData = {
        ratedVoltage: '',
        operatingVoltage: '',
        powerConsumption: '',
        luxAtDistance1: '',
        luxAtDistance2: '',
        colorsLED: '',
        productApplicationDayNight: '',
        operatingCondition: '',
        operatingTempRange: '',
        powerFactor: '',
        connectionDetails: '',
        pcbDetails: '',
        electricalLife: '',
        lvgp: '',
        ratedCurrent: '',
        functionType: '',
        contactType: '',
        colourAsPerRAL: '',
        mechanicalCycle: '',
        mcadOperatingConditions: '',
        mcadOperatingTemp: '',
        storageTemp: '',
        operatingForces: '',
        maxOperatingDistance: '',
        degreeOfProtection: '',
        weightCriteria: '',
        mountingDetails: '',
        flamabilityClass: '',
        referenceDrawing: '',
        ratedInsulationVoltage: '',
    };

    const initialTestData = {
        surgeTest: '',
        hvTest: '',
        environmentTest: '',
        thermalTest: '',
        switchingTest: '',
        waterSprayTest: '',
        ipRatingTest: '',
        weldingRequirement: '',
        insulationResistanceTest: '',
        temperatureTest: '',
        enduranceTest: '',
        vibrationShockTest: '',
        impactTest: '',
        saltSprayTest: '',
        ingressProtectionDetails: '',
    };

    const [formData, setFormData] = useState({
        general: { ...initialGeneralData },
        technical: { ...initialTechnicalData },
        test: { ...initialTestData },
    });

    // Remark state containers
    // Remove remarksHooks state and related useEffect
    // Restore direct hook usage at the top level
    const {
        remarks: generalRemarks,
        loading: generalLoading,
        saveRemark: saveGeneralRemark,
        deleteRemark: deleteGeneralRemark,
        editRemark: editGeneralRemark
    } = useFeasibilityStudyRemarks(projectId, 'General');

    const {
        remarks: technicalRemarks,
        loading: technicalLoading,
        saveRemark: saveTechnicalRemark,
        deleteRemark: deleteTechnicalRemark,
        editRemark: editTechnicalRemark
    } = useFeasibilityStudyRemarks(projectId, 'Technical');

    const {
        remarks: testRemarks,
        loading: testLoading,
        saveRemark: saveTestRemark,
        deleteRemark: deleteTestRemark,
        editRemark: editTestRemark
    } = useFeasibilityStudyRemarks(projectId, 'Test');
    // Remark section ended

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch activity details
                const activityResponse = await axios.get(`http://localhost:5000/api/activities/${activityId}`);
                setActivity(activityResponse.data);
                setProjectId(activityResponse.data?.projectId || null);

                // Fetch project details
                if (activityResponse.data?.projectId) {
                    const projectResponse = await axios.get(`http://localhost:5000/api/projects/${activityResponse.data.projectId}`);
                    setProject(projectResponse.data);
                }

                console.log('Activity data:', activityResponse.data);

                // Fetch combined data (now includes merged specs)
                const response = await axios.get(`http://localhost:5000/api/feasibility-study/${activityId}`);

                console.log('Feasibility study response:', response.data);

                // Set merged specifications data with defaults
                setSubmittedData({
                    general: response.data?.general || null,
                    technical: response.data?.technical || null,
                    test: response.data?.test || null
                });

                console.log('Set submitted data:', {
                    general: response.data?.general || null,
                    technical: response.data?.technical || null,
                    test: response.data?.test || null
                });

                // Fetch feasibilityStudyId from latest study
                try {
                    const latestStudyRes = await axios.get(`http://localhost:5000/api/feasibility-study/latest/${activityId}`);
                    if (latestStudyRes.data && latestStudyRes.data._id) {
                        setFeasibilityStudyId(latestStudyRes.data._id);
                        // Fetch files from feasibility-study-files
                        const filesRes = await axios.get(`http://localhost:5000/api/feasibility-study-files/${latestStudyRes.data._id}`);
                        setUploadedFiles(filesRes.data || []);
                    } else {
                        setFeasibilityStudyId(null);
                        setUploadedFiles([]);
                    }
                } catch (err) {
                    setFeasibilityStudyId(null);
                    setUploadedFiles([]);
                }

                // Set status and acknowledgement from feasibility study
                if (response.data?.feasibilityStudy) {
                    setStatus(response.data?.feasibilityStudy?.status || {
                        general: 'Pending',
                        technical: 'Pending',
                        test: 'Pending'
                    });
                    setAcknowledged(response.data?.feasibilityStudy?.acknowledged || {
                        general: false,
                        technical: false,
                        test: false
                    });
                }
            } catch (err) {
                console.error('Error fetching data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [activityId]);

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!file || !feasibilityStudyId) return;
        setUploading(true);
        const formDataData = new FormData();
        formDataData.append('file', file);
        formDataData.append('feasibilityStudyId', feasibilityStudyId);
        try {
            const response = await axios.post(
                `http://localhost:5000/api/feasibility-study-files/upload`,
                formDataData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    }
                }
            );
            setSuccessMessage('✅ File uploaded successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            setFile(null);
            // Fetch updated file list
            const filesRes = await axios.get(`http://localhost:5000/api/feasibility-study-files/${feasibilityStudyId}`);
            setUploadedFiles(filesRes.data || []);
        } catch (err) {
            console.error('File upload failed!', err);
            if (err.response?.data?.frozen) {
                setErrorMessage('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                setErrorMessage('❌ Upload failed: ' + (err.response?.data?.message || err.message));
            }
            setTimeout(() => setErrorMessage(''), 5000);
        } finally {
            setUploading(false);
        }
    };

    const fetchLatestFeasibilityStudy = async (activityId) => {
        try {
            const latestStudyRes = await axios.get(`http://localhost:5000/api/feasibility-study/latest/${activityId}`);
            if (latestStudyRes.data && latestStudyRes.data._id) {
                setFeasibilityStudyId(latestStudyRes.data._id);
                // Fetch files from feasibility-study-files
                const filesRes = await axios.get(`http://localhost:5000/api/feasibility-study-files/${latestStudyRes.data._id}`);
                setUploadedFiles(filesRes.data || []);
            } else {
                setFeasibilityStudyId(null);
                setUploadedFiles([]);
            }
        } catch (err) {
            setFeasibilityStudyId(null);
            setUploadedFiles([]);
        }
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);

            if (!activityId) {
                throw new Error('Activity ID is required');
            }

            const requestData = {
                activityId,
                status,
                acknowledged,
                general: submittedData.general,
                technical: submittedData.technical,
                test: submittedData.test
            };

            const response = await axios.post(
                'http://localhost:5000/api/feasibility-study',
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            setSuccessMessage('Feasibility study submitted successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);

            // Refresh data to ensure consistency
            await refreshData();

            return response.data;
        } catch (err) {
            console.error('Error details:', err.response?.data);
            const errorMessage = err.response?.data?.message ||
                err.message ||
                'Failed to submit feasibility study';
            setErrorMessage(errorMessage);
            setTimeout(() => setErrorMessage(''), 5000);
            throw err;
        } finally {
            setSubmitting(false);
        }
    };

    const startEditing = (fieldPath, currentValue) => {
        setEditingField(fieldPath);
        setFieldValue(currentValue);
    };

    const cancelEditing = () => {
        setEditingField(null);
        setFieldValue('');
    };

    const saveField = async () => {
        if (!editingField || !fieldValue) return;

        try {
            const [specType, fieldName] = editingField.split('.');

            // Create the proper update payload structure
            const updatePayload = {
                [`${specType}Specs`]: {
                    [fieldName]: fieldValue
                }
            };

            console.log('Sending update payload:', updatePayload);
            console.log('Activity ID:', activityId);

            const response = await axios.put(
                `http://localhost:5000/api/feasibility-study/${activityId}`,
                updatePayload
            );

            console.log('Update response:', response.data);

            // Refresh the data to ensure consistency
            await refreshData();

            setSuccessMessage('✅ Field updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
            setEditingField(null);

        } catch (err) {
            console.error('Update failed:', err.response?.data);
            console.error('Full error:', err);

            if (err.response?.data?.frozen) {
                setErrorMessage('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                setErrorMessage(err.response?.data?.message || 'Failed to update field');
            }
            setTimeout(() => setErrorMessage(''), 5000);
        }
    };

    const refreshData = async () => {
        try {
            // Fetch combined data (now includes merged specs)
            const response = await axios.get(`http://localhost:5000/api/feasibility-study/${activityId}`);

            // Set merged specifications data with defaults
            setSubmittedData({
                general: response.data?.general || null,
                technical: response.data?.technical || null,
                test: response.data?.test || null
            });

            // Fetch feasibilityStudyId from latest study
            try {
                const latestStudyRes = await axios.get(`http://localhost:5000/api/feasibility-study/latest/${activityId}`);
                if (latestStudyRes.data && latestStudyRes.data._id) {
                    setFeasibilityStudyId(latestStudyRes.data._id);
                    // Fetch files from feasibility-study-files
                    const filesRes = await axios.get(`http://localhost:5000/api/feasibility-study-files/${latestStudyRes.data._id}`);
                    setUploadedFiles(filesRes.data || []);
                } else {
                    setFeasibilityStudyId(null);
                    setUploadedFiles([]);
                }
            } catch (err) {
                setFeasibilityStudyId(null);
                setUploadedFiles([]);
            }

            // Set status and acknowledgement from feasibility study
            if (response.data?.feasibilityStudy) {
                setStatus(response.data?.feasibilityStudy?.status || {
                    general: 'Pending',
                    technical: 'Pending',
                    test: 'Pending'
                });
                setAcknowledged(response.data?.feasibilityStudy?.acknowledged || {
                    general: false,
                    technical: false,
                    test: false
                });
            }
        } catch (err) {
            console.error('Error refreshing data:', err);
        }
    };

    const formatLabel = (key) => {
        return key.replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .replace('_', ' ');
    };

    const formatValue = (key, value) => {
        if (!value) return '-';
        if (key.toLowerCase().includes('date')) return new Date(value).toLocaleDateString();
        if (typeof value === 'object') return Array.isArray(value) ? value.join(', ') : JSON.stringify(value);
        return value.toString();
    };

    const renderSubmittedSpecification = (specType) => {
        const data = submittedData[specType] || {};
        console.log(`🔍 renderSubmittedSpecification - ${specType}:`, data);
        console.log(`🔍 renderSubmittedSpecification - ${specType} keys:`, Object.keys(data));

        if (specType === 'general') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        General Specification
                    </h3>
                    {Object.keys(data).length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '20px'
                        }}>
                            {Object.entries(data).map(([key, value]) => (
                                <div key={key}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    <div style={{
                                        padding: '10px',
                                        background: '#f5f5f5',
                                        borderRadius: '5px',
                                        minHeight: '40px',
                                        wordBreak: 'break-word'
                                    }}>
                                        {formatValue(key, value)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            padding: '20px',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            No Marketing Input data available for General Specification
                        </div>
                    )}
                    <RemarkBox
                        specificationType="General"
                        remarks={generalRemarks}
                        onSaveRemark={saveGeneralRemark}
                        loading={generalLoading}
                        deleteRemark={deleteGeneralRemark}
                        editRemark={editGeneralRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }

        if (specType === 'technical') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        Technical Specification
                    </h3>
                    {Object.keys(data).length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '40px'
                        }}>
                            {/* ECAD Section */}
                            <div>
                                <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>ECAD (Electronics)</h4>
                                {Object.entries(initialTechnicalData).slice(0, 15).map(([key]) => (
                                    data[key] && (
                                        <div key={key} style={{ marginBottom: '15px' }}>
                                            <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                            <div style={{
                                                padding: '10px',
                                                background: '#f5f5f5',
                                                borderRadius: '5px',
                                                wordBreak: 'break-word'
                                            }}>
                                                {formatValue(key, data[key])}
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>

                            {/* MCAD Section */}
                            <div>
                                <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>MCAD (Mechanical)</h4>
                                {Object.entries(initialTechnicalData).slice(15).map(([key]) => (
                                    data[key] && (
                                        <div key={key} style={{ marginBottom: '15px' }}>
                                            <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                            <div style={{
                                                padding: '10px',
                                                background: '#f5f5f5',
                                                borderRadius: '5px',
                                                wordBreak: 'break-word'
                                            }}>
                                                {formatValue(key, data[key])}
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            padding: '20px',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            No Marketing Input data available for Technical Specification
                        </div>
                    )}
                    <RemarkBox
                        specificationType="Technical"
                        remarks={technicalRemarks}
                        onSaveRemark={saveTechnicalRemark}
                        loading={technicalLoading}
                        deleteRemark={deleteTechnicalRemark}
                        editRemark={editTechnicalRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }

        if (specType === 'test') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        Test Specification
                    </h3>
                    {Object.keys(data).length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '40px'
                        }}>
                            {/* ECAD Section */}
                            <div>
                                <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>ECAD (Electronics)</h4>
                                {Object.entries(initialTestData).slice(0, 7).map(([key]) => (
                                    data[key] && (
                                        <div key={key} style={{ marginBottom: '15px' }}>
                                            <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                            <div style={{
                                                padding: '10px',
                                                background: '#f5f5f5',
                                                borderRadius: '5px',
                                                wordBreak: 'break-word'
                                            }}>
                                                {formatValue(key, data[key])}
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>

                            {/* MCAD Section */}
                            <div>
                                <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>MCAD (Mechanical)</h4>
                                {Object.entries(initialTestData).slice(7).map(([key]) => (
                                    data[key] && (
                                        <div key={key} style={{ marginBottom: '15px' }}>
                                            <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                            <div style={{
                                                padding: '10px',
                                                background: '#f5f5f5',
                                                borderRadius: '5px',
                                                wordBreak: 'break-word'
                                            }}>
                                                {formatValue(key, data[key])}
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            padding: '20px',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            No Marketing Input data available for Test Specification
                        </div>
                    )}
                    <RemarkBox
                        specificationType="Test"
                        remarks={testRemarks}
                        onSaveRemark={saveTestRemark}
                        loading={testLoading}
                        deleteRemark={deleteTestRemark}
                        editRemark={editTestRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }
    };

    const renderEditableSpecification = (specType) => {
        const data = submittedData[specType] || {};

        if (specType === 'general') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        General Specification
                    </h3>
                    {Object.keys(data).length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '20px'
                        }}>
                            {Object.entries(data).map(([key, value]) => (
                                <div key={key}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    {renderField(specType, key, value)}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{
                            padding: '20px',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                            textAlign: 'center',
                            color: '#666'
                        }}>
                            No Marketing Input data available for General Specification
                        </div>
                    )}
                    <RemarkBox
                        specificationType="General"
                        remarks={generalRemarks}
                        onSaveRemark={saveGeneralRemark}
                        loading={generalLoading}
                        deleteRemark={deleteGeneralRemark}
                        editRemark={editGeneralRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }

        if (specType === 'technical') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        Technical Specification
                    </h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '40px'
                    }}>
                        {/* ECAD Section */}
                        <div>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>ECAD (Electronics)</h4>
                            {Object.entries(initialTechnicalData).slice(0, 15).map(([key]) => (
                                <div key={key} style={{ marginBottom: '15px' }}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    {renderField(specType, key, data[key])}
                                </div>
                            ))}
                        </div>

                        {/* MCAD Section */}
                        <div>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>MCAD (Mechanical)</h4>
                            {Object.entries(initialTechnicalData).slice(15).map(([key]) => (
                                <div key={key} style={{ marginBottom: '15px' }}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    {renderField(specType, key, data[key])}
                                </div>
                            ))}
                        </div>
                    </div>
                    <RemarkBox
                        specificationType="Technical"
                        remarks={technicalRemarks}
                        onSaveRemark={saveTechnicalRemark}
                        loading={technicalLoading}
                        deleteRemark={deleteTechnicalRemark}
                        editRemark={editTechnicalRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }

        if (specType === 'test') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        Test Specification
                    </h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '40px'
                    }}>
                        {/* ECAD Section */}
                        <div>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>ECAD (Electronics)</h4>
                            {Object.entries(initialTestData).slice(0, 7).map(([key]) => (
                                <div key={key} style={{ marginBottom: '15px' }}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    {renderField(specType, key, data[key])}
                                </div>
                            ))}
                        </div>

                        {/* MCAD Section */}
                        <div>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>MCAD (Mechanical)</h4>
                            {Object.entries(initialTestData).slice(7).map(([key]) => (
                                <div key={key} style={{ marginBottom: '15px' }}>
                                    <strong style={{ display: 'block', marginBottom: '5px' }}>{formatLabel(key)}:</strong>
                                    {renderField(specType, key, data[key])}
                                </div>
                            ))}
                        </div>
                    </div>
                    <RemarkBox
                        specificationType="Test"
                        remarks={testRemarks}
                        onSaveRemark={saveTestRemark}
                        loading={testLoading}
                        deleteRemark={deleteTestRemark}
                        editRemark={editTestRemark}
                        currentUser={localStorage.getItem('userId')}
                    />
                </div>
            );
        }
    };

    const renderField = (specType, fieldName, value) => {
        const fieldPath = `${specType}.${fieldName}`;

        if (editingField === fieldPath) {
            return (
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <input
                        type="text"
                        value={fieldValue}
                        onChange={(e) => setFieldValue(e.target.value)}
                        style={{
                            padding: '8px',
                            border: '1px solid #0ABAB5',
                            borderRadius: '4px',
                            flex: 1
                        }}
                    />
                    <button
                        onClick={saveField}
                        style={{
                            backgroundColor: '#0ABAB5',
                            color: 'white',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Save
                    </button>
                    <button
                        onClick={cancelEditing}
                        style={{
                            backgroundColor: '#ccc',
                            color: 'white',
                            border: 'none',
                            padding: '8px 12px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            );
        }

        return (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ padding: '10px', background: '#f5f5f5', borderRadius: '5px', flex: 1 }}>
                    {formatValue(fieldName, value)}
                </div>
                <button
                    onClick={() => startEditing(fieldPath, value)}
                    style={{
                        backgroundColor: 'transparent',
                        color: '#0ABAB5',
                        border: 'none',
                        padding: '5px',
                        marginLeft: '10px',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }}
                >
                    Update
                </button>
            </div>
        );
    };

    if (loading) return <div style={{ padding: '20px', textAlign: 'center' }}>Loading feasibility study data...</div>;
    if (!activity) return <div style={{ padding: '20px', textAlign: 'center' }}>Activity not found</div>;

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

    const pageStyle = {
        maxWidth: '95%',
        margin: '50px auto',
        padding: '30px',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
        fontFamily: 'Poppins, sans-serif'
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

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#0ABAB5', margin: 0 }}>
                    Feasibility Study for: {activity.name || 'Unnamed Activity'}
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => setShowFileUpload(!showFileUpload)}
                        style={{
                            backgroundColor: '#0ABAB5',
                            color: '#fff',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}
                    >
                        <span>Attachments ({uploadedFiles.length})</span>
                    </button>

                    {/* <Link to={`/activity/${activityId}`} style={{
                        textDecoration: 'none',
                        backgroundColor: '#0ABAB5',
                        color: '#fff',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontSize: '14px'
                    }}>
                        View Activity
                    </Link> */}
                </div>
            </div>

            {showFileUpload && (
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
                        padding: '30px',
                        borderRadius: '8px',
                        width: '50%',
                        maxWidth: '600px',
                        maxHeight: '80vh',
                        overflow: 'auto'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '20px'
                        }}>
                            <h3 style={{ color: '#0ABAB5', margin: 0 }}>Attachments</h3>
                            <button
                                onClick={() => setShowFileUpload(false)}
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

                        <div style={{ marginBottom: '20px' }}>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '10px' }}>Uploaded Files:</h4>
                            {uploadedFiles.length > 0 ? (
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {uploadedFiles.map((file, index) => (
                                        <li key={index} style={{
                                            padding: '10px',
                                            borderBottom: '1px solid #eee',
                                            display: 'flex',
                                            justifyContent: 'space-between'
                                        }}>
                                            <span>{file.filename}</span>
                                            <a
                                                href={`http://localhost:5000${file.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    color: '#0ABAB5',
                                                    textDecoration: 'none'
                                                }}
                                            >
                                                View
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>No files uploaded yet</p>
                            )}
                        </div>

                        {/* Show message if feasibilityStudyId is not available */}
                        {!feasibilityStudyId && (
                            <div style={{
                                color: '#ff4444',
                                background: '#ffeaea',
                                padding: '15px',
                                borderRadius: '6px',
                                marginBottom: '15px',
                                textAlign: 'center',
                                fontWeight: 600
                            }}>
                                Please submit the feasibility study first before uploading files.
                            </div>
                        )}

                        <form onSubmit={handleFileUpload} style={{
                            borderTop: '1px solid #eee',
                            paddingTop: '20px'
                        }}>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '10px' }}>Upload New File:</h4>
                            <div style={{
                                display: 'flex',
                                gap: '10px',
                                marginBottom: '15px'
                            }}>
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files[0])}
                                    style={{
                                        flex: 1,
                                        padding: '8px',
                                        border: '1px solid #ccc',
                                        borderRadius: '4px'
                                    }}
                                    disabled={!feasibilityStudyId}
                                />
                                <button
                                    type="submit"
                                    disabled={uploading || !file || !feasibilityStudyId}
                                    style={{
                                        backgroundColor: '#0ABAB5',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '8px 16px',
                                        borderRadius: '4px',
                                        cursor: uploading || !file || !feasibilityStudyId ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {uploading ? 'Uploading...' : 'Upload'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Success Modal for file upload */}
            {successMessage && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0,0,0,0.3)',
                    zIndex: 2000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <div style={{
                        background: '#fff',
                        padding: '40px 60px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
                        textAlign: 'center',
                        minWidth: '300px',
                    }}>
                        <div style={{ fontSize: '2.5rem', color: '#0ABAB5', marginBottom: '20px' }}>✔</div>
                        <div style={{ fontSize: '1.2rem', color: '#0ABAB5', fontWeight: 600 }}>{successMessage}</div>
                    </div>
                </div>
            )}

            {/* Remove the three specification buttons and selectedSpecType logic */}
            {/* <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}> ...buttons... </div> */}

            {/* Always render all three editable specifications */}
            {renderEditableSpecification('general')}
            {renderEditableSpecification('technical')}
            {renderEditableSpecification('test')}

            {/* Remove the display of submitted specifications */}
            {/* {renderSubmittedSpecification('general')}
            {renderSubmittedSpecification('technical')}
            {renderSubmittedSpecification('test')} */}

            <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                    Feasibility Study Status
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                    {['general', 'technical', 'test'].map(specType => (
                        <div key={specType}>
                            <h4 style={{ color: '#0ABAB5', marginBottom: '15px' }}>
                                {formatLabel(specType)} Specification
                            </h4>
                            <div style={{ marginBottom: '15px' }}>
                                <strong style={{ display: 'block', marginBottom: '5px' }}>Status:</strong>
                                <select
                                    value={status[specType]}
                                    onChange={(e) => setStatus(prev => ({
                                        ...prev,
                                        [specType]: e.target.value
                                    }))}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        borderRadius: '4px',
                                        border: '1px solid #ccc'
                                    }}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                    <option value="Needs Review">Needs Review</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="checkbox"
                                    id={`acknowledge-${specType}`}
                                    checked={acknowledged[specType]}
                                    onChange={(e) => setAcknowledged(prev => ({
                                        ...prev,
                                        [specType]: e.target.checked
                                    }))}
                                />
                                <label htmlFor={`acknowledge-${specType}`} style={{ fontWeight: '600' }}>
                                    Acknowledged
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '30px' }}>
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    style={{
                        backgroundColor: '#0ABAB5',
                        color: '#fff',
                        border: 'none',
                        padding: '12px 30px',
                        borderRadius: '6px',
                        fontSize: '16px',
                        cursor: 'pointer',
                        opacity: submitting ? 0.7 : 1
                    }}
                >
                    {submitting ? 'Submitting...' : 'Submit Feasibility Study'}
                </button>
            </div>

            {successMessage && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: '#0ABAB5',
                    color: 'white',
                    padding: '15px 25px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    zIndex: 1000,
                    animation: 'fadeIn 0.3s ease-in-out'
                }}>
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    padding: '15px 25px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    zIndex: 1000,
                    animation: 'fadeIn 0.3s ease-in-out'
                }}>
                    {errorMessage}
                </div>
            )}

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
        </div>
    );
};

export default FeasibilityStudyPage;