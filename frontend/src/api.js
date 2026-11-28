// One place for every call to the Flask API.
const BASE = import.meta.env.VITE_API_URL || "";

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return res.json();
}

export const getHealth = () => get("/api/health");
export const getSections = () => get("/api/sections");
