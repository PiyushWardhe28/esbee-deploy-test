// hooks/useFeasibilityStudyRemarks.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const useFeasibilityStudyRemarks = (projectId, specificationType) => {
    const [remarks, setRemarks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRemarks = async () => {
        setLoading(true);
        try {
            let token = localStorage.getItem('token');
            if (!token) token = sessionStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/remarks/feasibility-study/all', {
                params: { specificationType, projectId },
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setRemarks(response.data || []);
        } catch (error) {
            console.error('Error fetching remarks:', error);
            setRemarks([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!projectId) {
            setRemarks([]);
            setLoading(false);
            return;
        }
        fetchRemarks();
        // eslint-disable-next-line
    }, [projectId, specificationType]);

    const saveRemark = async (remarkText) => {
        setLoading(true);
        try {
            let token = localStorage.getItem('token');
            if (!token) token = sessionStorage.getItem('token');
            if (!token) throw new Error('Not authenticated');
            await axios.post('http://localhost:5000/api/remarks/feasibility-study', {
                specificationType,
                remark: remarkText,
                projectId,
                activityId: projectId // Add activityId for frozen check
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            toast.success('Remark for this specification has been added successfully.', { position: 'top-center', autoClose: 1500 });
            await fetchRemarks();
            return true;
        } catch (error) {
            console.error('Error saving remark:', error);
            if (error.response?.data?.frozen) {
                toast.error('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                toast.error('Failed to save remark.');
            }
            return false;
        } finally {
            setLoading(false);
        }
    };

    const deleteRemark = async (id) => {
        setLoading(true);
        try {
            let token = localStorage.getItem('token');
            if (!token) token = sessionStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/remarks/feasibility-study/${id}?activityId=${projectId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Remark deleted.', { position: 'top-center', autoClose: 1200 });
            await fetchRemarks();
        } catch (error) {
            if (error.response?.data?.frozen) {
                toast.error('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                toast.error('Failed to delete remark.');
            }
        } finally {
            setLoading(false);
        }
    };

    const editRemark = async (id, newText) => {
        setLoading(true);
        try {
            let token = localStorage.getItem('token');
            if (!token) token = sessionStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/remarks/feasibility-study/${id}`, { 
                remark: newText,
                activityId: projectId // Add activityId for frozen check
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Remark updated.', { position: 'top-center', autoClose: 1200 });
            await fetchRemarks();
        } catch (error) {
            if (error.response?.data?.frozen) {
                toast.error('❌ Activity is frozen and cannot be modified. Please unfreeze the activity first.');
            } else {
                toast.error('Failed to update remark.');
            }
        } finally {
            setLoading(false);
        }
    };

    return { remarks, loading, saveRemark, deleteRemark, editRemark };
};

export default useFeasibilityStudyRemarks;