const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/ws";

export const TOKEN_KEYS = {
  access: "transflex_access_token",
  refresh: "transflex_refresh_token",
  pendingEmail: "transflex_pending_email",
  theme: "transflex_theme",
  locale: "transflex_locale",
};

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message || "API Error");
    this.status = status;
    this.code = code || "ERROR";
  }
}

export function getAccessToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEYS.access) || "";
}

export function getRefreshToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEYS.refresh) || "";
}

export function setTokens(accessToken, refreshToken) {
  if (typeof window === "undefined") return;
  if (accessToken) localStorage.setItem(TOKEN_KEYS.access, accessToken);
  if (refreshToken) localStorage.setItem(TOKEN_KEYS.refresh, refreshToken);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEYS.access);
  localStorage.removeItem(TOKEN_KEYS.refresh);
}

export function getPendingEmail() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_KEYS.pendingEmail) || "";
}

export function setPendingEmail(email) {
  if (typeof window === "undefined") return;
  if (email) localStorage.setItem(TOKEN_KEYS.pendingEmail, email);
}

export function clearPendingEmail() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEYS.pendingEmail);
}

let refreshPromise = null;

async function refreshSession() {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh }),
      });
      if (!res.ok) {
        clearTokens();
        return false;
      }
      const data = await res.json();
      if (data?.access_token) {
        setTokens(data.access_token, data.refresh_token);
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiFetch(path, { method = "GET", body, auth = true, retry = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getAccessToken();
  if (auth && token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Impossible de joindre le serveur TransFlex.");
  }

  if (res.status === 401 && auth && retry && getRefreshToken()) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiFetch(path, { method, body, auth, retry: false });
    }
  }

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const errObj = json?.error || {};
    throw new ApiError(res.status, errObj.code || "HTTP_ERROR", errObj.message || res.statusText);
  }
  return json;
}

export function getWsUrl() {
  return WS_BASE;
}

// ── Normalizers (MongoDB _id & GeoJSON -> Frontend shape) ───────────
const ROUTE_COLORS = ["#E3000F", "#F05A28", "#3B82F6", "#22C55E", "#8B5CF6"];

export function normalizeDriver(d) {
  if (!d) return null;
  return {
    ...d,
    id: d._id || d.id,
    nom: d.nom || "",
    telephone: d.telephone || "",
    numero_permis: d.numero_permis || "",
    statut: d.statut || "DISPONIBLE",
    nombre_trajets_effectues: Number(d.nombre_trajets_effectues || 0),
    somme_notes: Number(d.somme_notes || 0),
    nombre_notes: Number(d.nombre_notes || 0),
    note_moyenne: d.note_moyenne === null || d.note_moyenne === undefined ? null : Number(d.note_moyenne),
  };
}

export function normalizeVehicle(v) {
  if (!v) return null;
  return {
    ...v,
    id: v._id || v.id,
    matricule: v.matricule || "",
    modele: v.modele || "",
    capacite_max: Number(v.capacite_max || 0),
    etat: v.etat || "LIBRE",
    km_parcourus: Number(v.km_parcourus || 0),
    km_dernier_entretien: Number(v.km_dernier_entretien || 0),
    seuil_entretien_km: Number(v.seuil_entretien_km || 10000),
    alerte_entretien_envoyee: Boolean(v.alerte_entretien_envoyee),
  };
}

export function normalizeRoute(r, idx = 0) {
  if (!r) return null;
  const arrets = (r.arrets || []).map((a, i) => ({
    ...a,
    id_arret: a.id_arret || `ARR_${i + 1}`,
    ordre: a.ordre || i + 1,
    nom_arret: a.nom_arret || "",
    lat: a.localisation?.coordinates?.[1] ?? Number(a.lat || 0),
    lng: a.localisation?.coordinates?.[0] ?? Number(a.lng || 0),
    temps_depuis_depart_min: Number(a.temps_depuis_depart_min || 0),
  }));
  return {
    ...r,
    id: r._id || r.id,
    nom_route: r.nom_route || "",
    distance_totale_km: Number(r.distance_totale_km || 0),
    duree_estimee_min: Number(r.duree_estimee_min || 0),
    tarif: Number(r.tarif || 0),
    statut: r.statut || "ACTIVE",
    color: r.color || ROUTE_COLORS[idx % ROUTE_COLORS.length],
    arrets,
  };
}

export function normalizeTrip(t) {
  if (!t) return null;
  return {
    ...t,
    id: t._id || t.id,
    tarif: Number(t.tarif || 0),
    capacite_max: Number(t.capacite_max || 0),
    places_disponibles: Number(t.places_disponibles ?? 0),
    nb_a_bord: Number(t.nb_a_bord || 0),
    dernier_arret_ordre: Number(t.dernier_arret_ordre || 0),
    km_trajet: Number(t.km_trajet || 0),
    statut: t.statut || "PLANIFIE",
  };
}

export function normalizeTemplate(m) {
  if (!m) return null;
  return {
    ...m,
    id: m._id || m.id,
    jours_semaine: Array.isArray(m.jours_semaine) ? m.jours_semaine.map(Number) : [],
    actif: Boolean(m.actif),
  };
}

export function normalizeTransaction(trx) {
  if (!trx) return null;
  return {
    ...trx,
    id: trx._id || trx.id,
    client_nom: trx.nom_client || trx.client_nom || "-",
    montant: Number(trx.montant || 0),
  };
}

export function normalizeIncident(inc) {
  if (!inc) return null;
  return {
    ...inc,
    id: inc._id || inc.id,
    statut: inc.statut || "OUVERT",
  };
}

export function normalizeNotification(n) {
  if (!n) return null;
  return {
    ...n,
    id: n._id || n.id,
    lue: Boolean(n.lue),
  };
}

// ── Endpoint Helpers ────────────────────────────────────────────────
export const api = {
  // Auth
  loginEnterprise: (email, password) =>
    apiFetch("/auth/enterprise/login", { method: "POST", body: { email, password, fcm_token: "" }, auth: false }),
  signupEnterprise: (email, password, company_name, username) =>
    apiFetch("/auth/enterprise/signup", { method: "POST", body: { email, password, company_name, username }, auth: false }),
  verifyEmail: (email, code) =>
    apiFetch("/auth/enterprise/verify-email", { method: "POST", body: { email, code, fcm_token: "" }, auth: false }),
  resendVerification: (email) =>
    apiFetch("/auth/enterprise/resend-verification", { method: "POST", body: { email }, auth: false }),
  forgotPassword: (email) =>
    apiFetch("/auth/password/forgot", { method: "POST", body: { email }, auth: false }),
  resetPassword: (email, code, new_password) =>
    apiFetch("/auth/password/reset", { method: "POST", body: { email, code, new_password }, auth: false }),
  logout: () => apiFetch("/auth/logout", { method: "POST", body: {} }),
  getProfile: () => apiFetch("/me"),
  updateProfile: (changes) => apiFetch("/me", { method: "PATCH", body: changes }),

  // Drivers
  listDrivers: () => apiFetch("/enterprise/drivers"),
  createDriver: (data) => apiFetch("/enterprise/drivers", { method: "POST", body: data }),
  updateDriver: (id, data) => apiFetch(`/enterprise/drivers/${encodeURIComponent(id)}`, { method: "PATCH", body: data }),
  setDriverSuspended: (id, suspended) =>
    apiFetch(`/enterprise/drivers/${encodeURIComponent(id)}/suspension`, { method: "PUT", body: { suspended } }),

  // Vehicles
  listVehicles: () => apiFetch("/enterprise/vehicles"),
  createVehicle: (data) => apiFetch("/enterprise/vehicles", { method: "POST", body: data }),
  updateVehicle: (id, data) => apiFetch(`/enterprise/vehicles/${encodeURIComponent(id)}`, { method: "PATCH", body: data }),
  setVehicleState: (id, etat) =>
    apiFetch(`/enterprise/vehicles/${encodeURIComponent(id)}/state`, { method: "PUT", body: { etat } }),

  // Routes
  searchPlaces: (q) => apiFetch(`/enterprise/places?q=${encodeURIComponent(q)}`),
  listRoutes: () => apiFetch("/enterprise/routes"),
  createRoute: (data) => apiFetch("/enterprise/routes", { method: "POST", body: data }),
  updateRoute: (id, data) => apiFetch(`/enterprise/routes/${encodeURIComponent(id)}`, { method: "PATCH", body: data }),
  archiveRoute: (id) => apiFetch(`/enterprise/routes/${encodeURIComponent(id)}/archive`, { method: "POST", body: {} }),

  // Trips & Recurrence
  listTrips: (statut = "") => apiFetch(`/enterprise/trips${statut ? `?statut=${encodeURIComponent(statut)}` : ""}`),
  planTrip: (data) => apiFetch("/enterprise/trips", { method: "POST", body: data }),
  cancelTrip: (id) => apiFetch(`/enterprise/trips/${encodeURIComponent(id)}/cancel`, { method: "POST", body: {} }),
  reassignTrip: (id, id_vehicule, id_driver) =>
    apiFetch(`/enterprise/trips/${encodeURIComponent(id)}/reassign`, {
      method: "POST",
      body: { id_vehicule: id_vehicule || "", id_driver: id_driver || "" },
    }),
  listTemplates: () => apiFetch("/enterprise/templates"),
  createTemplate: (data) => apiFetch("/enterprise/templates", { method: "POST", body: data }),
  updateTemplate: (id, data) => apiFetch(`/enterprise/templates/${encodeURIComponent(id)}`, { method: "PUT", body: data }),

  // Supervision & Incidents
  getSupervision: () => apiFetch("/enterprise/supervision"),
  listIncidents: () => apiFetch("/enterprise/incidents"),
  replaceVehicle: (tripId, id_vehicule, id_driver) =>
    apiFetch(`/enterprise/trips/${encodeURIComponent(tripId)}/replace-vehicle`, {
      method: "POST",
      body: { id_vehicule, id_driver: id_driver || "" },
    }),

  // Revenue & Transactions
  getRevenue: (group_by, from = "", to = "") => {
    const params = new URLSearchParams({ group_by });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return apiFetch(`/enterprise/revenue?${params.toString()}`);
  },
  getJournal: (from = "", to = "", page = 0) => {
    const params = new URLSearchParams({ page: String(page) });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return apiFetch(`/enterprise/transactions?${params.toString()}`);
  },

  // Notifications
  listNotifications: (unread = false) => apiFetch(`/notifications${unread ? "?unread=true" : ""}`),
  markNotificationRead: (id) => apiFetch(`/notifications/${encodeURIComponent(id)}/read`, { method: "POST", body: {} }),
};
