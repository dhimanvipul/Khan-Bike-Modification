import React, { useState } from 'react';
import {
  Lock,
  Mail,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminSettingsPage = () => {
  const { admin, changePassword, changeEmail } = useAuth();

  // Change Password State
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

  // Change Email State (Direct — No OTP)
  const [newEmail, setNewEmail] = useState('');
  const [emailAuthPassword, setEmailAuthPassword] = useState('');
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState('');
  const [emailError, setEmailError] = useState('');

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

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    setEmailSuccess('');
    setEmailError('');

    const trimmedEmail = newEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid new email address.');
      return;
    }

    if (trimmedEmail === String(admin?.email || '').toLowerCase()) {
      setEmailError('New email must be different from your current email.');
      return;
    }

    if (!emailAuthPassword) {
      setEmailError('Please enter your current password.');
      return;
    }

    setEmailSubmitting(true);
    try {
      const res = await changeEmail(trimmedEmail, emailAuthPassword);
      if (res.success) {
        setEmailSuccess(res.message || 'Admin email updated successfully. Use your new email for future logins.');
        setNewEmail('');
        setEmailAuthPassword('');
        setShowEmailPassword(false);
      } else {
        setEmailError(res.message || 'Could not update email address.');
      }
    } catch (err) {
      setEmailError(err.message || 'Could not update email address.');
    } finally {
      setEmailSubmitting(false);
    }
  };

  return (
    <div
      className="kbm-admin-page"
      style={{
        maxWidth: '940px',
        width: '100%',
        margin: '0 auto',
        paddingTop: '8px'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '26px' }}>
        <h1 className="kbm-admin-title">Account Settings</h1>
        <p className="kbm-admin-subtitle">
          Manage your Khan Bike Modification admin login password and registered email address.
        </p>
      </div>

      <div className="kbm-settings-grid">
        {/* Option 1: Change Email (Direct with Current Password) */}
        <div
          className="card"
          style={{
            borderTop: '4px solid #F5A623',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', color: '#E87524' }}>
              <Mail size={20} />
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#111827', margin: 0 }}>
                Change Email
              </h2>
            </div>

            <p style={{ color: '#6B7280', fontSize: '0.86rem', marginBottom: '14px' }}>
              Update your admin login email address by confirming your current password.
            </p>

            {/* Current Registered Email Badge */}
            <div
              style={{
                backgroundColor: '#0A0B0E',
                border: '1px solid rgba(245, 166, 35, 0.45)',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '18px'
              }}
            >
              <span style={{ fontSize: '0.72rem', color: '#9CA3AF', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                Current Registered Email
              </span>
              <strong style={{ color: '#F5A623', fontSize: '0.92rem', wordBreak: 'break-all' }}>
                {admin?.email || 'Loading...'}
              </strong>
            </div>

            {emailSuccess && (
              <div className="kbm-alert-success">
                <CheckCircle size={16} style={{ flexShrink: 0 }} />
                <span>{emailSuccess}</span>
              </div>
            )}

            {emailError && (
              <div className="kbm-alert-error">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{emailError}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleChangeEmail}>
            <div className="form-group">
              <label className="form-label" htmlFor="new-admin-email">New Email Address *</label>
              <input
                id="new-admin-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="form-input"
                placeholder="Enter new admin email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email-auth-password">Current Password *</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="email-auth-password"
                  type={showEmailPassword ? 'text' : 'password'}
                  required
                  value={emailAuthPassword}
                  onChange={(e) => setEmailAuthPassword(e.target.value)}
                  className="form-input"
                  placeholder="Confirm current password"
                  style={{ paddingRight: '42px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowEmailPassword((prev) => !prev)}
                  aria-label={showEmailPassword ? 'Hide password' : 'Show password'}
                  title={showEmailPassword ? 'Hide password' : 'Show password'}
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
                  {showEmailPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={emailSubmitting}
              className="btn btn-primary btn-block"
              style={{ marginTop: '6px', minHeight: '44px' }}
            >
              {emailSubmitting ? 'Updating Email...' : 'Update Email'}
            </button>
          </form>
        </div>

        {/* Option 2: Change Password */}
        <div
          className="card"
          style={{
            borderTop: '4px solid #F5A623',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', color: '#E87524' }}>
              <Lock size={20} />
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#111827', margin: 0 }}>
                Change Password
              </h2>
            </div>

            <p style={{ color: '#6B7280', fontSize: '0.86rem', marginBottom: '16px' }}>
              Enter your current password and choose a new password of at least 6 characters.
            </p>

            {pwdSuccess && (
              <div className="kbm-alert-success">
                <CheckCircle size={16} style={{ flexShrink: 0 }} />
                <span>{pwdSuccess}</span>
              </div>
            )}

            {pwdError && (
              <div className="kbm-alert-error">
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{pwdError}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleChangePassword}>
            {[
              {
                key: 'current',
                id: 'pwd-current',
                label: 'Current Password *',
                value: currentPassword,
                onChange: setCurrentPassword
              },
              {
                key: 'next',
                id: 'pwd-new',
                label: 'New Password (minimum 6 characters) *',
                value: newPassword,
                onChange: setNewPassword
              },
              {
                key: 'confirm',
                id: 'pwd-confirm',
                label: 'Confirm New Password *',
                value: confirmPassword,
                onChange: setConfirmPassword
              }
            ].map(({ key, id, label, value, onChange }) => {
              const isVisible = Boolean(showPasswords[key]);
              return (
                <div className="form-group" key={key}>
                  <label className="form-label" htmlFor={id}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id={id}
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

            <button
              type="submit"
              disabled={pwdSubmitting}
              className="btn btn-primary btn-block"
              style={{ marginTop: '6px', minHeight: '44px' }}
            >
              {pwdSubmitting ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      <div
        style={{
          marginTop: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          color: '#6B7280',
          fontSize: '0.8rem'
        }}
      >
        <ShieldCheck size={15} color="#E87524" />
        <span>Updating your email or password automatically invalidates older admin sessions.</span>
      </div>

      <style>{`
        .kbm-settings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }
        @media (max-width: 780px) {
          .kbm-settings-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminSettingsPage;
