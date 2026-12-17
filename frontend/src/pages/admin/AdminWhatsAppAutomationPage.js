import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Upload,
  RefreshCw,
  Trash2,
  Play,
  Send,
  MessageSquare,
  Power,
  Wifi,
  WifiOff,
  Phone
} from 'lucide-react';
import api, { getAuthToken, buildApiUrl } from '../../services/api';

const DEFAULT_REPLY_TEMPLATE = `Hello! Thank you for contacting KBM.

Please scan the attached QR code to complete your payment.

After completing the payment, kindly share your payment screenshot here.

Our team will verify your payment and update your order status shortly.

Thank you for shopping with KBM!`;

const ALLOWED_QR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_QR_BYTES = 5 * 1024 * 1024;

const AdminWhatsAppAutomationPage = () => {
  const qrInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [qrProgress, setQrProgress] = useState(0);
  const [removingQr, setRemovingQr] = useState(false);
  const [confirmRemoveQr, setConfirmRemoveQr] = useState(false);
  const [testing, setTesting] = useState(false);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Owner-facing simple state
  const [enabled, setEnabled] = useState(false);
  const [autoReplyMessage, setAutoReplyMessage] = useState(DEFAULT_REPLY_TEMPLATE);
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [connected, setConnected] = useState(false);
  const [connectedNumber, setConnectedNumber] = useState('');

  // Test Automation state
  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [testFeedback, setTestFeedback] = useState(null);

  const applyServerState = useCallback((res) => {
    const auto = res?.automation || {};
    const conn = res?.connection || {};

    setEnabled(Boolean(auto.enabled));
    setAutoReplyMessage(auto.autoReplyMessage || DEFAULT_REPLY_TEMPLATE);
    setQrImageUrl(auto.qrImageUrl || '');
    setConnected(Boolean(conn.connected));
    setConnectedNumber(conn.connectedNumber || '');
  }, []);

  const fetchAutomationStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/whatsapp/automation');
      if (res.success) {
        applyServerState(res);
      }
    } catch (err) {
      setErrorMsg('Unable to load WhatsApp Automation settings right now.');
    } finally {
      setLoading(false);
    }
  }, [applyServerState]);

  useEffect(() => {
    fetchAutomationStatus();
  }, [fetchAutomationStatus]);

  const handleToggleAutomation = async () => {
    const nextEnabled = !enabled;
    setEnabled(nextEnabled);
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    try {
      const res = await api.put('/whatsapp/automation', { enabled: nextEnabled });
      if (res.success) {
        applyServerState(res);
        setSuccessMsg(
          nextEnabled
            ? 'Automatic QR Reply is now ON.'
            : 'Automatic QR Reply is now OFF.'
        );
      }
    } catch (err) {
      setEnabled(!nextEnabled);
      setErrorMsg('Could not update Automatic QR Reply setting.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMessage = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSaving(true);

    try {
      const res = await api.put('/whatsapp/automation', { autoReplyMessage });
      if (res.success) {
        applyServerState(res);
        setSuccessMsg('Automatic reply message saved successfully.');
      } else {
        setErrorMsg(res.message || 'Could not save reply message.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not save reply message.');
    } finally {
      setSaving(false);
    }
  };

  const handleQrFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setSuccessMsg('');
    setErrorMsg('');

    if (!ALLOWED_QR_TYPES.includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, or WebP QR code image.');
      return;
    }
    if (file.size > MAX_QR_BYTES) {
      setErrorMsg('QR image must be smaller than 5MB.');
      return;
    }

    setUploadingQr(true);
    setQrProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildApiUrl('/whatsapp/automation/qr'));
    const token = getAuthToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setQrProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      setUploadingQr(false);
      setQrProgress(0);
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch (_) {}

      if (xhr.status >= 200 && xhr.status < 300 && data.success) {
        applyServerState(data);
        setSuccessMsg('UPI QR code uploaded successfully.');
      } else {
        setErrorMsg(data.message || 'Could not upload QR code. Please try again.');
      }
    };

    xhr.onerror = () => {
      setUploadingQr(false);
      setQrProgress(0);
      setErrorMsg('Upload failed. Please check your internet connection.');
    };

    const fd = new FormData();
    fd.append('image', file);
    xhr.send(fd);
  };

  const handleRemoveQr = async () => {
    setConfirmRemoveQr(false);
    setSuccessMsg('');
    setErrorMsg('');
    setRemovingQr(true);

    try {
      const res = await api.delete('/whatsapp/automation/qr');
      if (res.success) {
        applyServerState(res);
        setSuccessMsg('UPI QR code removed.');
      } else {
        setErrorMsg('Could not remove QR code.');
      }
    } catch (err) {
      setErrorMsg('Could not remove QR code.');
    } finally {
      setRemovingQr(false);
    }
  };

  const handleRunTest = async (sendSampleMessage = false) => {
    setSuccessMsg('');
    setErrorMsg('');
    setTestFeedback(null);
    setTesting(true);

    try {
      const res = await api.post('/whatsapp/automation/test', {
        testPhoneNumber: sendSampleMessage ? testPhoneNumber : '',
        sendSampleMessage
      });
      setTestFeedback({
        ok: Boolean(res.connected && (!sendSampleMessage || res.testSent)),
        message: res.message
      });
      if (res.connected !== undefined) {
        setConnected(Boolean(res.connected));
      }
    } catch (err) {
      setTestFeedback({
        ok: false,
        message: err.message || 'WhatsApp automation is not configured yet. Please contact your website developer.'
      });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: '#6B7280' }}>
        Loading WhatsApp Automation...
      </div>
    );
  }

  return (
    <div className="kbm-admin-page" style={{ maxWidth: '1020px' }}>
      {/* Header & Master ON/OFF Toggle */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">WhatsApp</h1>
          <p className="kbm-admin-subtitle">
            Automatically send your KBM UPI QR code when a customer messages for payment.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAutomation}
          disabled={saving}
          className="btn"
          style={{
            backgroundColor: enabled ? '#059669' : '#0A0B0E',
            color: enabled ? '#FFFFFF' : '#F5A623',
            border: enabled ? '1px solid #059669' : '1px solid rgba(245, 166, 35, 0.45)',
            fontWeight: 800,
            padding: '10px 18px',
            borderRadius: '10px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            minHeight: '42px'
          }}
        >
          <Power size={17} />
          <span>{enabled ? 'Automatic QR Reply: ON' : 'Automatic QR Reply: OFF'}</span>
        </button>
      </div>

      {/* Feedback Notifications */}
      {successMsg && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600 }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', fontWeight: 600 }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Simple Connection Status Card */}
      <div
        className="card"
        style={{
          padding: '20px 24px',
          marginBottom: '24px',
          backgroundColor: '#0A0B0E',
          color: '#FFFFFF',
          borderRadius: '14px',
          border: '1px solid rgba(245, 166, 35, 0.35)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: connected ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {connected ? <Wifi size={22} color="#34D399" /> : <WifiOff size={22} color="#F87171" />}
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#9CA3AF', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                WhatsApp Connection Status
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: connected ? '#34D399' : '#FCA5A5' }}>
                {connected ? 'Connected' : 'Not Connected'}
              </div>
            </div>
          </div>

          {connectedNumber && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#1F2937', padding: '8px 14px', borderRadius: '8px', border: '1px solid #374151' }}>
              <Phone size={15} color="#F5A623" />
              <div>
                <span style={{ fontSize: '0.72rem', color: '#9CA3AF', display: 'block' }}>Connected WhatsApp Number</span>
                <strong style={{ color: '#FFFFFF', fontSize: '0.92rem' }}>{connectedNumber}</strong>
              </div>
            </div>
          )}
        </div>

        {!connected && (
          <div style={{ marginTop: '14px', padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(245, 166, 35, 0.12)', border: '1px solid rgba(245, 166, 35, 0.35)', color: '#FDE68A', fontSize: '0.88rem', fontWeight: 500 }}>
            WhatsApp automation is not configured yet. Please contact your website developer.
          </div>
        )}
      </div>

      {/* Simple Owner Instructions */}
      <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '12px', padding: '14px 18px', marginBottom: '24px', color: '#92400E', fontSize: '0.92rem', fontWeight: 600, lineHeight: 1.5 }}>
        Upload your UPI QR code. Whenever a customer sends a payment-related message to your KBM WhatsApp number, the system will automatically send this QR code.
      </div>

      {/* Main Two-Column Grid: UPI QR Upload & Automatic Reply Message */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px', marginBottom: '20px' }}>
        {/* UPI QR Code Card */}
        <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#E87524' }}>
              <QrCode size={20} />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#111827', margin: 0 }}>
                UPI QR Code
              </h2>
            </div>
            <p style={{ fontSize: '0.86rem', color: '#6B7280', marginBottom: '18px' }}>
              Preview your current QR code below, or upload a new image from your phone or computer.
            </p>

            <input
              ref={qrInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={handleQrFileChange}
            />

            <div
              style={{
                width: '100%',
                maxWidth: '240px',
                aspectRatio: '1 / 1',
                margin: '0 auto 18px',
                borderRadius: '12px',
                background: '#F3F4F6',
                border: '1px solid #E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px',
                overflow: 'hidden'
              }}
            >
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt="KBM UPI QR Code"
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                />
              ) : (
                <span style={{ fontSize: '0.85rem', color: '#6B7280', textAlign: 'center' }}>
                  No QR Code Uploaded Yet
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              disabled={uploadingQr || removingQr}
              onClick={() => qrInputRef.current?.click()}
              className="btn btn-primary btn-block"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {uploadingQr ? <RefreshCw size={16} className="spin" /> : <Upload size={16} />}
              <span>
                {uploadingQr
                  ? `Uploading (${qrProgress}%)...`
                  : qrImageUrl
                  ? 'Replace QR Code'
                  : 'Upload UPI QR Code'}
              </span>
            </button>

            {qrImageUrl && (
              confirmRemoveQr ? (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    disabled={removingQr}
                    onClick={handleRemoveQr}
                    className="btn btn-danger btn-sm"
                    style={{ flex: 1 }}
                  >
                    Yes, Remove QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveQr(false)}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploadingQr || removingQr}
                  onClick={() => setConfirmRemoveQr(true)}
                  className="btn btn-secondary btn-block"
                  style={{ color: '#DC2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Trash2 size={15} /> Remove QR Code
                </button>
              )
            )}
          </div>
        </div>

        {/* Automatic Reply Message Card */}
        <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#E87524' }}>
              <MessageSquare size={20} />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#111827', margin: 0 }}>
                Automatic Reply Message
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAutoReplyMessage(DEFAULT_REPLY_TEMPLATE)}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.76rem' }}
            >
              Reset to Default
            </button>
          </div>

          <p style={{ fontSize: '0.86rem', color: '#6B7280', marginBottom: '14px' }}>
            This message is sent automatically along with your UPI QR code. Payments still require your manual confirmation.
          </p>

          <form onSubmit={handleSaveMessage} style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
            <div className="form-group">
              <textarea
                rows={8}
                required
                value={autoReplyMessage}
                onChange={(e) => setAutoReplyMessage(e.target.value)}
                className="form-textarea"
                style={{ lineHeight: 1.55 }}
              />
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary btn-block">
              {saving ? 'Saving...' : 'Save Reply Message'}
            </button>
          </form>
        </div>
      </div>

      {/* Simple Test WhatsApp Automation Card */}
      <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#E87524' }}>
            <Play size={19} />
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#111827', margin: 0 }}>
              Test WhatsApp Automation
            </h2>
          </div>

          <button
            type="button"
            disabled={testing}
            onClick={() => handleRunTest(false)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} className={testing ? 'spin' : ''} />
            <span>Check Status</span>
          </button>
        </div>

        <p style={{ fontSize: '0.86rem', color: '#6B7280', marginBottom: '14px' }}>
          Check if WhatsApp automation is ready or send a test QR message to your own phone number.
        </p>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            aria-label="Test WhatsApp phone number"
            placeholder="Enter 10-digit WhatsApp number"
            value={testPhoneNumber}
            onChange={(e) => setTestPhoneNumber(e.target.value)}
            className="form-input"
            style={{ flex: '1 1 200px', minWidth: 0 }}
          />
          <button
            type="button"
            disabled={testing || !testPhoneNumber.trim()}
            onClick={() => handleRunTest(true)}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '42px', flex: '0 1 auto' }}
          >
            <Send size={15} />
            <span>Send Test QR</span>
          </button>
        </div>

        {testFeedback && (
          <div
            style={{
              marginTop: '14px',
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: testFeedback.ok ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${testFeedback.ok ? '#A7F3D0' : '#FECACA'}`,
              color: testFeedback.ok ? '#065F46' : '#B91C1C',
              fontSize: '0.88rem',
              fontWeight: 600
            }}
          >
            {testFeedback.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminWhatsAppAutomationPage;
