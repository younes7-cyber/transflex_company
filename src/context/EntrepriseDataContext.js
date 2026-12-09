"use client";

import { createContext, useContext, useState } from "react";

const EntrepriseDataContext = createContext(null);

const INITIAL_DRIVERS = [
  {
    id: "DRV_01",
    nom: "Karim Benali",
    telephone: "0555123456",
    numero_permis: "AB1234567",
    statut: "EN_TRAJET",
    nombre_trajets_effectues: 48,
    somme_notes: 230,
    nombre_notes: 48,
    note_moyenne: 4.8,
  },
  {
    id: "DRV_02",
    nom: "Yacine Mansouri",
    telephone: "0661987654",
    numero_permis: "CD9876543",
    statut: "DISPONIBLE",
    nombre_trajets_effectues: 31,
    somme_notes: 142,
    nombre_notes: 30,
    note_moyenne: 4.7,
  },
  {
    id: "DRV_03",
    nom: "Amine Khelifi",
    telephone: "0770456123",
    numero_permis: "EF4567890",
    statut: "EN_TRAJET",
    nombre_trajets_effectues: 19,
    somme_notes: 85,
    nombre_notes: 18,
    note_moyenne: 4.7,
  },
  {
    id: "DRV_04",
    nom: "Sofiane Boudiaf",
    telephone: "0551223344",
    numero_permis: "GH1122334",
    statut: "DISPONIBLE",
    nombre_trajets_effectues: 0,
    somme_notes: 0,
    nombre_notes: 0,
    note_moyenne: null, // Affiché "Nouveau"
  },
];

const INITIAL_VEHICLES = [
  {
    id: "VEH_01",
    matricule: "00452-116-31",
    modele: "Toyota Coaster 30",
    capacite_max: 30,
    etat: "EN_SERVICE",
    km_parcourus: 8420,
    km_dernier_entretien: 0,
    seuil_entretien_km: 10000,
    alerte_entretien_envoyee: false,
  },
  {
    id: "VEH_02",
    matricule: "01289-119-31",
    modele: "Mercedes Sprinter 18",
    capacite_max: 18,
    etat: "EN_PANNE",
    km_parcourus: 10350,
    km_dernier_entretien: 0,
    seuil_entretien_km: 10000,
    alerte_entretien_envoyee: true,
  },
  {
    id: "VEH_03",
    matricule: "03410-122-31",
    modele: "Hyundai County 28",
    capacite_max: 28,
    etat: "LIBRE",
    km_parcourus: 4210,
    km_dernier_entretien: 2000,
    seuil_entretien_km: 10000,
    alerte_entretien_envoyee: false,
  },
  {
    id: "VEH_04",
    matricule: "05120-124-31",
    modele: "Yutong ZK6852",
    capacite_max: 45,
    etat: "MAINTENANCE",
    km_parcourus: 19800,
    km_dernier_entretien: 10000,
    seuil_entretien_km: 10000,
    alerte_entretien_envoyee: false,
  },
];

const INITIAL_ROUTES = [
  {
    id: "ROUTE_01",
    nom_route: "Centre-Ville - Zone Industrielle",
    distance_totale_km: 18.5,
    duree_estimee_min: 35,
    tarif: 150,
    statut: "ACTIVE",
    color: "#E3000F",
    arrets: [
      { id_arret: "ARR_1", ordre: 1, nom_arret: "Place 1er Novembre (Départ)", lat: 35.9311, lng: 0.0891, temps_depuis_depart_min: 0 },
      { id_arret: "ARR_2", ordre: 2, nom_arret: "Arrêt Université", lat: 35.9402, lng: 0.0954, temps_depuis_depart_min: 12 },
      { id_arret: "ARR_3", ordre: 3, nom_arret: "Rond-Point Salamandre", lat: 35.9210, lng: 0.0680, temps_depuis_depart_min: 22 },
      { id_arret: "ARR_4", ordre: 4, nom_arret: "Zone Industrielle (Arrivée)", lat: 35.9080, lng: 0.0520, temps_depuis_depart_min: 35 },
    ],
  },
  {
    id: "ROUTE_02",
    nom_route: "Gare Routière - Pôle Universitaire",
    distance_totale_km: 12.2,
    duree_estimee_min: 25,
    tarif: 100,
    statut: "ACTIVE",
    color: "#F05A28",
    arrets: [
      { id_arret: "ARR_5", ordre: 1, nom_arret: "Gare Routière", lat: 35.9380, lng: 0.0980, temps_depuis_depart_min: 0 },
      { id_arret: "ARR_6", ordre: 2, nom_arret: "Cité 5 Juillet", lat: 35.9490, lng: 0.1120, temps_depuis_depart_min: 11 },
      { id_arret: "ARR_7", ordre: 3, nom_arret: "Pôle Universitaire Kharouba", lat: 35.9610, lng: 0.1290, temps_depuis_depart_min: 25 },
    ],
  },
  {
    id: "ROUTE_03",
    nom_route: "Port Commercial - Sidi Lakhdar",
    distance_totale_km: 28.0,
    duree_estimee_min: 50,
    tarif: 200,
    statut: "ARCHIVEE",
    color: "#3B82F6",
    arrets: [
      { id_arret: "ARR_8", ordre: 1, nom_arret: "Port Commercial", lat: 35.9340, lng: 0.0720, temps_depuis_depart_min: 0 },
      { id_arret: "ARR_9", ordre: 2, nom_arret: "Sidi Lakhdar", lat: 36.1500, lng: 0.4400, temps_depuis_depart_min: 50 },
    ],
  },
];

const INITIAL_TRAJETS = [
  {
    id: "TRJ_000045",
    id_route: "ROUTE_01",
    id_vehicule: "VEH_01",
    id_driver: "DRV_01",
    date_heure_depart_prevue: "2026-12-03T07:00:00",
    date_heure_arrivee_estimee: "2026-12-03T07:35:00",
    tarif: 150,
    capacite_max: 30,
    places_disponibles: 8,
    nb_a_bord: 19,
    dernier_arret_ordre: 2,
    statut: "EN_COURS",
    km_trajet: 9.4,
    bus_progress: 0.52,
  },
  {
    id: "TRJ_000046",
    id_route: "ROUTE_02",
    id_vehicule: "VEH_02",
    id_driver: "DRV_03",
    date_heure_depart_prevue: "2026-12-03T07:30:00",
    date_heure_arrivee_estimee: "2026-12-03T07:55:00",
    tarif: 100,
    capacite_max: 18,
    places_disponibles: 4,
    nb_a_bord: 12,
    dernier_arret_ordre: 1,
    statut: "EN_PANNE",
    km_trajet: 4.8,
    bus_progress: 0.35,
  },
  {
    id: "TRJ_000047",
    id_route: "ROUTE_01",
    id_vehicule: "VEH_03",
    id_driver: "DRV_02",
    date_heure_depart_prevue: "2026-12-03T10:30:00",
    date_heure_arrivee_estimee: "2026-12-03T11:05:00",
    tarif: 150,
    capacite_max: 28,
    places_disponibles: 22,
    nb_a_bord: 0,
    dernier_arret_ordre: 0,
    statut: "PLANIFIE",
    km_trajet: 0,
    bus_progress: 0,
  },
  {
    id: "TRJ_000044",
    id_route: "ROUTE_02",
    id_vehicule: "VEH_01",
    id_driver: "DRV_01",
    date_heure_depart_prevue: "2026-12-02T16:00:00",
    date_heure_arrivee_estimee: "2026-12-02T16:25:00",
    tarif: 100,
    capacite_max: 30,
    places_disponibles: 0,
    nb_a_bord: 0,
    dernier_arret_ordre: 3,
    statut: "TERMINE",
    km_trajet: 12.2,
    bus_progress: 1,
  },
];

const INITIAL_MODELES = [
  {
    id: "MOD_01",
    id_route: "ROUTE_01",
    id_vehicule: "VEH_01",
    id_driver: "DRV_01",
    heure_depart_prevue: "07:00",
    jours_semaine: ["Dim", "Lun", "Mar", "Mer", "Jeu"],
    date_debut: "2026-11-01",
    date_fin: "2027-06-30",
    actif: true,
  },
  {
    id: "MOD_02",
    id_route: "ROUTE_02",
    id_vehicule: "VEH_03",
    id_driver: "DRV_02",
    heure_depart_prevue: "08:30",
    jours_semaine: ["Dim", "Mar", "Jeu"],
    date_debut: "2026-11-15",
    date_fin: "2027-03-31",
    actif: true,
  },
];

const INITIAL_TRANSACTIONS = [
  { id: "TRX_901", id_ticket: "TCK_000123", id_trajet: "TRJ_000045", id_route: "ROUTE_01", id_driver: "DRV_01", id_vehicule: "VEH_01", client_nom: "Nabil Rahmani", montant: 150, date_paiement: "2026-12-03T07:12:00" },
  { id: "TRX_902", id_ticket: "TCK_000124", id_trajet: "TRJ_000045", id_route: "ROUTE_01", id_driver: "DRV_01", id_vehicule: "VEH_01", client_nom: "Sara Belkacem", montant: 150, date_paiement: "2026-12-03T07:14:00" },
  { id: "TRX_903", id_ticket: "TCK_000125", id_trajet: "TRJ_000046", id_route: "ROUTE_02", id_driver: "DRV_03", id_vehicule: "VEH_02", client_nom: "Walid Zerrouki", montant: 100, date_paiement: "2026-12-03T07:38:00" },
  { id: "TRX_904", id_ticket: "TCK_000118", id_trajet: "TRJ_000044", id_route: "ROUTE_02", id_driver: "DRV_01", id_vehicule: "VEH_01", client_nom: "Meriem Haddad", montant: 100, date_paiement: "2026-12-02T16:08:00" },
  { id: "TRX_905", id_ticket: "TCK_000119", id_trajet: "TRJ_000044", id_route: "ROUTE_02", id_driver: "DRV_01", id_vehicule: "VEH_01", client_nom: "Omar Touati", montant: 100, date_paiement: "2026-12-02T16:10:00" },
  { id: "TRX_906", id_ticket: "TCK_000112", id_trajet: "TRJ_000044", id_route: "ROUTE_01", id_driver: "DRV_02", id_vehicule: "VEH_03", client_nom: "Lina Cherif", montant: 150, date_paiement: "2026-12-01T08:05:00" },
];

const INITIAL_INCIDENTS = [
  {
    id: "INC_01",
    id_trajet: "TRJ_000046",
    id_vehicule: "VEH_02",
    id_driver: "DRV_03",
    declare_at: "2026-12-03T07:42:00",
    statut: "OUVERT",
    id_vehicule_remplacement: null,
    resolu_at: null,
    description: "Surchauffe moteur signalée entre Gare Routière et Cité 5 Juillet (14 tickets actifs à bord/réservés).",
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF_01",
    type: "ALERTE_PANNE",
    priorite: "HAUTE",
    message: "Panne déclarée sur le trajet TRJ_000046 (Véhicule 01289-119-31, Chauffeur Amine Khelifi).",
    id_trajet: "TRJ_000046",
    lue: false,
    created_at: "2026-12-03T07:42:00",
  },
  {
    id: "NOTIF_02",
    type: "ALERTE_ENTRETIEN",
    priorite: "MOYENNE",
    message: "Le véhicule 01289-119-31 a dépassé le seuil d'entretien (10 350 / 10 000 km).",
    id_trajet: null,
    lue: false,
    created_at: "2026-12-02T18:15:00",
  },
  {
    id: "NOTIF_03",
    type: "TRAJET_NON_GENERE",
    priorite: "NORMALE",
    message: "Trajet récurrent MOD_02 du 05/12 non généré : véhicule en maintenance préventive.",
    id_trajet: null,
    lue: true,
    created_at: "2026-12-01T06:00:00",
  },
];

export function EntrepriseDataProvider({ children }) {
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [trajets, setTrajets] = useState(INITIAL_TRAJETS);
  const [modeles, setModeles] = useState(INITIAL_MODELES);
  const [transactions] = useState(INITIAL_TRANSACTIONS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const [settings, setSettings] = useState({
    companyName: "TransFlex Transport Spa",
    email: "operator@transflex.dz",
    phone: "+213 550 12 34 56",
    city: "Mostaganem, Algérie",
    themeMode: "light", // "light" | "dark"
    locale: "fr", // "fr" | "en" | "ar"
  });

  // ── 1.2 Drivers ───────────────────────────────────────────────
  const addDriver = (data) => {
    setDrivers((prev) => [
      {
        id: `DRV_${Date.now().toString().slice(-4)}`,
        nom: data.nom,
        telephone: data.telephone,
        numero_permis: data.numero_permis,
        statut: "DISPONIBLE",
        nombre_trajets_effectues: 0,
        somme_notes: 0,
        nombre_notes: 0,
        note_moyenne: null,
      },
      ...prev,
    ]);
  };

  const toggleDriverSuspend = (driverId) => {
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return { ok: false, error: "Chauffeur introuvable." };

    if (driver.statut !== "SUSPENDU") {
      const blockingTrip = trajets.find(
        (t) => t.id_driver === driverId && (t.statut === "EN_COURS" || t.statut === "EN_PANNE")
      );
      if (blockingTrip) {
        return {
          ok: false,
          error: `Impossible de suspendre : le chauffeur a un trajet ${blockingTrip.statut} (${blockingTrip.id}).`,
        };
      }
      const plannedTrips = trajets.filter(
        (t) => t.id_driver === driverId && t.statut === "PLANIFIE"
      );
      setDrivers((prev) =>
        prev.map((d) => (d.id === driverId ? { ...d, statut: "SUSPENDU" } : d))
      );
      return {
        ok: true,
        warning:
          plannedTrips.length > 0
            ? `${plannedTrips.length} trajet(s) PLANIFIE à réaffecter : ${plannedTrips.map((t) => t.id).join(", ")}`
            : null,
      };
    } else {
      setDrivers((prev) =>
        prev.map((d) => (d.id === driverId ? { ...d, statut: "DISPONIBLE" } : d))
      );
      return { ok: true };
    }
  };

  // ── 1.3 Vehicles ──────────────────────────────────────────────
  const addVehicle = (data) => {
    setVehicles((prev) => [
      {
        id: `VEH_${Date.now().toString().slice(-4)}`,
        matricule: data.matricule,
        modele: data.modele,
        capacite_max: Number(data.capacite_max),
        etat: "LIBRE",
        km_parcourus: 0,
        km_dernier_entretien: 0,
        seuil_entretien_km: Number(data.seuil_entretien_km || 10000),
        alerte_entretien_envoyee: false,
      },
      ...prev,
    ]);
  };

  const transitionVehicleEtat = (vehicleId, newEtat) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        if (newEtat === "LIBRE" && v.etat === "MAINTENANCE") {
          return {
            ...v,
            etat: "LIBRE",
            km_dernier_entretien: v.km_parcourus,
            alerte_entretien_envoyee: false,
          };
        }
        return { ...v, etat: newEtat };
      })
    );
  };

  // ── 1.4 Routes ────────────────────────────────────────────────
  const addRoute = (routeData) => {
    setRoutes((prev) => [
      {
        id: `ROUTE_${Date.now().toString().slice(-4)}`,
        nom_route: routeData.nom_route,
        distance_totale_km: Number(routeData.distance_totale_km),
        duree_estimee_min: Number(routeData.duree_estimee_min),
        tarif: Number(routeData.tarif),
        statut: "ACTIVE",
        color: "#E3000F",
        arrets: routeData.arrets,
      },
      ...prev,
    ]);
  };

  const archiveRoute = (routeId) => {
    setRoutes((prev) =>
      prev.map((r) => (r.id === routeId ? { ...r, statut: "ARCHIVEE" } : r))
    );
  };

  const routeHasActiveTrips = (routeId) =>
    trajets.some(
      (t) =>
        t.id_route === routeId &&
        ["PLANIFIE", "EN_COURS", "EN_PANNE"].includes(t.statut)
    );

  // ── 1.5 Trips & Recurrence ────────────────────────────────────
  const scheduleTrajet = ({ id_route, id_vehicule, id_driver, date_heure_depart_prevue }) => {
    const route = routes.find((r) => r.id === id_route);
    const veh = vehicles.find((v) => v.id === id_vehicule);
    const drv = drivers.find((d) => d.id === id_driver);
    if (!route || !veh || !drv) return { ok: false, error: "Sélection invalide." };
    if (drv.statut === "SUSPENDU") return { ok: false, error: "Ce chauffeur est SUSPENDU." };
    if (veh.etat === "EN_PANNE" || veh.etat === "MAINTENANCE") {
      return { ok: false, error: `Le véhicule est actuellement ${veh.etat}.` };
    }

    const start = new Date(date_heure_depart_prevue);
    const end = new Date(start.getTime() + route.duree_estimee_min * 60000);

    const overlap = trajets.find((t) => {
      if (!["PLANIFIE", "EN_COURS", "EN_PANNE"].includes(t.statut)) return false;
      if (t.id_vehicule !== id_vehicule && t.id_driver !== id_driver) return false;
      const tStart = new Date(t.date_heure_depart_prevue);
      const tEnd = new Date(t.date_heure_arrivee_estimee);
      return start < tEnd && end > tStart;
    });

    if (overlap) {
      return { ok: false, error: `Chevauchement horaire détecté avec le trajet ${overlap.id}.` };
    }

    const newTrajet = {
      id: `TRJ_${Math.floor(100000 + Math.random() * 899999)}`,
      id_route,
      id_vehicule,
      id_driver,
      date_heure_depart_prevue: start.toISOString(),
      date_heure_arrivee_estimee: end.toISOString(),
      tarif: route.tarif,
      capacite_max: veh.capacite_max,
      places_disponibles: veh.capacite_max,
      nb_a_bord: 0,
      dernier_arret_ordre: 0,
      statut: "PLANIFIE",
      km_trajet: 0,
      bus_progress: 0,
    };

    setTrajets((prev) => [newTrajet, ...prev]);
    return { ok: true, trajet: newTrajet };
  };

  const cancelTrajet = (trajetId) => {
    setTrajets((prev) =>
      prev.map((t) => (t.id === trajetId ? { ...t, statut: "ANNULE" } : t))
    );
  };

  const addModele = (modeleData) => {
    setModeles((prev) => [
      {
        id: `MOD_${Date.now().toString().slice(-3)}`,
        ...modeleData,
        actif: true,
      },
      ...prev,
    ]);
  };

  const toggleModele = (modeleId) => {
    setModeles((prev) =>
      prev.map((m) => (m.id === modeleId ? { ...m, actif: !m.actif } : m))
    );
  };

  // ── 1.7 Breakdown Rescue (Action de secours) ──────────────────
  const resolveBreakdown = ({ trajetId, newVehicleId, newDriverId }) => {
    const trajet = trajets.find((t) => t.id === trajetId);
    const newVeh = vehicles.find((v) => v.id === newVehicleId);
    if (!trajet || !newVeh) return { ok: false, error: "Véhicule de secours invalide." };

    const occupiedSeats = trajet.capacite_max - trajet.places_disponibles;
    if (newVeh.capacite_max < occupiedSeats) {
      return {
        ok: false,
        error: `Capacité insuffisante (${newVeh.capacite_max} places < ${occupiedSeats} tickets actifs).`,
      };
    }

    const chosenDriverId = newDriverId || trajet.id_driver;
    const oldDriverId = trajet.id_driver;

    setTrajets((prev) =>
      prev.map((t) =>
        t.id === trajetId
          ? {
              ...t,
              id_vehicule: newVehicleId,
              id_driver: chosenDriverId,
              capacite_max: newVeh.capacite_max,
              places_disponibles: newVeh.capacite_max - occupiedSeats,
              statut: "EN_COURS",
            }
          : t
      )
    );

    setVehicles((prev) =>
      prev.map((v) => (v.id === newVehicleId ? { ...v, etat: "EN_SERVICE" } : v))
    );

    if (chosenDriverId !== oldDriverId) {
      setDrivers((prev) =>
        prev.map((d) => {
          if (d.id === oldDriverId) return { ...d, statut: "DISPONIBLE" };
          if (d.id === chosenDriverId) return { ...d, statut: "EN_TRAJET" };
          return d;
        })
      );
    }

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id_trajet === trajetId && inc.statut === "OUVERT"
          ? {
              ...inc,
              statut: "TRAITE",
              id_vehicule_remplacement: newVehicleId,
              resolu_at: new Date().toISOString(),
            }
          : inc
      )
    );

    setNotifications((prev) => [
      {
        id: `NOTIF_${Date.now()}`,
        type: "TRAJET_REPRIS",
        priorite: "NORMALE",
        message: `Trajet ${trajetId} repris avec le véhicule ${newVeh.matricule}. Les QR Codes clients restent valides.`,
        id_trajet: trajetId,
        lue: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);

    return { ok: true };
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, lue: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, lue: true })));
  };

  return (
    <EntrepriseDataContext.Provider
      value={{
        drivers,
        addDriver,
        toggleDriverSuspend,
        vehicles,
        addVehicle,
        transitionVehicleEtat,
        routes,
        addRoute,
        archiveRoute,
        routeHasActiveTrips,
        trajets,
        scheduleTrajet,
        cancelTrajet,
        modeles,
        addModele,
        toggleModele,
        transactions,
        incidents,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        resolveBreakdown,
        settings,
        setSettings,
      }}
    >
      {children}
    </EntrepriseDataContext.Provider>
  );
}

export const useEntrepriseData = () => useContext(EntrepriseDataContext);
