import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Lock,
  Mail,
  Wrench,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const AdminLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'login' | 'forgot-email' | 'forgot-otp' | 'forgot-reset'
  const [mode, setMode] = useState('login');

  // Login state
  const [email, setEmail] = useState('admin@khanbikemodification.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot Password state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPasswords, setShowResetPasswords] = useState({
    next: false,
    confirm: false
  });
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [resendingOtp, setResendingOtp] = useState(false);

  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    if (otpCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setOtpCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setErrorMsg(res.message || 'Invalid admin credentials');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login attempt failed');
    } finally {
      setSubmitting(false);
    }
  };

  const openForgotPassword = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setRecoveryEmail(email || '');
    setRecoveryOtp('');
    setVerificationToken('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setShowResetPasswords({ next: false, confirm: false });
    setMode('forgot-email');
  };

  const backToLogin = (prefillEmail) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (prefillEmail) {
      setEmail(prefillEmail);
    }
    setPassword('');
    setMode('login');
  };

  const handleRequestRecoveryOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const normalized = recoveryEmail.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password/request-otp', { email: normalized });
      if (res.success) {
        setRecoveryEmail(normalized);
        setRecoveryOtp('');
        setOtpCooldown(res.resendCooldownSeconds || 60);
        setSuccessMsg(res.message || 'If an active admin account matches that email, a 6-digit OTP has been sent.');
        setMode('forgot-otp');
      } else {
        setErrorMsg(res.message || 'Could not initiate password recovery.');
      }
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setOtpCooldown(err.data.retryAfterSeconds);
      }
      setErrorMsg(err.message || 'Could not send OTP right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendRecoveryOtp = async () => {
    if (otpCooldown > 0 || resendingOtp) return;
    setErrorMsg('');
    setSuccessMsg('');
    setResendingOtp(true);

    try {
      const res = await api.post('/auth/forgot-password/request-otp', {
        email: recoveryEmail.trim().toLowerCase()
      });
      if (res.success) {
        setOtpCooldown(res.resendCooldownSeconds || 60);
        setRecoveryOtp('');
        setSuccessMsg(res.message || 'A new 6-digit verification OTP has been dispatched.');
      } else {
        setErrorMsg(res.message || 'Could not resend OTP.');
      }
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setOtpCooldown(err.data.retryAfterSeconds);
      }
      setErrorMsg(err.message || 'Could not resend OTP.');
    } finally {
      setResendingOtp(false);
    }
  };

  const handleVerifyRecoveryOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanOtp = recoveryOtp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password/verify-otp', {
        email: recoveryEmail.trim().toLowerCase(),
        otp: cleanOtp
      });

      if (res.success && res.verificationToken) {
        setVerificationToken(res.verificationToken);
        setSuccessMsg('OTP verified. Create a new password below.');
        setMode('forgot-reset');
      } else {
        setErrorMsg(res.message || 'Invalid or expired OTP code.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (resetNewPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password/reset', {
        email: recoveryEmail.trim().toLowerCase(),
        verificationToken,
        newPassword: resetNewPassword,
        confirmPassword: resetConfirmPassword
      });

      if (res.success) {
        setSuccessMsg(res.message || 'Password reset successfully! Redirecting to login...');
        setVerificationToken('');
        setResetNewPassword('');
        setResetConfirmPassword('');
        setEmail(recoveryEmail.trim().toLowerCase());
        setPassword('');
        setTimeout(() => {
          setMode('login');
          setSuccessMsg('Password reset complete. Please sign in with your new password.');
        }, 1400);
      } else {
        setErrorMsg(res.message || 'Could not reset password.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F7F8FA',
        padding: '20px'
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0A0B0E 0%, #1F2937 100%)',
              border: '2px solid #F5A623',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 6px 18px rgba(10, 11, 14, 0.2)'
            }}
          >
            <Wrench size={28} color="#F5A623" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#111827', marginBottom: '4px' }}>
            Khan Bike Modification
          </h1>
          <p style={{ color: '#6B7280', fontSize: '0.9rem' }}>
            Workshop Administrator Portal
          </p>
        </div>

        {/* Auth Card */}
        <div
          className="card"
          style={{
            padding: '32px 28px',
            borderTop: '4px solid #F5A623',
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            boxShadow: '0 6px 22px rgba(0, 0, 0, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#E87524', marginBottom: '18px', fontSize: '0.85rem', fontWeight: 700 }}>
            <ShieldCheck size={16} />
            <span>
              {mode === 'login'
                ? 'Secure Admin Authentication'
                : mode === 'forgot-email'
                ? 'Password Recovery — Step 1 of 3'
                : mode === 'forgot-otp'
                ? 'Verify Recovery OTP — Step 2 of 3'
                : 'Set New Password — Step 3 of 3'}
            </span>
          </div>

          {successMsg && (
            <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', fontWeight: 600 }}>
              <CheckCircle size={16} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', fontWeight: 600 }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* LOGIN VIEW */}
          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-login-email">Admin Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    id="admin-login-email"
                    type="email"
                    required
                    placeholder="admin@khanbikemodification.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '8px' }}>
                <label className="form-label" htmlFor="admin-login-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px', paddingRight: '42px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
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
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={openForgotPassword}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#E87524',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px' }}
              >
                <span>{submitting ? 'Verifying...' : 'Sign In to Dashboard'}</span>
                <ArrowRight size={18} />
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD STEP 1: EMAIL */}
          {mode === 'forgot-email' && (
            <form onSubmit={handleRequestRecoveryOtp}>
              <p style={{ color: '#4B5563', fontSize: '0.88rem', marginBottom: '16px', lineHeight: 1.5 }}>
                Enter your registered admin email address. We will send a 6-digit OTP valid for 5 minutes.
              </p>

              <div className="form-group">
                <label className="form-label" htmlFor="recovery-email-input">Registered Email Address *</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    id="recovery-email-input"
                    type="email"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="admin@khanbikemodification.com"
                    className="form-input"
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px', marginBottom: '12px' }}
              >
                <span>{submitting ? 'Sending OTP...' : 'Send Recovery OTP'}</span>
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => backToLogin()}
                className="btn btn-secondary btn-block btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <ArrowLeft size={15} /> Back to Admin Login
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD STEP 2: OTP */}
          {mode === 'forgot-otp' && (
            <form onSubmit={handleVerifyRecoveryOtp}>
              <div
                style={{
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '0.83rem',
                  color: '#92400E',
                  marginBottom: '16px'
                }}
              >
                Check <strong>{recoveryEmail}</strong> for your 6-digit verification code (expires in 5 minutes).
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="recovery-otp-input">6-Digit OTP Code *</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    id="recovery-otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={recoveryOtp}
                    onChange={(e) => setRecoveryOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit OTP"
                    className="form-input"
                    style={{ paddingLeft: '40px', letterSpacing: '4px', fontWeight: 800, fontSize: '1.05rem' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px', marginBottom: '10px' }}
              >
                <span>{submitting ? 'Verifying OTP...' : 'Verify OTP'}</span>
                <ArrowRight size={17} />
              </button>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                <button
                  type="button"
                  onClick={handleResendRecoveryOtp}
                  disabled={otpCooldown > 0 || resendingOtp}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, minHeight: '38px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <RefreshCw size={14} className={resendingOtp ? 'spin' : ''} />
                  <span>{otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Resend OTP'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setMode('forgot-email');
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: '38px' }}
                >
                  Change Email
                </button>
              </div>

              <button
                type="button"
                onClick={() => backToLogin()}
                className="btn btn-secondary btn-block btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <ArrowLeft size={15} /> Back to Admin Login
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD STEP 3: NEW PASSWORD */}
          {mode === 'forgot-reset' && (
            <form onSubmit={handleCompletePasswordReset}>
              <p style={{ color: '#4B5563', fontSize: '0.86rem', marginBottom: '16px' }}>
                Create a new password (minimum 6 characters) for <strong>{recoveryEmail}</strong>.
              </p>

              {[
                {
                  key: 'next',
                  id: 'reset-new-password',
                  label: 'New Password *',
                  value: resetNewPassword,
                  onChange: setResetNewPassword
                },
                {
                  key: 'confirm',
                  id: 'reset-confirm-password',
                  label: 'Confirm New Password *',
                  value: resetConfirmPassword,
                  onChange: setResetConfirmPassword
                }
              ].map(({ key, id, label, value, onChange }) => {
                const isVisible = Boolean(showResetPasswords[key]);
                return (
                  <div className="form-group" key={key}>
                    <label className="form-label" htmlFor={id}>{label}</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                      <input
                        id={id}
                        type={isVisible ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="form-input"
                        style={{ paddingLeft: '40px', paddingRight: '42px' }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowResetPasswords((prev) => ({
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
                disabled={submitting}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px', marginBottom: '12px' }}
              >
                <span>{submitting ? 'Resetting Password...' : 'Reset Password'}</span>
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => backToLogin(recoveryEmail)}
                className="btn btn-secondary btn-block btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <ArrowLeft size={15} /> Back to Admin Login
              </button>
            </form>
          )}

          <div style={{ borderTop: '1px solid #E5E7EB', marginTop: '22px', paddingTop: '14px', textAlign: 'center' }}>
            <Link to="/" style={{ color: '#6B7280', fontSize: '0.85rem', fontWeight: 600 }} className="hover-orange">
              ← Return to Public Website
            </Link>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: '#9CA3AF', fontSize: '0.75rem', marginTop: '20px' }}>
          Notice: Public registration is strictly disabled. Only authorized workshop administrators may access this portal.
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
