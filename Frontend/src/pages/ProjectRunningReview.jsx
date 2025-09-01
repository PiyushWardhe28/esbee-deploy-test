import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

// Error Boundary Component
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#FF5252' }}>
                    <h2>Something went wrong.</h2>
                    <p>Please refresh the page and try again.</p>
                    <details style={{ color: '#666', marginTop: '1rem' }}>
                        {this.state.error?.toString()}
                    </details>
                </div>
            );
        }

        return this.props.children;
    }
}

// SmileyFace Component with enhanced cues
const SmileyFace = ({ completed, onClick }) => {
    const [isAnimating, setIsAnimating] = useState(false);
    const handleClick = () => {
        setIsAnimating(true);
        onClick();
        setTimeout(() => setIsAnimating(false), 200);
    };
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'transform 0.18s',
                transform: isAnimating ? 'scale(1.18)' : 'scale(1)'
            }}
            onClick={handleClick}
            title={completed ? "Mark as incomplete" : "Mark as complete"}
        >
            {completed ? (
                <svg width="28" height="28" viewBox="0 0 28 28">
                    <circle cx="14" cy="14" r="12" fill="#FCF259" />
                    <ellipse cx="10" cy="12" rx="2" ry="2" fill="#fff" />
                    <ellipse cx="18" cy="12" rx="2" ry="2" fill="#fff" />
                    <ellipse cx="10" cy="12" rx="1" ry="1" fill="#333" />
                    <ellipse cx="18" cy="12" rx="1" ry="1" fill="#333" />
                    <path d="M10 16 q4 6 8 0" stroke="#fff" strokeWidth="1.3" fill="none" />
                    <path d="M10 16 q4 5.1 8 0" stroke="#333" strokeWidth="1.4" fill="none" />
                </svg>
            ) : (
                <svg width="28" height="28" viewBox="0 0 28 28">
                    <circle cx="14" cy="14" r="12" fill="#FF5252" />
                    <ellipse cx="10" cy="12" rx="2" ry="2" fill="#fff" />
                    <ellipse cx="18" cy="12" rx="2" ry="2" fill="#fff" />
                    <ellipse cx="10" cy="12" rx="1" ry="1" fill="#333" />
                    <ellipse cx="18" cy="12" rx="1" ry="1" fill="#333" />
                    <path d="M10 20 q4 -6 8 0" stroke="#fff" strokeWidth="1.3" fill="none" />
                    <path d="M10 20 q4 -5.1 8 0" stroke="#333" strokeWidth="1.4" fill="none" />
                </svg>
            )}
        </span>
    );
};

// Column widths definition with fallback values
const columnWidths = {
    serialNumber: '60px',
    projectName: '250px',
    detailedInfo: '300px',
    dateColumn: '220px',
    addDate: '80px',
    hodRemark: '220px',
    submit: '80px',
    cancel: '80px',
    actions: '150px'
};

const darkGreen = '#007755';
const thStyle = {
    padding: '12px 15px',
    textAlign: 'left',
    borderBottom: '1px solid #ddd',
    whiteSpace: 'nowrap',
    top: 0,
    backgroundColor: darkGreen,
    color: 'white',
    zIndex: 200,
    fontWeight: 'bold',
    fontSize: '1rem',
    boxSizing: 'border-box'
};

const tdStyle = {
    padding: '12px 15px',
    borderBottom: '1px solid #eee',
    verticalAlign: 'top',
    overflow: 'hidden',
    boxSizing: 'border-box',
    whiteSpace: 'normal',
    fontSize: '0.97rem'
};

const buttonCommon = {
    padding: '8px 12px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'background 0.15s, transform 0.12s, box-shadow 0.12s'
};

const buttonStyles = {
    add: {
        ...buttonCommon,
        backgroundColor: '#13afab',
        color: 'white'
    },
    submit: {
        ...buttonCommon,
        backgroundColor: '#4CAF50',
        color: 'white'
    },
    cancel: {
        ...buttonCommon,
        backgroundColor: '#FF5252',
        color: 'white'
    },
    edit: {
        ...buttonCommon,
        backgroundColor: '#2196F3',
        color: 'white'
    },
    delete: {
        ...buttonCommon,
        backgroundColor: '#FF5252',
        color: 'white'
    },
    other: {
        ...buttonCommon,
        backgroundColor: '#0ABAB5',
        color: 'white'
    }
};

const inputBase = {
    padding: '10px',
    borderRadius: '12px',
    border: '2px solid #e0e0e0',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.18s, box-shadow 0.18s, transform 0.18s'
};

const searchInputStyle = {
    ...inputBase,
    width: '100%',
    minWidth: '220px',
    maxWidth: '450px',
    backgroundColor: '#fff',
    fontWeight: 500
};

const dateInputStyle = {
    ...inputBase,
    minWidth: '120px',
    maxWidth: '180px'
};

const tableContainerStyle = {
    overflow: 'auto',
    position: 'relative',
    maxHeight: '72vh',
    width: '100%',
    background: '#fafcff',
    borderRadius: '16px',
    boxShadow: '0 2px 18px 0 rgba(10,186,181, 0.08)',
    overflowX: 'hidden', // Prevent horizontal scrollbar from showing behind fixed columns
    clipPath: 'inset(0 0 0 0)'
};

const scrollBarCustom = `
    ::-webkit-scrollbar { height: 10px; width: 10px; background: #efefef;}
    ::-webkit-scrollbar-thumb { background: ${darkGreen}; border-radius: 14px; }
`;

const headingStyle = {
    fontSize: '2.1rem',
    fontWeight: 700,
    color: '#0ABAB5',
    letterSpacing: '1px',
    marginBottom: '1.5rem'
};

const controlBarStyle = {
    display: 'flex',
    gap: '34px',
    marginBottom: '2.2rem',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderRadius: '10px'
};

const labelStyle = {
    marginBottom: '5px',
    fontSize: '15px',
    fontWeight: 500,
    color: '#13afab'
};

const ProjectRunningReview = () => {
    const [projects, setProjects] = useState([]);
    const [activitiesMap, setActivitiesMap] = useState({});
    const [loadingActivities, setLoadingActivities] = useState(false);
    const [sortOption, setSortOption] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [statusValues, setStatusValues] = useState({});
    const [dateValues, setDateValues] = useState({});
    const [remarkValues, setRemarkValues] = useState({});
    const [remarkCounts, setRemarkCounts] = useState({});
    const [additionalDateColumns, setAdditionalDateColumns] = useState({});
    const [remarkCompletion, setRemarkCompletion] = useState({});
    const [submittedReviews, setSubmittedReviews] = useState({});
    const [editMode, setEditMode] = useState({});
    const [reviewData, setReviewData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hodDateValues, setHodDateValues] = useState({});
    const [hodRemarkValues, setHodRemarkValues] = useState({});
    const [hodRemarkCompletion, setHodRemarkCompletion] = useState({});

    // Debounce search term
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    // ... filterProjectsByDateRange function
    const filterProjectsByDateRange = (projectsList) => {
        if (!fromDate && !toDate) return projectsList;
        return projectsList.filter(project => {
            const projectStartDate = project.startDate ? new Date(project.startDate) : null;
            const projectEndDate = project.endDate ? new Date(project.endDate) : null;
            if (!projectStartDate && !projectEndDate) return false;

            let from = null;
            let to = null;
            if (fromDate) {
                from = new Date(fromDate);
                from.setHours(0, 0, 0, 0);
            }
            if (toDate) {
                to = new Date(toDate);
                to.setHours(23, 59, 59, 999);
            }
            if (from && to) {
                return (projectStartDate && projectStartDate >= from && projectStartDate <= to) ||
                    (projectEndDate && projectEndDate >= from && projectEndDate <= to);
            } else if (from) {
                return (projectStartDate && projectStartDate >= from) ||
                    (projectEndDate && projectEndDate >= from);
            } else if (to) {
                return (projectStartDate && projectStartDate <= to) ||
                    (projectEndDate && projectEndDate <= to);
            }
            return true;
        });
    };

    // HOD Handler
    const handleHodDateChange = (projectId, value) => {
        setHodDateValues(prev => ({
            ...prev,
            [projectId]: value
        }));
    };

    const handleHodRemarkChange = (projectId, value) => {
        setHodRemarkValues(prev => ({
            ...prev,
            [projectId]: value
        }));
    };

    const toggleHodRemarkCompletion = (projectId) => {
        setHodRemarkCompletion(prev => ({
            ...prev,
            [projectId]: !prev[projectId]
        }));
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [projectsRes, reviewsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/projects'),
                    axios.get('http://localhost:5000/api/project-running-reviews')
                ]);

                setProjects(projectsRes.data);

                const reviewsByProject = {};
                reviewsRes.data.forEach(review => {
                    if (!reviewsByProject[review.projectId]) {
                        reviewsByProject[review.projectId] = [];
                    }
                    reviewsByProject[review.projectId].push(review);
                });
                setSubmittedReviews(reviewsByProject);
                setError(null);
            } catch (err) {
                console.error("❌ Error fetching data:", err);
                setError("Failed to load data. Please try again.");
                toast.error("Failed to load data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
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
    }, [projects]);

    // Filter and sort projects
    const filteredAndSortedProjects = filterProjectsByDateRange(
        projects.filter(project => {
            const searchLower = debouncedSearchTerm.toLowerCase();
            const projectName = project.name?.toLowerCase() || '';
            const engineerName = project.assignedEngineer?.name?.toLowerCase() || '';
            const customerName = project.customer?.name?.toLowerCase() || project.customerName?.toLowerCase() || '';
            const productCategory = project.category?.toLowerCase() || '';
            return (
                projectName.includes(searchLower) ||
                engineerName.includes(searchLower) ||
                customerName.includes(searchLower) ||
                productCategory.includes(searchLower)
            );
        })
    ).sort((a, b) => {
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

    const handleStatusChange = (projectId, value) => {
        setStatusValues(prev => ({
            ...prev,
            [projectId]: value
        }));
    };

    const handleDateChange = (projectId, dateIndex, value) => {
        setDateValues(prev => {
            const projectDates = prev[projectId] || {};
            return {
                ...prev,
                [projectId]: {
                    ...projectDates,
                    [dateIndex]: value
                }
            };
        });
    };

    const handleRemarkChange = (projectId, dateIndex, remarkIndex, value) => {
        setRemarkValues(prev => {
            const projectRemarks = prev[projectId] || {};
            const dateRemarks = projectRemarks[dateIndex] || {};
            return {
                ...prev,
                [projectId]: {
                    ...projectRemarks,
                    [dateIndex]: {
                        ...dateRemarks,
                        [remarkIndex]: value
                    }
                }
            };
        });
    };

    const toggleRemarkCompletion = (projectId, dateIndex, remarkIndex) => {
        setRemarkCompletion(prev => {
            const projectRemarks = prev[projectId] || {};
            const dateRemarks = projectRemarks[dateIndex] || {};
            const newState = {
                ...prev,
                [projectId]: {
                    ...projectRemarks,
                    [dateIndex]: {
                        ...dateRemarks,
                        [remarkIndex]: !dateRemarks[remarkIndex]
                    }
                }
            };
            return newState;
        });
    };

    const addDateColumn = (projectId) => {
        const projectSubmittedReviews = submittedReviews[projectId] || [];
        let maxSubmittedDatesForProject = 0;
        projectSubmittedReviews.forEach(review => {
            if (review.dateEntries && review.dateEntries.length > maxSubmittedDatesForProject) {
                maxSubmittedDatesForProject = review.dateEntries.length;
            }
        });
        setAdditionalDateColumns(prev => {
            const currentCount = prev[projectId] || 0;
            if (currentCount < 10 - maxSubmittedDatesForProject) {
                return {
                    ...prev,
                    [projectId]: currentCount + 1
                };
            }
            return prev;
        });
    };

    const addRemarkField = (projectId, dateIndex) => {
        setRemarkCounts(prev => {
            const projectRemarks = prev[projectId] || {};
            const dateRemarks = projectRemarks[dateIndex] || 0;
            return {
                ...prev,
                [projectId]: {
                    ...projectRemarks,
                    [dateIndex]: dateRemarks + 1
                }
            };
        });
    };

    const handleSubmit = async (projectId) => {
        try {
            const project = projects.find(p => p._id === projectId);
            if (!project) return;

            // Get the maximum date columns from submitted reviews for this project
            const projectSubmittedReviews = submittedReviews[projectId] || [];
            let maxSubmittedDatesForProject = 0;
            projectSubmittedReviews.forEach(review => {
                if (review.dateEntries && review.dateEntries.length > maxSubmittedDatesForProject) {
                    maxSubmittedDatesForProject = review.dateEntries.length;
                }
            });

            const hodDateValue = hodDateValues[projectId];
            const hodRemarkValue = hodRemarkValues[projectId];
            let hodRemarkEntry = null;

            if (hodDateValue && hodRemarkValue && hodRemarkValue.trim() !== '') {
                hodRemarkEntry = {
                    date: new Date(hodDateValue),
                    remark: {
                        text: hodRemarkValue.trim(),
                        completed: hodRemarkCompletion[projectId] || false
                    }
                };
            }

            // Prepare date entries data
            const dateEntries = [];
            const dateCount = additionalDateColumns[projectId] || 0;

            for (let i = 0; i <= dateCount; i++) {
                const dateValue = dateValues[projectId]?.[i];
                const remarks = [];

                // Collect all remarks for this date
                if (remarkValues[projectId]?.[i]) {
                    Object.entries(remarkValues[projectId][i]).forEach(([index, remark]) => {
                        if (remark && remark.trim() !== '') {
                            const isCompleted = remarkCompletion[projectId]?.[i]?.[index] || false;
                            remarks.push({
                                text: remark.trim(),
                                completed: isCompleted
                            });
                        }
                    });
                }

                if (dateValue) {
                    dateEntries.push({
                        date: new Date(dateValue),
                        remarks: remarks,
                        completionStatus: 'Not Completed'
                    });
                }
            }

            const reviewData = {
                projectId: project._id,
                projectName: project.name,
                engineerName: project.assignedEngineer?.name || '',
                customerName: project.customer?.name || project.customerName || '',
                startDate: project.startDate ? new Date(project.startDate) : null,
                endDate: project.endDate ? new Date(project.endDate) : null,
                productCategory: project.category || '',
                commodity: project.commodity || '',
                status: statusValues[projectId] || 'Inforce',
                hodRemark: hodRemarkEntry,
                dateEntries: dateEntries
            };

            const response = await axios.post(
                'http://localhost:5000/api/project-running-reviews',
                reviewData
            );
            toast.success('Project review submitted successfully!');
            console.log('Review saved:', response.data);

            setSubmittedReviews(prev => {
                const updatedReviews = { ...prev };
                if (!updatedReviews[projectId]) {
                    updatedReviews[projectId] = [];
                }
                updatedReviews[projectId].unshift(response.data); // Add at the beginning
                return updatedReviews;
            });

            // Reset form for this project
            setStatusValues(prev => ({ ...prev, [projectId]: 'Inforce' }));
            setDateValues(prev => ({ ...prev, [projectId]: {} }));
            setRemarkValues(prev => ({ ...prev, [projectId]: {} }));
            setRemarkCounts(prev => ({ ...prev, [projectId]: {} }));
            setRemarkCompletion(prev => ({ ...prev, [projectId]: {} }));
            setAdditionalDateColumns(prev => ({ ...prev, [projectId]: 0 }));

        } catch (error) {
            console.error('Error submitting review:', error);
            toast.error('Failed to submit project review');
        }
    };

    const handleCancel = (projectId) => {
        setStatusValues(prev => ({ ...prev, [projectId]: 'Inforce' }));
        setDateValues(prev => ({ ...prev, [projectId]: {} }));
        setRemarkValues(prev => ({ ...prev, [projectId]: {} }));
        setRemarkCounts(prev => ({ ...prev, [projectId]: {} }));
        setRemarkCompletion(prev => ({ ...prev, [projectId]: {} }));
        setAdditionalDateColumns(prev => ({ ...prev, [projectId]: 0 }));
        setHodDateValues(prev => ({ ...prev, [projectId]: '' }));
        setHodRemarkValues(prev => ({ ...prev, [projectId]: '' }));
        setHodRemarkCompletion(prev => ({ ...prev, [projectId]: false }));

        toast.info('Form cancelled');
    };

    const handleEdit = (reviewId, projectId) => {
        const review = submittedReviews[projectId].find(r => r._id === reviewId);
        if (review) {
            setEditMode(prev => ({ ...prev, [reviewId]: true }));
            setReviewData(prev => ({ ...prev, [reviewId]: { ...review } }));

            setStatusValues(prev => ({ ...prev, [projectId]: review.status }));

            const dateValuesObj = {};
            review.dateEntries.forEach((entry, index) => {
                dateValuesObj[index] = new Date(entry.date).toISOString().split('T')[0];
            });
            setDateValues(prev => ({ ...prev, [projectId]: dateValuesObj }));

            const remarkValuesObj = {};
            const remarkCountsObj = {};
            const remarkCompletionObj = {};

            review.dateEntries.forEach((entry, dateIndex) => {
                remarkValuesObj[dateIndex] = {};
                remarkCountsObj[dateIndex] = entry.remarks.length - 1;
                remarkCompletionObj[dateIndex] = {};
                entry.remarks.forEach((remark, remarkIndex) => {
                    remarkValuesObj[dateIndex][remarkIndex] = remark.text;
                    remarkCompletionObj[dateIndex][remarkIndex] = remark.completed;
                });
            });

            setRemarkValues(prev => ({ ...prev, [projectId]: remarkValuesObj }));
            setRemarkCounts(prev => ({ ...prev, [projectId]: remarkCountsObj }));
            setRemarkCompletion(prev => ({ ...prev, [projectId]: remarkCompletionObj }));
            setAdditionalDateColumns(prev => ({ ...prev, [projectId]: review.dateEntries.length - 1 }));

            // Set HOD remark values if they exist
            if (review.hodRemark) {
                setHodDateValues(prev => ({
                    ...prev,
                    [projectId]: new Date(review.hodRemark.date).toISOString().split('T')[0]
                }));
                setHodRemarkValues(prev => ({
                    ...prev,
                    [projectId]: review.hodRemark.remark.text
                }));
                setHodRemarkCompletion(prev => ({
                    ...prev,
                    [projectId]: review.hodRemark.remark.completed
                }));
            } else {
                // Reset HOD values if no HOD remark exists
                setHodDateValues(prev => ({ ...prev, [projectId]: '' }));
                setHodRemarkValues(prev => ({ ...prev, [projectId]: '' }));
                setHodRemarkCompletion(prev => ({ ...prev, [projectId]: false }));
            }
        }
    };

    const handleSaveEdit = async (reviewId, projectId) => {
        try {
            const updatedReview = reviewData[reviewId];
            if (!updatedReview) {
                toast.error('Review data not found');
                return;
            }
            const response = await axios.put(
                `http://localhost:5000/api/project-running-reviews/${reviewId}`,
                updatedReview
            );
            toast.success('Review updated successfully!');
            setSubmittedReviews(prev => {
                const updatedReviews = { ...prev };
                const index = updatedReviews[projectId].findIndex(r => r._id === reviewId);
                if (index !== -1) {
                    updatedReviews[projectId][index] = response.data;
                }
                return updatedReviews;
            });
            setEditMode(prev => ({ ...prev, [reviewId]: false }));
        } catch (error) {
            console.error('Error updating review:', error);
            toast.error('Failed to update review');
        }
    };

    const handleCancelEdit = (reviewId, projectId) => {
        setEditMode(prev => ({ ...prev, [reviewId]: false }));
        setStatusValues(prev => ({ ...prev, [projectId]: 'Inforce' }));
        setDateValues(prev => ({ ...prev, [projectId]: {} }));
        setRemarkValues(prev => ({ ...prev, [projectId]: {} }));
        setRemarkCounts(prev => ({ ...prev, [projectId]: {} }));
        setRemarkCompletion(prev => ({ ...prev, [projectId]: {} }));
        setAdditionalDateColumns(prev => ({ ...prev, [projectId]: 0 }));
    };

    const handleDelete = async (reviewId, projectId) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            try {
                await axios.delete(`http://localhost:5000/api/project-running-reviews/${reviewId}`);
                toast.success('Review deleted successfully!');
                setSubmittedReviews(prev => {
                    const updatedReviews = { ...prev };
                    if (updatedReviews[projectId]) {
                        updatedReviews[projectId] = updatedReviews[projectId].filter(r => r._id !== reviewId);
                        if (updatedReviews[projectId].length === 0) {
                            delete updatedReviews[projectId];
                        }
                    }
                    return updatedReviews;
                });
            } catch (error) {
                console.error('Error deleting review:', error);
                if (error.response && error.response.status === 404) {
                    toast.error('Review not found. It may have already been deleted.');
                } else {
                    toast.error('Failed to delete review');
                }
            }
        }
    };

    const handleReviewDataChange = (reviewId, field, value) => {
        setReviewData(prev => ({
            ...prev,
            [reviewId]: {
                ...prev[reviewId],
                [field]: value
            }
        }));
    };

    const handleHodRemarkChangeInEdit = (reviewId, field, value) => {
        setReviewData(prev => {
            const updatedReview = { ...prev[reviewId] };
            if (!updatedReview.hodRemark) {
                updatedReview.hodRemark = {
                    date: new Date(),
                    remark: {
                        text: '',
                        completed: false
                    }
                };
            }
            if (field === 'hodDate') {
                updatedReview.hodRemark.date = new Date(value);
            } else if (field === 'hodRemarkText') {
                updatedReview.hodRemark.remark.text = value;
            } else if (field === 'hodRemarkCompleted') {
                updatedReview.hodRemark.remark.completed = value;
            }
            return {
                ...prev,
                [reviewId]: updatedReview
            };
        });
    };

    const handleDateEntryChange = (reviewId, dateIndex, field, value) => {
        setReviewData(prev => {
            const updatedReview = { ...prev[reviewId] };
            updatedReview.dateEntries[dateIndex][field] = value;
            return {
                ...prev,
                [reviewId]: updatedReview
            };
        });
    };

    const handleRemarkChangeInEdit = (reviewId, dateIndex, remarkIndex, field, value) => {
        setReviewData(prev => {
            const updatedReview = { ...prev[reviewId] };
            updatedReview.dateEntries[dateIndex].remarks[remarkIndex][field] = value;
            return {
                ...prev,
                [reviewId]: updatedReview
            };
        });
    };

    const filterReviewsByDateRange = (reviews) => {
        if (!fromDate && !toDate) return reviews;
        return reviews.filter(review => {
            const hasMatchingDate = review.dateEntries.some(entry => {
                const entryDate = new Date(entry.date);
                entryDate.setHours(0, 0, 0, 0);
                let from = null;
                let to = null;
                if (fromDate) {
                    from = new Date(fromDate);
                    from.setHours(0, 0, 0, 0);
                }
                if (toDate) {
                    to = new Date(toDate);
                    to.setHours(23, 59, 59, 999);
                }
                if (from && to) {
                    return entryDate >= from && entryDate <= to;
                } else if (from) {
                    return entryDate >= from;
                } else if (to) {
                    return entryDate <= to;
                }
                return true;
            });
            return hasMatchingDate;
        });
    };

    const getTableHeaders = () => {
        const headers = [
            { title: 'Sr. No', width: columnWidths.serialNumber },
            { title: 'Name of Project', width: columnWidths.projectName },
            { title: 'Detailed Information', width: columnWidths.detailedInfo }
        ];
        let maxActiveDateColumns = 0;
        Object.values(additionalDateColumns).forEach(count => {
            if (count + 1 > maxActiveDateColumns) maxActiveDateColumns = count + 1;
        });
        let maxSubmittedDateColumns = 0;
        Object.values(submittedReviews).forEach(reviews => {
            reviews.forEach(review => {
                if (review.dateEntries && review.dateEntries.length > maxSubmittedDateColumns) {
                    maxSubmittedDateColumns = review.dateEntries.length;
                }
            });
        });
        const totalDateColumns = Math.max(maxActiveDateColumns, maxSubmittedDateColumns, 1);

        for (let i = 1; i <= totalDateColumns; i++) {
            headers.push({
                title: `Date ${i}`,
                width: columnWidths.dateColumn || '220px'
            });
        }

        headers.push({
            title: 'HOD Remark',
            width: columnWidths.hodRemark || '220px'
        });

        headers.push(
            { title: 'Add Date', width: columnWidths.addDate || '80px' },
            { title: 'Submit', width: columnWidths.submit || '80px' },
            { title: 'Cancel', width: columnWidths.cancel || '80px' }
        );
        const hasSubmittedReviews = Object.keys(submittedReviews).length > 0;
        if (hasSubmittedReviews) {
            headers.push({ title: 'Actions', width: columnWidths.actions || '150px' });
        }
        return headers;
    };

    const getTableRowData = (proj, index) => {
        const additionalColumnsCount = additionalDateColumns[proj._id] || 0;
        const rowData = [
            index + 1,
            <div key={`project-title-${proj._id}`}>
                <div style={{ marginBottom: '10px', fontWeight: 'bold', color: '#13afab' }}>{proj.name}</div>
                <select
                    key={`status-${proj._id}`}
                    value={statusValues[proj._id] || 'Inforce'}
                    onChange={(e) => handleStatusChange(proj._id, e.target.value)}
                    style={{
                        padding: '8px',
                        borderRadius: '8px',
                        border: '1px solid #13afab',
                        background: '#f6ffff',
                        width: '40%',
                        outline: 'none'
                    }}
                >
                    <option value="Inforce">Inforce</option>
                    <option value="Hold">Hold</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>,
            <div key={`details-${proj._id}`}>
                <div>Engineer's Name: {proj.assignedEngineer?.name || 'N/A'}</div>
                <div>Customer Name: {proj.customer?.name || proj.customerName || 'N/A'}</div>
                <div>Commodity: {proj.commodity || 'N/A'}</div>
                <div>Start Date: {proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'N/A'}</div>
                <div>End Date: {proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'N/A'}</div>
                <div>Product Category: {proj.category || 'N/A'}</div>
            </div>
        ];

        const tableHeaders = getTableHeaders();
        const totalDateColumns = tableHeaders.filter(header => header.title.startsWith('Date')).length;
        const projectSubmittedReviews = submittedReviews[proj._id] || [];
        let maxSubmittedDatesForProject = 0;
        projectSubmittedReviews.forEach(review => {
            if (review.dateEntries && review.dateEntries.length > maxSubmittedDatesForProject) {
                maxSubmittedDatesForProject = review.dateEntries.length;
            }
        });

        for (let i = 0; i < totalDateColumns; i++) {
            if (i >= maxSubmittedDatesForProject && i <= additionalColumnsCount + maxSubmittedDatesForProject) {
                const adjustedIndex = i - maxSubmittedDatesForProject;
                rowData.push(
                    <div key={`date-container-${i}-${proj._id}`}>
                        <input
                            key={`date-${i}-${proj._id}`}
                            type="date"
                            value={dateValues[proj._id]?.[adjustedIndex] || ''}
                            onChange={(e) => handleDateChange(proj._id, adjustedIndex, e.target.value)}
                            style={dateInputStyle}
                        />
                        <div key={`remarks-container-${i}-${proj._id}`}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                                <input
                                    key={`remark-${i}-0-${proj._id}`}
                                    type="text"
                                    value={remarkValues[proj._id]?.[adjustedIndex]?.[0] || ''}
                                    onChange={(e) => handleRemarkChange(proj._id, adjustedIndex, 0, e.target.value)}
                                    placeholder="Enter your remark 1 here"
                                    style={{
                                        ...inputBase,
                                        backgroundColor: remarkValues[proj._id]?.[adjustedIndex]?.[0] ? '#F8F8F8' : 'white',
                                        color: '#0F0E0E',
                                        width: '95%',
                                        marginRight: '8px'
                                    }}
                                />
                                <SmileyFace
                                    completed={remarkCompletion[proj._id]?.[adjustedIndex]?.[0] || false}
                                    onClick={() => toggleRemarkCompletion(proj._id, adjustedIndex, 0)}
                                />
                            </div>
                            {remarkCounts[proj._id] && remarkCounts[proj._id][adjustedIndex] &&
                                Array.from({ length: remarkCounts[proj._id][adjustedIndex] }).map((_, remarkIndex) => (
                                    <div key={`remark-row-${i}-${remarkIndex + 1}-${proj._id}`} style={{ display: 'flex', alignItems: 'center', marginTop: '5px' }}>
                                        <input
                                            key={`remark-${i}-${remarkIndex + 1}-${proj._id}`}
                                            type="text"
                                            value={remarkValues[proj._id]?.[adjustedIndex]?.[remarkIndex + 1] || ''}
                                            onChange={(e) => handleRemarkChange(proj._id, adjustedIndex, remarkIndex + 1, e.target.value)}
                                            placeholder={`Enter your remark ${remarkIndex + 2} here`}
                                            style={{
                                                ...inputBase,
                                                backgroundColor: remarkValues[proj._id]?.[adjustedIndex]?.[remarkIndex + 1] ? '#F8F8F8' : 'white',
                                                color: '#0F0E0E',
                                                width: '95%',
                                                marginRight: '8px'
                                            }}
                                        />
                                        <SmileyFace
                                            completed={remarkCompletion[proj._id]?.[adjustedIndex]?.[remarkIndex + 1] || false}
                                            onClick={() => toggleRemarkCompletion(proj._id, adjustedIndex, remarkIndex + 1)}
                                        />
                                    </div>
                                ))
                            }
                            <button
                                onClick={() => addRemarkField(proj._id, adjustedIndex)}
                                style={{
                                    ...buttonStyles.add,
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.filter = 'brightness(1.15)';
                                    e.target.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.filter = 'brightness(1)';
                                    e.target.style.transform = 'translateY(0)';
                                }}
                            >
                                Add Remark
                            </button>
                        </div>
                    </div>
                );
            } else {
                rowData.push(<div key={`empty-date-${i}-${proj._id}`}></div>);
            }
        }

        rowData.push(
            <div key={`hod-remark-${proj._id}`}>
                <input
                    type="date"
                    value={hodDateValues[proj._id] || ''}
                    onChange={(e) => handleHodDateChange(proj._id, e.target.value)}
                    style={dateInputStyle}
                />
                <div style={{ display: 'flex', alignItems: 'center', marginTop: '5px' }}>
                    <input
                        type="text"
                        value={hodRemarkValues[proj._id] || ''}
                        onChange={(e) => handleHodRemarkChange(proj._id, e.target.value)}
                        placeholder="Enter HOD remark here"
                        style={{
                            ...inputBase,
                            backgroundColor: hodRemarkValues[proj._id] ? '#F8F8F8' : 'white',
                            color: '#0F0E0E',
                            width: '95%',
                            marginRight: '8px'
                        }}
                    />
                </div>
            </div>
        );

        rowData.push(
            <button
                key={`add-${proj._id}`}
                onClick={() => addDateColumn(proj._id)}
                style={{
                    ...buttonStyles.add,
                    transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.target.style.filter = 'brightness(1.15)';
                    e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.filter = 'brightness(1)';
                    e.target.style.transform = 'scale(1)';
                }}
            >
                +
            </button>,
            <button
                key={`submit-${proj._id}`}
                onClick={() => handleSubmit(proj._id)}
                style={{
                    ...buttonStyles.submit,
                    transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.target.style.filter = 'brightness(1.15)';
                    e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.filter = 'brightness(1)';
                    e.target.style.transform = 'translateY(0)';
                }}
            >
                ✓
            </button>,
            <button
                key={`cancel-${proj._id}`}
                onClick={() => handleCancel(proj._id)}
                style={{
                    ...buttonStyles.cancel,
                    transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.target.style.filter = 'brightness(1.15)';
                    e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.filter = 'brightness(1)';
                    e.target.style.transform = 'translateY(0)';
                }}
            >
                ✕
            </button>
        );

        const hasSubmittedReviews = Object.keys(submittedReviews).length > 0;
        if (hasSubmittedReviews) {
            rowData.push(<div key={`actions-${proj._id}`}></div>);
        }
        while (rowData.length < tableHeaders.length) {
            rowData.push(<div key={`empty-${rowData.length}-${proj._id}`}></div>);
        }
        return rowData;
    };

    const getSubmittedReviewRowData = (review, project, index) => {
        const isEditing = editMode[review._id];
        const tableHeaders = getTableHeaders();
        const rowData = [
            index + 1,
            <div key={`project-title-${review._id}`}>
                <div style={{ marginBottom: '10px', fontWeight: 'bold', color: '#13afab' }}>{review.projectName}</div>
                {isEditing ? (
                    <select
                        value={reviewData[review._id]?.status || review.status}
                        onChange={(e) => handleReviewDataChange(review._id, 'status', e.target.value)}
                        style={{
                            ...inputBase,
                            borderRadius: '8px',
                            border: '1px solid #13afab',
                            width: '40%',
                        }}
                    >
                        <option value="Inforce">Inforce</option>
                        <option value="Hold">Hold</option>
                        <option value="Completed">Completed</option>
                    </select>
                ) : (
                    <div style={{ padding: '8px', color: '#555' }}>{review.status}</div>
                )}
            </div>,
            <div key={`details-${review._id}`}>
                <div>Engineer's Name: {review.engineerName || 'N/A'}</div>
                <div>Customer Name: {review.customerName || 'N/A'}</div>
                <div>Commodity: {review.commodity || 'N/A'}</div>
                <div>Start Date: {review.startDate ? new Date(review.startDate).toLocaleDateString() : 'N/A'}</div>
                <div>End Date: {review.endDate ? new Date(review.endDate).toLocaleDateString() : 'N/A'}</div>
                <div>Product Category: {review.productCategory || 'N/A'}</div>
            </div>
        ];
        const totalDateColumns = tableHeaders.filter(header => header.title.startsWith('Date')).length;

        for (let i = 0; i < totalDateColumns; i++) {
            if (i < review.dateEntries.length) {
                const dateEntry = review.dateEntries[i];
                rowData.push(
                    <div key={`date-container-${i}-${review._id}`}>
                        {isEditing ? (
                            <input
                                type="date"
                                value={new Date(dateEntry.date).toISOString().split('T')[0]}
                                onChange={(e) => handleDateEntryChange(review._id, i, 'date', e.target.value)}
                                style={dateInputStyle}
                            />
                        ) : (
                            <div style={{ padding: '8px', color: '#555', marginBottom: '10px' }}>
                                {new Date(dateEntry.date).toLocaleDateString()}
                            </div>
                        )}
                        <div key={`remarks-container-${i}-${review._id}`}>
                            {dateEntry.remarks.map((remark, remarkIndex) => (
                                <div key={`remark-row-${i}-${remarkIndex}-${review._id}`} style={{ display: 'flex', alignItems: 'center', marginTop: '5px' }}>
                                    {isEditing ? (
                                        <>
                                            <input
                                                type="text"
                                                value={reviewData[review._id]?.dateEntries[i]?.remarks[remarkIndex]?.text || remark.text}
                                                onChange={(e) => handleRemarkChangeInEdit(review._id, i, remarkIndex, 'text', e.target.value)}
                                                placeholder={`Enter your remark ${remarkIndex + 1} here`}
                                                style={{
                                                    ...inputBase,
                                                    backgroundColor: '#F8F8F8',
                                                    color: '#0F0E0E',
                                                    width: '95%',
                                                    marginRight: '8px'
                                                }}
                                            />
                                            <SmileyFace
                                                completed={reviewData[review._id]?.dateEntries[i]?.remarks[remarkIndex]?.completed || false}
                                                onClick={() => handleRemarkChangeInEdit(review._id, i, remarkIndex, 'completed', !remark.completed)}
                                            />
                                        </>
                                    ) : (
                                        <>
                                            <div style={{
                                                padding: '8px',
                                                borderRadius: '4px',
                                                border: '1px solid #ddd',
                                                backgroundColor: '#F8F8F8',
                                                color: '#0F0E0E',
                                                width: '95%',
                                                marginRight: '8px',
                                                textDecoration: remark.completed ? 'line-through' : 'none'
                                            }}>
                                                {remark.text}
                                            </div>
                                            <SmileyFace
                                                completed={remark.completed || false}
                                                onClick={() => { }}
                                            />
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            } else {
                rowData.push(<div key={`empty-date-${i}-${review._id}`}></div>);
            }
        }

        rowData.push(
            <div key={`hod-remark-${review._id}`}>
                {isEditing ? (
                    <>
                        <input
                            type="date"
                            value={reviewData[review._id]?.hodRemark ?
                                new Date(reviewData[review._id].hodRemark.date).toISOString().split('T')[0] :
                                ''}
                            onChange={(e) => handleHodRemarkChangeInEdit(review._id, 'hodDate', e.target.value)}
                            style={dateInputStyle}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: '5px' }}>
                            <input
                                type="text"
                                value={reviewData[review._id]?.hodRemark?.remark.text || ''}
                                onChange={(e) => handleHodRemarkChangeInEdit(review._id, 'hodRemarkText', e.target.value)}
                                placeholder="Enter HOD remark here"
                                style={{
                                    ...inputBase,
                                    backgroundColor: '#F8F8F8',
                                    color: '#0F0E0E',
                                    width: '95%',
                                    marginRight: '8px'
                                }}
                            />
                            <SmileyFace
                                completed={reviewData[review._id]?.hodRemark?.remark.completed || false}
                                onClick={() => handleHodRemarkChangeInEdit(review._id, 'hodRemarkCompleted', !reviewData[review._id]?.hodRemark?.remark.completed)}
                            />
                        </div>
                    </>
                ) : (
                    review.hodRemark ? (
                        <div>
                            <div style={{ padding: '8px', color: '#555', marginBottom: '5px' }}>
                                {new Date(review.hodRemark.date).toLocaleDateString()}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{
                                    padding: '8px',
                                    borderRadius: '4px',
                                    border: '1px solid #ddd',
                                    backgroundColor: '#F8F8F8',
                                    color: '#0F0E0E',
                                    width: '95%',
                                    marginRight: '8px',
                                    textDecoration: review.hodRemark.remark.completed ? 'line-through' : 'none'
                                }}>
                                    {review.hodRemark.remark.text}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '8px', color: '#999', fontStyle: 'italic' }}>No HOD Remark</div>
                    )
                )}
            </div>
        );

        rowData.push(<div key={`add-empty-${review._id}`}></div>);
        rowData.push(<div key={`submit-empty-${review._id}`}></div>);
        rowData.push(<div key={`cancel-empty-${review._id}`}></div>);
        rowData.push(
            <div key={`actions-${review._id}`} style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                {isEditing ? (
                    <>
                        <button
                            onClick={() => handleSaveEdit(review._id, review.projectId)}
                            style={buttonStyles.submit}
                        >
                            Save
                        </button>
                        <button
                            onClick={() => handleCancelEdit(review._id, review.projectId)}
                            style={buttonStyles.cancel}
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            onClick={() => handleEdit(review._id, review.projectId)}
                            style={buttonStyles.edit}
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => handleDelete(review._id, review.projectId)}
                            style={buttonStyles.delete}
                        >
                            Delete
                        </button>
                    </>
                )}
            </div>
        );

        while (rowData.length < tableHeaders.length) {
            rowData.push(<div key={`empty-${rowData.length}-${review._id}`}></div>);
        }
        return rowData;
    };

    const tableHeaders = getTableHeaders();

    return (
        <div style={{ padding: '6rem 2rem 2rem 2rem', fontFamily: 'Arial, Helvetica, sans-serif' }}>
            <style>{scrollBarCustom}</style>
            <div style={{ paddingTop: '2px', marginLeft: '8px' }}>
                <h1 style={headingStyle}>Project Running Review Page</h1>
            </div>

            <div style={controlBarStyle}>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '220px' }}>
                    <label htmlFor="project-search" style={labelStyle}>Search Project / Engineer / Customer / Category</label>
                    <div style={{ position: 'relative', width: '100%' }}>
                        <input
                            id="project-search"
                            type="text"
                            placeholder="Type to search..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={searchInputStyle}
                            onFocus={e => {
                                e.target.style.borderColor = '#0ABAB5';
                                e.target.style.boxShadow = '0 3px 12px rgba(10,186,181,0.15)';
                                e.target.style.transform = 'scale(1.03)';
                            }}
                            onBlur={e => {
                                e.target.style.borderColor = '#e0e0e0';
                                e.target.style.boxShadow = 'none';
                                e.target.style.transform = 'scale(1)';
                            }}
                        />
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            style={{
                                position: 'absolute',
                                right: '520px',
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
                </div>
                <div style={{
                    display: 'flex', gap: '18px', alignItems: 'flex-end', minWidth: '220px', flexWrap: 'wrap'
                }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={labelStyle}>From Date</label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={e => setFromDate(e.target.value)}
                            style={dateInputStyle}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <label style={labelStyle}>To Date</label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={e => setToDate(e.target.value)}
                            style={dateInputStyle}
                        />
                    </div>
                    <button
                        onClick={() => { setFromDate(''); setToDate(''); }}
                        style={buttonStyles.other}
                        title="Clear date filter"
                    >
                        Clear Filter
                    </button>
                </div>
            </div>

            {projects.length === 0 ? (
                <p>No projects added yet.</p>
            ) : (
                <div style={tableContainerStyle}>
                    <div style={{
                        width: '100%',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        {/* Fixed Header Table */}
                        <table style={{
                            borderCollapse: 'collapse',
                            width: '100%',
                            tableLayout: 'fixed',
                            background: '#fff',
                            marginBottom: '0'
                        }}>
                            <thead>
                                <tr>
                                    {tableHeaders.map((header, index) => (
                                        <th key={index} style={{
                                            ...thStyle,
                                            width: header.width,
                                            minWidth: header.width,
                                            position: 'static', // Remove sticky positioning from header
                                            zIndex: 200
                                        }}>
                                            {header.title}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                        </table>

                        {/* Scrollable Body Container */}
                        <div style={{
                            maxHeight: 'calc(72vh - 60px)', // Adjust height to account for header
                            overflowY: 'auto',
                            overflowX: 'auto'
                        }}>
                            <table style={{
                                borderCollapse: 'collapse',
                                width: '100%',
                                tableLayout: 'fixed',
                                background: '#fff'
                            }}>
                                <tbody>
                                    {filteredAndSortedProjects.map((proj, index) => {
                                        const rowData = getTableRowData(proj, index);
                                        return (
                                            <tr key={`project-${proj._id}`} style={{
                                                backgroundColor: index % 2 === 0 ? '#fafdff' : 'white',
                                                transition: 'background-color 0.2s'
                                            }}
                                                onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#daf9f6'; }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#fafdff' : 'white';
                                                }}
                                            >
                                                {rowData.map((cellData, cellIdx) => {
                                                    const header = tableHeaders[cellIdx];
                                                    const width = header?.width || 'auto';
                                                    return (
                                                        <td key={cellIdx}
                                                            style={{
                                                                ...tdStyle,
                                                                width: width,
                                                                minWidth: width,
                                                                maxWidth: width,
                                                                position: cellIdx < 3 ? 'sticky' : 'static',
                                                                left: cellIdx === 0 ? 0 :
                                                                    cellIdx === 1 ? columnWidths.serialNumber :
                                                                        cellIdx === 2 ? `calc(${columnWidths.serialNumber} + ${columnWidths.projectName})` : 'auto',
                                                                zIndex: cellIdx < 3 ? 120 : 1,
                                                                backgroundColor: 'inherit'
                                                            }}>
                                                            {React.isValidElement(cellData) && cellData.type === 'button' ? React.cloneElement(
                                                                cellData,
                                                                {
                                                                    style: {
                                                                        ...cellData.props.style,
                                                                        transition: 'background 0.18s, transform 0.18s, box-shadow 0.15s'
                                                                    },
                                                                    onMouseEnter: e => { e.target.style.filter = 'brightness(1.11)'; e.target.style.boxShadow = '0 0 6px #13afab77'; },
                                                                    onMouseLeave: e => { e.target.style.filter = ''; e.target.style.boxShadow = ''; },
                                                                    onFocus: e => { e.target.style.transform = 'scale(1.04)'; },
                                                                    onBlur: e => { e.target.style.transform = ''; }
                                                                }
                                                            ) : cellData}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                    {Object.entries(submittedReviews).map(([projectId, reviews]) => {
                                        const filteredReviews = filterReviewsByDateRange(reviews);
                                        return filteredReviews.map((review, reviewIdx) => {
                                            const rowData = getSubmittedReviewRowData(review, projects.find(p => p._id === projectId), reviewIdx);
                                            return (
                                                <tr key={`review-${review._id}`} style={{
                                                    backgroundColor: '#f0fff0',
                                                    transition: 'background-color 0.2s'
                                                }}
                                                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#cef5ce'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#f0fff0'; }}
                                                >
                                                    {rowData.map((cellData, cellIdx) => {
                                                        const header = tableHeaders[cellIdx];
                                                        const width = header?.width || 'auto';
                                                        return (
                                                            <td key={cellIdx}
                                                                style={{
                                                                    ...tdStyle,
                                                                    width: width,
                                                                    minWidth: width,
                                                                    maxWidth: width,
                                                                    position: cellIdx < 3 ? 'sticky' : 'static',
                                                                    left: cellIdx === 0 ? 0 :
                                                                        cellIdx === 1 ? columnWidths.serialNumber :
                                                                            cellIdx === 2 ? `calc(${columnWidths.serialNumber} + ${columnWidths.projectName})` : 'auto',
                                                                    zIndex: cellIdx < 3 ? 10 : 1
                                                                }}>
                                                                {React.isValidElement(cellData) && cellData.type === 'button' ? React.cloneElement(
                                                                    cellData,
                                                                    {
                                                                        style: {
                                                                            ...cellData.props.style,
                                                                            transition: 'background 0.18s, transform 0.18s, box-shadow 0.15s'
                                                                        },
                                                                        onMouseEnter: e => { e.target.style.filter = 'brightness(1.11)'; e.target.style.boxShadow = '0 0 6px #0ABAB544'; },
                                                                        onMouseLeave: e => { e.target.style.filter = ''; e.target.style.boxShadow = ''; },
                                                                        onFocus: e => { e.target.style.transform = 'scale(1.04)'; },
                                                                        onBlur: e => { e.target.style.transform = ''; }
                                                                    }
                                                                ) : cellData}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        });
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {projects.length > 0 && filteredAndSortedProjects.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '44px 10px',
                    color: '#39b3b2',
                    fontSize: '20px'
                }}>
                    No projects found matching "<span style={{ fontWeight: 600 }}>{searchTerm}</span>"
                </div>
            )}
        </div>
    );
};

export default ProjectRunningReview;
