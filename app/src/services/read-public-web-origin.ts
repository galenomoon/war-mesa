export function readPublicWebOrigin() {
  return import.meta.env.VITE_API_BASE_URL || window.location.origin
}
