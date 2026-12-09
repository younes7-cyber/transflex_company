"use client";

import { useState } from "react";
import Link from "next/link";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { SupervisionGoogleMap } from "@/components/OpenMapCanvas";
import {
  TruckIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
} from "@/components/Icons";

export default function DashboardPage() {
  const { drivers, vehicles, routes, trajets, transactions, incidents, settings } =
    useEntrepriseData();
  const [selectedTrajetId, setSelectedTrajetId] = useState("TRJ_000045");

  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const activeTrajets = trajets.filter(
    (t) => t.statut === "EN_COURS" || t.statut === "EN_PANNE"
  );
  const openIncidents = incidents.filter((i) => i.statut === "OUVERT");
  const totalCashToday = transactions
    .filter((t) => t.date_paiement.startsWith("2026-12-03"))
    .reduce((sum, t) => sum + t.montant, 0);

  const maintenanceAlerts = vehicles.filter(
    (v) => v.km_parcourus - v.km_dernier_entretien >= v.seuil_entretien_km
  );

  const selectedTrajet =
    activeTrajets.find((t) => t.id === selectedTrajetId) || activeTrajets[0];

  return (
    <div className="p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Supervision de la Flotte
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Vue temps réel sur Google Maps des bus actifs, taux de remplissage et alertes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/assignments"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-red to-primary-orange text-white text-sm font-bold shadow-sm hover:opacity-95 transition"
          >
            + Planifier un trajet
          </Link>
        </div>
      </div>

      {/* Breakdown Alert Banner */}
      {openIncidents.length > 0 && (
        <div className="p-4 rounded-2xl bg-primary-red/10 border border-primary-red/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-primary-red text-white shrink-0">
              <ExclamationTriangleIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-primary-red text-sm">
                Panne active détectée ({openIncidents.length})
              </p>
              <p className={`text-xs mt-0.5 ${mutedCls}`}>
                {openIncidents[0].description}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/assignments"
            className="px-4 py-2 rounded-xl bg-primary-red text-white text-xs font-bold shrink-0 text-center hover:bg-primary-red/90 transition"
          >
            Déployer véhicule de secours →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              Bus actifs
            </span>
            <div className="p-2 rounded-xl bg-primary-red/10 text-primary-red">
              <TruckIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {vehicles.filter((v) => v.etat === "EN_SERVICE").length}
            <span className={`text-sm font-semibold ml-1 ${mutedCls}`}>
              / {vehicles.length}
            </span>
          </p>
          <p className="text-xs text-green font-semibold mt-1">
            {vehicles.filter((v) => v.etat === "LIBRE").length} libre(s) disponible(s)
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              Chauffeurs
            </span>
            <div className="p-2 rounded-xl bg-blue/10 text-blue">
              <UserGroupIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {drivers.filter((d) => d.statut === "EN_TRAJET").length}
            <span className={`text-sm font-semibold ml-1 ${mutedCls}`}>
              en trajet
            </span>
          </p>
          <p className={`text-xs mt-1 ${mutedCls}`}>
            {drivers.filter((d) => d.statut === "DISPONIBLE").length} disponible(s)
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              Cash du jour
            </span>
            <div className="p-2 rounded-xl bg-green/10 text-green">
              <CurrencyDollarIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {totalCashToday.toLocaleString()} <span className="text-sm font-bold">DA</span>
          </p>
          <p className="text-xs text-green font-semibold mt-1">
            Paiement cash à bord
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              Alertes entretien
            </span>
            <div className="p-2 rounded-xl bg-accent-amber/20 text-accent-amber">
              <ExclamationTriangleIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {maintenanceAlerts.length}
          </p>
          <p className={`text-xs mt-1 ${mutedCls}`}>
            Seuil ≥ 10 000 km atteint
          </p>
        </div>
      </div>

      {/* Live Supervision Google Maps + Active Trips Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-2xl border shadow-sm overflow-hidden ${cardCls}`}>
          <div className="px-6 py-4 border-b flex items-center justify-between border-gray-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green animate-pulse" />
              <h2 className="font-bold text-base">Google Maps — Supervision Globale</h2>
            </div>
            <span className={`text-xs font-medium ${mutedCls}`}>
              Africa/Algiers • {activeTrajets.length} trajet(s) actif(s)
            </span>
          </div>

          <SupervisionGoogleMap
            activeTrajets={activeTrajets}
            routes={routes}
            vehicles={vehicles}
            drivers={drivers}
            selectedTrajetId={selectedTrajet?.id}
            onSelectTrajet={setSelectedTrajetId}
          />
        </div>

        {/* Active Trips List */}
        <div className={`rounded-2xl border shadow-sm p-5 flex flex-col ${cardCls}`}>
          <h2 className="font-bold text-base mb-4 flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-primary-red" />
            Flotte en cours ({activeTrajets.length})
          </h2>

          <div className="space-y-3 flex-1">
            {activeTrajets.map((t) => {
              const route = routes.find((r) => r.id === t.id_route);
              const veh = vehicles.find((v) => v.id === t.id_vehicule);
              const drv = drivers.find((d) => d.id === t.id_driver);
              const pct = Math.round((t.nb_a_bord / t.capacite_max) * 100);

              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTrajetId(t.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedTrajet?.id === t.id
                      ? "border-primary-red bg-primary-red/5"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm">{veh?.matricule}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        t.statut === "EN_COURS"
                          ? "bg-green/15 text-green"
                          : "bg-primary-red/15 text-primary-red"
                      }`}
                    >
                      {t.statut}
                    </span>
                  </div>
                  <p className={`text-xs truncate mb-2 ${mutedCls}`}>
                    {route?.nom_route} • {drv?.nom}
                  </p>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={mutedCls}>Remplissage</span>
                    <span className="font-bold">
                      {t.nb_a_bord}/{t.capacite_max} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-200/60 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        t.statut === "EN_PANNE" ? "bg-primary-red" : "bg-green"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
