/**
 * Resolves the display image for a KBM workshop service.
 * Uses any custom image uploaded by Admin, or maps each official service
 * to its dedicated realistic workshop photography under /images/services/.
 */

export const SERVICE_DEFAULT_IMAGES = {
  denting: '/images/services/denting.jpg',
  painting: '/images/services/painting.jpg',
  'chassis-repair': '/images/services/chassis-repair.jpg',
  'accidental-repair': '/images/services/accidental-repair.jpg'
};

export const FALLBACK_SERVICE_PLACEHOLDER = '/images/products/image-unavailable.svg';

export function resolveServiceImage(service = {}) {
  const rawImage = typeof service?.image === 'string' ? service.image.trim() : '';
  const hasRealCustomImage =
    Boolean(rawImage) &&
    !rawImage.includes('image-unavailable') &&
    !rawImage.includes('unsplash.com');

  if (hasRealCustomImage) {
    return rawImage;
  }

  const slugKey = String(service?.slug || '').trim().toLowerCase();
  if (slugKey && SERVICE_DEFAULT_IMAGES[slugKey]) {
    return SERVICE_DEFAULT_IMAGES[slugKey];
  }

  const nameKey = String(service?.name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  if (nameKey && SERVICE_DEFAULT_IMAGES[nameKey]) {
    return SERVICE_DEFAULT_IMAGES[nameKey];
  }

  return FALLBACK_SERVICE_PLACEHOLDER;
}
