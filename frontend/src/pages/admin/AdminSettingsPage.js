import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminSettingsPage = () => {
  const { admin, changePassword, requestEmailChangeOtp, verifyEmailChangeOtp } = useAuth();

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

  // Change Email State
  const [emailStep, setEmailStep] = useState('request'); // 'request' | 'verify'
  const [newEmail, setNewEmail] = useState('');
  const [emailAuthPassword, setEmailAuthPassword] = useState('');
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [emailResending, setEmailResending] = useState(false);
  const [emailCooldown, setEmailCooldown] = useState(0);
  const [emailSuccess, setEmailSuccess] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (emailCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setEmailCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [emailCooldown]);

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

  const handleRequestEmailOtp = async (e) => {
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
      setEmailError('Please enter your current password to verify.');
      return;
    }

    setEmailSubmitting(true);
    try {
      const res = await requestEmailChangeOtp(trimmedEmail, emailAuthPassword);
      if (res.success) {
        setNewEmail(trimmedEmail);
        setEmailStep('verify');
        setEmailOtp('');
        setEmailCooldown(res.resendCooldownSeconds || 60);
        setEmailSuccess(res.message || `Verification OTP sent to ${trimmedEmail}.`);
      } else {
        setEmailError(res.message || 'Could not send verification OTP.');
      }
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setEmailCooldown(err.data.retryAfterSeconds);
      }
      setEmailError(err.message || 'Could not send verification OTP.');
    } finally {
      setEmailSubmitting(false);
    }
  };

  const handleResendEmailOtp = async () => {
    if (emailCooldown > 0 || emailResending) return;
    setEmailError('');
    setEmailSuccess('');
    setEmailResending(true);

    try {
      const res = await requestEmailChangeOtp(newEmail.trim().toLowerCase(), emailAuthPassword);
      if (res.success) {
        setEmailCooldown(res.resendCooldownSeconds || 60);
        setEmailOtp('');
        setEmailSuccess(`A new 6-digit OTP has been sent to ${newEmail}.`);
      } else {
        setEmailError(res.message || 'Could not resend OTP.');
      }
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setEmailCooldown(err.data.retryAfterSeconds);
      }
      setEmailError(err.message || 'Could not resend OTP.');
    } finally {
      setEmailResending(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');

    const cleanOtp = emailOtp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setEmailError('Please enter the 6-digit verification OTP.');
      return;
    }

    setEmailSubmitting(true);
    try {
      const res = await verifyEmailChangeOtp(newEmail.trim().toLowerCase(), cleanOtp);
      if (res.success) {
        setEmailSuccess(res.message || 'Admin email updated successfully.');
        setEmailStep('request');
        setNewEmail('');
        setEmailAuthPassword('');
        setEmailOtp('');
        setEmailCooldown(0);
        setShowEmailPassword(false);
      } else {
        setEmailError(res.message || 'OTP verification failed.');
      }
    } catch (err) {
      setEmailError(err.message || 'OTP verification failed.');
    } finally {
      setEmailSubmitting(false);
    }
  };

  const handleResetEmailFlow = () => {
    setEmailStep('request');
    setEmailOtp('');
    setEmailError('');
    setEmailSuccess('');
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
        {/* Option 1: Change Email */}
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
              Verify your new email address with a 6-digit OTP before updating your login ID.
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

          {emailStep === 'request' ? (
            <form onSubmit={handleRequestEmailOtp}>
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
                {emailSubmitting ? 'Sending OTP...' : 'Send Verification OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyEmailOtp}>
              <div
                style={{
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '0.82rem',
                  color: '#92400E',
                  marginBottom: '14px'
                }}
              >
                OTP sent to <strong>{newEmail}</strong>. Valid for 5 minutes.
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="verify-email-otp">6-Digit OTP *</label>
                <input
                  id="verify-email-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="form-input"
                  placeholder="Enter 6-digit OTP"
                  style={{ letterSpacing: '4px', fontWeight: 800, textAlign: 'center', fontSize: '1.05rem' }}
                />
              </div>

              <button
                type="submit"
                disabled={emailSubmitting}
                className="btn btn-primary btn-block"
                style={{ minHeight: '44px', marginBottom: '10px' }}
              >
                {emailSubmitting ? 'Verifying OTP...' : 'Verify & Update Email'}
              </button>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleResendEmailOtp}
                  disabled={emailCooldown > 0 || emailResending}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, minHeight: '38px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <RefreshCw size={14} className={emailResending ? 'spin' : ''} />
                  <span>
                    {emailCooldown > 0 ? `Resend (${emailCooldown}s)` : 'Resend OTP'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleResetEmailFlow}
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: '38px' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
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
