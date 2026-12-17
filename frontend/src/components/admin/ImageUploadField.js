import React, { useState, useRef } from 'react';
import { Upload, RefreshCw, Trash2, AlertCircle, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { getAuthToken, buildApiUrl } from '../../services/api';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export const uploadAdminImageWithProgress = (file, onProgress) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image file selected.'));
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new Error('Unsupported format. Please select a JPG, PNG, or WebP image.'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('Image exceeds the 5MB maximum size limit. Please choose a smaller file.'));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildApiUrl('/upload'));

    const token = getAuthToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch (e) {
        data = {};
      }

      if (xhr.status >= 200 && xhr.status < 300 && data.success && data.url) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve(data.url);
      } else {
        reject(new Error(data.message || `Upload failed (status ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image. Please verify the backend server is running.'));
    };

    const formData = new FormData();
    formData.append('image', file);
    xhr.send(formData);
  });
};

const ImageUploadField = ({
  label,
  value = '',
  onChange,
  emptyValue = '',
  placeholderFallback = '/images/products/image-unavailable.svg',
  helperText = 'Upload JPG, PNG, or WebP from your device (max 5MB).',
  uploadButtonLabel = 'Upload Image',
  replaceButtonLabel = 'Replace Image',
  removeButtonLabel = 'Remove Image'
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const inputRef = useRef(null);

  const hasCustomImage =
    Boolean(value) &&
    !String(value).includes('image-unavailable') &&
    !String(value).includes('unsplash.com');

  const previewSrc = value || placeholderFallback;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(5);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const uploadedUrl = await uploadAdminImageWithProgress(file, (pct) => {
        setProgress(pct);
      });
      if (typeof onChange === 'function') {
        onChange(uploadedUrl);
      }
      setSuccessMsg('Image uploaded & ready to save.');
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (typeof onChange === 'function') {
      onChange(emptyValue);
    }
  };

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '14px',
          borderRadius: '10px',
          border: errorMsg ? '1px solid #FECACA' : '1px solid #E5E7EB',
          backgroundColor: '#F9FAFB',
          flexWrap: 'wrap'
        }}
      >
        {/* Square Preview Container */}
        <div
          style={{
            width: '92px',
            height: '92px',
            borderRadius: '8px',
            backgroundColor: '#F3F4F6',
            border: '1px solid #E5E7EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
            padding: '4px'
          }}
        >
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={label || 'Uploaded preview'}
              onError={(e) => {
                e.currentTarget.onerror = null;
                if (placeholderFallback) {
                  e.currentTarget.src = placeholderFallback;
                }
              }}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          ) : (
            <ImageIcon size={28} color="#9CA3AF" />
          )}
        </div>

        {/* Upload / Replace / Remove Controls & Progress */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
            <label
              className={`btn btn-sm ${hasCustomImage ? 'btn-secondary' : 'btn-primary'}`}
              style={{
                cursor: uploading ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                margin: 0,
                opacity: uploading ? 0.75 : 1
              }}
            >
              {uploading ? (
                <RefreshCw size={14} className="spin" />
              ) : (
                <Upload size={14} />
              )}
              <span>
                {uploading
                  ? `Uploading ${progress}%...`
                  : hasCustomImage
                  ? replaceButtonLabel
                  : uploadButtonLabel}
              </span>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleFileChange}
                disabled={uploading}
                style={{ display: 'none' }}
              />
            </label>

            {hasCustomImage && !uploading && (
              <button
                type="button"
                onClick={handleRemove}
                className="btn btn-sm"
                style={{
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  border: '1px solid #FECACA',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Trash2 size={13} /> {removeButtonLabel}
              </button>
            )}
          </div>

          {uploading && (
            <div style={{ width: '100%', height: '6px', backgroundColor: '#E5E7EB', borderRadius: '99px', overflow: 'hidden', marginBottom: '6px' }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #E87524, #F5A623)',
                  transition: 'width 0.15s ease'
                }}
              />
            </div>
          )}

          {errorMsg ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#B91C1C', fontSize: '0.8rem', fontWeight: 600 }}>
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          ) : successMsg ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#047857', fontSize: '0.8rem', fontWeight: 600 }}>
              <CheckCircle2 size={14} />
              <span>{successMsg}</span>
            </div>
          ) : (
            <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>
              {helperText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageUploadField;
