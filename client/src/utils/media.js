/**
 * Resolves a media attachment URL to an accessible URL.
 * Supports:
 * - Absolute URLs (http://, https://, data:, blob:)
 * - Relative paths (/uploads/...) resolved against the backend API origin if external
 */
export const getMediaUrl = (url) => {
  if (!url) return '';

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }

  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl && apiUrl.startsWith('http')) {
    try {
      const backendOrigin = new URL(apiUrl).origin;
      const cleanPath = url.startsWith('/') ? url : `/${url}`;
      return `${backendOrigin}${cleanPath}`;
    } catch {
      return url;
    }
  }

  return url;
};
