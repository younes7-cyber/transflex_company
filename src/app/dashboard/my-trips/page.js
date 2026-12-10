"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { getIntlLocale } from "@/lib/i18n";
import { XMarkIcon } from "@/components/Icons";

const STATUSES = ["TOUS", "PLANIFIE", "EN_COURS", "EN_PANNE", "TERMINE", "ANNULE"];

export default function MyTripsPage() {
  const {
    trajets,
    routes,
    vehicles,
    drivers,
    cancelTrajet,
    reassignTrajet,
    loading,
    settings,
    t,
  } = useEntrepriseData();
  const [filter, setFilter] = useState("TOUS");
  const [feedback, setFeedback] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [newVehicleId, setNewVehicleId] = useState("");
  const [newDriverId, setNewDriverId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const filtered =
    filter === "TOUS" ? trajets : trajets.filter((tr) => tr.statut === filter);

  const handleCancel = async (trajetId) => {
    const res = await cancelTrajet(trajetId);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.trips.cancelledSuccess });
    }
  };

  const openReassign = (trip) => {
    setReassignTarget(trip);
    setNewVehicleId(trip.id_vehicule);
    setNewDriverId(trip.id_driver);
  };

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!reassignTarget) return;
    setSubmitting(true);
    try {
      const res = await reassignTrajet(reassignTarget.id, newVehicleId, newDriverId);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error });
      } else {
        setFeedback({ type: "success", text: t.trips.reassignedSuccess });
        setReassignTarget(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.trips.title}</h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>{t.trips.subtitle}</p>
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

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === s ? "bg-primary-red text-white" : `${cardCls} border`
            }`}
          >
            {s === "TOUS" ? t.trips.all : t.statuses[s] || s}
          </button>
        ))}
      </div>

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 dark:bg-slate-800/60 border-gray-100 dark:border-slate-800">
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>{t.trips.colIdDep}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>{t.trips.colRouteFare}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>{t.trips.colVehDrv}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>{t.trips.colOccupancy}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>{t.trips.colStatus}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase text-right ${mutedCls}`}>{t.trips.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {loading && filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.common.loading}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.trips.empty}
                  </td>
                </tr>
              ) : (
                filtered.map((tr) => {
                  const route = routes.find((r) => r.id === tr.id_route);
                  const veh = vehicles.find((v) => v.id === tr.id_vehicule);
                  const drv = drivers.find((d) => d.id === tr.id_driver);

                  return (
                    <tr key={tr.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-4">
                        <p className="font-mono font-bold text-xs text-primary-red">{tr.id}</p>
                        <p className={`text-xs mt-0.5 ${mutedCls}`}>
                          {new Date(tr.date_heure_depart_prevue).toLocaleString(
                            getIntlLocale(settings.locale),
                            {
                              timeZone: "Africa/Algiers",
                              day: "2-digit",
                              month: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-sm">{route?.nom_route || tr.id_route}</p>
                        <p className={`text-xs ${mutedCls}`}>
                          {tr.tarif} {t.common.da} • {tr.km_trajet} {t.common.km}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <p className="font-semibold">{veh?.matricule || tr.id_vehicule}</p>
                        <p className={`text-xs ${mutedCls}`}>{drv?.nom || tr.id_driver}</p>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        <p className="font-bold">
                          {tr.nb_a_bord} {t.trips.onBoard} / {tr.capacite_max} {t.trips.max}
                        </p>
                        <p className={mutedCls}>
                          {tr.places_disponibles} {t.trips.free}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            tr.statut === "EN_COURS"
                              ? "bg-green/15 text-green"
                              : tr.statut === "PLANIFIE"
                              ? "bg-blue/15 text-blue"
                              : tr.statut === "EN_PANNE"
                              ? "bg-primary-red/15 text-primary-red"
                              : "bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-200"
                          }`}
                        >
                          {t.statuses[tr.statut] || tr.statut}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {tr.statut === "PLANIFIE" && (
                          <button
                            onClick={() => openReassign(tr)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-foreground hover:bg-gray-200 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            {t.trips.reassignBtn}
                          </button>
                        )}
                        {(tr.statut === "PLANIFIE" || tr.statut === "EN_PANNE") && (
                          <button
                            onClick={() => handleCancel(tr.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary-red/10 text-primary-red hover:bg-primary-red/20 cursor-pointer"
                          >
                            {t.trips.cancelBtn}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reassign Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl w-full max-w-md shadow-xl border ${cardCls}`}>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-800">
              <h2 className="text-lg font-extrabold">
                {t.trips.reassignTitle} ({reassignTarget.id})
              </h2>
              <button
                onClick={() => setReassignTarget(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReassignSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.vehicleLabel}</label>
                <select
                  required
                  value={newVehicleId}
                  onChange={(e) => setNewVehicleId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.matricule} — {v.modele} ({v.capacite_max})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1.5">{t.assignments.driverLabel}</label>
                <select
                  required
                  value={newDriverId}
                  onChange={(e) => setNewDriverId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nom} [{t.statuses[d.statut] || d.statut}]
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReassignTarget(null)}
                  className="px-4 py-2 rounded-xl font-bold text-sm text-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl font-bold text-sm bg-primary-red text-white hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? t.common.saving : t.trips.confirmReassign}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
