// src/pages/ActivityDetailsPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import RemarkBox from '../components/RemarkBox';
import useMarketingInputRemarks from '../hooks/useMarketingInputRemarks';
import FreezeUnfreezeButtons from '../components/FreezeUnfreezeButtons';

const ActivityDetailsPage = () => {
    const { activityId } = useParams();

    const [activity, setActivity] = useState(null);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [file, setFile] = useState(null);
    const [selectedSpecType, setSelectedSpecType] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [showFilesModal, setShowFilesModal] = useState(false);

    const [submittedData, setSubmittedData] = useState({
        general: null,
        technical: null,
        test: null
    });

    // General fields only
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
        protoSampleRequirement: '',
        referenceSample: '',
    };

    // Technical fields only (ECAD + MCAD)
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

    // Test fields only (ECAD + MCAD)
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
    const [errors, setErrors] = useState({
        general: {},
        technical: {},
        test: {},
    });

    // State for custom input fields
    const [customInputs, setCustomInputs] = useState({
        general: {},
        technical: {},
        test: {}
    });

    // section start for remark section
    const {
        remarks: generalRemarks,
        loading: generalLoading,
        saveRemark: saveGeneralRemark,
        deleteRemark: deleteGeneralRemark,
        editRemark: editGeneralRemark
    } = useMarketingInputRemarks(activityId, 'General');

    const {
        remarks: technicalRemarks,
        loading: technicalLoading,
        saveRemark: saveTechnicalRemark,
        deleteRemark: deleteTechnicalRemark,
        editRemark: editTechnicalRemark
    } = useMarketingInputRemarks(activityId, 'Technical');

    const {
        remarks: testRemarks,
        loading: testLoading,
        saveRemark: saveTestRemark,
        deleteRemark: deleteTestRemark,
        editRemark: editTestRemark
    } = useMarketingInputRemarks(activityId, 'Test');
    // section start for remark section

    const currentUser = localStorage.getItem('userId');

    useEffect(() => {
        const fetchActivityAndSpecs = async () => {
            try {
                // Fetch activity details
                const activityResponse = await axios.get(`http://localhost:5000/api/activities/${activityId}`);
                setActivity(activityResponse.data);

                // Fetch project details
                if (activityResponse.data.projectId) {
                    const projectResponse = await axios.get(`http://localhost:5000/api/projects/${activityResponse.data.projectId}`);
                    setProject(projectResponse.data);
                }

                // Fetch specifications
                const specsResponse = await axios.get(`http://localhost:5000/api/marketing-input/${activityId}`);
                setSubmittedData({
                    general: specsResponse.data.general || null,
                    technical: specsResponse.data.technical || null,
                    test: specsResponse.data.test || null
                });

                // Fetch uploaded files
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

    const handleChange = (e, specType) => {
        const { name, value, selectedOptions } = e.target;
        const updatedFormData = { ...formData[specType] };

        if (e.target.multiple) {
            updatedFormData[name] = Array.from(selectedOptions, option => option.value);
        } else {
            updatedFormData[name] = value;
        }

        setFormData(prev => ({
            ...prev,
            [specType]: updatedFormData,
        }));

        setErrors(prev => ({
            ...prev,
            [specType]: {
                ...prev[specType],
                [name]: '', // clear error for field when typing/selecting
            },
        }));
    };

    const validate = (specType) => {
        const newErrors = {};
        Object.entries(formData[specType]).forEach(([key, value]) => {
            if (!value || (Array.isArray(value) && value.length === 0)) {
                newErrors[key] = 'This field is required';
            }
        });
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const dataToSubmit = formData[selectedSpecType];
            if (!dataToSubmit) {
                alert("No data to submit");
                return;
            }

            console.log('🔍 Marketing Input submission - activityId:', activityId);
            console.log('🔍 Marketing Input submission - specType:', selectedSpecType);
            console.log('🔍 Marketing Input submission - data:', dataToSubmit);

            const res = await fetch('http://localhost:5000/api/marketing-input', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    specType: selectedSpecType,
                    data: dataToSubmit,
                    activityId: activityId
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                if (errorData.frozen) {
                    alert('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
                } else {
                    throw new Error(errorData.message || 'Submission failed');
                }
                return;
            }

            const responseData = await res.json();
            alert('✅ Submitted successfully!');

            // Update submitted data state
            setSubmittedData(prev => ({
                ...prev,
                [selectedSpecType]: dataToSubmit
            }));

            // Reset the form for the submitted spec type
            setFormData(prev => ({
                ...prev,
                [selectedSpecType]: selectedSpecType === 'general'
                    ? { ...initialGeneralData }
                    : selectedSpecType === 'technical'
                        ? { ...initialTechnicalData }
                        : { ...initialTestData }
            }));

            setSelectedSpecType(null);
        } catch (err) {
            console.error('Error submitting form:', err);
            alert('❌ Submission failed: ' + err.message);
        } finally {
            setSubmitting(false);
        }
    };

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
            if (err.response?.data?.frozen) {
                alert('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                alert('❌ Upload failed: ' + (err.response?.data?.message || err.message));
            }
        } finally {
            setUploading(false);
        }
    };

    const handleSpecTypeChange = (type) => {
        setSelectedSpecType(prev => prev === type ? null : type);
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

    const labelStyle = {
        fontWeight: '600',
        minWidth: '160px',
    };

    const inputStyle = {
        width: '100%',
        padding: '10px',
        borderRadius: '5px',
        border: '1px solid #ccc',
        marginBottom: '10px',
    };

    const formatLabel = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).replace('_', ' ');

    const formatValue = (key, value) => {
        if (!value) return '-';
        if (key.toLowerCase().includes('date')) return new Date(value).toLocaleDateString();
        if (typeof value === 'object') return Array.isArray(value) ? value.join(', ') : JSON.stringify(value);
        return value.toString();
    };

    const renderSubmittedSpecification = (specType) => {
        if (!submittedData[specType]) return null;

        const data = submittedData[specType];

        if (specType === 'general') {
            return (
                <div style={{ marginBottom: '40px', border: '1px solid #0ABAB5', borderRadius: '8px', padding: '20px' }}>
                    <h3 style={{ color: '#0ABAB5', borderBottom: '2px solid #0ABAB5', paddingBottom: '10px', marginBottom: '20px' }}>
                        General Specification
                    </h3>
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
                    <RemarkBox
                        specificationType="General"
                        remarks={generalRemarks}
                        onSaveRemark={saveGeneralRemark}
                        loading={generalLoading}
                        deleteRemark={deleteGeneralRemark}
                        editRemark={editGeneralRemark}
                        currentUser={currentUser}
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
                        gap: '40px',
                        '@media (max-width: 768px)': {
                            gridTemplateColumns: '1fr'
                        }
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
                    <RemarkBox
                        specificationType="Technical"
                        remarks={technicalRemarks}
                        onSaveRemark={saveTechnicalRemark}
                        loading={technicalLoading}
                        deleteRemark={deleteTechnicalRemark}
                        editRemark={editTechnicalRemark}
                        currentUser={currentUser}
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
                        gap: '40px',
                        '@media (max-width: 768px)': {
                            gridTemplateColumns: '1fr'
                        }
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
                    <RemarkBox
                        specificationType="Test"
                        remarks={testRemarks}
                        onSaveRemark={saveTestRemark}
                        loading={testLoading}
                        deleteRemark={deleteTestRemark}
                        editRemark={editTestRemark}
                        currentUser={currentUser}
                    />
                </div>
            );
        }
    };

    const renderForm = (specType) => {
        if (specType === 'technical') {
            const ecadFields = [
                { key: 'ratedVoltage', options: ['230V AC, 50Hz'] },
                { key: 'operatingVoltage', options: ['185-255V AC'] },
                { key: 'powerConsumption', options: ['21W'] },
                { key: 'luxAtDistance1' },
                { key: 'luxAtDistance2', options: ['300lm (1 led)'] },
                { key: 'colorsLED', options: ['Natural white 4000K'] },
                { key: 'productApplicationDayNight', options: ['D/N'] },
                { key: 'operatingCondition', options: ['Indoor', 'Outdoor'] },
                { key: 'operatingTempRange', options: ['-25 Degree C to +65 Degree C'] },
                { key: 'powerFactor', options: ['>0.5'] },
                { key: 'connectionDetails', options: ['0.5sqmm wire 1 meter'] },
                { key: 'pcbDetails', options: ['Natural white 4000k'] },
                { key: 'electricalLife', options: ['As per our Standard'] },
                { key: 'lvgp' },
                { key: 'ratedCurrent' },
            ];

            const mcadFields = [
                { key: 'functionType' },
                { key: 'contactType', options: ['NO', 'NC'] },
                { key: 'colourAsPerRAL' },
                { key: 'mechanicalCycle' },
                { key: 'mcadOperatingConditions', options: ['Indoor', 'Outdoor', 'As per our standard'] },
                { key: 'mcadOperatingTemp', options: ['As per our standard'] },
                { key: 'storageTemp', options: ['As per our standard'] },
                { key: 'operatingForces' },
                { key: 'maxOperatingDistance' },
                { key: 'degreeOfProtection', options: ['IP 20'] },
                { key: 'weightCriteria' },
                { key: 'mountingDetails', options: ['As per our standard'] },
                { key: 'flamabilityClass', options: ['As per our standard'] },
                { key: 'referenceDrawing', options: ['NA'] },
                { key: 'ratedInsulationVoltage' },
            ];

            const renderField = ({ key, options }) => {
                const showCustomInput = customInputs[specType][key] || false;

                const handleSelectChange = (e) => {
                    const value = e.target.value;
                    if (value === 'Other') {
                        setCustomInputs(prev => ({
                            ...prev,
                            [specType]: {
                                ...prev[specType],
                                [key]: true
                            }
                        }));
                    } else {
                        setCustomInputs(prev => ({
                            ...prev,
                            [specType]: {
                                ...prev[specType],
                                [key]: false
                            }
                        }));
                        handleChange(e, specType);
                    }
                };

                const handleCustomInputChange = (e) => {
                    const value = e.target.value;
                    // Update the form data with the custom value
                    setFormData(prev => ({
                        ...prev,
                        [specType]: {
                            ...prev[specType],
                            [key]: value
                        }
                    }));
                };

                return (
                    <div key={key}>
                        <label style={labelStyle}>{formatLabel(key)}:</label>
                        {options ? (
                            <>
                                <select
                                    name={key}
                                    value={showCustomInput ? 'Other' : (formData[specType][key] || '')}
                                    onChange={handleSelectChange}
                                    style={inputStyle}
                                >
                                    <option value="">Select</option>
                                    {options.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                    <option value="Other">Other</option>
                                </select>
                                {showCustomInput && (
                                    <input
                                        type="text"
                                        placeholder="Enter custom value..."
                                        value={formData[specType][key] || ''}
                                        onChange={handleCustomInputChange}
                                        style={{ ...inputStyle, marginTop: '8px' }}
                                    />
                                )}
                            </>
                        ) : (
                            <input
                                type="text"
                                name={key}
                                value={formData[specType][key]}
                                onChange={(e) => handleChange(e, specType)}
                                style={inputStyle}
                            />
                        )}
                        {errors[specType][key] && <div style={{ color: 'red' }}>{errors[specType][key]}</div>}
                    </div>
                );
            };

            return (
                <form onSubmit={handleSubmit} style={{ marginBottom: '40px', marginTop: '20px' }}>
                    <h3 style={{ color: '#0ABAB5' }}>ECAD (Electronics)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {ecadFields.map(renderField)}
                    </div>
                    <h3 style={{ color: '#0ABAB5', marginTop: '30px' }}>MCAD (Mechanical)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {mcadFields.map(renderField)}
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '30px' }}>
                        <button
                            type="submit"
                            style={{ backgroundColor: '#0ABAB5', color: '#fff', border: 'none', padding: '12px 30px', borderRadius: '6px', fontSize: '16px' }}
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Technical Specification'}
                        </button>
                    </div>
                </form>
            );
        }

        if (specType === 'test') {
            const testOptions = ['To be pass'];

            const ecadFields = [
                { key: 'surgeTest', label: 'Surge Test / EMI EMC (Up to 2Kv to 4Kv)' },
                { key: 'hvTest', label: 'HV Test (For Time and Vtg)' },
                { key: 'environmentTest', label: 'Environment Test' },
                { key: 'thermalTest', label: 'Thermal Test (Up to 50 Degree)' },
                { key: 'switchingTest', label: 'Switching Test (In Cycles)' },
                { key: 'waterSprayTest', label: 'Water Spray Test' },
                { key: 'ipRatingTest', label: 'IP Rating' },
            ];

            const mcadFields = [
                { key: 'weldingRequirement', label: 'Welding Requirement' },
                { key: 'insulationResistanceTest', label: 'Insulation Resistance Test' },
                { key: 'temperatureTest', label: 'Temperature Test' },
                { key: 'enduranceTest', label: 'Endurance Test' },
                { key: 'vibrationShockTest', label: 'Vibration & Shock Test and Other Tests' },
                { key: 'impactTest', label: 'Impact Test' },
                { key: 'saltSprayTest', label: 'Salt Spray Test' },
                { key: 'ingressProtectionDetails', label: 'Ingress Protection Details' },
            ];

            const renderTestField = ({ key, label }) => {
                const showCustomInput = customInputs.test[key] || false;

                const handleSelectChange = (e) => {
                    const value = e.target.value;
                    if (value === 'Other') {
                        setCustomInputs(prev => ({
                            ...prev,
                            test: {
                                ...prev.test,
                                [key]: true
                            }
                        }));
                    } else {
                        setCustomInputs(prev => ({
                            ...prev,
                            test: {
                                ...prev.test,
                                [key]: false
                            }
                        }));
                        handleChange(e, 'test');
                    }
                };

                const handleCustomInputChange = (e) => {
                    const value = e.target.value;
                    // Update the form data with the custom value
                    setFormData(prev => ({
                        ...prev,
                        test: {
                            ...prev.test,
                            [key]: value
                        }
                    }));
                };

                return (
                    <div key={key}>
                        <label style={labelStyle}>{label}:</label>
                        <select
                            name={key}
                            value={showCustomInput ? 'Other' : (formData.test[key] || '')}
                            onChange={handleSelectChange}
                            style={inputStyle}
                        >
                            <option value="">Select</option>
                            {testOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                            <option value="Other">Other</option>
                        </select>
                        {showCustomInput && (
                            <input
                                type="text"
                                placeholder="Enter custom value..."
                                value={formData.test[key] || ''}
                                onChange={handleCustomInputChange}
                                style={{ ...inputStyle, marginTop: '8px' }}
                            />
                        )}
                        {errors.test[key] && <div style={{ color: 'red' }}>{errors.test[key]}</div>}
                    </div>
                );
            };

            return (
                <form onSubmit={handleSubmit} style={{ marginBottom: '40px', marginTop: '20px' }}>
                    <h3 style={{ color: '#0ABAB5' }}>ECAD (Electronics)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {ecadFields.map(renderTestField)}
                    </div>
                    <h3 style={{ color: '#0ABAB5', marginTop: '30px' }}>MCAD (Mechanical)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                        {mcadFields.map(renderTestField)}
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '30px' }}>
                        <button
                            type="submit"
                            style={{ backgroundColor: '#0ABAB5', color: '#fff', border: 'none', padding: '12px 30px', borderRadius: '6px', fontSize: '16px' }}
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Test Specification'}
                        </button>
                    </div>
                </form>
            );
        }

        if (specType === 'general') {
            const generalFields = [
                'projectName', 'startDate', 'endDate', 'productType', 'productCategory', 'productApplication',
                'proposedVolume', 'proposedPrice', 'customerType', 'availability', 'customerDrawingSupport',
                'approvalRequired', 'safetyStandardsRef', 'protoSampleRequirement', 'referenceSample'
            ];

            return (
                <form onSubmit={handleSubmit} style={{ marginBottom: '40px', marginTop: '20px' }}>
                    <h3 style={{ color: '#0ABAB5' }}>General Specification</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                        {generalFields.map(key => {
                            const value = formData[specType][key];

                            if (key === 'approvalRequired') {
                                return (
                                    <div key={key} style={{ gridColumn: '1 / -1' }}>
                                        <label style={labelStyle}>Approval Required (UL/CSA/VDE/...):</label>
                                        <select
                                            name={key}
                                            multiple
                                            value={value}
                                            onChange={(e) => handleChange(e, specType)}
                                            style={{ ...inputStyle, height: '120px' }}
                                        >
                                            {['UL', 'CSA', 'VDE', "S'mark", 'CE', 'TUV'].map(option => (
                                                <option key={option} value={option}>{option}</option>
                                            ))}
                                        </select>
                                        {errors[specType][key] && <div style={{ color: 'red' }}>{errors[specType][key]}</div>}
                                    </div>
                                );
                            }

                            const inputType = key.toLowerCase().includes('date') ? 'date' : key === 'proposedVolume' || key === 'proposedPrice' ? 'number' : 'text';

                            if (['productCategory', 'customerType', 'availability','referenceSample', 'customerDrawingSupport'].includes(key)) {
                                const options = {
                                    productCategory: ['Industrial', 'Domestic', 'Other'],
                                    customerType: ['Local', 'Export', 'Special'],
                                    availability: ['Yes', 'No'],
                                    customerDrawingSupport: ['Yes', 'No'],
                                    protoSampleRequirement: ['Yes', 'No', 'Other'],
                                    referenceSample: ['Yes', 'No'],
                                };

                                const showCustomInput = customInputs[specType][key] || false;

                                const handleSelectChange = (e) => {
                                    const value = e.target.value;
                                    if (value === 'Other') {
                                        setCustomInputs(prev => ({
                                            ...prev,
                                            [specType]: {
                                                ...prev[specType],
                                                [key]: true
                                            }
                                        }));
                                    } else {
                                        setCustomInputs(prev => ({
                                            ...prev,
                                            [specType]: {
                                                ...prev[specType],
                                                [key]: false
                                            }
                                        }));
                                        handleChange(e, specType);
                                    }
                                };

                                const handleCustomInputChange = (e) => {
                                    const value = e.target.value;
                                    // Update the form data with the custom value
                                    setFormData(prev => ({
                                        ...prev,
                                        [specType]: {
                                            ...prev[specType],
                                            [key]: value
                                        }
                                    }));
                                };

                                return (
                                    <div key={key}>
                                        <label style={labelStyle}>{formatLabel(key)}:</label>
                                        <select
                                            name={key}
                                            value={showCustomInput ? 'Other' : (value || '')}
                                            onChange={handleSelectChange}
                                            style={inputStyle}
                                        >
                                            <option value="">Select</option>
                                            {options[key].map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                            <option value="Other">Other</option>
                                        </select>
                                        {showCustomInput && (
                                            <input
                                                type="text"
                                                placeholder="Enter custom value..."
                                                value={formData[specType][key] || ''}
                                                onChange={handleCustomInputChange}
                                                style={{ ...inputStyle, marginTop: '8px' }}
                                            />
                                        )}
                                        {errors[specType][key] && <div style={{ color: 'red' }}>{errors[specType][key]}</div>}
                                    </div>
                                );
                            }

                            return (
                                <div key={key}>
                                    <label style={labelStyle}>{formatLabel(key)}:</label>
                                    <input
                                        type={inputType}
                                        name={key}
                                        value={value}
                                        onChange={(e) => handleChange(e, specType)}
                                        style={inputStyle}
                                    />
                                    {errors[specType][key] && <div style={{ color: 'red' }}>{errors[specType][key]}</div>}
                                </div>
                            );
                        })}
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '30px' }}>
                        <button
                            type="submit"
                            style={{ backgroundColor: '#0ABAB5', color: '#fff', border: 'none', padding: '12px 30px', borderRadius: '6px', fontSize: '16px' }}
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit General Specification'}
                        </button>
                    </div>
                </form>
            );
        }
    };

    if (loading) return <div style={pageStyle}><p>Loading activity details...</p></div>;
    if (!activity) return <div style={pageStyle}><p>Activity not found.</p></div>;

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
                    Activity Details: {activity.name || '(Unnamed)'}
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

            <div>
                <button
                    onClick={() => handleSpecTypeChange('general')}
                    style={{
                        backgroundColor: selectedSpecType === 'general' ? '#0ABAB5' : '#ccc',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        marginRight: '10px',
                        cursor: 'pointer'
                    }}
                >
                    General Specification
                </button>
                <button
                    onClick={() => handleSpecTypeChange('technical')}
                    style={{
                        backgroundColor: selectedSpecType === 'technical' ? '#0ABAB5' : '#ccc',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        marginRight: '10px',
                        cursor: 'pointer'
                    }}
                >
                    Technical Specification
                </button>
                <button
                    onClick={() => handleSpecTypeChange('test')}
                    style={{
                        backgroundColor: selectedSpecType === 'test' ? '#0ABAB5' : '#ccc',
                        color: '#fff',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        cursor: 'pointer'
                    }}
                >
                    Test Specification
                </button>

                {selectedSpecType && renderForm(selectedSpecType)}
            </div>

            {/* Display submitted specifications */}
            {renderSubmittedSpecification('general')}
            {renderSubmittedSpecification('technical')}
            {renderSubmittedSpecification('test')}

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
        </div>
    );
};

export default ActivityDetailsPage;