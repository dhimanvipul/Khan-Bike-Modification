/**
 * Shared Google Maps & Social URL validation and resolution utilities.
 */

const DEFAULT_FALLBACK_MAP_LINK = 'https://maps.app.goo.gl/hyZHp9JRRnLN1kKk9';
const DEFAULT_FALLBACK_EMBED = 'https://www.google.com/maps?q=29.2343139,77.0145548&hl=en&z=16&output=embed';
const DEFAULT_FALLBACK_DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=29.2343139,77.0145548';

const GOOGLE_MAPS_HOST_RE = /(^|\.)(google\.[a-z.]+|goo\.gl|maps\.app\.goo\.gl|g\.page)$/i;

export function isValidHttpUrl(rawValue) {
  if (typeof rawValue !== 'string') return false;
  const trimmed = rawValue.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isValidGoogleMapsUrl(rawValue) {
  if (!isValidHttpUrl(rawValue)) return false;
  try {
    const parsed = new URL(rawValue.trim());
    return GOOGLE_MAPS_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

function extractDestinationFromUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();

  const dataCoords = trimmed.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (dataCoords) return `${dataCoords[1]},${dataCoords[2]}`;

  const atCoords = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atCoords) return `${atCoords[1]},${atCoords[2]}`;

  try {
    const parsed = new URL(trimmed);
    const paramDest =
      parsed.searchParams.get('destination') ||
      parsed.searchParams.get('q') ||
      parsed.searchParams.get('query') ||
      parsed.searchParams.get('ll');
    if (paramDest && paramDest.trim()) return paramDest.trim();

    const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
    if (placeMatch && placeMatch[1]) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')).trim();
    }
  } catch {
    // Ignore parse error
  }

  return '';
}

function deriveEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  if (/\/maps\/embed/i.test(trimmed) || /[?&]output=embed/i.test(trimmed)) {
    return trimmed;
  }

  const destination = extractDestinationFromUrl(trimmed);
  if (destination) {
    return `https://www.google.com/maps?q=${encodeURIComponent(destination)}&hl=en&z=16&output=embed`;
  }

  return '';
}

/**
 * Resolves live Open-in-Maps, Get-Directions, and Embed iframe URLs from saved siteContent.contact.
 * Falls back cleanly only when DB holds the unconfigured placeholder ('https://maps.google.com').
 */
export function resolveGoogleMapsLinks(contact = {}) {
  const rawMapsUrl = typeof contact?.googleMapsUrl === 'string' ? contact.googleMapsUrl.trim() : '';
  const rawEmbedUrl = typeof contact?.embedMapUrl === 'string' ? contact.embedMapUrl.trim() : '';
  const address = typeof contact?.address === 'string' ? contact.address.trim() : '';

  const isLegacyPlaceholder =
    !rawMapsUrl ||
    rawMapsUrl === 'https://maps.google.com' ||
    rawMapsUrl === 'https://maps.google.com/';

  if (isLegacyPlaceholder) {
    const validCustomEmbed = rawEmbedUrl && !rawEmbedUrl.includes('Delhi') && !rawEmbedUrl.includes('28.6')
      ? rawEmbedUrl
      : '';
    return {
      googleMapsLink: DEFAULT_FALLBACK_MAP_LINK,
      embedUrl: validCustomEmbed || DEFAULT_FALLBACK_EMBED,
      directionsUrl: DEFAULT_FALLBACK_DIRECTIONS,
      subtitleLabel: 'Interactive Google Map • Pin at 29.2343° N, 77.0146° E'
    };
  }

  // Admin has saved a real Google Maps URL in MongoDB
  const googleMapsLink = rawMapsUrl;
  const directEmbed = deriveEmbedUrl(rawMapsUrl);
  const savedNonLegacyEmbed =
    rawEmbedUrl && !rawEmbedUrl.includes('Delhi') && !rawEmbedUrl.includes('28.6')
      ? rawEmbedUrl
      : '';

  const embedUrl =
    directEmbed ||
    savedNonLegacyEmbed ||
    (address
      ? `https://www.google.com/maps?q=${encodeURIComponent(address)}&hl=en&z=15&output=embed`
      : DEFAULT_FALLBACK_EMBED);

  const destination =
    extractDestinationFromUrl(rawMapsUrl) ||
    extractDestinationFromUrl(embedUrl) ||
    address;

  const directionsUrl = destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : googleMapsLink;

  const coordsMatch = (destination || '').match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  const subtitleLabel = coordsMatch
    ? `Interactive Google Map • Pin at ${Number(coordsMatch[1]).toFixed(4)}° N, ${Number(coordsMatch[2]).toFixed(4)}° E`
    : 'Interactive Google Map • Click Open in Maps or Get Directions';

  return {
    googleMapsLink,
    embedUrl,
    directionsUrl,
    subtitleLabel
  };
}
