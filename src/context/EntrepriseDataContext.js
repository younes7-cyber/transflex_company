"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  api,
  clearTokens,
  getAccessToken,
  getWsUrl,
  normalizeDriver,
  normalizeIncident,
  normalizeNotification,
  normalizeRoute,
  normalizeTemplate,
  normalizeTransaction,
  normalizeTrip,
  normalizeVehicle,
  TOKEN_KEYS,
} from "@/lib/api";
import { getT } from "@/lib/i18n";

const EntrepriseDataContext = createContext(null);

function upsertById(list, item) {
  if (!item) return list;
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [item, ...list];
  const copy = [...list];
  copy[idx] = { ...copy[idx], ...item };
  return copy;
}

export function EntrepriseDataProvider({ children }) {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [trajets, setTrajets] = useState([]);
  const [modeles, setModeles] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [positionsByTrip, setPositionsByTrip] = useState({});

  const [loading, setLoading] = useState(false);
  const [dataError, setDataError] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  const [settings, setSettingsState] = useState({
    companyName: "",
    email: "",
    phone: "",
    city: "",
    themeMode: "light",
    locale: "fr",
  });

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const mountedRef = useRef(true);

  // Restore theme & locale from localStorage on mount
  useEffect(() => {
    mountedRef.current = true;
    try {
      const savedTheme = localStorage.getItem(TOKEN_KEYS.theme);
      const savedLocale = localStorage.getItem(TOKEN_KEYS.locale);
      setSettingsState((prev) => ({
        ...prev,
        themeMode: savedTheme === "dark" ? "dark" : "light",
        locale: ["fr", "en", "ar"].includes(savedLocale) ? savedLocale : "fr",
      }));
    } catch {
      // ignore storage errors
    }
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Apply Dark Mode class & RTL/LTR direction to <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (settings.themeMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.lang = settings.locale || "fr";
    root.dir = settings.locale === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(TOKEN_KEYS.theme, settings.themeMode);
      localStorage.setItem(TOKEN_KEYS.locale, settings.locale);
    } catch {
      // ignore
    }
  }, [settings.themeMode, settings.locale]);

  const setSettings = useCallback((updater) => {
    setSettingsState((prev) =>
      typeof updater === "function" ? updater(prev) : { ...prev, ...updater }
    );
  }, []);

  const t = useMemo(() => getT(settings.locale), [settings.locale]);

  // ── Load all enterprise data dynamically from CORBA/MongoDB ───
  const refreshAll = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return { ok: false };
    setLoading(true);
    setDataError(null);
    try {
      const [
        profileRes,
        driversRes,
        vehiclesRes,
        routesRes,
        tripsRes,
        templatesRes,
        incidentsRes,
        notificationsRes,
        journalRes,
        supervisionRes,
      ] = await Promise.all([
        api.getProfile(),
        api.listDrivers(),
        api.listVehicles(),
        api.listRoutes(),
        api.listTrips(),
        api.listTemplates(),
        api.listIncidents(),
        api.listNotifications(false),
        api.getJournal("", "", 0),
        api.getSupervision(),
      ]);

      if (!mountedRef.current) return { ok: false };

      if (profileRes) {
        setSettingsState((prev) => ({
          ...prev,
          companyName: profileRes.nom || prev.companyName,
          email: profileRes.email || prev.email,
          phone: profileRes.telephone || "",
          city: profileRes.ville || "",
        }));
      }

      setDrivers((Array.isArray(driversRes) ? driversRes : []).map(normalizeDriver));
      setVehicles((Array.isArray(vehiclesRes) ? vehiclesRes : []).map(normalizeVehicle));
      setRoutes((Array.isArray(routesRes) ? routesRes : []).map((r, i) => normalizeRoute(r, i)));
      setTrajets((Array.isArray(tripsRes) ? tripsRes : []).map(normalizeTrip));
      setModeles((Array.isArray(templatesRes) ? templatesRes : []).map(normalizeTemplate));
      setIncidents((Array.isArray(incidentsRes) ? incidentsRes : []).map(normalizeIncident));
      setNotifications((Array.isArray(notificationsRes) ? notificationsRes : []).map(normalizeNotification));
      setTransactions((Array.isArray(journalRes) ? journalRes : []).map(normalizeTransaction));

      const posMap = {};
      if (Array.isArray(supervisionRes)) {
        supervisionRes.forEach((item) => {
          const tid = item?.trajet?._id || item?.trajet?.id;
          if (tid && item?.position) {
            posMap[tid] = item.position;
          }
        });
      }
      setPositionsByTrip(posMap);
      return { ok: true };
    } catch (err) {
      if (mountedRef.current) {
        setDataError(err?.message || t.common.networkError);
      }
      return { ok: false, error: err?.message || t.common.networkError };
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [t.common.networkError]);

  // ── WebSocket Real-Time Change Stream Sync ──────────────────────
  const disconnectWs = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    setWsConnected(false);
  }, []);

  const connectWs = useCallback(() => {
    if (typeof window === "undefined") return;
    const token = getAccessToken();
    if (!token) return;
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const ws = new WebSocket(getWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ token }));
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === "ready") {
            setWsConnected(true);
            return;
          }
          if (msg.type === "resync") {
            refreshAll();
            return;
          }
          if (msg.type === "change") {
            const { collection, operation, id, data } = msg;
            if (collection === "utilisateurs") {
              if (data?.role === "DRIVER") {
                if (operation === "delete") {
                  setDrivers((prev) => prev.filter((d) => d.id !== id));
                } else {
                  setDrivers((prev) => upsertById(prev, normalizeDriver(data)));
                }
              } else if (data?.role === "ENTREPRISE") {
                setSettingsState((prev) => ({
                  ...prev,
                  companyName: data.nom || prev.companyName,
                  email: data.email || prev.email,
                  phone: data.telephone ?? prev.phone,
                  city: data.ville ?? prev.city,
                }));
              }
            } else if (collection === "vehicules") {
              if (operation === "delete") {
                setVehicles((prev) => prev.filter((v) => v.id !== id));
              } else {
                setVehicles((prev) => upsertById(prev, normalizeVehicle(data)));
              }
            } else if (collection === "routes") {
              if (operation === "delete") {
                setRoutes((prev) => prev.filter((r) => r.id !== id));
              } else {
                setRoutes((prev) => upsertById(prev, normalizeRoute(data, prev.length)));
              }
            } else if (collection === "trajets") {
              if (operation === "delete") {
                setTrajets((prev) => prev.filter((tr) => tr.id !== id));
              } else {
                setTrajets((prev) => upsertById(prev, normalizeTrip(data)));
              }
            } else if (collection === "modeles_trajets") {
              if (operation === "delete") {
                setModeles((prev) => prev.filter((m) => m.id !== id));
              } else {
                setModeles((prev) => upsertById(prev, normalizeTemplate(data)));
              }
            } else if (collection === "positions_bus") {
              setPositionsByTrip((prev) => {
                const next = { ...prev };
                if (operation === "delete") {
                  delete next[id];
                } else if (data) {
                  next[id] = data;
                }
                return next;
              });
            } else if (collection === "transactions") {
              if (operation === "delete") {
                setTransactions((prev) => prev.filter((x) => x.id !== id));
              } else {
                setTransactions((prev) => upsertById(prev, normalizeTransaction(data)));
              }
            } else if (collection === "incidents") {
              if (operation === "delete") {
                setIncidents((prev) => prev.filter((x) => x.id !== id));
              } else {
                setIncidents((prev) => upsertById(prev, normalizeIncident(data)));
              }
            } else if (collection === "notifications") {
              if (operation === "delete") {
                setNotifications((prev) => prev.filter((x) => x.id !== id));
              } else {
                setNotifications((prev) => upsertById(prev, normalizeNotification(data)));
              }
            }
          }
        } catch {
          // ignore malformed ws message
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        wsRef.current = null;
        if (mountedRef.current && getAccessToken()) {
          reconnectTimerRef.current = setTimeout(() => {
            refreshAll();
            connectWs();
          }, 4000);
        }
      };

      ws.onerror = () => {
        setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }
  }, [refreshAll]);

  useEffect(() => {
    if (getAccessToken()) {
      refreshAll();
      connectWs();
    }
    return () => {
      disconnectWs();
    };
  }, [refreshAll, connectWs, disconnectWs]);

  // ── 1.2 Drivers ───────────────────────────────────────────────
  const addDriver = async (data) => {
    try {
      const created = await api.createDriver({
        nom: data.nom,
        telephone: data.telephone,
        email: data.email,
        numero_permis: data.numero_permis,
      });
      const norm = normalizeDriver(created);
      setDrivers((prev) => upsertById(prev, norm));
      return { ok: true, driver: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const editDriver = async (driverId, data) => {
    try {
      const updated = await api.updateDriver(driverId, {
        nom: data.nom,
        telephone: data.telephone,
        email: data.email,
        numero_permis: data.numero_permis,
      });
      const norm = normalizeDriver(updated);
      setDrivers((prev) => upsertById(prev, norm));
      return { ok: true, driver: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const toggleDriverSuspend = async (driverId) => {
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return { ok: false, error: t.common.unexpectedError };
    const suspend = driver.statut !== "SUSPENDU";
    try {
      const res = await api.setDriverSuspended(driverId, suspend);
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === driverId
            ? { ...d, statut: suspend ? "SUSPENDU" : "DISPONIBLE" }
            : d
        )
      );
      if (suspend) {
        setModeles((prev) =>
          prev.map((m) => (m.id_driver === driverId ? { ...m, actif: false } : m))
        );
      }
      const plannedTrips = res?.trajets_a_reaffecter || [];
      return {
        ok: true,
        warning:
          plannedTrips.length > 0
            ? `${plannedTrips.length} ${t.drivers.tripsToReassign} : ${plannedTrips
                .map((tr) => tr._id || tr.id)
                .join(", ")}`
            : null,
      };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  // ── 1.3 Vehicles ──────────────────────────────────────────────
  const addVehicle = async (data) => {
    try {
      const created = await api.createVehicle({
        matricule: data.matricule,
        modele: data.modele,
        capacite_max: Number(data.capacite_max),
        seuil_entretien_km: Number(data.seuil_entretien_km || 10000),
      });
      const norm = normalizeVehicle(created);
      setVehicles((prev) => upsertById(prev, norm));
      return { ok: true, vehicle: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const editVehicle = async (vehicleId, data) => {
    try {
      const updated = await api.updateVehicle(vehicleId, {
        matricule: data.matricule,
        modele: data.modele,
        capacite_max: Number(data.capacite_max),
        seuil_entretien_km: Number(data.seuil_entretien_km || 10000),
      });
      const norm = normalizeVehicle(updated);
      setVehicles((prev) => upsertById(prev, norm));
      return { ok: true, vehicle: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const transitionVehicleEtat = async (vehicleId, newEtat) => {
    try {
      const updated = await api.setVehicleState(vehicleId, newEtat);
      const norm = normalizeVehicle(updated);
      setVehicles((prev) => upsertById(prev, norm));
      if (newEtat === "MAINTENANCE") {
        setModeles((prev) =>
          prev.map((m) => (m.id_vehicule === vehicleId ? { ...m, actif: false } : m))
        );
      }
      return { ok: true, vehicle: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  // ── 1.4 Routes ────────────────────────────────────────────────
  const addRoute = async (routeData) => {
    try {
      const created = await api.createRoute({
        nom_route: routeData.nom_route,
        tarif: Number(routeData.tarif),
        arrets: (routeData.arrets || []).map((s) => ({
          nom_arret: s.nom_arret,
          latitude: Number(s.lat ?? s.latitude),
          longitude: Number(s.lng ?? s.longitude),
        })),
      });
      const norm = normalizeRoute(created, routes.length);
      setRoutes((prev) => upsertById(prev, norm));
      return { ok: true, route: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const editRoute = async (routeId, routeData, includeStops = false) => {
    try {
      const payload = {
        nom_route: routeData.nom_route,
        tarif: Number(routeData.tarif),
      };
      if (includeStops && Array.isArray(routeData.arrets)) {
        payload.arrets = routeData.arrets.map((s) => ({
          nom_arret: s.nom_arret,
          latitude: Number(s.lat ?? s.latitude),
          longitude: Number(s.lng ?? s.longitude),
        }));
      }
      const updated = await api.updateRoute(routeId, payload);
      const norm = normalizeRoute(updated, routes.length);
      setRoutes((prev) => upsertById(prev, norm));
      return { ok: true, route: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const archiveRoute = async (routeId) => {
    try {
      await api.archiveRoute(routeId);
      setRoutes((prev) =>
        prev.map((r) => (r.id === routeId ? { ...r, statut: "ARCHIVEE" } : r))
      );
      setModeles((prev) =>
        prev.map((m) => (m.id_route === routeId ? { ...m, actif: false } : m))
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const unarchiveRoute = async (routeId) => {
    try {
      const updated = await api.updateRoute(routeId, { statut: "ACTIVE" });
      const norm = normalizeRoute(updated);
      setRoutes((prev) => prev.map((r) => (r.id === routeId ? norm : r)));
      return { ok: true, route: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const routeHasActiveTrips = useCallback(
    (routeId) =>
      trajets.some(
        (tr) =>
          tr.id_route === routeId &&
          ["PLANIFIE", "EN_COURS", "EN_PANNE"].includes(tr.statut)
      ),
    [trajets]
  );

  // ── 1.5 Trips & Recurrence ────────────────────────────────────
  const scheduleTrajet = async ({
    id_route,
    id_vehicule,
    id_driver,
    date_heure_depart_prevue,
  }) => {
    try {
      const created = await api.planTrip({
        id_route,
        id_vehicule,
        id_driver,
        date_heure_depart_prevue,
      });
      const norm = normalizeTrip(created);
      setTrajets((prev) => upsertById(prev, norm));
      return { ok: true, trajet: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const cancelTrajet = async (trajetId) => {
    try {
      await api.cancelTrip(trajetId);
      await refreshAll();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const reassignTrajet = async (trajetId, idVehicule, idDriver) => {
    try {
      const updated = await api.reassignTrip(trajetId, idVehicule, idDriver);
      const norm = normalizeTrip(updated);
      setTrajets((prev) => upsertById(prev, norm));
      return { ok: true, trajet: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const addModele = async (modeleData) => {
    try {
      const created = await api.createTemplate({
        id_route: modeleData.id_route,
        id_vehicule: modeleData.id_vehicule,
        id_driver: modeleData.id_driver,
        heure_depart_prevue: modeleData.heure_depart_prevue,
        jours_semaine: modeleData.jours_semaine.map(Number),
        date_debut: modeleData.date_debut,
        date_fin: modeleData.date_fin || null,
        actif: true,
      });
      const norm = normalizeTemplate(created);
      setModeles((prev) => upsertById(prev, norm));
      // Refresh trips in case recurring generator created trips for next 7 days
      const tripsRes = await api.listTrips();
      setTrajets((Array.isArray(tripsRes) ? tripsRes : []).map(normalizeTrip));
      return { ok: true, modele: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const toggleModele = async (modeleId) => {
    const m = modeles.find((x) => x.id === modeleId);
    if (!m) return { ok: false, error: t.common.unexpectedError };
    try {
      const updated = await api.updateTemplate(modeleId, {
        id_route: m.id_route,
        id_vehicule: m.id_vehicule,
        id_driver: m.id_driver,
        heure_depart_prevue: m.heure_depart_prevue,
        jours_semaine: m.jours_semaine.map(Number),
        date_debut: m.date_debut,
        date_fin: m.date_fin || null,
        actif: !m.actif,
      });
      const norm = normalizeTemplate(updated);
      setModeles((prev) => upsertById(prev, norm));
      return { ok: true, modele: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  // ── 1.7 Breakdown Rescue (Action de secours) ──────────────────
  const resolveBreakdown = async ({ trajetId, newVehicleId, newDriverId }) => {
    try {
      const updated = await api.replaceVehicle(
        trajetId,
        newVehicleId,
        newDriverId || ""
      );
      const norm = normalizeTrip(updated);
      setTrajets((prev) => upsertById(prev, norm));
      await refreshAll();
      return { ok: true, trajet: norm };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  // ── Notifications ─────────────────────────────────────────────
  const markNotificationRead = async (notifId) => {
    try {
      await api.markNotificationRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, lue: true } : n))
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await api.markNotificationRead("*");
      setNotifications((prev) => prev.map((n) => ({ ...n, lue: true })));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  // ── Profile & Session ─────────────────────────────────────────
  const saveProfile = async (changes) => {
    try {
      const updated = await api.updateProfile({
        nom: changes.companyName,
        telephone: changes.phone || "",
        ville: changes.city || "",
      });
      setSettingsState((prev) => ({
        ...prev,
        companyName: updated.nom || prev.companyName,
        phone: updated.telephone ?? prev.phone,
        city: updated.ville ?? prev.city,
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || t.common.unexpectedError };
    }
  };

  const logoutUser = async () => {
    try {
      if (getAccessToken()) {
        await api.logout();
      }
    } catch {
      // always clear local session on logout
    } finally {
      disconnectWs();
      clearTokens();
      setDrivers([]);
      setVehicles([]);
      setRoutes([]);
      setTrajets([]);
      setModeles([]);
      setTransactions([]);
      setIncidents([]);
      setNotifications([]);
      setPositionsByTrip({});
    }
  };

  return (
    <EntrepriseDataContext.Provider
      value={{
        drivers,
        addDriver,
        editDriver,
        toggleDriverSuspend,
        vehicles,
        addVehicle,
        editVehicle,
        transitionVehicleEtat,
        routes,
        addRoute,
        editRoute,
        archiveRoute,
        unarchiveRoute,
        routeHasActiveTrips,
        trajets,
        scheduleTrajet,
        cancelTrajet,
        reassignTrajet,
        modeles,
        addModele,
        toggleModele,
        transactions,
        incidents,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        resolveBreakdown,
        positionsByTrip,
        settings,
        setSettings,
        saveProfile,
        refreshAll,
        connectWs,
        logoutUser,
        loading,
        dataError,
        wsConnected,
        t,
      }}
    >
      {children}
    </EntrepriseDataContext.Provider>
  );
}

export const useEntrepriseData = () => useContext(EntrepriseDataContext);