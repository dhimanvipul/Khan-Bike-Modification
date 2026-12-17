import React, { useState, useRef, useEffect } from 'react';
import { Upload, RefreshCw, Trash2, AlertCircle, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { getAuthToken, buildApiUrl } from '../../services/api';
import { prepareImageForUpload } from '../../utils/imageUploadHelper';

let nextFieldCounter = 0;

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

export const uploadAdminImageWithProgress = async (file, onProgress) => {
  if (!file) {
    throw new Error('No image file selected.');
  }

  if (typeof onProgress === 'function') {
    onProgress(5);
  }

  const { blob, filename } = await prepareImageForUpload(file);

  if (typeof onProgress === 'function') {
    onProgress(12);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildApiUrl('/upload'));
    xhr.timeout = 60000;

    const token = getAuthToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(98, Math.max(15, Math.round((event.loaded / event.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 413) {
        reject(new Error('Image payload exceeded server size limit. Please choose a smaller image.'));
        return;
      }

      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch (e) {
        data = {};
      }

      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        data.success &&
        typeof data.url === 'string' &&
        data.url.trim() &&
        !data.url.includes('image-unavailable')
      ) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve(data.url.trim());
      } else {
        reject(new Error(data.message || `Upload failed (status ${xhr.status}).`));
      }
    };

    xhr.ontimeout = () => {
      reject(new Error('Upload timed out. Please check your mobile/internet connection and try again.'));
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image. Please verify the backend server is reachable.'));
    };

    const formData = new FormData();
    formData.append('image', blob, filename);
    xhr.send(formData);
  });
};

const ImageUploadField = ({
  label,
  value = '',
  onChange,
  onUploadingChange,
  emptyValue = '',
  placeholderFallback = '/images/products/image-unavailable.svg',
  helperText = 'Upload JPG, JPEG, PNG, or WebP from your phone or computer.',
  uploadButtonLabel = 'Upload Image',
  replaceButtonLabel = 'Replace Image',
  removeButtonLabel = 'Remove Image'
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');
  const inputRef = useRef(null);
  const inputIdRef = useRef(`kbm-file-upload-${++nextFieldCounter}`);
  const localPreviewRef = useRef('');

  const revokeLocalPreview = () => {
    if (localPreviewRef.current) {
      try {
        URL.revokeObjectURL(localPreviewRef.current);
      } catch (_) {}
      localPreviewRef.current = '';
    }
    setLocalPreviewUrl('');
  };

  useEffect(() => {
    return () => {
      if (localPreviewRef.current) {
        try {
          URL.revokeObjectURL(localPreviewRef.current);
        } catch (_) {}
      }
    };
  }, []);

  const hasCustomImage =
    Boolean(value) &&
    !String(value).includes('image-unavailable') &&
    !String(value).includes('unsplash.com');

  const previewSrc = localPreviewUrl || value || placeholderFallback;

  const setUploadingState = (state) => {
    setUploading(state);
    if (typeof onUploadingChange === 'function') {
      onUploadingChange(state);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingState(true);
    setProgress(5);
    setErrorMsg('');
    setSuccessMsg('');

    // Show immediate visual preview of selected photo on mobile and desktop while uploading
    revokeLocalPreview();
    let objectUrl = '';
    try {
      objectUrl = URL.createObjectURL(file);
      localPreviewRef.current = objectUrl;
      setLocalPreviewUrl(objectUrl);
    } catch (_) {
      objectUrl = '';
    }

    try {
      const uploadedUrl = await uploadAdminImageWithProgress(file, (pct) => {
        setProgress(pct);
      });

      if (typeof onChange === 'function') {
        onChange(uploadedUrl);
      }
      setSuccessMsg('Image uploaded & ready to save.');
      // Keep local preview until new remote URL paints, or clear cleanly shortly after
      setTimeout(() => {
        if (localPreviewRef.current === objectUrl) {
          revokeLocalPreview();
        }
      }, 600);
    } catch (err) {
      // Never replace existing valid image or fake success on failure
      revokeLocalPreview();
      setSuccessMsg('');
      setErrorMsg(err.message || 'Image upload failed.');
    } finally {
      setUploadingState(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    revokeLocalPreview();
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
                if (e.currentTarget.src === placeholderFallback || e.currentTarget.src.endsWith(placeholderFallback)) {
                  return;
                }
                if (value && previewSrc === value) {
                  setSuccessMsg('');
                  setErrorMsg('Saved image URL could not be loaded. Please upload a fresh image.');
                }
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
        <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
            <input
              ref={inputRef}
              id={inputIdRef.current}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              disabled={uploading}
              style={visuallyHiddenFileInputStyle}
            />
            <label
              htmlFor={inputIdRef.current}
              className={`btn btn-sm ${hasCustomImage ? 'btn-secondary' : 'btn-primary'}`}
              style={{
                cursor: uploading ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                margin: 0,
                opacity: uploading ? 0.75 : 1,
                pointerEvents: uploading ? 'none' : 'auto'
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
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: '#B91C1C', fontSize: '0.8rem', fontWeight: 600 }}>
              <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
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
