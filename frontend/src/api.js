// Talks to the Python backend. In development, Vite forwards /api to port 8000.

async function request(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    // The backend explains problems in plain words in "detail".
    let detail = "";
    try { detail = (await res.json()).detail; } catch { /* not JSON */ }
    const err = new Error(typeof detail === "string" && detail ? detail : `${method} ${path} failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  reference: () => request("GET", "/api/reference"),
  getProfile: () => request("GET", "/api/profile"),
  saveProfile: (data) => request("PUT", "/api/profile", { data }),
  deleteProfile: () => request("DELETE", "/api/profile"),
  exportUrl: "/api/profile/export",
  flightStatus: () => request("GET", "/api/flights/status"),
  searchAirports: (q) => request("GET", "/api/airports/search?q=" + encodeURIComponent(q)),
  tripAlerts: (q) => request("GET", "/api/trip/alerts?" + new URLSearchParams(q).toString()),
  searchFlights: (q) => request("POST", "/api/flights/search", q),
};
