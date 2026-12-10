"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import AddVehicleModal from "@/components/AddVehicleModal";
import {
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@/components/Icons";

export default function MyVehiclesPage() {
  const {
    vehicles,
    addVehicle,
    editVehicle,
    transitionVehicleEtat,
    loading,
    t,
  } = useEntrepriseData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleStateChange = async (vehicleId, newEtat) => {
    const res = await transitionVehicleEtat(vehicleId, newEtat);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.vehicles.stateUpdated });
    }
  };

  const handleVehicleAdded = async (payload) => {
    const res = await addVehicle(payload);
    if (res.ok) {
      setFeedback({ type: "success", text: t.vehicles.created });
    }
    return res;
  };

  const handleVehicleUpdated = async (id, payload) => {
    const res = await editVehicle(id, payload);
    if (res.ok) {
      setFeedback({ type: "success", text: t.vehicles.updated });
    }
    return res;
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.vehicles.title}</h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>{t.vehicles.subtitle}</p>
        </div>
        <button
          onClick={() => {
            setEditingVehicle(null);
            setIsModalOpen(true);
          }}
          className="bg-primary-red text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary-red/90 transition-colors shadow-sm cursor-pointer"
        >
          {t.vehicles.addBtn}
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

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 dark:bg-slate-800/60 border-gray-100 dark:border-slate-800">
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>{t.vehicles.colPlate}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>{t.vehicles.colModel}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>{t.vehicles.colCapacity}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>{t.vehicles.colMileage}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>{t.vehicles.colState}</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider text-right ${mutedCls}`}>{t.vehicles.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {loading && vehicles.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.common.loading}
                  </td>
                </tr>
              ) : vehicles.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center text-sm ${mutedCls}`}>
                    {t.vehicles.empty}
                  </td>
                </tr>
              ) : (
                vehicles.map((vehicle) => {
                  const kmSinceService = Math.max(0, vehicle.km_parcourus - vehicle.km_dernier_entretien);
                  const progressPct = Math.min(
                    100,
                    Math.round((kmSinceService / Math.max(vehicle.seuil_entretien_km, 1)) * 100)
                  );
                  const needsService = kmSinceService >= vehicle.seuil_entretien_km;

                  return (
                    <tr key={vehicle.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-4 font-bold">{vehicle.matricule}</td>
                      <td className={`px-6 py-4 text-sm ${mutedCls}`}>{vehicle.modele}</td>
                      <td className="px-6 py-4 font-semibold">
                        {vehicle.capacite_max} {t.common.seats}
                      </td>
                      <td className="px-6 py-4 min-w-[220px]">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold">
                            {vehicle.km_parcourus.toLocaleString()} {t.common.km}
                          </span>
                          <span className={needsService ? "text-primary-red font-bold flex items-center gap-1" : mutedCls}>
                            {needsService && <ExclamationTriangleIcon className="w-3.5 h-3.5" />}
                            {kmSinceService.toLocaleString()} / {vehicle.seuil_entretien_km.toLocaleString()} {t.common.km}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-gray-200/70 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              needsService ? "bg-primary-red" : progressPct > 75 ? "bg-accent-amber" : "bg-green"
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            vehicle.etat === "LIBRE"
                              ? "bg-green/15 text-green"
                              : vehicle.etat === "EN_SERVICE"
                              ? "bg-blue/15 text-blue"
                              : vehicle.etat === "EN_PANNE"
                              ? "bg-primary-red/15 text-primary-red"
                              : "bg-accent-amber/20 text-amber-600 dark:text-amber-300"
                          }`}
                        >
                          {t.statuses[vehicle.etat] || vehicle.etat}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => {
                            setEditingVehicle(vehicle);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-foreground hover:bg-gray-200 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          {t.common.edit}
                        </button>
                        {vehicle.etat === "EN_PANNE" && (
                          <button
                            onClick={() => handleStateChange(vehicle.id, "MAINTENANCE")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-accent-amber/20 text-amber-700 dark:text-amber-300 hover:bg-accent-amber/30 cursor-pointer"
                          >
                            <WrenchScrewdriverIcon className="w-4 h-4" />
                            {t.vehicles.toMaintenance}
                          </button>
                        )}
                        {vehicle.etat === "LIBRE" && (
                          <button
                            onClick={() => handleStateChange(vehicle.id, "MAINTENANCE")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            <WrenchScrewdriverIcon className="w-4 h-4" />
                            {t.vehicles.preventiveMaintenance}
                          </button>
                        )}
                        {vehicle.etat === "MAINTENANCE" && (
                          <button
                            onClick={() => handleStateChange(vehicle.id, "LIBRE")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green/15 text-green hover:bg-green/25 cursor-pointer"
                          >
                            <CheckCircleIcon className="w-4 h-4" />
                            {t.vehicles.finishMaintenance}
                          </button>
                        )}
                        {vehicle.etat === "EN_SERVICE" && (
                          <span className={`text-xs italic ${mutedCls}`}>{t.vehicles.inServiceLabel}</span>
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

      <AddVehicleModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingVehicle(null);
        }}
        onVehicleAdded={handleVehicleAdded}
        onVehicleUpdated={handleVehicleUpdated}
        initialVehicle={editingVehicle}
      />
    </div>
  );
}
