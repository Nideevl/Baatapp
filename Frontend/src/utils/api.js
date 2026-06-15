import { API } from "./constants";

export async function apiFetch(path, opts = {}) {
  const isAuthEndpoint = path.includes('/api/auth/');
  const token = !isAuthEndpoint ? localStorage.getItem('token') : null;

  const headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {})
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Extract error from data.error, data.message, or data.detail
    const errorMsg = data.error || data.message || data.detail || `HTTP ${res.status}`;
    throw new Error(errorMsg);
  }
  return data;
}