// frontend/lib/api.ts
const RAW_BASE =
  process.env.API_BASE ||
  process.env.NEXT_PUBLIC_API_BASE ||
  'http://localhost:8080';

const RAW_PREFIX = process.env.API_PREFIX ?? '/api';

// Ensures no double slashes and no /api/api
function joinUrl(base: string, prefix: string, path: string) {
  const b = base.replace(/\/+$/, '');
  const p = prefix.replace(/^\/?/, '/').replace(/\/+$/, '');
  const pp = path.startsWith('/') ? path : `/${path}`;
  return `${b}${p}${pp}`;
}

export function apiUrl(path: string) {
  return joinUrl(RAW_BASE, RAW_PREFIX, path);
}
