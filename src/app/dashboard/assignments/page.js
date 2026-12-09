"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import {
  CalendarIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from "@/components/Icons";

export default function AssignmentsPage() {
  const {
    routes,
    vehicles,
    drivers,
    trajets,
    modeles,
    incidents,
    scheduleTrajet,
    addModele,
    toggleModele,
    resolveBreakdown,
    settings,
  } = useEntrepriseData();

  const [tab, setTab] = useState("planifier"); // "planifier" | "recurrence" | "secours"
  const [feedback, setFeedback] = useState(null);

  // Schedule trip state
  const activeRoutes = routes.filter((r) => r.statut === "ACTIVE");
  const [idRoute, setIdRoute] = useState(activeRoutes[0]?.id || "");
  const [idVehicule, setIdVehicule] = useState(vehicles[0]?.id || "");
  const [idDriver, setIdDriver] = useState(drivers[0]?.id || "");
  const [dateDepart, setDateDepart] = useState("2026-12-04T08:00");

  // Recurrence state
  const [heureRec, setHeureRec] = useState("07:00");
  const [joursRec, setJoursRec] = useState(["Dim", "Lun", "Mar", "Mer", "Jeu"]);

  // Breakdown rescue state
  const brokenTrajets = trajets.filter((t) => t.statut === "EN_PANNE");
  const freeVehicles = vehicles.filter((v) => v.etat === "LIBRE");
  const availableDrivers = drivers.filter((d) => d.statut === "DISPONIBLE");
  const [rescueVehId, setRescueVehId] = useState(freeVehicles[0]?.id || "");
  const [rescueDrvId, setRescueDrvId] = useState("");

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleSchedule = (e) => {
    e.preventDefault();
    const res = scheduleTrajet({
      id_route: idRoute,
      id_vehicule: idVehicule,
      id_driver: idDriver,
      date_heure_depart_prevue: dateDepart,
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({
        type: "success",
        text: `Trajet ${res.trajet.id} planifié avec succès (${res.trajet.tarif} DA).`,
      });
    }
  };

  const handleAddModele = (e) => {
    e.preventDefault();
    addModele({
      id_route: idRoute,
      id_vehicule: idVehicule,
      id_driver: idDriver,
      heure_depart_prevue: heureRec,
      jours_semaine: joursRec,
      date_debut: "2026-12-04",
      date_fin: "2027-06-30",
    });
    setFeedback({ type: "success", text: "Modèle récurrent créé." });
  };

  const handleRescue = (trajetId) => {
    const res = resolveBreakdown({
      trajetId,
      newVehicleId: rescueVehId,
      newDriverId: rescueDrvId || null,
    });
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({
        type: "success",
        text: `Trajet ${trajetId} repris ! Les QR Codes clients restent valides.`,
      });
    }
  };

  const toggleDay = (day) => {
    setJoursRec((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Planification, Récurrence & Secours
        </h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>
          Programmez vos trajets sans chevauchement horaire, gérez les modèles récurrents et intervenez sur les pannes.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab("planifier")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "planifier"
              ? "bg-primary-red text-white shadow-sm"
              : `${cardCls} border`
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          Planifier un trajet
        </button>
        <button
          onClick={() => setTab("recurrence")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "recurrence"
              ? "bg-primary-red text-white shadow-sm"
              : `${cardCls} border`
          }`}
        >
          <ArrowPathIcon className="w-4 h-4" />
          Récurrence ({modeles.length})
        </button>
        <button
          onClick={() => setTab("secours")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "secours"
              ? "bg-primary-red text-white shadow-sm"
              : `${cardCls} border`
          }`}
        >
          <ExclamationTriangleIcon className="w-4 h-4" />
          Action de secours ({brokenTrajets.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl text-sm font-semibold border flex items-center justify-between ${
            feedback.type === "error"
              ? "bg-primary-red/10 border-primary-red/20 text-primary-red"
              : "bg-green/10 border-green/20 text-green"
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {tab === "planifier" && (
        <form onSubmit={handleSchedule} className={`rounded-2xl border p-6 shadow-sm space-y-5 max-w-3xl ${cardCls}`}>
          <h2 className="text-lg font-extrabold">Nouveau Trajet Ponctuel</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold mb-1.5">Ligne / Route</label>
              <select
                value={idRoute}
                onChange={(e) => setIdRoute(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              >
                {activeRoutes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nom_route} ({r.tarif} DA • {r.duree_estimee_min} min)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Date & Heure de départ</label>
              <input
                type="datetime-local"
                required
                value={dateDepart}
                onChange={(e) => setDateDepart(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Véhicule</label>
              <select
                value={idVehicule}
                onChange={(e) => setIdVehicule(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.matricule} — {v.modele} ({v.capacite_max} pl.) [{v.etat}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">Chauffeur</label>
              <select
                value={idDriver}
                onChange={(e) => setIdDriver(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nom} [{d.statut}]
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 transition cursor-pointer"
          >
            Valider et Planifier le trajet
          </button>
        </form>
      )}

      {tab === "recurrence" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddModele} className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardCls}`}>
            <h2 className="text-lg font-extrabold">Créer un Modèle Récurrent</h2>
            <div>
              <label className="block text-sm font-bold mb-1.5">Route</label>
              <select
                value={idRoute}
                onChange={(e) => setIdRoute(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              >
                {activeRoutes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nom_route}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1.5">Véhicule</label>
                <select
                  value={idVehicule}
                  onChange={(e) => setIdVehicule(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.matricule}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">Chauffeur</label>
                <select
                  value={idDriver}
                  onChange={(e) => setIdDriver(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nom}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1.5">Heure de départ</label>
              <input
                type="time"
                value={heureRec}
                onChange={(e) => setHeureRec(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-2">Jours de semaine</label>
              <div className="flex flex-wrap gap-2">
                {["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      joursRec.includes(day)
                        ? "bg-primary-red text-white"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer"
            >
              Enregistrer le modèle
            </button>
          </form>

          <div className="space-y-4">
            {modeles.map((m) => {
              const r = routes.find((x) => x.id === m.id_route);
              const v = vehicles.find((x) => x.id === m.id_vehicule);
              const d = drivers.find((x) => x.id === m.id_driver);
              return (
                <div key={m.id} className={`rounded-2xl border p-5 shadow-sm flex items-center justify-between gap-4 ${cardCls}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-primary-red">{m.id}</span>
                      <span className="font-bold text-sm">{m.heure_depart_prevue}</span>
                    </div>
                    <p className="font-bold text-sm">{r?.nom_route}</p>
                    <p className={`text-xs mt-1 ${mutedCls}`}>
                      {v?.matricule} • {d?.nom} • {m.jours_semaine.join(", ")}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleModele(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      m.actif ? "bg-green/15 text-green" : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {m.actif ? "Actif" : "En pause"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "secours" && (
        <div className="space-y-4">
          {brokenTrajets.length === 0 ? (
            <div className={`rounded-2xl border p-10 text-center ${cardCls}`}>
              <CheckCircleIcon className="w-10 h-10 text-green mx-auto mb-3" />
              <h3 className="font-bold text-lg">Aucune panne active</h3>
              <p className={`text-sm mt-1 ${mutedCls}`}>
                Tous les trajets en cours fonctionnent normalement.
              </p>
            </div>
          ) : (
            brokenTrajets.map((t) => {
              const route = routes.find((r) => r.id === t.id_route);
              const veh = vehicles.find((v) => v.id === t.id_vehicule);
              const drv = drivers.find((d) => d.id === t.id_driver);
              const inc = incidents.find((i) => i.id_trajet === t.id && i.statut === "OUVERT");
              const occupied = t.capacite_max - t.places_disponibles;

              return (
                <div key={t.id} className={`rounded-2xl border border-primary-red/30 p-6 shadow-sm space-y-4 ${cardCls}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-primary-red">
                        INCIDENT {inc?.id} • TRAJET {t.id}
                      </span>
                      <h3 className="text-lg font-extrabold mt-0.5">{route?.nom_route}</h3>
                      <p className={`text-xs mt-1 ${mutedCls}`}>
                        Bus en panne : <strong>{veh?.matricule}</strong> • Chauffeur :{" "}
                        <strong>{drv?.nom}</strong> • Tickets actifs à reprendre :{" "}
                        <strong>{occupied}</strong>
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-red/15 text-primary-red self-start">
                      EN_PANNE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Véhicule de remplacement (LIBRE, capacité ≥ {occupied})
                      </label>
                      <select
                        value={rescueVehId}
                        onChange={(e) => setRescueVehId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
                      >
                        {freeVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.matricule} — {v.modele} ({v.capacite_max} places)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Chauffeur (par défaut : même chauffeur)
                      </label>
                      <select
                        value={rescueDrvId}
                        onChange={(e) => setRescueDrvId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
                      >
                        <option value="">Garder {drv?.nom} (recommandé)</option>
                        {availableDrivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            Remplacer par {d.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRescue(t.id)}
                    className="px-5 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer"
                  >
                    Confirmer la reprise du trajet (QR Codes conservés)
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
