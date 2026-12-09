"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

const STATUSES = ["TOUS", "PLANIFIE", "EN_COURS", "EN_PANNE", "TERMINE", "ANNULE"];

export default function MyTripsPage() {
  const { trajets, routes, vehicles, drivers, cancelTrajet, settings } = useEntrepriseData();
  const [filter, setFilter] = useState("TOUS");

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const filtered =
    filter === "TOUS" ? trajets : trajets.filter((t) => t.statut === filter);

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Trajets & Historique</h1>
        <p className={`text-sm mt-1 ${mutedCls}`}>
          Collection unifiée des trajets (planifiés, en cours, en panne, terminés et annulés).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              filter === s
                ? "bg-primary-red text-white"
                : `${cardCls} border`
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 border-gray-100">
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>ID / Départ</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>Route & Tarif</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>Véhicule & Chauffeur</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>Occupation</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase ${mutedCls}`}>Statut</th>
                <th className={`px-6 py-4 text-xs font-bold uppercase text-right ${mutedCls}`}>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => {
                const route = routes.find((r) => r.id === t.id_route);
                const veh = vehicles.find((v) => v.id === t.id_vehicule);
                const drv = drivers.find((d) => d.id === t.id_driver);

                return (
                  <tr key={t.id} className={"hover:bg-gray-50/60"}>
                    <td className="px-6 py-4">
                      <p className="font-mono font-bold text-xs text-primary-red">{t.id}</p>
                      <p className={`text-xs mt-0.5 ${mutedCls}`}>
                        {new Date(t.date_heure_depart_prevue).toLocaleString("fr-FR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-sm">{route?.nom_route}</p>
                      <p className={`text-xs ${mutedCls}`}>{t.tarif} DA • {t.km_trajet} km</p>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <p className="font-semibold">{veh?.matricule}</p>
                      <p className={`text-xs ${mutedCls}`}>{drv?.nom}</p>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <p className="font-bold">
                        {t.nb_a_bord} à bord / {t.capacite_max} max
                      </p>
                      <p className={mutedCls}>{t.places_disponibles} libre(s)</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          t.statut === "EN_COURS"
                            ? "bg-green/15 text-green"
                            : t.statut === "PLANIFIE"
                            ? "bg-blue/15 text-blue"
                            : t.statut === "EN_PANNE"
                            ? "bg-primary-red/15 text-primary-red"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {t.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(t.statut === "PLANIFIE" || t.statut === "EN_PANNE") && (
                        <button
                          onClick={() => cancelTrajet(t.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary-red/10 text-primary-red hover:bg-primary-red/20 cursor-pointer"
                        >
                          Annuler
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
