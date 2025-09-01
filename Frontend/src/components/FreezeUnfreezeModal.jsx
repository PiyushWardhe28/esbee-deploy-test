import React, { useState } from 'react';

const FreezeUnfreezeModal = ({ open, onClose, action, activityName, onConfirm, loading, error }) => {
  const [step, setStep] = useState(1); // 1: auth, 2: confirm
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [localError, setLocalError] = useState('');

  React.useEffect(() => {
    if (!open) {
      setStep(1);
      setUsername('');
      setPassword('');
      setConfirmText('');
      setLocalError('');
    }
  }, [open]);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!username || !password) {
      setLocalError('Username and password required');
      return;
    }
    setLocalError('');
    onConfirm({ username, password }, (success) => {
      if (success) setStep(2);
      else setLocalError('Invalid credentials');
    });
  };

  const handleConfirmSubmit = (e) => {
    e.preventDefault();
    const required = action === 'freeze' ? 'Lock' : 'Unlock';
    if (confirmText !== required) {
      setLocalError(`Please type '${required}' to confirm.`);
      return;
    }
    setLocalError('');
    onConfirm({ username, password, confirmed: true });
  };

  if (!open) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.3s',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 32, minWidth: 340, boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        transform: 'translateY(0)', animation: 'slideIn 0.3s',
      }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 18, right: 24, background: 'none', border: 'none', fontSize: 22, color: '#888', cursor: 'pointer' }}>×</button>
        {step === 1 && (
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8 }}>{action === 'freeze' ? 'Lock' : 'Unlock'} Activity</h2>
            <div style={{ color: '#666', marginBottom: 8 }}>Enter admin credentials to continue.</div>
            <input
              type="text"
              placeholder="Admin Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 16 }}
              disabled={loading}
              autoFocus
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 16 }}
              disabled={loading}
            />
            {(localError || error) && <div style={{ color: 'red', fontSize: 14 }}>{localError || error}</div>}
            <button type="submit" style={{ background: '#0ABAB5', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 600, fontSize: 16, marginTop: 8, cursor: 'pointer' }} disabled={loading}>
              {loading ? 'Checking...' : 'Continue'}
            </button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={handleConfirmSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8 }}>{action === 'freeze' ? 'Lock' : 'Unlock'} Activity</h2>
            <div style={{ color: '#0ABAB5', fontWeight: 600, fontSize: 18, marginBottom: 8 }}>{activityName}</div>
            <div style={{ color: '#666', marginBottom: 8 }}>
              Are you sure you want to {action === 'freeze' ? 'lock' : 'unlock'} this activity?
            </div>
            <div style={{ color: '#444', fontSize: 15, marginBottom: 4 }}>
              Kindly type <b>{action === 'freeze' ? 'Lock' : 'Unlock'}</b> to {action === 'freeze' ? 'lock' : 'unlock'} the activity.
            </div>
            <input
              type="text"
              placeholder={action === 'freeze' ? "Type 'Lock'" : "Type 'Unlock'"}
              value={confirmText}
              onChange={e => setConfirmText(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 16 }}
              disabled={loading}
            />
            {localError && <div style={{ color: 'red', fontSize: 14 }}>{localError}</div>}
            <button type="submit" style={{ background: action === 'freeze' ? '#16a34a' : '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 600, fontSize: 16, marginTop: 8, cursor: 'pointer' }} disabled={loading}>
              {loading ? (action === 'freeze' ? 'Locking...' : 'Unlocking...') : (action === 'freeze' ? 'Lock' : 'Unlock')}
            </button>
          </form>
        )}
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </div>
  );
};

export default FreezeUnfreezeModal; 