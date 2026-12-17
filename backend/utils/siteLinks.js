/**
 * URL validation and Google Maps embed derivation helpers for SiteContent.
 */

const GOOGLE_MAPS_HOST_RE = /(^|\.)(google\.[a-z.]+|goo\.gl|maps\.app\.goo\.gl|g\.page)$/i;
const SHORT_MAP_HOST_RE = /(^|\.)(goo\.gl|maps\.app\.goo\.gl|g\.page)$/i;

function isValidHttpUrl(rawValue) {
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

function isValidGoogleMapsUrl(rawValue) {
  if (!isValidHttpUrl(rawValue)) return false;
  try {
    const parsed = new URL(rawValue.trim());
    return GOOGLE_MAPS_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

function deriveEmbedFromGoogleMapsUrl(rawUrl, fallbackAddress = '') {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    if (fallbackAddress && fallbackAddress.trim()) {
      return `https://www.google.com/maps?q=${encodeURIComponent(fallbackAddress.trim())}&hl=en&z=15&output=embed`;
    }
    return '';
  }

  const trimmed = rawUrl.trim();

  // Direct Google Maps embed URLs work as-is
  if (/\/maps\/embed/i.test(trimmed) || /[?&]output=embed/i.test(trimmed)) {
    return trimmed;
  }

  // !3dLAT!4dLNG pattern from full Google Maps place URLs
  const dataCoordsMatch = trimmed.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (dataCoordsMatch) {
    return `https://www.google.com/maps?q=${dataCoordsMatch[1]},${dataCoordsMatch[2]}&hl=en&z=16&output=embed`;
  }

  // @LAT,LNG pattern from Google Maps URLs
  const atCoordsMatch = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atCoordsMatch) {
    return `https://www.google.com/maps?q=${atCoordsMatch[1]},${atCoordsMatch[2]}&hl=en&z=16&output=embed`;
  }

  try {
    const parsed = new URL(trimmed);
    const queryVal =
      parsed.searchParams.get('q') ||
      parsed.searchParams.get('query') ||
      parsed.searchParams.get('ll') ||
      parsed.searchParams.get('destination');

    if (queryVal && queryVal.trim()) {
      return `https://www.google.com/maps?q=${encodeURIComponent(queryVal.trim())}&hl=en&z=16&output=embed`;
    }

    const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
    if (placeMatch && placeMatch[1]) {
      const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
      if (placeName.trim()) {
        return `https://www.google.com/maps?q=${encodeURIComponent(placeName.trim())}&hl=en&z=16&output=embed`;
      }
    }
  } catch {
    // Ignore parse error, fall through to fallback
  }

  if (fallbackAddress && fallbackAddress.trim()) {
    return `https://www.google.com/maps?q=${encodeURIComponent(fallbackAddress.trim())}&hl=en&z=15&output=embed`;
  }

  return '';
}

async function resolveGoogleMapsEmbedUrl(rawUrl, fallbackAddress = '') {
  const direct = deriveEmbedFromGoogleMapsUrl(rawUrl, '');
  if (direct) return direct;

  if (isValidHttpUrl(rawUrl)) {
    try {
      const parsed = new URL(rawUrl.trim());
      if (SHORT_MAP_HOST_RE.test(parsed.hostname) && typeof fetch === 'function') {
        const res = await fetch(rawUrl.trim(), {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(4500),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; KBM-Bot/1.0)'
          }
        });
        if (res?.url) {
          const resolvedEmbed = deriveEmbedFromGoogleMapsUrl(res.url, '');
          if (resolvedEmbed) return resolvedEmbed;
        }
      }
    } catch {
      // Network/timeout fallback handled cleanly below
    }
  }

  if (fallbackAddress && fallbackAddress.trim()) {
    return `https://www.google.com/maps?q=${encodeURIComponent(fallbackAddress.trim())}&hl=en&z=15&output=embed`;
  }

  return '';
}

module.exports = {
  isValidHttpUrl,
  isValidGoogleMapsUrl,
  deriveEmbedFromGoogleMapsUrl,
  resolveGoogleMapsEmbedUrl
};
