// Talks to the Python backend. In development, Vite forwards /api to port 8000.

async function request(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} failed (${res.status})`);
  return res.json();
}

export const api = {
  reference: () => request("GET", "/api/reference"),
  getProfile: () => request("GET", "/api/profile"),
  saveProfile: (data) => request("PUT", "/api/profile", { data }),
  deleteProfile: () => request("DELETE", "/api/profile"),
  exportUrl: "/api/profile/export",
};
