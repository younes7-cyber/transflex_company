"use client";

import { useEffect, useState } from "react";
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

function getAlgiersDateString(dateInput) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Algiers",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dateInput ? new Date(dateInput) : new Date());
  } catch {
    return "";
  }
}

export default function DashboardPage() {
  const {
    drivers,
    vehicles,
    routes,
    trajets,
    transactions,
    incidents,
    positionsByTrip,
    loading,
    dataError,
    wsConnected,
    t,
  } = useEntrepriseData();
  const [selectedTrajetId, setSelectedTrajetId] = useState("");
  const [todayAlgiers, setTodayAlgiers] = useState("");

  useEffect(() => {
    setTodayAlgiers(getAlgiersDateString());
  }, []);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const activeTrajets = trajets.filter(
    (tr) => tr.statut === "EN_COURS" || tr.statut === "EN_PANNE"
  );
  const openIncidents = incidents.filter((i) => i.statut === "OUVERT");

  const totalCashToday = todayAlgiers
    ? transactions
        .filter((tr) => getAlgiersDateString(tr.date_paiement) === todayAlgiers)
        .reduce((sum, tr) => sum + tr.montant, 0)
    : 0;

  const maintenanceAlerts = vehicles.filter(
    (v) => v.km_parcourus - v.km_dernier_entretien >= v.seuil_entretien_km
  );

  const selectedTrajet =
    activeTrajets.find((tr) => tr.id === selectedTrajetId) || activeTrajets[0];

  return (
    <div className="p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.supervision.title}
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            {t.supervision.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/assignments"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-red to-primary-orange text-white text-sm font-bold shadow-sm hover:opacity-95 transition"
          >
            {t.supervision.planTripBtn}
          </Link>
        </div>
      </div>

      {dataError && (
        <div className="p-4 rounded-2xl bg-primary-red/10 border border-primary-red/25 text-primary-red text-sm font-bold">
          {dataError}
        </div>
      )}

      {/* Breakdown Alert Banner */}
      {openIncidents.length > 0 && (
        <div className="p-4 rounded-2xl bg-primary-red/10 border border-primary-red/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-primary-red text-white shrink-0">
              <ExclamationTriangleIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-primary-red text-sm">
                {t.supervision.activeBreakdown} ({openIncidents.length})
              </p>
              <p className={`text-xs mt-0.5 ${mutedCls}`}>
                {openIncidents[0].description || `${openIncidents[0].id} — ${openIncidents[0].id_trajet}`}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/assignments"
            className="px-4 py-2 rounded-xl bg-primary-red text-white text-xs font-bold shrink-0 text-center hover:bg-primary-red/90 transition"
          >
            {t.supervision.deployRescue}
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              {t.supervision.activeBuses}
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
            {vehicles.filter((v) => v.etat === "LIBRE").length} {t.supervision.freeAvailable}
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              {t.supervision.driversLabel}
            </span>
            <div className="p-2 rounded-xl bg-blue/10 text-blue">
              <UserGroupIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {drivers.filter((d) => d.statut === "EN_TRAJET").length}
            <span className={`text-sm font-semibold ml-1 ${mutedCls}`}>
              {t.supervision.inTrip}
            </span>
          </p>
          <p className={`text-xs mt-1 ${mutedCls}`}>
            {drivers.filter((d) => d.statut === "DISPONIBLE").length} {t.supervision.availableCount}
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              {t.supervision.todayCash}
            </span>
            <div className="p-2 rounded-xl bg-green/10 text-green">
              <CurrencyDollarIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {totalCashToday.toLocaleString()} <span className="text-sm font-bold">{t.common.da}</span>
          </p>
          <p className="text-xs text-green font-semibold mt-1">
            {t.supervision.cashOnly}
          </p>
        </div>

        <div className={`p-5 rounded-2xl border shadow-sm ${cardCls}`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${mutedCls}`}>
              {t.supervision.maintenanceAlerts}
            </span>
            <div className="p-2 rounded-xl bg-accent-amber/20 text-accent-amber">
              <ExclamationTriangleIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">
            {maintenanceAlerts.length}
          </p>
          <p className={`text-xs mt-1 ${mutedCls}`}>
            {t.supervision.thresholdReached}
          </p>
        </div>
      </div>

      {/* Live Supervision Google Maps + Active Trips Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 rounded-2xl border shadow-sm overflow-hidden ${cardCls}`}>
          <div className="px-6 py-4 border-b flex items-center justify-between border-gray-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${wsConnected ? "bg-green animate-pulse" : "bg-accent-amber"}`} />
              <h2 className="font-bold text-base">{t.supervision.mapTitle}</h2>
            </div>
            <span className={`text-xs font-medium ${mutedCls}`}>
              Africa/Algiers • {activeTrajets.length} {t.supervision.activeTripsCount}
            </span>
          </div>

          <SupervisionGoogleMap
            activeTrajets={activeTrajets}
            routes={routes}
            vehicles={vehicles}
            drivers={drivers}
            positionsByTrip={positionsByTrip}
            selectedTrajetId={selectedTrajet?.id}
            onSelectTrajet={setSelectedTrajetId}
          />
        </div>

        {/* Active Trips List */}
        <div className={`rounded-2xl border shadow-sm p-5 flex flex-col ${cardCls}`}>
          <h2 className="font-bold text-base mb-4 flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-primary-red" />
            {t.supervision.activeFleet} ({activeTrajets.length})
          </h2>

          <div className="space-y-3 flex-1">
            {loading && activeTrajets.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>{t.common.loading}</p>
            ) : activeTrajets.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>{t.supervision.noActiveTrips}</p>
            ) : (
              activeTrajets.map((tr) => {
                const route = routes.find((r) => r.id === tr.id_route);
                const veh = vehicles.find((v) => v.id === tr.id_vehicule);
                const drv = drivers.find((d) => d.id === tr.id_driver);
                const pct = tr.capacite_max > 0 ? Math.round((tr.nb_a_bord / tr.capacite_max) * 100) : 0;

                return (
                  <button
                    key={tr.id}
                    onClick={() => setSelectedTrajetId(tr.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedTrajet?.id === tr.id
                        ? "border-primary-red bg-primary-red/5"
                        : "border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm">{veh?.matricule || tr.id_vehicule}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          tr.statut === "EN_COURS"
                            ? "bg-green/15 text-green"
                            : "bg-primary-red/15 text-primary-red"
                        }`}
                      >
                        {t.statuses[tr.statut] || tr.statut}
                      </span>
                    </div>
                    <p className={`text-xs truncate mb-2 ${mutedCls}`}>
                      {route?.nom_route || tr.id_route} • {drv?.nom || tr.id_driver}
                    </p>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={mutedCls}>{t.supervision.occupancy}</span>
                      <span className="font-bold">
                        {tr.nb_a_bord}/{tr.capacite_max} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-gray-200/60 dark:bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          tr.statut === "EN_PANNE" ? "bg-primary-red" : "bg-green"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}