// components/RemarkBox.jsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { TextField, Button, Box, Typography, IconButton } from '@mui/material';
import { FaTimes, FaEdit } from 'react-icons/fa';

const iphoneCardStyle = {
    background: 'linear-gradient(135deg, #f8fafc 80%, #e0e7ef 100%)',
    borderRadius: '24px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    padding: '18px 20px 16px 20px',
    margin: '18px 0',
    maxWidth: 350,
    minWidth: 250,
    position: 'relative',
    animation: 'slideInUp 0.5s cubic-bezier(.4,2,.6,1)'
};

const userRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6
};

const remarkTextStyle = {
    fontSize: '1.1rem',
    color: '#222',
    margin: '10px 0 0 0',
    wordBreak: 'break-word',
    fontFamily: 'inherit'
};

const iconBtnStyle = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    marginLeft: 8,
    color: '#888',
    fontSize: 16
};

const dateStyle = {
    fontSize: '0.85rem',
    color: '#888',
    marginLeft: 8
};

const editInputStyle = {
    width: '100%',
    fontSize: '1.1rem',
    border: '1px solid #ccc',
    borderRadius: 8,
    padding: 6,
    marginTop: 6
};

const RemarkBox = ({
    specificationType,
    onSaveRemark,
    remarks = [],
    loading,
    deleteRemark,
    editRemark,
    currentUser
}) => {
    const { register, handleSubmit, reset, setError } = useForm({ defaultValues: { remark: '' } });
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');

    const onSubmit = async (data) => {
        const success = await onSaveRemark(data.remark);
        if (success) {
            reset({ remark: '' });
        } else {
            setError('remark', { type: 'manual', message: 'Failed to save remark. Please try again.' });
        }
    };

    const handleEdit = (id, text) => {
        setEditingId(id);
        setEditText(text);
    };

    const handleEditSave = async (id) => {
        await editRemark(id, editText);
        setEditingId(null);
        setEditText('');
    };

    return (
        <Box mt={2} p={2} border={1} borderRadius={2} borderColor="grey.300">
            <Typography variant="subtitle1" gutterBottom>
                Remarks for {specificationType} Specification
            </Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
                <TextField
                    {...register('remark')}
                    multiline
                    rows={3}
                    fullWidth
                    variant="outlined"
                    placeholder="Add your remarks here..."
                    disabled={loading}
                />
                <Box mt={1}>
                    <Button type="submit" variant="contained" color="primary" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Remark'}
                    </Button>
                </Box>
            </form>
            {/* Animated iPhone-style notifications for all remarks */}
            <div style={{ marginTop: 24 }}>
                {remarks.map((r) => (
                    <div key={r._id} style={iphoneCardStyle}>
                        <div style={userRowStyle}>
                            <span style={{ fontWeight: 600, color: '#0ABAB5' }}>{r.createdBy?.username || 'User'}</span>
                            <span style={dateStyle}>{new Date(r.createdAt).toLocaleString()}</span>
                            <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                {currentUser === r.createdBy?._id && (
                                    <>
                                        <IconButton size="small" style={iconBtnStyle} onClick={() => handleEdit(r._id, r.remark)} title="Edit">
                                            <FaEdit />
                                        </IconButton>
                                        <IconButton size="small" style={iconBtnStyle} onClick={() => deleteRemark(r._id)} title="Delete">
                                            <FaTimes />
                                        </IconButton>
                                    </>
                                )}
                            </span>
                        </div>
                        {editingId === r._id ? (
                            <div>
                                <input
                                    style={editInputStyle}
                                    value={editText}
                                    onChange={e => setEditText(e.target.value)}
                                    autoFocus
                                />
                                <Button size="small" color="primary" variant="contained" style={{ marginTop: 8 }} onClick={() => handleEditSave(r._id)}>
                                    Save
                                </Button>
                                <Button size="small" style={{ marginLeft: 8, marginTop: 8 }} onClick={() => setEditingId(null)}>
                                    Cancel
                                </Button>
                            </div>
                        ) : (
                            <div style={remarkTextStyle}>{r.remark}</div>
                        )}
                    </div>
                ))}
            </div>
            <style>{`
                @keyframes slideInUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </Box>
    );
};

export default RemarkBox;