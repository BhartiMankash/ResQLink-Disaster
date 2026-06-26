const BASE = "/api";

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  return res.json();
}

export const api = {
  login: (email, password) => req("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  getStats: () => req("/stats"),
  getAlerts: () => req("/alerts"),
  createAlert: (data) => req("/alerts", { method: "POST", body: JSON.stringify(data) }),
  updateAlert: (id, data) => req(`/alerts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteAlert: (id) => req(`/alerts/${id}`, { method: "DELETE" }),
  getShelters: () => req("/shelters"),
  createShelter: (data) => req("/shelters", { method: "POST", body: JSON.stringify(data) }),
  updateShelter: (id, data) => req(`/shelters/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteShelter: (id) => req(`/shelters/${id}`, { method: "DELETE" }),
  getVolunteers: () => req("/volunteers"),
  createVolunteer: (data) => req("/volunteers", { method: "POST", body: JSON.stringify(data) }),
  updateVolunteer: (id, data) => req(`/volunteers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteVolunteer: (id) => req(`/volunteers/${id}`, { method: "DELETE" }),
  getResources: () => req("/resources"),
  createResource: (data) => req("/resources", { method: "POST", body: JSON.stringify(data) }),
  updateResource: (id, data) => req(`/resources/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteResource: (id) => req(`/resources/${id}`, { method: "DELETE" }),
  getNgos: () => req("/ngos"),
  createNgo: (data) => req("/ngos", { method: "POST", body: JSON.stringify(data) }),
  getMissions: () => req("/missions"),
  createMission: (data) => req("/missions", { method: "POST", body: JSON.stringify(data) }),
  updateMission: (id, data) => req(`/missions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteMission: (id) => req(`/missions/${id}`, { method: "DELETE" }),
  getZones: () => req("/zones"),
  createZone: (data) => req("/zones", { method: "POST", body: JSON.stringify(data) }),
  updateZone: (id, data) => req(`/zones/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteZone: (id) => req(`/zones/${id}`, { method: "DELETE" }),
  getPredictions: () => req("/predictions"),
  getReports: () => req("/reports"),
  createReport: (data) => req("/reports", { method: "POST", body: JSON.stringify(data) }),
  updateReport: (id, data) => req(`/reports/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteReport: (id) => req(`/reports/${id}`, { method: "DELETE" }),
  createEmergency: (data) => req("/emergency", { method: "POST", body: JSON.stringify(data) }),
  getEmergency: () => req("/emergency"),
  getNotifications: () => req("/notifications"),
  markNotificationsRead: () => req("/notifications/read", { method: "PUT" }),
  getActivity: () => req("/activity"),
};
