import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ProjectFollowUpPage = () => {
    const [projects, setProjects] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [selectedProject, setSelectedProject] = useState('all');
    const [sendingAlert, setSendingAlert] = useState({});

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        filterData();
    }, [projects, fromDate, toDate, selectedProject]);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/projects');
            const projectsWithActivities = await Promise.all(
                response.data.map(async (project) => {
                    try {
                        const activitiesResponse = await axios.get(`http://localhost:5000/api/projects/${project._id}/activities`);
                        return {
                            ...project,
                            activities: activitiesResponse.data
                        };
                    } catch (error) {
                        console.error(`Error fetching activities for project ${project._id}:`, error);
                        return {
                            ...project,
                            activities: []
                        };
                    }
                })
            );
            setProjects(projectsWithActivities);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterData = () => {
        let filtered = projects;

        // Filter by date range
        if (fromDate && toDate) {
            const from = new Date(fromDate);
            const to = new Date(toDate);
            filtered = filtered.filter(project => {
                const projectStartDate = project.startDate ? new Date(project.startDate) : null;
                const projectEndDate = project.endDate ? new Date(project.endDate) : null;

                if (projectStartDate && projectEndDate) {
                    return projectStartDate >= from && projectEndDate <= to;
                } else if (projectStartDate) {
                    return projectStartDate >= from;
                } else if (projectEndDate) {
                    return projectEndDate <= to;
                }
                return false;
            });
        }

        // Filter by selected project
        if (selectedProject !== 'all') {
            filtered = filtered.filter(project => project._id === selectedProject);
        }

        setFilteredData(filtered);
    };

    const getPendingActivities = (activities) => {
        return activities.filter(activity => !activity.frozen);
    };

    const getActivitiesWithinDeadline = (activities) => {
        const today = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);
        
        return activities.filter(activity => {
            // If activity has an endDate, check if it's within reasonable timeframe
            if (activity.endDate) {
                const deadline = new Date(activity.endDate);
                return deadline >= sixMonthsAgo; // Show activities with deadlines in last 6 months or future
            }
            // If no endDate, show activities created in the last 6 months
            if (activity.createdAt) {
                const createdDate = new Date(activity.createdAt);
                return createdDate >= sixMonthsAgo;
            }
            // If no dates at all, show the activity anyway
            return true;
        });
    };

    const handleSendAlert = async (projectId, engineerEmail, engineerName, pendingActivities) => {
        if (!projectId || projectId === 'undefined' || projectId === 'null') {
            alert('Invalid project ID. Cannot send alert.');
            console.error('Invalid projectId:', projectId);
            return;
        }
        try {
            setSendingAlert(prev => ({ ...prev, [projectId]: true }));
            const url = `http://localhost:5000/api/projects/${projectId}/send-alert`;
            console.log('Sending alert to URL:', url, 'with projectId:', projectId);
            const response = await axios.post(url, {
                engineerEmail,
                engineerName,
                pendingActivities
            });

            alert('Alert email sent successfully!');
        } catch (error) {
            console.error('Error sending alert:', error);
            alert('Failed to send alert email. Please try again.');
        } finally {
            setSendingAlert(prev => ({ ...prev, [projectId]: false }));
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    if (loading) {
        return (
            <div style={{ paddingTop: '80px', marginLeft: '50px', textAlign: 'center' }}>
                <div style={{ fontSize: '18px', color: '#666' }}>Loading projects...</div>
            </div>
        );
    }

    return (
        <div style={{ paddingTop: '80px', marginLeft: '50px', marginRight: '50px' }}>
            <h1 style={{ color: '#007755', marginBottom: '30px', fontSize: '28px', fontWeight: 'bold' }}>
                Project Follow-up Dashboard
            </h1>

            {/* Filters Section */}
            <div style={{
                backgroundColor: '#ffffff',
                padding: '25px',
                borderRadius: '12px',
                marginBottom: '30px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                border: '1px solid #eaeaea',
                transition: 'all 0.3s ease'
            }}>
                <h3 style={{
                    marginBottom: '20px',
                    color: '#2c3e50',
                    fontSize: '18px',
                    fontWeight: '600',
                    letterSpacing: '0.5px'
                }}>Filter Options</h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '30px',
                    alignItems: 'end'
                }}>
                    {/* From Date */}
                    <div>
                        <label style={{
                            display: 'block',
                            marginBottom: '12px',
                            fontWeight: '600',
                            color: '#34495e',
                            fontSize: '14px',
                            letterSpacing: '0.3px'
                        }}>
                            From Date
                        </label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            style={{
                                width: '50%',
                                padding: '14px 16px',
                                border: '1px solid #dfe6e9',
                                borderRadius: '8px',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'all 0.3s ease',
                                backgroundColor: '#f8f9fa',
                                color: '#2d3436',
                                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                                ':hover': {
                                    borderColor: '#b2bec3',
                                    backgroundColor: '#ffffff'
                                },
                                ':focus': {
                                    borderColor: '#007755',
                                    boxShadow: '0 0 0 3px rgba(0,119,85,0.1)',
                                    backgroundColor: '#ffffff'
                                }
                            }}
                        />
                    </div>

                    {/* To Date */}
                    <div>
                        <label style={{
                            display: 'block',
                            marginBottom: '12px',
                            fontWeight: '600',
                            color: '#34495e',
                            fontSize: '14px',
                            letterSpacing: '0.3px'
                        }}>
                            To Date
                        </label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            style={{
                                width: '50%',
                                padding: '14px 16px',
                                border: '1px solid #dfe6e9',
                                borderRadius: '8px',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'all 0.3s ease',
                                backgroundColor: '#f8f9fa',
                                color: '#2d3436',
                                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                                ':hover': {
                                    borderColor: '#b2bec3',
                                    backgroundColor: '#ffffff'
                                },
                                ':focus': {
                                    borderColor: '#007755',
                                    boxShadow: '0 0 0 3px rgba(0,119,85,0.1)',
                                    backgroundColor: '#ffffff'
                                }
                            }}
                        />
                    </div>

                    {/* Project Dropdown */}
                    <div>
                        <label style={{
                            display: 'block',
                            marginBottom: '12px',
                            fontWeight: '600',
                            color: '#34495e',
                            fontSize: '14px',
                            letterSpacing: '0.3px'
                        }}>
                            Project
                        </label>
                        <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            style={{
                                width: '70%',
                                padding: '14px 16px',
                                border: '1px solid #dfe6e9',
                                borderRadius: '8px',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'all 0.3s ease',
                                backgroundColor: '#f8f9fa',
                                color: '#2d3436',
                                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                                appearance: 'none',
                                backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%232c3e50%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 16px center',
                                backgroundSize: '10px',
                                ':hover': {
                                    borderColor: '#b2bec3',
                                    backgroundColor: '#ffffff'
                                },
                                ':focus': {
                                    borderColor: '#007755',
                                    boxShadow: '0 0 0 3px rgba(0,119,85,0.1)',
                                    backgroundColor: '#ffffff'
                                }
                            }}
                        >
                            <option value="all">All Projects</option>
                            {projects.map(project => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Summary and Table - Only show when both dates are selected */}
            {fromDate && toDate ? (
                <>
                    {/* Results Summary */}
                    <div style={{
                        backgroundColor: '#e8f5e8',
                        padding: '15px 20px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        border: '1px solid #4caf50'
                    }}>
                        <span style={{ fontWeight: '600', color: '#2e7d32' }}>
                            Showing {filteredData.length} project(s)
                            {` from ${formatDate(fromDate)} to ${formatDate(toDate)}`}
                            {selectedProject !== 'all' && ` for selected project`}
                        </span>
                    </div>

                    {/* Table */}
                    {filteredData.length === 0 ? (
                        <div style={{
                            textAlign: 'center',
                            padding: '40px',
                            color: '#666',
                            fontSize: '16px',
                            backgroundColor: '#f9f9f9',
                            borderRadius: '8px'
                        }}>
                            No projects found matching the selected criteria.
                        </div>
                    ) : (
                        <div style={{
                            overflowX: 'auto',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            borderRadius: '8px'
                        }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                backgroundColor: 'white'
                            }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#007755', color: 'white' }}>
                                        <th style={tableHeaderStyle}>Sr. No</th>
                                        <th style={tableHeaderStyle}>Project Name</th>
                                        <th style={tableHeaderStyle}>Activity Details</th>
                                        <th style={tableHeaderStyle}>Pending Activities</th>
                                        <th style={tableHeaderStyle}>Assigned Engineer</th>
                                        <th style={tableHeaderStyle}>Throw Alert</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.map((project, index) => {
                                        const pendingActivities = getPendingActivities(project.activities);
                                        const activitiesWithinDeadline = getActivitiesWithinDeadline(project.activities);

                                        return (
                                            <tr key={project._id} style={{
                                                backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white',
                                                transition: 'background-color 0.2s ease'
                                            }}
                                                onMouseEnter={(e) => e.target.parentElement.style.backgroundColor = '#f0f9ff'}
                                                onMouseLeave={(e) => e.target.parentElement.style.backgroundColor = index % 2 === 0 ? '#f9f9f9' : 'white'}>

                                                <td style={tableCellStyle}>{index + 1}</td>

                                                <td style={tableCellStyle}>
                                                    <div style={{ fontWeight: '600', color: '#333' }}>
                                                        {project.name}
                                                    </div>
                                                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                                        {formatDate(project.startDate)} - {formatDate(project.endDate)}
                                                    </div>
                                                </td>

                                                <td style={tableCellStyle}>
                                                    <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                                                        {activitiesWithinDeadline.length > 0 ? (
                                                            activitiesWithinDeadline.map(activity => (
                                                                <div key={activity._id} style={{
                                                                    padding: '6px 8px',
                                                                    margin: '4px 0',
                                                                    backgroundColor: activity.frozen ? '#e8f5e8' : '#fff3e0',
                                                                    borderRadius: '4px',
                                                                    borderLeft: `3px solid ${activity.frozen ? '#4caf50' : '#ff9800'}`
                                                                }}>
                                                                    <div style={{ fontWeight: '500', fontSize: '13px' }}>
                                                                        {activity.name}
                                                                    </div>
                                                                    {activity.endDate && (
                                                                        <div style={{ fontSize: '11px', color: '#666' }}>
                                                                            Deadline: {formatDate(activity.endDate)}
                                                                        </div>
                                                                    )}
                                                                    <div style={{ fontSize: '11px', color: activity.frozen ? '#4caf50' : '#ff9800' }}>
                                                                        {activity.frozen ? '✓ Completed' : '⏳ Pending'}
                                                                    </div>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <span style={{ color: '#999', fontSize: '12px' }}>No activities within deadline</span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td style={tableCellStyle}>
                                                    <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                                                        {pendingActivities.length > 0 ? (
                                                            pendingActivities.map(activity => (
                                                                <div key={activity._id} style={{
                                                                    padding: '6px 8px',
                                                                    margin: '4px 0',
                                                                    backgroundColor: '#ffebee',
                                                                    borderRadius: '4px',
                                                                    borderLeft: '3px solid #f44336'
                                                                }}>
                                                                    <div style={{ fontWeight: '500', fontSize: '13px', color: '#d32f2f' }}>
                                                                        {activity.name}
                                                                    </div>
                                                                    {activity.endDate && (
                                                                        <div style={{ fontSize: '11px', color: '#666' }}>
                                                                            Deadline: {formatDate(activity.endDate)}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <span style={{ color: '#4caf50', fontSize: '12px', fontWeight: '500' }}>
                                                                ✓ All activities completed
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td style={tableCellStyle}>
                                                    {project.assignedEngineer ? (
                                                        <div>
                                                            <div style={{ fontWeight: '500', color: '#333' }}>
                                                                {project.assignedEngineer.name}
                                                            </div>
                                                            <div style={{ fontSize: '11px', color: '#666' }}>
                                                                {project.assignedEngineer.email}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: '#999', fontSize: '12px' }}>Not assigned</span>
                                                    )}
                                                </td>

                                                <td style={tableCellStyle}>
                                                    {project.assignedEngineer && pendingActivities.length > 0 ? (
                                                        <div style={{ display: 'flex', gap: '8px' }}>
                                                            <button
                                                                onClick={() => handleSendAlert(
                                                                    project._id,
                                                                    project.assignedEngineer.email,
                                                                    project.assignedEngineer.name,
                                                                    pendingActivities
                                                                )}
                                                                disabled={sendingAlert[project._id]}
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    backgroundColor: '#4caf50',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '4px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '12px',
                                                                    fontWeight: '500',
                                                                    transition: 'background-color 0.2s ease'
                                                                }}
                                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
                                                            >
                                                                {sendingAlert[project._id] ? 'Sending...' : '✓ Yes'}
                                                            </button>
                                                            <button
                                                                style={{
                                                                    padding: '6px 12px',
                                                                    backgroundColor: '#f44336',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '4px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '12px',
                                                                    fontWeight: '500',
                                                                    transition: 'background-color 0.2s ease'
                                                                }}
                                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#d32f2f'}
                                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                                                            >
                                                                ✗ No
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: '#999', fontSize: '12px' }}>
                                                            {!project.assignedEngineer ? 'No engineer assigned' : 'No pending activities'}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            ) : (
                <div style={{
                    textAlign: 'center',
                    padding: '60px 40px',
                    color: '#666',
                    fontSize: '18px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '12px',
                    marginTop: '20px',
                    border: '2px dashed #ddd'
                }}>
                    <div style={{ marginBottom: '15px', fontSize: '24px', color: '#007755' }}></div>
                    <div style={{ fontWeight: '600', color: '#333', marginBottom: '10px' }}>
                        Select Date Range
                    </div>
                    <div style={{ color: '#666', fontSize: '16px' }}>
                        Kindly select the duration for which you want project summary.
                    </div>
                </div>
            )}
        </div>
    );
};

const tableHeaderStyle = {
    padding: '15px 12px',
    textAlign: 'left',
    fontWeight: '600',
    fontSize: '14px',
    borderBottom: '2px solid #ddd'
};

const tableCellStyle = {
    padding: '12px',
    borderBottom: '1px solid #eee',
    verticalAlign: 'top'
};

export default ProjectFollowUpPage;