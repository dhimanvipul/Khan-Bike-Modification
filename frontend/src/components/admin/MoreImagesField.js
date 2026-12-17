import React, { useRef, useState } from 'react';
import { Upload, RefreshCw, Trash2, AlertCircle, ArrowLeft, ArrowRight, Images } from 'lucide-react';
import { uploadAdminImageWithProgress } from './ImageUploadField';

let nextMultiCounter = 0;

const visuallyHiddenFileInputStyle = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0
};

/**
 * Reusable Admin multi-image upload manager for "More Images" product galleries.
 * Handles device uploads (desktop + Android/iOS mobile), per-image replacement, removal, and ordering.
 */
const MoreImagesField = ({
  images = [],
  onChange,
  onUploadingChange,
  label = 'More Images (Additional Product Photos)',
  helperText = 'Upload additional real photos shown in the Product Details "More Images" gallery (JPG, JPEG, PNG, or WebP).'
}) => {
  const multiInputRef = useRef(null);
  const instanceIdRef = useRef(`kbm-more-images-${++nextMultiCounter}`);

  const [uploading, setUploading] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const setBusy = (state) => {
    setUploading(state);
    if (typeof onUploadingChange === 'function') {
      onUploadingChange(state);
    }
  };

  const handleMultiFileSelect = async (e) => {
    const inputEl = e.target;
    const files = Array.from(inputEl.files || []);
    if (files.length === 0) return;

    setErrorMsg('');
    setBusy(true);
    const uploadedUrls = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadStatusText(`Uploading ${i + 1} of ${files.length}: ${file.name || 'photo'}`);
        setProgress(0);
        const url = await uploadAdminImageWithProgress(file, (pct) => setProgress(pct));
        if (url && !images.includes(url) && !uploadedUrls.includes(url)) {
          uploadedUrls.push(url);
        }
      }

      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls]);
      }
    } catch (err) {
      // Preserve any already-succeeded uploads in this batch while reporting error clearly
      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls]);
      }
      setErrorMsg(err.message || 'Image upload failed. Please try again.');
    } finally {
      setBusy(false);
      setUploadStatusText('');
      setProgress(0);
      if (inputEl) {
        inputEl.value = '';
      }
    }
  };

  const handleReplaceFileSelect = async (targetIndex, e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];

    if (!file || targetIndex < 0 || targetIndex >= images.length) {
      if (inputEl) inputEl.value = '';
      return;
    }

    setErrorMsg('');
    setBusy(true);
    setUploadStatusText(`Replacing image ${targetIndex + 1}...`);
    setProgress(0);

    try {
      const url = await uploadAdminImageWithProgress(file, (pct) => setProgress(pct));
      const next = [...images];
      next[targetIndex] = url;
      onChange(next);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to replace image.');
    } finally {
      setBusy(false);
      setUploadStatusText('');
      setProgress(0);
      if (inputEl) {
        inputEl.value = '';
      }
    }
  };

  const handleRemoveAt = (index) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  const handleMove = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange(next);
  };

  const multiInputId = `${instanceIdRef.current}-multi`;

  return (
    <div
      style={{
        background: '#F8FAFC',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '20px',
        position: 'relative'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '10px'
        }}
      >
        <div>
          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#111827', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Images size={16} color="#E87524" />
            <span>{label}</span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                padding: '2px 8px',
                borderRadius: '999px',
                color: '#475569'
              }}
            >
              {images.length}
            </span>
          </div>
          {helperText && (
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '4px 0 0', lineHeight: 1.4 }}>
              {helperText}
            </p>
          )}
        </div>

        <input
          ref={multiInputRef}
          id={multiInputId}
          type="file"
          multiple
          accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          style={visuallyHiddenFileInputStyle}
          disabled={uploading}
          onChange={handleMultiFileSelect}
        />

        <label
          htmlFor={multiInputId}
          className="btn btn-primary btn-sm"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            margin: 0,
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.75 : 1,
            pointerEvents: uploading ? 'none' : 'auto'
          }}
        >
          {uploading ? <RefreshCw size={14} className="spin" /> : <Upload size={14} />}
          <span>{uploading ? 'Uploading...' : 'Upload More Images'}</span>
        </label>
      </div>

      {uploading && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>
            <span>{uploadStatusText || 'Uploading...'}</span>
            <span>{progress}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: '#E87524', transition: 'width 0.15s ease' }} />
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            marginBottom: '12px',
            padding: '8px 12px',
            borderRadius: '8px',
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {images.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px dashed #CBD5E1',
            borderRadius: '10px',
            padding: '18px',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '0.82rem'
          }}
        >
          No additional More Images assigned. Only the Main Product Image will appear on the product page.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
          {images.map((imgUrl, idx) => {
            const replaceId = `${instanceIdRef.current}-replace-${idx}`;
            return (
              <div
                key={`${imgUrl}-${idx}`}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '10px',
                  padding: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: '8px',
                    background: '#F3F4F6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    padding: '6px'
                  }}
                >
                  <img
                    src={imgUrl}
                    alt={`Additional view ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/products/image-unavailable.svg';
                    }}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '6px',
                      left: '6px',
                      background: 'rgba(17, 17, 17, 0.78)',
                      color: '#FFFFFF',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '999px'
                    }}
                  >
                    #{idx + 1}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', position: 'relative' }}>
                  <input
                    id={replaceId}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    disabled={uploading}
                    onChange={(e) => handleReplaceFileSelect(idx, e)}
                    style={visuallyHiddenFileInputStyle}
                  />
                  <label
                    htmlFor={replaceId}
                    className="btn btn-secondary btn-sm"
                    style={{
                      flex: 1,
                      fontSize: '0.72rem',
                      padding: '4px 6px',
                      justifyContent: 'center',
                      margin: 0,
                      cursor: uploading ? 'not-allowed' : 'pointer',
                      pointerEvents: uploading ? 'none' : 'auto'
                    }}
                    title="Replace this photo from your device"
                  >
                    <RefreshCw size={11} /> Replace
                  </label>
                  <button
                    type="button"
                    disabled={uploading || idx === 0}
                    onClick={() => handleMove(idx, idx - 1)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 6px' }}
                    title="Move Earlier"
                  >
                    <ArrowLeft size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={uploading || idx === images.length - 1}
                    onClick={() => handleMove(idx, idx + 1)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '4px 6px' }}
                    title="Move Later"
                  >
                    <ArrowRight size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => handleRemoveAt(idx)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '4px 6px' }}
                    title="Remove Photo"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MoreImagesField;
