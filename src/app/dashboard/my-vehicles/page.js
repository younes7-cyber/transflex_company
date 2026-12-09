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
  const { vehicles, addVehicle, transitionVehicleEtat, settings } = useEntrepriseData();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Mes Véhicules</h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Suivi de la flotte (LIBRE, EN_SERVICE, EN_PANNE, MAINTENANCE), kilométrage et alertes d&apos;entretien.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary-red text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary-red/90 transition-colors shadow-sm cursor-pointer"
        >
          + Ajouter un Véhicule
        </button>
      </div>

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 border-gray-100">
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Matricule</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Modèle</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Capacité</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>Kilométrage & Entretien</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider ${mutedCls}`}>État</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase tracking-wider text-right ${mutedCls}`}>Actions Entreprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicles.map((vehicle) => {
                const kmSinceService = vehicle.km_parcourus - vehicle.km_dernier_entretien;
                const progressPct = Math.min(
                  100,
                  Math.round((kmSinceService / vehicle.seuil_entretien_km) * 100)
                );
                const needsService = kmSinceService >= vehicle.seuil_entretien_km;

                return (
                  <tr key={vehicle.id} className="hover:bg-gray-50/60">
                    <td className="px-6 py-4 font-bold">{vehicle.matricule}</td>
                    <td className={`px-6 py-4 text-sm ${mutedCls}`}>{vehicle.modele}</td>
                    <td className="px-6 py-4 font-semibold">{vehicle.capacite_max} places</td>
                    <td className="px-6 py-4 min-w-[220px]">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold">{vehicle.km_parcourus.toLocaleString()} km</span>
                        <span className={needsService ? "text-primary-red font-bold flex items-center gap-1" : mutedCls}>
                          {needsService && <ExclamationTriangleIcon className="w-3.5 h-3.5" />}
                          {kmSinceService.toLocaleString()} / {vehicle.seuil_entretien_km.toLocaleString()} km
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-gray-200/70 overflow-hidden">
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
                            : "bg-accent-amber/20 text-amber-600"
                        }`}
                      >
                        {vehicle.etat}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {vehicle.etat === "EN_PANNE" && (
                        <button
                          onClick={() => transitionVehicleEtat(vehicle.id, "MAINTENANCE")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-accent-amber/20 text-amber-700 hover:bg-accent-amber/30 cursor-pointer"
                        >
                          <WrenchScrewdriverIcon className="w-4 h-4" />
                          Passer en Maintenance
                        </button>
                      )}
                      {vehicle.etat === "LIBRE" && (
                        <button
                          onClick={() => transitionVehicleEtat(vehicle.id, "MAINTENANCE")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
                        >
                          <WrenchScrewdriverIcon className="w-4 h-4" />
                          Entretien préventif
                        </button>
                      )}
                      {vehicle.etat === "MAINTENANCE" && (
                        <button
                          onClick={() => transitionVehicleEtat(vehicle.id, "LIBRE")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-green/15 text-green hover:bg-green/25 cursor-pointer"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                          Entretien terminé (LIBRE)
                        </button>
                      )}
                      {vehicle.etat === "EN_SERVICE" && (
                        <span className={`text-xs italic ${mutedCls}`}>En trajet</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AddVehicleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onVehicleAdded={addVehicle}
      />
    </div>
  );
}
