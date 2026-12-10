"use client";

import { useEffect, useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import {
  CalendarIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from "@/components/Icons";

const WEEKDAY_NUMS = [7, 1, 2, 3, 4, 5, 6]; // Sun, Mon..Sat

function getDefaultDateTimeLocal() {
  const d = new Date(Date.now() + 2 * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function getTodayYmd() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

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
    t,
  } = useEntrepriseData();

  const [tab, setTab] = useState("planifier");
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const activeRoutes = routes.filter((r) => r.statut === "ACTIVE");
  const [idRoute, setIdRoute] = useState("");
  const [idVehicule, setIdVehicule] = useState("");
  const [idDriver, setIdDriver] = useState("");
  const [dateDepart, setDateDepart] = useState("");

  // Recurrence state (1=Mon .. 7=Sun)
  const [heureRec, setHeureRec] = useState("07:00");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [joursRec, setJoursRec] = useState([7, 1, 2, 3, 4]);

  // Breakdown rescue state
  const brokenTrajets = trajets.filter((tr) => tr.statut === "EN_PANNE");
  const freeVehicles = vehicles.filter((v) => v.etat === "LIBRE");
  const availableDrivers = drivers.filter((d) => d.statut === "DISPONIBLE");
  const [rescueVehId, setRescueVehId] = useState("");
  const [rescueDrvId, setRescueDrvId] = useState("");

  useEffect(() => {
    setDateDepart((prev) => prev || getDefaultDateTimeLocal());
    setDateDebut((prev) => prev || getTodayYmd());
  }, []);

  useEffect(() => {
    if (!idRoute && activeRoutes.length > 0) setIdRoute(activeRoutes[0].id);
  }, [activeRoutes, idRoute]);

  useEffect(() => {
    if (!idVehicule && vehicles.length > 0) setIdVehicule(vehicles[0].id);
  }, [vehicles, idVehicule]);

  useEffect(() => {
    if (!idDriver && drivers.length > 0) setIdDriver(drivers[0].id);
  }, [drivers, idDriver]);

  useEffect(() => {
    if (!rescueVehId && freeVehicles.length > 0) setRescueVehId(freeVehicles[0].id);
  }, [freeVehicles, rescueVehId]);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleSchedule = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!idRoute || !idVehicule || !idDriver || !dateDepart) {
      setFeedback({ type: "error", text: t.common.requiredField });
      return;
    }
    setSubmitting(true);
    try {
      const res = await scheduleTrajet({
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
          text: `${t.assignments.tripPlannedSuccess} (${res.trajet.id} • ${res.trajet.tarif} ${t.common.da}).`,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddModele = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!idRoute || !idVehicule || !idDriver || !heureRec || !dateDebut) {
      setFeedback({ type: "error", text: t.common.requiredField });
      return;
    }
    if (joursRec.length === 0) {
      setFeedback({ type: "error", text: t.assignments.selectDaysError });
      return;
    }
    setSubmitting(true);
    try {
      const res = await addModele({
        id_route: idRoute,
        id_vehicule: idVehicule,
        id_driver: idDriver,
        heure_depart_prevue: heureRec,
        jours_semaine: joursRec,
        date_debut: dateDebut,
        date_fin: dateFin || null,
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error });
      } else {
        setFeedback({ type: "success", text: t.assignments.templateCreated });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRescue = async (trajetId) => {
    if (!rescueVehId) {
      setFeedback({ type: "error", text: t.assignments.noFreeVehicle });
      return;
    }
    setSubmitting(true);
    try {
      const res = await resolveBreakdown({
        trajetId,
        newVehicleId: rescueVehId,
        newDriverId: rescueDrvId || null,
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error });
      } else {
        setFeedback({
          type: "success",
          text: `${t.assignments.rescueSuccess} (${trajetId})`,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleDay = (dayNum) => {
    setJoursRec((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {t.assignments.title}
        </h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>{t.assignments.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab("planifier")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "planifier" ? "bg-primary-red text-white shadow-sm" : `${cardCls} border`
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          {t.assignments.tabPlan}
        </button>
        <button
          onClick={() => setTab("recurrence")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "recurrence" ? "bg-primary-red text-white shadow-sm" : `${cardCls} border`
          }`}
        >
          <ArrowPathIcon className="w-4 h-4" />
          {t.assignments.tabRecurrence} ({modeles.length})
        </button>
        <button
          onClick={() => setTab("secours")}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            tab === "secours" ? "bg-primary-red text-white shadow-sm" : `${cardCls} border`
          }`}
        >
          <ExclamationTriangleIcon className="w-4 h-4" />
          {t.assignments.tabRescue} ({brokenTrajets.length})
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
          <h2 className="text-lg font-extrabold">{t.assignments.newTripTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold mb-1.5">{t.assignments.routeLabel}</label>
              <select
                required
                value={idRoute}
                onChange={(e) => setIdRoute(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
              >
                {activeRoutes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nom_route} ({r.tarif} {t.common.da} • {r.duree_estimee_min} {t.common.min})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">{t.assignments.departureLabel}</label>
              <input
                type="datetime-local"
                required
                value={dateDepart}
                onChange={(e) => setDateDepart(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">{t.assignments.vehicleLabel}</label>
              <select
                required
                value={idVehicule}
                onChange={(e) => setIdVehicule(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.matricule} — {v.modele} ({v.capacite_max}) [{t.statuses[v.etat] || v.etat}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1.5">{t.assignments.driverLabel}</label>
              <select
                required
                value={idDriver}
                onChange={(e) => setIdDriver(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nom} [{t.statuses[d.statut] || d.statut}]
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || activeRoutes.length === 0 || vehicles.length === 0 || drivers.length === 0}
            className="px-6 py-3 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 transition cursor-pointer disabled:opacity-60"
          >
            {submitting ? t.common.saving : t.assignments.validatePlanBtn}
          </button>
        </form>
      )}

      {tab === "recurrence" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddModele} className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardCls}`}>
            <h2 className="text-lg font-extrabold">{t.assignments.createTemplateTitle}</h2>
            <div>
              <label className="block text-sm font-bold mb-1.5">{t.assignments.routeLabel}</label>
              <select
                required
                value={idRoute}
                onChange={(e) => setIdRoute(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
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
                <label className="block text-sm font-bold mb-1.5">{t.assignments.vehicleLabel}</label>
                <select
                  required
                  value={idVehicule}
                  onChange={(e) => setIdVehicule(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.matricule}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.driverLabel}</label>
                <select
                  required
                  value={idDriver}
                  onChange={(e) => setIdDriver(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nom}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.departureTimeLabel}</label>
                <input
                  type="time"
                  required
                  value={heureRec}
                  onChange={(e) => setHeureRec(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.startDateLabel}</label>
                <input
                  type="date"
                  required
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.endDateLabel}</label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2">{t.assignments.weekdaysLabel}</label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAY_NUMS.map((dayNum) => (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => toggleDay(dayNum)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      joursRec.includes(dayNum)
                        ? "bg-primary-red text-white"
                        : "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {t.days[dayNum]}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
            >
              {submitting ? t.common.saving : t.assignments.saveTemplateBtn}
            </button>
          </form>

          <div className="space-y-4">
            {modeles.length === 0 ? (
              <div className={`rounded-2xl border p-8 text-center text-sm ${cardCls} ${mutedCls}`}>
                {t.assignments.noTemplates}
              </div>
            ) : (
              modeles.map((m) => {
                const r = routes.find((x) => x.id === m.id_route);
                const v = vehicles.find((x) => x.id === m.id_vehicule);
                const d = drivers.find((x) => x.id === m.id_driver);
                const dayLabels = (m.jours_semaine || []).map((n) => t.days[n] || n).join(", ");
                return (
                  <div key={m.id} className={`rounded-2xl border p-5 shadow-sm flex items-center justify-between gap-4 ${cardCls}`}>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-primary-red">{m.id}</span>
                        <span className="font-bold text-sm">{m.heure_depart_prevue}</span>
                      </div>
                      <p className="font-bold text-sm">{r?.nom_route || m.id_route}</p>
                      <p className={`text-xs mt-1 ${mutedCls}`}>
                        {v?.matricule || m.id_vehicule} • {d?.nom || m.id_driver} • {dayLabels}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleModele(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        m.actif
                          ? "bg-green/15 text-green"
                          : "bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {m.actif ? t.assignments.activeLabel : t.assignments.pausedLabel}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === "secours" && (
        <div className="space-y-4">
          {brokenTrajets.length === 0 ? (
            <div className={`rounded-2xl border p-10 text-center ${cardCls}`}>
              <CheckCircleIcon className="w-10 h-10 text-green mx-auto mb-3" />
              <h3 className="font-bold text-lg">{t.assignments.noBreakdownTitle}</h3>
              <p className={`text-sm mt-1 ${mutedCls}`}>{t.assignments.noBreakdownDesc}</p>
            </div>
          ) : (
            brokenTrajets.map((tr) => {
              const route = routes.find((r) => r.id === tr.id_route);
              const veh = vehicles.find((v) => v.id === tr.id_vehicule);
              const drv = drivers.find((d) => d.id === tr.id_driver);
              const inc = incidents.find((i) => i.id_trajet === tr.id && i.statut === "OUVERT");
              const occupied = Math.max(0, tr.capacite_max - tr.places_disponibles);

              return (
                <div key={tr.id} className={`rounded-2xl border border-primary-red/30 p-6 shadow-sm space-y-4 ${cardCls}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold uppercase text-primary-red">
                        {t.assignments.incidentLabel} {inc?.id || "-"} • {t.assignments.tripLabel} {tr.id}
                      </span>
                      <h3 className="text-lg font-extrabold mt-0.5">{route?.nom_route || tr.id_route}</h3>
                      <p className={`text-xs mt-1 ${mutedCls}`}>
                        {t.assignments.brokenBusLabel} : <strong>{veh?.matricule || tr.id_vehicule}</strong> •{" "}
                        {t.assignments.driverLabel} : <strong>{drv?.nom || tr.id_driver}</strong> •{" "}
                        {t.assignments.activeTicketsLabel} : <strong>{occupied}</strong>
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-red/15 text-primary-red self-start">
                      {t.statuses.EN_PANNE}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        {t.assignments.rescueVehicleLabel} (≥ {occupied})
                      </label>
                      <select
                        value={rescueVehId}
                        onChange={(e) => setRescueVehId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
                      >
                        {freeVehicles.length === 0 ? (
                          <option value="">{t.assignments.noFreeVehicle}</option>
                        ) : (
                          freeVehicles.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.matricule} — {v.modele} ({v.capacite_max} {t.common.seats})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        {t.assignments.rescueDriverLabel}
                      </label>
                      <select
                        value={rescueDrvId}
                        onChange={(e) => setRescueDrvId(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
                      >
                        <option value="">
                          {t.assignments.keepDriver} {drv?.nom || tr.id_driver} ({t.assignments.recommended})
                        </option>
                        {availableDrivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {t.assignments.replaceWith} {d.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRescue(tr.id)}
                    disabled={submitting || freeVehicles.length === 0}
                    className="px-5 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? t.common.saving : t.assignments.confirmRescueBtn}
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