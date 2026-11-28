// One place for every call to the Flask API.
const BASE = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "repcoach_token";

// localStorage can throw in some browsers (private mode), so wrap it.
export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token) {
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const getHealth = () => request("GET", "/api/health");
export const getSections = () => request("GET", "/api/sections");
export const signup = (email, password) => request("POST", "/api/auth/signup", { email, password });
export const login = (email, password) => request("POST", "/api/auth/login", { email, password });
export const generatePlan = (form) => request("POST", "/api/plans", form);
export const getLatestPlan = (section) => request("GET", `/api/plans/latest?section=${section}`);
export const logRun = (run) => request("POST", "/api/runs", run);
export const getRuns = () => request("GET", "/api/runs");
export const askCoach = (message) => request("POST", "/api/coach", { message });
