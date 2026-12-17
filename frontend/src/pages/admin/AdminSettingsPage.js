import React, { useState } from 'react';
import { Lock, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminSettingsPage = () => {
  const { changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false
  });
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdError, setPwdError] = useState('');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdSuccess('');
    setPwdError('');

    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters');
      return;
    }

    setPwdSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        setPwdSuccess('Your password has been updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswords({ current: false, next: false, confirm: false });
      } else {
        setPwdError(res.message || 'Could not update password');
      }
    } catch (err) {
      setPwdError(err.message || 'Could not update password');
    } finally {
      setPwdSubmitting(false);
    }
  };

  return (
    <div
      className="kbm-admin-page"
      style={{
        maxWidth: '520px',
        width: '100%',
        margin: '0 auto',
        paddingTop: '12px'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <h1 className="kbm-admin-title">Settings</h1>
        <p className="kbm-admin-subtitle">
          Change your Admin Portal password anytime.
        </p>
      </div>

      <div className="card" style={{ borderTop: '4px solid #F5A623', borderRadius: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px', color: '#E87524' }}>
          <Lock size={20} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827', margin: 0 }}>
            Change Password
          </h2>
        </div>

        <p style={{ color: '#6B7280', fontSize: '0.88rem', marginBottom: '20px', textAlign: 'center' }}>
          Enter your current password and choose a new password of at least 6 characters.
        </p>

        {pwdSuccess && (
          <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <CheckCircle size={16} />
            <span>{pwdSuccess}</span>
          </div>
        )}

        {pwdError && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <AlertCircle size={16} />
            <span>{pwdError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword}>
          {[
            {
              key: 'current',
              label: 'Current Password *',
              value: currentPassword,
              onChange: setCurrentPassword
            },
            {
              key: 'next',
              label: 'New Password (minimum 6 characters) *',
              value: newPassword,
              onChange: setNewPassword
            },
            {
              key: 'confirm',
              label: 'Confirm New Password *',
              value: confirmPassword,
              onChange: setConfirmPassword
            }
          ].map(({ key, label, value, onChange }) => {
            const isVisible = Boolean(showPasswords[key]);
            return (
              <div className="form-group" key={key}>
                <label className="form-label">{label}</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={isVisible ? 'text' : 'password'}
                    required
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="form-input"
                    style={{ paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        [key]: !prev[key]
                      }))
                    }
                    aria-label={isVisible ? 'Hide password' : 'Show password'}
                    title={isVisible ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      cursor: 'pointer',
                      color: '#6B7280',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            );
          })}

          <button type="submit" disabled={pwdSubmitting} className="btn btn-primary btn-block" style={{ marginTop: '6px' }}>
            {pwdSubmitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
