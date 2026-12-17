/**
 * Mobile & Desktop Admin Image Upload Helper
 * - Supports JPG, JPEG, PNG, and WebP (including mobile pickers that omit file.type)
 * - Resizes/compresses large mobile camera photos cleanly below Vercel's 4.5MB payload limit
 * - Always provides a clean filename for FormData and a live local preview URL
 */

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp'
]);

const ALLOWED_EXT_RE = /\.(jpe?g|png|webp)$/i;
const MAX_RAW_INPUT_BYTES = 25 * 1024 * 1024; // Accept up to 25MB phone camera photos before client optimization
const TARGET_SAFE_UPLOAD_BYTES = 3.2 * 1024 * 1024; // Keep well below Vercel's 4.5MB serverless request cap
const HARD_UPLOAD_LIMIT_BYTES = 4.2 * 1024 * 1024;
const MAX_DIMENSION = 1800;

export const isSupportedImageFile = (file) => {
  if (!file) return false;
  const mime = String(file.type || '').toLowerCase();
  if (ALLOWED_MIME_TYPES.has(mime)) return true;
  if (!mime || mime === 'application/octet-stream') {
    return ALLOWED_EXT_RE.test(file.name || '');
  }
  return false;
};

const getCleanFilename = (originalName = 'upload.jpg', targetMime = 'image/jpeg') => {
  const baseName = String(originalName || 'upload')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50) || 'kbm-image';

  if (targetMime === 'image/png') return `${baseName}.png`;
  if (targetMime === 'image/webp') return `${baseName}.webp`;
  return `${baseName}.jpg`;
};

const loadImageElement = (file) => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Selected file could not be decoded as a valid image.'));
    };
    img.src = objectUrl;
  });
};

const canvasToBlob = (canvas, mimeType, quality) => {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
};

/**
 * Optimizes large phone photos so they upload reliably on mobile networks and Vercel serverless
 * without unnecessary quality loss. Small JPG/PNG/WebP files pass through untouched.
 */
export const prepareImageForUpload = async (file) => {
  if (!file) {
    throw new Error('No image file selected.');
  }

  if (!isSupportedImageFile(file)) {
    throw new Error('Unsupported format. Please select a JPG, JPEG, PNG, or WebP image.');
  }

  if (file.size > MAX_RAW_INPUT_BYTES) {
    throw new Error('Selected image is over 25MB. Please choose a smaller photo.');
  }

  const normalizedMime = String(file.type || '').toLowerCase();
  const safeOriginalMime =
    normalizedMime === 'image/png' || normalizedMime === 'image/x-png'
      ? 'image/png'
      : normalizedMime === 'image/webp'
      ? 'image/webp'
      : normalizedMime === 'image/jpeg' || normalizedMime === 'image/jpg' || normalizedMime === 'image/pjpeg'
      ? 'image/jpeg'
      : /\.png$/i.test(file.name || '')
      ? 'image/png'
      : /\.webp$/i.test(file.name || '')
      ? 'image/webp'
      : 'image/jpeg';

  // Fast path: crisp files already comfortably under Vercel's payload limit
  if (file.size <= TARGET_SAFE_UPLOAD_BYTES) {
    return {
      blob: file,
      filename: getCleanFilename(file.name, safeOriginalMime)
    };
  }

  // Large mobile photo: resize smoothly via offscreen canvas
  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  const attemptScales = [MAX_DIMENSION, 1400, 1080];
  const outputMime = safeOriginalMime === 'image/webp' ? 'image/webp' : 'image/jpeg';

  for (const maxDim of attemptScales) {
    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of [0.88, 0.8, 0.72]) {
      const blob = await canvasToBlob(canvas, outputMime, quality);
      if (blob && blob.size <= TARGET_SAFE_UPLOAD_BYTES) {
        return {
          blob,
          filename: getCleanFilename(file.name, outputMime)
        };
      }
    }
  }

  // Final check if still slightly below hard limit
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1080 / Math.max(srcWidth, srcHeight));
  canvas.width = Math.max(1, Math.round(srcWidth * scale));
  canvas.height = Math.max(1, Math.round(srcHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const fallbackBlob = await canvasToBlob(canvas, 'image/jpeg', 0.68);

  if (fallbackBlob && fallbackBlob.size <= HARD_UPLOAD_LIMIT_BYTES) {
    return {
      blob: fallbackBlob,
      filename: getCleanFilename(file.name, 'image/jpeg')
    };
  }

  throw new Error('Could not optimize this photo under the 4MB upload limit. Please select a smaller image.');
};
