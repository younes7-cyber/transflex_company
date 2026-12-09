"use client";

import { useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { RouteBuilderGoogleMap } from "@/components/OpenMapCanvas";
import { MapPinIcon, XMarkIcon } from "@/components/Icons";

export default function RoutesPage() {
  const { routes, addRoute, archiveRoute, routeHasActiveTrips, settings } =
    useEntrepriseData();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [nomRoute, setNomRoute] = useState("");
  const [tarif, setTarif] = useState("150");
  const [distanceKm, setDistanceKm] = useState("14.5");
  const [dureeMin, setDureeMin] = useState("30");
  const [stops, setStops] = useState([
    { nom_arret: "Place 1er Novembre (Départ)", lat: 35.9311, lng: 0.0891, temps_depuis_depart_min: 0 },
    { nom_arret: "Arrêt Université", lat: 35.9402, lng: 0.0954, temps_depuis_depart_min: 15 },
  ]);

  const themeMode = "light";
  const cardCls = "bg-white border-gray-100 text-foreground";
  const mutedCls = "text-text-secondary";

  const handleAddStop = () => {
    const last = stops[stops.length - 1] || { lat: 35.9311, lng: 0.0891, temps_depuis_depart_min: 0 };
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

  const handleDirectionsComputed = ({ distance_totale_km, duree_estimee_min }) => {
    setDistanceKm(String(distance_totale_km));
    setDureeMin(String(duree_estimee_min));
  };

  const handleCreateRoute = (e) => {
    e.preventDefault();
    if (!nomRoute.trim() || stops.length < 2) return;

    addRoute({
      nom_route: nomRoute,
      tarif: Number(tarif),
      distance_totale_km: Number(distanceKm),
      duree_estimee_min: Number(dureeMin),
      arrets: stops.map((s, idx) => ({
        id_arret: `ARR_${Date.now()}_${idx}`,
        ordre: idx + 1,
        nom_arret: s.nom_arret,
        lat: Number(s.lat),
        lng: Number(s.lng),
        temps_depuis_depart_min: Number(s.temps_depuis_depart_min),
      })),
    });

    setNomRoute("");
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Routes & Arrêts (Google Maps)
          </h1>
          <p className={`text-sm mt-1 ${mutedCls}`}>
            Placez vos arrêts sur Google Maps (clic ou recherche Google Places), calculez l'itinéraire via Google Directions et fixez le tarif unique (DA).
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-primary-red text-white font-bold text-sm hover:bg-primary-red/90 transition shadow-sm cursor-pointer"
        >
          + Nouvelle Route
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {routes.map((route) => {
          const locked = routeHasActiveTrips(route.id);
          return (
            <div key={route.id} className={`rounded-2xl border p-6 shadow-sm flex flex-col justify-between ${cardCls}`}>
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {route.id}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          route.statut === "ACTIVE"
                            ? "bg-green/15 text-green"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {route.statut}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold">{route.nom_route}</h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl font-extrabold text-primary-red">{route.tarif} DA</p>
                    <p className={`text-xs ${mutedCls}`}>Tarif unique</p>
                  </div>
                </div>

                <div className={`flex flex-wrap gap-4 text-xs font-semibold mb-5 ${mutedCls}`}>
                  <span>Distance : {route.distance_totale_km} km</span>
                  <span>Durée estimée : {route.duree_estimee_min} min</span>
                  <span>{route.arrets.length} arrêts</span>
                </div>

                <div className="space-y-2.5 pl-2 border-l-2 border-primary-red/30 ml-2">
                  {route.arrets.map((arret) => (
                    <div key={arret.id_arret} className="relative pl-4 flex items-center justify-between text-sm">
                      <span className="absolute -left-[9px] w-3.5 h-3.5 rounded-full bg-white border-2 border-primary-red" />
                      <span className="font-medium flex items-center gap-1.5">
                        <MapPinIcon className="w-4 h-4 text-primary-red shrink-0" />
                        {arret.ordre}. {arret.nom_arret}
                      </span>
                      <span className={`text-xs font-mono ${mutedCls}`}>
                        +{arret.temps_depuis_depart_min} min
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t flex items-center justify-between gap-3 border-gray-100">
                <span className={`text-xs ${mutedCls}`}>
                  {locked
                    ? "Verrouillée (trajets actifs/planifiés liés)"
                    : "Modifiable / archivable"}
                </span>
                {route.statut === "ACTIVE" && (
                  <button
                    onClick={() => archiveRoute(route.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition cursor-pointer"
                  >
                    Archiver la ligne
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Route Modal with Google Maps + Places + Directions */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl ${cardCls}`}>
            <div className="flex justify-between items-center p-6 border-b sticky top-0 z-10 bg-white border-gray-100">
              <h2 className="text-xl font-extrabold">Nouvelle Route & Arrêts (Google Maps)</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100/20 rounded-full">
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateRoute} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold mb-1.5">Nom de la ligne *</label>
                <input
                  required
                  type="text"
                  value={nomRoute}
                  onChange={(e) => setNomRoute(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground outline-none focus:border-primary-red"
                />
              </div>

              <RouteBuilderGoogleMap
                stops={stops}
                onAddStopFromMap={handleAddStopFromMap}
                onDirectionsComputed={handleDirectionsComputed}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold mb-1.5">Tarif unique (DA) *</label>
                  <input
                    required
                    type="number"
                    min="10"
                    value={tarif}
                    onChange={(e) => setTarif(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1.5">Distance (km)</label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1.5">Durée (min)</label>
                  <input
                    required
                    type="number"
                    value={dureeMin}
                    onChange={(e) => setDureeMin(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground outline-none focus:border-primary-red"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold">Arrêts ordonnés ({stops.length})</label>
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="text-xs font-bold text-primary-red hover:underline cursor-pointer"
                  >
                    + Ajouter manuellement
                  </button>
                </div>
                {stops.map((stop, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-3 items-center">
                    <input
                      required
                      type="text"
                      value={stop.nom_arret}
                      onChange={(e) => {
                        const copy = [...stops];
                        copy[idx].nom_arret = e.target.value;
                        setStops(copy);
                      }}
                      className="col-span-2 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
                    />
                    <div className="flex items-center gap-1">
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
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm"
                      />
                      <span className={`text-xs ${mutedCls}`}>min</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-text-secondary hover:bg-gray-100 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-sm bg-primary-red text-white hover:bg-primary-red/90 cursor-pointer"
                >
                  Enregistrer la route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
