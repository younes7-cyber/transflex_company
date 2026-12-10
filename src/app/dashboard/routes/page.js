"use client";

import { useEffect, useRef, useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { RouteBuilderGoogleMap } from "@/components/OpenMapCanvas";
import { MapPinIcon, XMarkIcon } from "@/components/Icons";
import { api } from "@/lib/api";

export default function RoutesPage() {
  const {
    routes,
    addRoute,
    editRoute,
    archiveRoute,
    unarchiveRoute,
    routeHasActiveTrips,
    loading,
    locale,
    t,
  } = useEntrepriseData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [nomRoute, setNomRoute] = useState("");
  const [tarif, setTarif] = useState("150");
  const [distanceKm, setDistanceKm] = useState("0");
  const [dureeMin, setDureeMin] = useState("0");
  const [stops, setStops] = useState([]);
  const geocodeTimersRef = useRef({});

  useEffect(() => {
    return () => {
      Object.values(geocodeTimersRef.current).forEach((tm) => clearTimeout(tm));
    };
  }, []);

  const cardCls = "bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800 text-foreground";
  const mutedCls = "text-text-secondary";

  const openCreateModal = () => {
    setEditingRoute(null);
    setModalError("");
    setNomRoute("");
    setTarif("150");
    setDistanceKm("0");
    setDureeMin("0");
    setStops([]);
    setIsModalOpen(true);
  };

  const openEditModal = (route) => {
    setEditingRoute(route);
    setModalError("");
    setNomRoute(route.nom_route || "");
    setTarif(String(route.tarif || 150));
    setDistanceKm(String(route.distance_totale_km || 0));
    setDureeMin(String(route.duree_estimee_min || 0));
    setStops(
      (route.arrets || []).map((a) => ({
        nom_arret: a.nom_arret,
        lat: a.lat,
        lng: a.lng,
        temps_depuis_depart_min: a.temps_depuis_depart_min,
      }))
    );
    setIsModalOpen(true);
  };

  const handleAddStop = () => {
    const last = stops[stops.length - 1] || { lat: 35.6971, lng: -0.6417, temps_depuis_depart_min: 0 };
    setStops([
      ...stops,
      {
        nom_arret: `Arrêt ${stops.length + 1}`,
        lat: Number((last.lat + 0.008).toFixed(5)),
        lng: Number((last.lng + 0.01).toFixed(5)),
        temps_depuis_depart_min: Number(last.temps_depuis_depart_min) + 10,
      },
    ]);
  };

  const handleRemoveStop = (idx) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMoveStop = (idx, direction) => {
    const target = idx + direction;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const geocodeStopName = async (idx, name) => {
    const trimmed = (name || "").trim();
    if (trimmed.length < 3 || /^Arrêt\s*\d*$/i.test(trimmed) || /^Arrêt\s*\(/i.test(trimmed)) {
      return;
    }
    try {
      let coords = null;
      try {
        const be = await api.searchPlaces(trimmed);
        if (Array.isArray(be) && be.length > 0) {
          coords = { lat: Number(be[0].latitude), lng: Number(be[0].longitude) };
        }
      } catch {
        // Fallback to Nominatim
      }

      if (!coords) {
        const lang = locale === "ar" ? "ar" : locale === "en" ? "en" : "fr";
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            trimmed
          )}&countrycodes=dz&limit=1&accept-language=${lang}`
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            coords = { lat: Number(data[0].lat), lng: Number(data[0].lon) };
          }
        }
      }

      if (coords && !Number.isNaN(coords.lat) && !Number.isNaN(coords.lng)) {
        setStops((prev) =>
          prev.map((st, i) =>
            i === idx && st.nom_arret.trim() === trimmed
              ? {
                  ...st,
                  lat: Number(coords.lat.toFixed(5)),
                  lng: Number(coords.lng.toFixed(5)),
                }
              : st
          )
        );
      }
    } catch {
      // Ignore silent geocode failure
    }
  };

  const handleStopNameChange = (idx, value, isLocked) => {
    setStops((prev) =>
      prev.map((st, i) => (i === idx ? { ...st, nom_arret: value } : st))
    );
    if (isLocked) return;
    if (geocodeTimersRef.current[idx]) {
      clearTimeout(geocodeTimersRef.current[idx]);
    }
    geocodeTimersRef.current[idx] = setTimeout(() => {
      geocodeStopName(idx, value);
    }, 700);
  };

  const handleAddStopFromMap = ({ nom_arret, lat, lng }) => {
    setStops((prev) => {
      const lastTime = prev[prev.length - 1]?.temps_depuis_depart_min || 0;
      return [
        ...prev,
        {
          nom_arret,
          lat,
          lng,
          temps_depuis_depart_min: prev.length === 0 ? 0 : Number(lastTime) + 10,
        },
      ];
    });
  };

  const handleDirectionsComputed = ({
    distance_totale_km,
    duree_estimee_min,
    stop_offsets_min,
  }) => {
    setDistanceKm(String(distance_totale_km));
    setDureeMin(String(duree_estimee_min));
    if (Array.isArray(stop_offsets_min)) {
      setStops((prev) => {
        let changed = false;
        const next = prev.map((stop, idx) => {
          const offset = stop_offsets_min[idx];
          if (offset !== undefined && Number(stop.temps_depuis_depart_min) !== offset) {
            changed = true;
            return { ...stop, temps_depuis_depart_min: offset };
          }
          return stop;
        });
        return changed ? next : prev;
      });
    }
  };

  const handleSaveRoute = async (e) => {
    e.preventDefault();
    setModalError("");
    if (!nomRoute.trim() || stops.length < 2) {
      setModalError(t.routes.minStopsError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        nom_route: nomRoute.trim(),
        tarif: Number(tarif),
        arrets: stops.map((s) => ({
          nom_arret: s.nom_arret.trim() || "Arrêt",
          lat: Number(s.lat),
          lng: Number(s.lng),
        })),
      };

      let res;
      if (editingRoute) {
        const locked = routeHasActiveTrips(editingRoute.id);
        res = await editRoute(editingRoute.id, payload, !locked);
      } else {
        res = await addRoute(payload);
      }

      if (!res.ok) {
        setModalError(res.error || t.common.unexpectedError);
        return;
      }

      setFeedback({
        type: "success",
        text: editingRoute ? t.routes.updated : t.routes.created,
      });
      setIsModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchive = async (routeId) => {
    const res = await archiveRoute(routeId);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.routes.archived });
    }
  };

  const handleUnarchive = async (routeId) => {
    const res = await unarchiveRoute(routeId);
    if (!res.ok) {
      setFeedback({ type: "error", text: res.error });
    } else {
      setFeedback({ type: "success", text: t.routes.unarchived });
    }
  };

  const isEditLocked = Boolean(editingRoute && routeHasActiveTrips(editingRoute.id));

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.routes.title}
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>{t.routes.subtitle}</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 transition shadow-sm cursor-pointer"
        >
          {t.routes.newBtn}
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

      {loading && routes.length === 0 ? (
        <div className={`rounded-2xl border p-10 text-center text-sm ${cardCls} ${mutedCls}`}>
          {t.common.loading}
        </div>
      ) : routes.length === 0 ? (
        <div className={`rounded-2xl border p-10 text-center text-sm ${cardCls} ${mutedCls}`}>
          {t.routes.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {routes.map((route) => {
            const locked = routeHasActiveTrips(route.id);
            return (
              <div key={route.id} className={`rounded-2xl border p-6 shadow-sm flex flex-col justify-between ${cardCls}`}>
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300">
                          {route.id}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            route.statut === "ACTIVE"
                              ? "bg-green/15 text-green"
                              : "bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300"
                          }`}
                        >
                          {t.statuses[route.statut] || route.statut}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold">{route.nom_route}</h2>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xl font-extrabold text-primary-red">
                        {route.tarif} {t.common.da}
                      </p>
                      <p className={`text-xs ${mutedCls}`}>{t.routes.singleFare}</p>
                    </div>
                  </div>

                  <div className={`flex flex-wrap gap-4 text-xs font-semibold mb-5 ${mutedCls}`}>
                    <span>{t.routes.distance} : {route.distance_totale_km} {t.common.km}</span>
                    <span>{t.routes.estimatedDuration} : {route.duree_estimee_min} {t.common.min}</span>
                    <span>{route.arrets.length} {t.routes.stopsCount}</span>
                  </div>

                  <div className="space-y-2.5 pl-2 border-l-2 border-primary-red/30 ml-2">
                    {route.arrets.map((arret) => (
                      <div key={arret.id_arret} className="relative pl-4 flex items-center justify-between text-sm">
                        <span className="absolute -left-[9px] w-3.5 h-3.5 rounded-full bg-white dark:bg-dark-card border-2 border-primary-red" />
                        <span className="font-medium flex items-center gap-1.5">
                          <MapPinIcon className="w-4 h-4 text-primary-red shrink-0" />
                          {arret.ordre}. {arret.nom_arret}
                        </span>
                        <span className={`text-xs font-mono ${mutedCls}`}>
                          +{arret.temps_depuis_depart_min} {t.common.min}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t flex items-center justify-between gap-3 border-gray-100 dark:border-slate-800">
                  <span className={`text-xs ${mutedCls}`}>
                    {locked ? t.routes.lockedNote : t.routes.editableNote}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(route)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-foreground hover:bg-gray-200 dark:hover:bg-slate-700 transition cursor-pointer"
                    >
                      {t.common.edit}
                    </button>
                    {route.statut === "ACTIVE" ? (
                      <button
                        onClick={() => handleArchive(route.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-slate-700 transition cursor-pointer"
                      >
                        {t.routes.archiveBtn}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUnarchive(route.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-green/10 text-green hover:bg-green/20 transition cursor-pointer"
                      >
                        {t.routes.unarchiveBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Route Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl border ${cardCls}`}>
            <div className="flex justify-between items-center p-6 border-b sticky top-0 z-10 bg-white dark:bg-dark-card border-gray-100 dark:border-slate-800">
              <h2 className="text-xl font-extrabold">
                {editingRoute ? t.routes.modalEditTitle : t.routes.modalCreateTitle}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full cursor-pointer"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="p-6 space-y-5">
              {modalError && (
                <div className="p-3 rounded-xl bg-primary-red/10 border border-primary-red/20 text-primary-red text-xs font-bold">
                  {modalError}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold mb-1.5">{t.routes.lineNameLabel}</label>
                <input
                  required
                  type="text"
                  maxLength={120}
                  value={nomRoute}
                  onChange={(e) => setNomRoute(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground outline-none focus:border-primary-red"
                />
              </div>

              <RouteBuilderGoogleMap
                stops={stops}
                onAddStopFromMap={handleAddStopFromMap}
                onDirectionsComputed={handleDirectionsComputed}
                readOnly={isEditLocked}
                initialPolyline={editingRoute?.polyline || ""}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1.5">{t.routes.fareLabel}</label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="100000"
                    value={tarif}
                    onChange={(e) => setTarif(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1.5">{t.routes.distanceLabel}</label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1.5">{t.routes.durationLabel}</label>
                  <input
                    required
                    type="number"
                    value={dureeMin}
                    onChange={(e) => setDureeMin(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold">
                    {t.routes.orderedStops} ({stops.length})
                  </label>
                  {!isEditLocked && (
                    <button
                      type="button"
                      onClick={handleAddStop}
                      className="text-xs font-bold text-primary-red hover:underline cursor-pointer"
                    >
                      {t.routes.addManualStop}
                    </button>
                  )}
                </div>
                {stops.map((stop, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      required
                      type="text"
                      value={stop.nom_arret}
                      onChange={(e) => handleStopNameChange(idx, e.target.value, isEditLocked)}
                      onBlur={(e) => {
                        if (!isEditLocked) geocodeStopName(idx, e.target.value);
                      }}
                      className="col-span-6 px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
                    />
                    <div className="col-span-3 flex items-center gap-1">
                      <input
                        required
                        type="number"
                        min="0"
                        value={stop.temps_depuis_depart_min}
                        onChange={(e) => {
                          const copy = [...stops];
                          copy[idx].temps_depuis_depart_min = e.target.value;
                          setStops(copy);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm"
                      />
                      <span className={`text-xs ${mutedCls}`}>{t.common.min}</span>
                    </div>
                    <div className="col-span-3 flex items-center justify-end gap-1">
                      {!isEditLocked && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMoveStop(idx, -1)}
                            disabled={idx === 0}
                            title={t.routes.moveUp}
                            className="px-2 py-1 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-foreground hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveStop(idx, 1)}
                            disabled={idx === stops.length - 1}
                            title={t.routes.moveDown}
                            className="px-2 py-1 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-foreground hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            ↓
                          </button>
                        </>
                      )}
                      {stops.length > 2 && !isEditLocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStop(idx)}
                          title={t.routes.removeStop}
                          className="px-2 py-1 text-xs font-bold text-primary-red hover:underline cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm bg-primary-red text-white hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? t.common.saving : t.routes.saveRouteBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}