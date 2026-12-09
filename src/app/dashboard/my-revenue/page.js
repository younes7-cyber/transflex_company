"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";

export default function MyRevenuePage() {
  const { transactions, routes, drivers, vehicles, settings } = useEntrepriseData();
  const [period, setPeriod] = useState("mois"); // "jour" | "mois"

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const scoped =
    period === "jour"
      ? transactions.filter((t) => t.date_paiement.startsWith("2026-12-03"))
      : transactions;

  const totalAmount = scoped.reduce((sum, t) => sum + t.montant, 0);

  // Aggregation by Route
  const byRoute = routes
    .map((r) => {
      const items = scoped.filter((t) => t.id_route === r.id);
      return {
        id: r.id,
        name: r.nom_route,
        tickets: items.length,
        total: items.reduce((s, x) => s + x.montant, 0),
      };
    })
    .filter((x) => x.tickets > 0);

  // Aggregation by Driver (espèces encaissées)
  const byDriver = drivers
    .map((d) => {
      const items = scoped.filter((t) => t.id_driver === d.id);
      return {
        id: d.id,
        name: d.nom,
        tickets: items.length,
        total: items.reduce((s, x) => s + x.montant, 0),
      };
    })
    .filter((x) => x.tickets > 0);

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Revenus & Transactions Cash
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Suivi des encaissements en espèces confirmés à bord (DA).
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setPeriod("jour")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              period === "jour" ? "bg-primary-red text-white" : `${cardCls} border`
            }`}
          >
            Aujourd&apos;hui
          </button>
          <button
            onClick={() => setPeriod("mois")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              period === "mois" ? "bg-primary-red text-white" : `${cardCls} border`
            }`}
          >
            Ce mois
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>Total encaissé</p>
          <p className="text-3xl font-extrabold mt-2 text-primary-red">
            {totalAmount.toLocaleString()} DA
          </p>
        </div>
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>Tickets payés</p>
          <p className="text-3xl font-extrabold mt-2">{scoped.length}</p>
        </div>
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <p className={`text-xs font-bold uppercase ${mutedCls}`}>Mode de paiement</p>
          <p className="text-xl font-extrabold mt-2 text-green">Cash à bord uniquement</p>
        </div>
      </div>

      {/* Aggregations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base">Par Ligne</h2>
          {byRoute.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-bold">{item.name}</span>
                <span className="font-extrabold">{item.total} DA ({item.tickets} tickets)</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-gray-200/70 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-red to-primary-orange rounded-full"
                  style={{ width: `${Math.round((item.total / Math.max(totalAmount, 1)) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${cardCls}`}>
          <h2 className="font-extrabold text-base">Espèces encaissées par Chauffeur</h2>
          {byDriver.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-bold">{item.name}</span>
                <span className="font-extrabold text-green">{item.total} DA ({item.tickets} tickets)</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-gray-200/70 overflow-hidden">
                <div
                  className="h-full bg-green rounded-full"
                  style={{ width: `${Math.round((item.total / Math.max(totalAmount, 1)) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Journal */}
      <div className={`rounded-2xl border shadow-sm overflow-hidden ${cardCls}`}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-extrabold text-base">Journal des paiements</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 border-gray-100">
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>Ticket</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>Client</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>Chauffeur / Bus</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>Route</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase ${mutedCls}`}>Date</th>
                <th className={`px-6 py-3 text-xs font-bold uppercase text-right ${mutedCls}`}>Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {scoped.map((t) => {
                const drv = drivers.find((d) => d.id === t.id_driver);
                const veh = vehicles.find((v) => v.id === t.id_vehicule);
                const route = routes.find((r) => r.id === t.id_route);
                return (
                  <tr key={t.id}>
                    <td className="px-6 py-3.5 font-mono text-xs font-bold">{t.id_ticket}</td>
                    <td className="px-6 py-3.5 text-sm font-semibold">{t.client_nom}</td>
                    <td className={`px-6 py-3.5 text-xs ${mutedCls}`}>
                      {drv?.nom} • {veh?.matricule}
                    </td>
                    <td className="px-6 py-3.5 text-xs font-medium">{route?.nom_route}</td>
                    <td className={`px-6 py-3.5 text-xs ${mutedCls}`}>
                      {new Date(t.date_paiement).toLocaleString("fr-FR")}
                    </td>
                    <td className="px-6 py-3.5 text-right font-extrabold text-green">
                      +{t.montant} DA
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
