import React, { useState, useEffect, useContext } from 'react';
import { FaCheck, FaTimes, FaPlus, FaSave, FaEdit, FaTrash } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const TaskAssignmentPage = () => {
    const [projects, setProjects] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const { token } = useContext(AuthContext);

    const handleAddNew = () => {
        const newTask = {
            id: Date.now(),
            date: new Date().toLocaleDateString('en-GB'),
            project: '',
            engineer: '',
            subEngineer: '',
            taskDetails: '',
            status: false,
            isNew: true
        };
        setTasks([...tasks, newTask]);
        setIsAdding(true);
    };

    const updateTaskStatus = async (taskId, newStatus) => {
        try {
            await axios.patch(`/api/tasks/${taskId}`, { status: newStatus });
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleInputChange = (taskId, field, value) => {
        setTasks(tasks.map(task => {
            if (task.id === taskId) {
                const updatedTask = { ...task, [field]: value };
                if (field === 'project') {
                    const selectedProject = projects.find(p => p.id === value);
                    updatedTask.engineer = selectedProject?.engineer || '';
                }
                return updatedTask;
            }
            return task;
        }));
    };

    const saveTask = async (taskId) => {
        const taskToSave = tasks.find(task => task.id === taskId);
        if (!taskToSave.project || !taskToSave.subEngineer || !taskToSave.taskDetails) {
            alert('Please fill all required fields');
            return;
        }

        try {
            const selectedProject = projects.find(p => p.id === taskToSave.project);
            const subEngineer = teamMembers.find(m => m._id === taskToSave.subEngineer);

            // First create the task
            const response = await axios.post('/api/tasks', {
                projectId: taskToSave.project,
                subEngineerId: taskToSave.subEngineer,
                taskDetails: taskToSave.taskDetails
            }, { headers: { Authorization: `Bearer ${token}` } });

            // Then send email if sub-engineer has an email
            if (subEngineer?.email) {
                try {
                    console.log('Preparing to send email to:', subEngineer.email);
                    const emailResponse = await axios.post('/api/tasks/send-assignment-email', {
                        projectName: selectedProject?.name || 'Unnamed Project',
                        engineerName: selectedProject?.engineer || 'Project Engineer',
                        subEngineerName: subEngineer.name,
                        subEngineerEmail: subEngineer.email,
                        taskDetails: taskToSave.taskDetails
                    }, { headers: { Authorization: `Bearer ${token}` } });

                    if (!emailResponse.data.success) {
                        const errorType = emailResponse.data.error?.split(':')[0];
                        if (errorType === 'INVALID_EMAIL') {
                            alert(`❌ Invalid email address: ${subEngineer.email}`);
                        } else if (errorType === 'SMTP_ERROR') {
                            alert('⚠️ Email service failed. Check server logs.');
                        } else {
                            alert(`⚠️ Email failed: ${emailResponse.data.error}`);
                        }
                    } else {
                        alert('✓ Task saved and email sent successfully!');
                    }
                } catch (emailError) {
                    console.error('Email API error:', emailError.response?.data);
                    alert(`⚠️ Email failed: ${emailError.response?.data?.error || emailError.message}`);
                }
            }

            // Update UI state
            setTasks(tasks.map(task =>
                task.id === taskId ? {
                    ...task,
                    isNew: false,
                    id: response.data._id,
                    project: selectedProject?.name || taskToSave.project,
                    projectId: taskToSave.project
                } : task
            ));
            setIsAdding(false);

        } catch (error) {
            console.error('Task save error:', error.response?.data);
            alert(`❌ Failed to save task: ${error.response?.data?.error || error.message}`);
        }
    };

    const cancelAdd = (taskId) => {
        setTasks(tasks.filter(task => task.id !== taskId));
        setIsAdding(false);
    };

    const toggleStatus = async (taskId) => {
        const updatedTasks = tasks.map(task =>
            task.id === taskId ? { ...task, status: !task.status } : task
        );
        setTasks(updatedTasks);
        await updateTaskStatus(taskId, !tasks.find(t => t.id === taskId).status);
    };

    const handleEdit = (taskId) => {
        setEditingId(taskId);
    };

    const handleDelete = async (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await axios.delete(`/api/tasks/${taskId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setTasks(tasks.filter(task => task.id !== taskId));
            } catch (error) {
                console.error('Error deleting task:', error);
                alert(`Failed to delete task: ${error.response?.data?.error || error.message}`);
            }
        }
    };

    const saveEditedTask = async (taskId) => {
        const taskToSave = tasks.find(task => task.id === taskId);

        // Debug logging
        console.log("Task to save:", {
            project: taskToSave.project,
            projectId: taskToSave.projectId,
            subEngineer: taskToSave.subEngineer
        });

        try {
            // Get the actual project ID (from projectId field if available)
            const projectId = taskToSave.projectId || taskToSave.project;

            // Verify we have valid IDs
            if (!projectId || !taskToSave.subEngineer) {
                throw new Error('Missing project or sub-engineer ID');
            }

            const response = await axios.put(`/api/tasks/${taskId}`, {
                projectId: projectId,
                subEngineerId: taskToSave.subEngineer,
                taskDetails: taskToSave.taskDetails
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update state with the response data
            setTasks(prevTasks => prevTasks.map(task =>
                task.id === taskId ? {
                    ...task,
                    ...response.data,
                    project: response.data.project, // Use the name from response
                    projectId: response.data.projectId || projectId, // Keep ID reference
                    isNew: false
                } : task
            ));

            setEditingId(null);
        } catch (error) {
            console.error('Full error:', {
                message: error.message,
                response: error.response?.data,
                config: error.config
            });
            alert(`Failed to update task: ${error.response?.data?.error || error.message}`);
        }
    };

    const cancelEdit = (taskId) => {
        setEditingId(null);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                console.log('Starting data fetch...');
                setLoading(true);

                if (!token) {
                    throw new Error('No authentication token available');
                }

                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    timeout: 10000
                };

                // Fetch tasks with error handling
                const tasksRes = await axios.get('/api/tasks', config);
                const loadedTasks = tasksRes.data.map(task => {
                    // Safely handle project data
                    const projectData = task.project || {};
                    const subEngineerData = task.subEngineer || {};

                    return {
                        ...task,
                        id: task._id || task.id, // Fallback to task.id if _id missing
                        date: task.date ? new Date(task.date).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
                        project: projectData.name || 'No project',
                        projectId: projectData._id || null,
                        engineer: task.engineer || 'Unassigned',
                        subEngineer: subEngineerData._id || null,
                        isNew: false
                    };
                });

                // Rest of your fetch logic remains the same...
                console.log('Fetching projects...');
                const projectsRes = await axios.get('/api/projects/for-tasks', config);
                console.log('Projects response:', projectsRes.data);

                const projectsData = projectsRes.data.map(project => ({
                    id: project._id,
                    name: project.name,
                    startDate: project.startDate ? new Date(project.startDate).toLocaleDateString('en-GB') : 'Not set',
                    endDate: project.endDate ? new Date(project.endDate).toLocaleDateString('en-GB') : 'Not set',
                    engineer: project.assignedEngineer?.name || 'Unassigned',
                    engineerId: project.assignedEngineer?._id || null
                }));

                console.log('Fetching team members...');
                const teamRes = await axios.get('/api/team', config);
                console.log('Team response:', teamRes.data);

                const teamData = teamRes.data.map(member => ({
                    _id: member._id,
                    name: member.name,
                    department: member.department || 'Unassigned'
                }));

                setTasks(loadedTasks);
                setProjects(projectsData);
                setTeamMembers(teamData);
                setError(null);
            } catch (error) {
                console.error("Fetch error:", {
                    message: error.message,
                    response: error.response?.data,
                    config: error.config
                });
                setError(error);
                alert(`Failed to load data: ${error.response?.data?.error || error.message}`);
            } finally {
                setLoading(false);
                console.log('Data fetch completed');
            }
        };

        if (token) {
            fetchData();
        } else {
            console.error('Cannot fetch data - no token available');
            setLoading(false);
        }
    }, [token]);

    const styles = {
        container: {
            padding: '24px',
            fontFamily: 'Arial, sans-serif',
            maxWidth: '1400px',
            margin: '0 auto',
            marginTop: '80px',
        },
        header: {
            color: '#007755',
            textAlign: 'center',
            marginBottom: '32px',
            fontSize: '28px',
            fontWeight: '600',
        },
        tableWrapper: {
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
        table: {
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: 'white',
        },
        th: {
            backgroundColor: '#007755',
            padding: '16px',
            textAlign: 'left',
            borderBottom: '1px solid #e0e0e0',
            fontWeight: '600',
            color: 'white',
        },
        td: {
            padding: '16px',
            borderBottom: '1px solid #e0e0e0',
            verticalAlign: 'top',
        },
        newRow: {
            backgroundColor: '#f8ffff',
        },
        input: {
            width: '100%',
            padding: '8px 12px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            fontSize: '14px',
        },
        textInput: {
            width: '100%',
            padding: '8px 12px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            fontSize: '14px',
            resize: 'vertical',
            minHeight: '60px',
            fontFamily: 'Arial, sans-serif',
        },
        engineerNote: {
            fontSize: '12px',
            color: '#666',
            marginTop: '4px',
            fontStyle: 'italic',
        },
        actionGroup: {
            display: 'flex',
            gap: '8px',
        },
        assignButton: {
            backgroundColor: '#007755',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            marginRight: '8px',
        },
        leaveButton: {
            backgroundColor: '#ff0000',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
        },
        addButton: {
            backgroundColor: '#007755',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '12px 20px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
        },
        iconButton: {
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px',
            padding: '8px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        editButton: {
            color: '#007755',
        },
        deleteButton: {
            color: '#ff0000',
        },
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.header}>Task Assignment Page</h1>

            {loading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading data...</div>}
            {error && <div style={{ color: 'red', textAlign: 'center', padding: '10px' }}>
                Error loading data: {error.message}
            </div>}

            <div style={styles.tableWrapper}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Sr.No</th>
                            <th style={styles.th}>Date</th>
                            <th style={styles.th}>Project</th>
                            <th style={styles.th}>Engineer</th>
                            <th style={styles.th}>Sub-engineer</th>
                            <th style={styles.th}>Task Details</th>
                            <th style={styles.th}>Actions</th>
                            <th style={styles.th}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((task, index) => (
                            <tr key={task.id} style={task.isNew ? styles.newRow : null}>
                                <td style={styles.td}>{index + 1}</td>
                                <td style={styles.td}>{task.date}</td>
                                <td style={styles.td}>
                                    {task.isNew || editingId === task.id ? (
                                        <select
                                            value={task.projectId || task.project}
                                            onChange={(e) => handleInputChange(task.id, 'project', e.target.value)}
                                            style={styles.input}
                                        >
                                            <option value="">Select Project</option>
                                            {projects.map(project => (
                                                <option key={project.id} value={project.id}>
                                                    {project.name}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <div>
                                            <div>{task.project || 'No project'}</div>
                                        </div>
                                    )}
                                </td>
                                <td style={styles.td}>{task.engineer}</td>
                                <td style={styles.td}>
                                    {task.isNew || editingId === task.id ? (
                                        <select
                                            value={task.subEngineer}
                                            onChange={(e) => handleInputChange(task.id, 'subEngineer', e.target.value)}
                                            disabled={loading}
                                            style={styles.input}
                                        >
                                            <option value="">Select Team Member</option>
                                            {teamMembers
                                                .sort((a, b) => a.name.localeCompare(b.name))
                                                .map(member => (
                                                    <option key={member._id} value={member._id}>
                                                        {member.name} ({member.department})
                                                    </option>
                                                ))}
                                        </select>
                                    ) : (
                                        teamMembers.find(m => m._id === task.subEngineer)?.name || task.subEngineer
                                    )}
                                </td>
                                <td style={styles.td}>
                                    {task.isNew || editingId === task.id ? (
                                        <textarea
                                            value={task.taskDetails}
                                            onChange={(e) => handleInputChange(task.id, 'taskDetails', e.target.value)}
                                            style={styles.textInput}
                                            required
                                            rows={2}
                                        />
                                    ) : (
                                        task.taskDetails
                                    )}
                                </td>
                                <td style={styles.td}>
                                    {task.isNew ? (
                                        <div style={styles.actionGroup}>
                                            <button onClick={() => saveTask(task.id)} style={styles.assignButton}>
                                                Assign
                                            </button>
                                            <button onClick={() => cancelAdd(task.id)} style={styles.leaveButton}>
                                                Leave
                                            </button>
                                        </div>
                                    ) : editingId === task.id ? (
                                        <div style={styles.actionGroup}>
                                            <button onClick={() => saveEditedTask(task.id)} style={styles.assignButton}>
                                                <FaSave style={{ marginRight: '4px' }} /> Save
                                            </button>
                                            <button onClick={() => cancelEdit(task.id)} style={styles.leaveButton}>
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={styles.actionGroup}>
                                            <button
                                                style={{
                                                    ...styles.assignButton,
                                                    backgroundColor: '#4CAF50',
                                                    cursor: 'default',
                                                    opacity: 0.7
                                                }}
                                                disabled
                                            >
                                                Assigned
                                            </button>
                                            <button
                                                onClick={() => handleEdit(task.id)}
                                                style={{ ...styles.iconButton, ...styles.editButton }}
                                                title="Edit Task"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(task.id)}
                                                style={{ ...styles.iconButton, ...styles.deleteButton }}
                                                title="Delete Task"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    )}
                                </td>
                                <td style={styles.td}>
                                    {task.status ? (
                                        <FaCheck style={{ color: 'green', fontSize: '18px' }} />
                                    ) : (
                                        <FaTimes style={{ color: 'red', fontSize: '18px' }} />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                <button
                    onClick={handleAddNew}
                    style={styles.addButton}
                    disabled={isAdding || editingId !== null}
                >
                    <FaPlus style={{ marginRight: '8px' }} /> Add New Task
                </button>
            </div>
        </div>
    );
};

export default TaskAssignmentPage;