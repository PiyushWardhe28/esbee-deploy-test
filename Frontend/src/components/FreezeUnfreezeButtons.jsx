import React, { useState } from 'react';
import axios from 'axios';
import FreezeUnfreezeModal from './FreezeUnfreezeModal';

const FreezeUnfreezeButtons = ({ activityId, frozen, onStatusChange, activityName }) => {
  const [showModal, setShowModal] = useState(false);
  const [action, setAction] = useState(null); // 'lock' or 'unlock'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Auth, Step 2: Confirm
  const [authData, setAuthData] = useState(null);

  const handleClick = (type) => {
    setAction(type);
    setShowModal(true);
    setError('');
    setAuthData(null);
  };

  // onConfirm is called twice: first for auth, then for confirmation
  const handleModalConfirm = async (data, proceed) => {
    if (!authData) {
      // First step: authenticate (no state change)
      setLoading(true);
      setError('');
      try {
        // await axios.post('/api/activities/admin-auth', { username: data.username, password: data.password });
        await axios.post('/api/activities/admin-auth', { username: data.username, password: data.password });
        setAuthData({ username: data.username, password: data.password });
        setLoading(false);
        proceed(true); // go to next step
      } catch (err) {
        setLoading(false);
        setError('Invalid credentials');
        proceed(false);
      }
    } else if (data.confirmed) {
      // Second step: actually lock/unlock
      setLoading(true);
      setError('');
      try {
        // const url = `/api/activities/${activityId}/${action}`;
        const url = `/api/activities/${activityId}/${action}`;
        const res = await axios.post(url, { username: authData.username, password: authData.password });
        setShowModal(false);
        setAuthData(null);
        setLoading(false);
        onStatusChange && onStatusChange(res.data.activity.frozen);
      } catch (err) {
        setLoading(false);
        setError(err.response?.data?.error || 'Failed to update status');
      }
    }
  };

  return (
    <div className="flex flex-col mb-4 w-full">
      <div style={{ display: 'flex', gap: '16px', marginBottom: '8px', justifyContent: 'flex-end' }}>
        <button
          style={{
            padding: '12px 32px',
            borderRadius: '18px',
            fontWeight: 'bold',
            fontSize: '16px',
            color: '#fff',
            backgroundColor: frozen ? '#fca5a5' : '#16a34a', // Green when not frozen (can lock)
            boxShadow: '0 2px 8px rgba(22,163,74,0.15)',
            border: 'none',
            cursor: frozen ? 'not-allowed' : 'pointer',
            opacity: frozen ? 0.5 : 1,
            transition: 'background 0.2s, transform 0.2s',
            outline: 'none',
          }}
          disabled={frozen}
          onClick={() => handleClick('freeze')}
        >
          Lock
        </button>
        <button
          style={{
            padding: '12px 32px',
            borderRadius: '18px',
            fontWeight: 'bold',
            fontSize: '16px',
            color: '#fff',
            backgroundColor: !frozen ? '#fca5a5' : '#dc2626', // Red when frozen (can unlock)
            boxShadow: '0 2px 8px rgba(220,38,38,0.15)',
            border: 'none',
            cursor: !frozen ? 'not-allowed' : 'pointer',
            opacity: !frozen ? 0.5 : 1,
            transition: 'background 0.2s, transform 0.2s',
            outline: 'none',
          }}
          disabled={!frozen}
          onClick={() => handleClick('Unfreeze')}
        >
          Unlock
        </button>
      </div>
      <FreezeUnfreezeModal
        open={showModal}
        onClose={() => { setShowModal(false); setError(''); setAuthData(null); }}
        action={action}
        activityName={activityName}
        onConfirm={handleModalConfirm}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default FreezeUnfreezeButtons; 