import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ProjectList = ({ filter = 'all' }) => {
    const [projects, setProjects] = useState([]);
    const [activitiesMap, setActivitiesMap] = useState({}); // projectId -> activities
    const [loadingActivities, setLoadingActivities] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOption, setSortOption] = useState('name-asc');
    const navigate = useNavigate();

    useEffect(() => {
        axios.get('http://localhost:5000/api/projects')
            .then((res) => setProjects(res.data))
            .catch(err => console.error("❌ Error fetching projects:", err));
    }, []);

    useEffect(() => {
        // Only fetch activities if we're in 'all' filter mode (which needs Status column)
        if (filter !== 'all') {
            setActivitiesMap({});
            setLoadingActivities(false);
            return;
        }

        // Fetch activities for each project
        const fetchActivities = async () => {
            setLoadingActivities(true);
            const newMap = {};
            await Promise.all(
                projects.map(async (proj) => {
                    try {
                        const res = await axios.get(`http://localhost:5000/api/projects/${proj._id}/activities`);
                        newMap[proj._id] = res.data;
                    } catch (err) {
                        console.log(`⚠️ No activities found for project ${proj._id}:`, err.message);
                        newMap[proj._id] = [];
                    }
                })
            );
            setActivitiesMap(newMap);
            setLoadingActivities(false);
        };
        if (projects.length > 0) fetchActivities();
    }, [projects, filter]);

    // Handle project row click
    const handleProjectClick = (projectId) => {
        navigate(`/project/${projectId}/activities`);
    };

    // Filter and sort projects
    const filteredAndSortedProjects = projects
        .filter(project => {
            const searchLower = searchTerm.toLowerCase();
            const projectName = project.name?.toLowerCase() || '';
            const engineerName = project.assignedEngineer?.name?.toLowerCase() || '';

            return projectName.includes(searchLower) || engineerName.includes(searchLower);
        })
        .sort((a, b) => {
            switch (sortOption) {
                case 'name-asc':
                    return (a.name || '').localeCompare(b.name || '');
                case 'name-desc':
                    return (b.name || '').localeCompare(a.name || '');
                case 'date-asc':
                    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
                case 'date-desc':
                    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                default:
                    return 0;
            }
        });

    // Get table headers based on filter
    const getTableHeaders = () => {
        switch (filter) {
            case 'customer-wise':
                return ['Sr. No', 'Project Name', 'Start Date', 'End Date', 'Customer Name'];
            case 'engineer-wise':
                return ['Sr. No', 'Project Name', 'Start Date', 'End Date', 'Engineer Name'];
            case 'segment-wise':
                return ['Sr. No', 'Project Name', 'Start Date', 'End Date', 'Product Category'];
            default: // all
                return ['Sr. No', 'Name Of Project', 'Product Category', 'Customer Type', 'Customer Name', 'Start Date', 'End Date', 'Engineer\'s Name', 'Status'];
        }
    };

    // Get table row data based on filter
    const getTableRowData = (proj, index) => {
        switch (filter) {
            case 'customer-wise':
                return [
                    index + 1,
                    proj.name,
                    proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'N/A',
                    proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'N/A',
                    proj.customer?.name || proj.customerName || 'N/A'
                ];
            case 'engineer-wise':
                return [
                    index + 1,
                    proj.name,
                    proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'N/A',
                    proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'N/A',
                    proj.assignedEngineer?.name || 'N/A'
                ];
            case 'segment-wise':
                return [
                    index + 1,
                    proj.name,
                    proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'N/A',
                    proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'N/A',
                    // Display both category and commodity for segment-wise view
                    <div>
                        <div>{proj.category || 'N/A'}</div>
                        {proj.commodity && (
                            <div style={{ fontSize: '12px', color: '#666' }}>
                                Commodity: {proj.commodity}
                            </div>
                        )}
                    </div>
                ];
            default: // all
                return [
                    index + 1,
                    proj.name,
                    // Display both category and commodity for the Product Category column
                    <div>
                        <div>{proj.category || 'N/A'}</div>
                        {proj.commodity && (
                            <div style={{ fontSize: '13px', color: '#666' }}>
                                Commodity: {proj.commodity}
                            </div>
                        )}
                    </div>,
                    proj.marketingCustomerType || proj.customer?.customerType || 'N/A',
                    proj.customer?.name || proj.customerName || 'N/A',
                    proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'N/A',
                    proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'N/A',
                    proj.assignedEngineer?.name || 'N/A',
                    // Status column with activities
                    loadingActivities ? (
                        <span>Loading...</span>
                    ) : activitiesMap[proj._id] && activitiesMap[proj._id].length > 0 ? (
                        activitiesMap[proj._id].map((activity) => (
                            <div key={activity._id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>{activity.name}:</span>
                                <span style={{
                                    color: activity.frozen ? 'red' : 'green',
                                    fontWeight: 'bold'
                                }}>
                                    {activity.frozen ? 'Locked' : 'Unlocked'}
                                </span>
                            </div>
                        ))
                    ) : (
                        <span>No activities</span>
                    )
                ];
        }
    };

    return (
        <div style={{ padding: '6rem 2rem', fontFamily: 'Arial' }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#007755' }}>
                {filter === 'all' ? 'All Projects' :
                    filter === 'customer-wise' ? 'Customer-wise Projects' :
                        filter === 'engineer-wise' ? 'Engineer-wise Projects' :
                            filter === 'segment-wise' ? 'Segment-wise Projects' : 'All Projects'}
            </h2>

            {/* Search and Sort Controls */}
            <div style={{
                display: 'flex',
                gap: '30px',
                marginBottom: '2rem',
                flexWrap: 'wrap',
                alignItems: 'center'
            }}>
                {/* Search Field */}
                <div style={{
                    position: 'relative',
                    flex: '1',
                    minWidth: '200px'
                }}>
                    <input
                        type="text"
                        placeholder="Search by Project Name or Engineer Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '95%',
                            padding: '15px 50px 15px 20px',
                            border: '2px solid #e0e0e0',
                            borderRadius: '30px',
                            fontSize: '16px',
                            outline: 'none',
                            transition: 'all 0.3s ease',
                            backgroundColor: '#fff',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                            fontWeight: '500'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#0ABAB5';
                            e.target.style.boxShadow = '0 6px 20px rgba(10,186,181,0.15)';
                            e.target.style.transform = 'translateY(-2px)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e0e0e0';
                            e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    />
                    {/* Search Icon */}
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{
                            position: 'absolute',
                            right: '20px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#0ABAB5',
                            pointerEvents: 'none'
                        }}
                    >
                        <path
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>

                {/* Sort Dropdown */}
                <div style={{
                    position: 'relative',
                    minWidth: '220px'
                }}>
                    <select
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '15px 45px 15px 20px',
                            border: '2px solid #e0e0e0',
                            borderRadius: '30px',
                            fontSize: '16px',
                            outline: 'none',
                            transition: 'all 0.3s ease',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                            appearance: 'none',
                            fontWeight: '500'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = '#0ABAB5';
                            e.target.style.boxShadow = '0 6px 20px rgba(10,186,181,0.15)';
                            e.target.style.transform = 'translateY(-2px)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = '#e0e0e0';
                            e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        <option value="name-asc">Project Name (A-Z)</option>
                        <option value="name-desc">Project Name (Z-A)</option>
                        <option value="date-asc">Date Modified (Oldest First)</option>
                        <option value="date-desc">Date Modified (Newest First)</option>
                    </select>
                    {/* Custom Dropdown Arrow */}
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{
                            position: 'absolute',
                            right: '20px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#0ABAB5',
                            pointerEvents: 'none',
                            transition: 'transform 0.2s ease'
                        }}
                    >
                        <path
                            d="M6 9l6 6 6-6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>

                {/* Results Count */}
                <div style={{
                    padding: '12px 20px',
                    backgroundColor: '#f0f9ff',
                    borderRadius: '25px',
                    color: '#0ABAB5',
                    fontSize: '14px',
                    fontWeight: '600',
                    border: '2px solid #e0f7fa',
                    boxShadow: '0 2px 8px rgba(10,186,181,0.1)',
                    transition: 'all 0.3s ease'
                }}>
                    {filteredAndSortedProjects.length} of {projects.length} projects
                </div>
            </div>

            {projects.length === 0 ? (
                <p>No projects added yet.</p>
            ) : (
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    borderRadius: '8px',
                    overflow: 'hidden'
                }}>
                    <thead style={{ backgroundColor: '#007755', color: 'white' }}>
                        <tr>
                            {getTableHeaders().map((header, index) => (
                                <th key={index} style={thStyle}>{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAndSortedProjects.map((proj, index) => (
                            <tr
                                key={proj._id}
                                style={{
                                    backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white',
                                    transition: 'all 0.2s ease',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#f0f9ff';
                                    e.currentTarget.style.transform = 'scale(1.01)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#f9f9f9' : 'white';
                                    e.currentTarget.style.transform = 'scale(1)';
                                }}
                                onClick={() => handleProjectClick(proj._id)}
                            >
                                {getTableRowData(proj, index).map((cellData, cellIndex) => (
                                    <td key={cellIndex} style={tdStyle}>
                                        {cellData}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* No Results Message */}
            {projects.length > 0 && filteredAndSortedProjects.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    color: '#666',
                    fontSize: '18px'
                }}>
                    No projects found matching "{searchTerm}"
                </div>
            )}
        </div>
    );
};

const thStyle = {
    padding: '12px 15px',
    textAlign: 'left',
    borderBottom: '1px solid #ddd'
};

const tdStyle = {
    padding: '12px 15px',
    borderBottom: '1px solid #ddd'
};

export default ProjectList;