// src/pages/ProjectActivities.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const ProjectActivities = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();

    const [activities, setActivities] = useState([]);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [selectedActivityId, setSelectedActivityId] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;
        const abortController = new AbortController();

        const fetchData = async () => {
            if (!projectId || !isMounted) return;

            setLoading(true);
            setError(null);

            try {
                // 1. Fetch project details
                const projectRes = await axios.get(
                    `http://localhost:5000/api/projects/${projectId}`,
                    { signal: abortController.signal }
                );
                if (!isMounted) return;
                setProject(projectRes.data);

                // 2. Fetch activities with PROPER sorting
                let activitiesData = [];
                try {
                    const response = await axios.get(
                        `http://localhost:5000/api/projects/${projectId}/activities`,
                        { signal: abortController.signal }
                    );
                    activitiesData = response.data;
                } catch (error) {
                    if (error.code === 'ERR_CANCELED') return;

                    console.log("🔄 Falling back to legacy endpoint");
                    const legacyResponse = await axios.get(
                        `http://localhost:5000/api/activities/project/${projectId}`,
                        { signal: abortController.signal }
                    );
                    activitiesData = legacyResponse.data;
                }

                if (!isMounted) return;

                // 3. CHECK FOR DESIGN REVIEW WITH BLOODY PRECISION
                const designReviews = activitiesData.filter(activity =>
                    activity.name.toLowerCase().trim() === 'design review'
                );

                // 💥 IF MULTIPLE DESIGN REVIEWS EXIST - DELETE DUPLICATES!
                if (designReviews.length > 1) {
                    console.warn("💥 MULTIPLE DESIGN REVIEWS FOUND - CLEANING UP!");

                    // Keep the oldest one, delete the rest
                    const sortedReviews = designReviews.sort((a, b) =>
                        new Date(a.createdAt) - new Date(b.createdAt)
                    );
                    const keepId = sortedReviews[0]._id;

                    // Delete duplicates (skip if request fails)
                    for (let i = 1; i < sortedReviews.length; i++) {
                        try {
                            await axios.delete(
                                `http://localhost:5000/api/activities/${sortedReviews[i]._id}`,
                                { signal: abortController.signal }
                            );
                            console.log(`🗑️ Deleted duplicate Design Review: ${sortedReviews[i]._id}`);
                        } catch (deleteError) {
                            console.error("Failed to delete duplicate:", deleteError);
                        }
                    }

                    // Refetch activities after cleanup
                    const cleanResponse = await axios.get(
                        `http://localhost:5000/api/projects/${projectId}/activities`,
                        { signal: abortController.signal }
                    );
                    activitiesData = cleanResponse.data;
                }

                // 4. CREATE DESIGN REVIEW IF MISSING (WITH BLOODY SAFETY)
                const hasDesignReview = activitiesData.some(activity =>
                    activity.name.toLowerCase().trim() === 'design review'
                );

                if (!hasDesignReview) {
                    try {
                        await axios.post(
                            'http://localhost:5000/api/activities',
                            {
                                name: "Design Review",
                                description: "Initial review/ Intermediate review/ Final review stages",
                                projectId: projectId,
                                type: "design-review"
                            },
                            {
                                signal: abortController.signal,
                                timeout: 5000
                            }
                        );

                        // Refetch to get updated list with proper order
                        const updatedResponse = await axios.get(
                            `http://localhost:5000/api/projects/${projectId}/activities`,
                            { signal: abortController.signal }
                        );
                        activitiesData = updatedResponse.data;
                    } catch (createError) {
                        if (createError.response?.data?.duplicate) {
                            // Duplicate was created by another request - refetch
                            const updatedResponse = await axios.get(
                                `http://localhost:5000/api/projects/${projectId}/activities`,
                                { signal: abortController.signal }
                            );
                            activitiesData = updatedResponse.data;
                        } else {
                            console.error("❌ Design Review creation failed:", createError);
                        }
                    }
                }

                if (!isMounted) return;

                // 5. ENSURE PROPER ORDER: Design Review should be LAST
                const sortedActivities = activitiesData.sort((a, b) => {
                    // Design Review always goes last
                    if (a.name.toLowerCase().trim() === 'design review') return 1;
                    if (b.name.toLowerCase().trim() === 'design review') return -1;

                    // Then sort by creation date
                    return new Date(a.createdAt) - new Date(b.createdAt);
                });

                setActivities(sortedActivities);

            } catch (err) {
                if (isMounted && err.code !== 'ERR_CANCELED') {
                    console.error("💥 FETCH ERROR:", err);
                    setError("Failed to load data. Please try again.");
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchData();

        return () => {
            isMounted = false;
            abortController.abort();
        };
    }, [projectId]);

    const handleActivityClick = (activity) => {
        const name = activity.name.trim().toLowerCase();

        // All activities now have real MongoDB IDs, no need for temp handling
        if (name === "feasibility study") {
            navigate(`/activities/${activity._id}/feasibility-study`);
        } else if (name === "design and development plan") {
            navigate(`/activities/${activity._id}/design-dev-plan`);
        } else if (name === "design review") {
            navigate(`/activities/${activity._id}/design-review`);
        } else {
            navigate(`/activity/${activity._id}`);
        }
    };

    const containerStyle = {
        padding: '2rem',
        paddingTop: '100px',
        backgroundColor: '#f5f7fa',
        minHeight: '100vh',
        fontFamily: 'Poppins, sans-serif',
    };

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

    const activitiesHeaderStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem',
    };

    const headingStyle = {
        margin: 0,
        fontSize: '1.5rem',
        color: '#333',
    };

    const listStyle = {
        listStyle: 'none',
        padding: 0,
    };

    const listItemStyle = {
        background: '#fff',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '1rem',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    };

    const cardContentStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '1rem',
    };

    const textContainerStyle = {
        flexGrow: 1,
        cursor: 'pointer',
    };

    const buttonStyle = {
        padding: '8px 16px',
        backgroundColor: '#0ABAB5',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        transition: 'transform 0.2s ease, background-color 0.2s ease',
        whiteSpace: 'nowrap',
    };

    const buttonHoverStyle = {
        backgroundColor: '#007755',
        transform: 'scale(1.05)',
    };

    return (
        <div style={containerStyle}>
            {loading ? (
                <p>Loading project details...</p>
            ) : error ? (
                <p style={{ color: 'red' }}>{error}</p>
            ) : project ? (
                <>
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

                            {project.customer && (
                                <div style={infoItemStyle}>
                                    <span style={infoLabelStyle}>Customer</span>
                                    <span style={infoValueStyle}>
                                        {project.customer?.name || 'Not specified'}
                                    </span>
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

                            {/* <div style={infoItemStyle}>
                                <span style={infoLabelStyle}>Customer</span>
                                <span style={infoValueStyle}>
                                    {project.customer?.name || 'Not specified'}
                                </span>
                            </div> */}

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

                    <div style={activitiesHeaderStyle}>
                        <h2 style={headingStyle}>Activities</h2>
                    </div>

                    {activities.length > 0 ? (
                        <ul style={listStyle}>
                            {activities.map((activity, index) => (
                                <li
                                    key={activity._id}
                                    style={listItemStyle}
                                    onClick={() => handleActivityClick(activity)}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.15)';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
                                    }}
                                >
                                    <div style={cardContentStyle}>
                                        <div
                                            style={textContainerStyle}
                                            onClick={() => handleActivityClick(activity)}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                                                <span style={{
                                                    backgroundColor: '#007755',
                                                    color: 'white',
                                                    borderRadius: '50%',
                                                    width: '24px',
                                                    height: '24px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '12px',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {index + 1}
                                                </span>
                                                <strong>{activity.name}</strong>
                                            </div>
                                            <p>{activity.description}</p>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>Status</span>
                                            <div style={{
                                                width: '16px',
                                                height: '16px',
                                                borderRadius: '50%',
                                                backgroundColor: activity.frozen ? '#dc2626' : '#16a34a',
                                                border: '2px solid white',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                            }} title={activity.frozen ? 'Locked' : 'Unlocked'}></div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>Loading activities...</p>
                    )}
                </>
            ) : (
                <p>Project not found</p>
            )}

            <Sidebar
                projectId={projectId}
                activityId={selectedActivityId}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />
        </div>
    );
};

export default ProjectActivities;