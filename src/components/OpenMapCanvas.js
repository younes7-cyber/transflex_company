"use client";

import { useEffect, useRef, useState } from "react";

const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
  "AIzaSyCkQs-cbuIVc2uWmeUJ3G9Vq3nTbhIxgv0";

let googleMapsPromise = null;

export function loadGoogleMaps() {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (window.google?.maps?.marker?.AdvancedMarkerElement) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const callbackName = "__transflexGoogleMapsInit";
    window[callbackName] = async () => {
      try {
        if (window.google?.maps?.importLibrary) {
          await Promise.all([
            window.google.maps.importLibrary("maps"),
            window.google.maps.importLibrary("marker"),
            window.google.maps.importLibrary("places"),
          ]);
        }
        resolve(window.google.maps);
      } catch (err) {
        reject(err);
      } finally {
        delete window[callbackName];
      }
    };

    const existing = document.getElementById("google-maps-js");
    if (existing) {
      if (window.google?.maps) {
        window[callbackName]();
      } else {
        existing.addEventListener("error", () =>
          reject(new Error("Impossible de charger Google Maps"))
        );
      }
      return;
    }

    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      GOOGLE_MAPS_API_KEY
    )}&libraries=places,marker&loading=async&callback=${callbackName}&language=fr&region=DZ`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      delete window[callbackName];
      reject(new Error("Impossible de charger Google Maps"));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

function createBusMarkerElement(isBroken) {
  const el = document.createElement("div");
  el.style.width = "32px";
  el.style.height = "32px";
  el.style.borderRadius = "9999px";
  el.style.background = isBroken ? "#E3000F" : "#22C55E";
  el.style.border = "3px solid #FFFFFF";
  el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.color = "#FFFFFF";
  el.style.fontWeight = "800";
  el.style.fontSize = "10px";
  el.style.cursor = "pointer";
  el.textContent = isBroken ? "!" : "BUS";
  return el;
}

function createStopDotElement(color) {
  const el = document.createElement("div");
  el.style.width = "12px";
  el.style.height = "12px";
  el.style.borderRadius = "9999px";
  el.style.background = "#FFFFFF";
  el.style.border = `3px solid ${color || "#E3000F"}`;
  el.style.boxShadow = "0 1px 4px rgba(0,0,0,0.25)";
  return el;
}

function createNumberedStopElement(num) {
  const el = document.createElement("div");
  el.style.width = "24px";
  el.style.height = "24px";
  el.style.borderRadius = "9999px";
  el.style.background = "#E3000F";
  el.style.border = "2px solid #FFFFFF";
  el.style.color = "#FFFFFF";
  el.style.fontWeight = "800";
  el.style.fontSize = "11px";
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
  el.textContent = String(num);
  return el;
}

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Carte Google Maps pour la Supervision Globale (Section 1.4).
 */
export function SupervisionGoogleMap({
  activeTrajets,
  routes,
  vehicles,
  drivers,
  selectedTrajetId,
  onSelectTrajet,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysRef = useRef([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let mounted = true;
    loadGoogleMaps()
      .then((maps) => {
        if (!mounted || !mapRef.current) return;
        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new maps.Map(mapRef.current, {
            center: { lat: 35.9311, lng: 0.0891 },
            zoom: 13,
            mapId: "DEMO_MAP_ID",
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
          });
        }
        setReady(true);
      })
      .catch((err) => {
        if (mounted) setLoadError(err?.message || "Erreur Google Maps");
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !window.google?.maps?.marker?.AdvancedMarkerElement || !mapInstanceRef.current) return;
    const maps = window.google.maps;
    const { AdvancedMarkerElement } = maps.marker;
    const map = mapInstanceRef.current;

    overlaysRef.current.forEach((ov) => {
      if (ov.close) ov.close();
      if ("map" in ov) ov.map = null;
      else if (ov.setMap) ov.setMap(null);
    });
    overlaysRef.current = [];

    const bounds = new maps.LatLngBounds();
    let hasBounds = false;

    activeTrajets.forEach((t) => {
      const route = routes.find((r) => r.id === t.id_route);
      if (!route || route.arrets.length === 0) return;

      const path = route.arrets.map((a) => ({ lat: a.lat, lng: a.lng }));
      path.forEach((pt) => {
        bounds.extend(pt);
        hasBounds = true;
      });

      const polyline = new maps.Polyline({
        path,
        strokeColor: route.color || "#E3000F",
        strokeOpacity: 0.85,
        strokeWeight: 4,
        map,
      });
      overlaysRef.current.push(polyline);

      route.arrets.forEach((arret) => {
        const stopMarker = new AdvancedMarkerElement({
          position: { lat: arret.lat, lng: arret.lng },
          map,
          title: `${arret.ordre}. ${arret.nom_arret}`,
          content: createStopDotElement(route.color || "#E3000F"),
        });
        overlaysRef.current.push(stopMarker);
      });

      const idx = Math.min(
        Math.floor(t.bus_progress * (path.length - 1)),
        Math.max(0, path.length - 2)
      );
      const frac = t.bus_progress * (path.length - 1) - idx;
      const p1 = path[Math.max(0, idx)];
      const p2 = path[Math.min(path.length - 1, idx + 1)];
      const busLat = p1.lat + (p2.lat - p1.lat) * frac;
      const busLng = p1.lng + (p2.lng - p1.lng) * frac;

      const veh = vehicles.find((v) => v.id === t.id_vehicule);
      const drv = drivers.find((d) => d.id === t.id_driver);
      const isBroken = t.statut === "EN_PANNE";

      const busMarker = new AdvancedMarkerElement({
        position: { lat: busLat, lng: busLng },
        map,
        title: `${t.id} • ${route.nom_route}`,
        content: createBusMarkerElement(isBroken),
        gmpClickable: true,
        zIndex: 10,
      });

      const infoWindow = new maps.InfoWindow({
        content: `
          <div style="font-family:sans-serif;min-width:170px;color:#111827;">
            <div style="font-weight:800;font-size:12px;color:${
              isBroken ? "#E3000F" : "#16A34A"
            };">${t.id} • ${t.statut}</div>
            <div style="font-weight:700;font-size:12px;margin-top:3px;">${route.nom_route}</div>
            <div style="font-size:12px;margin-top:3px;">Bus: <b>${veh?.matricule || "-"}</b></div>
            <div style="font-size:12px;">Chauffeur: <b>${drv?.nom || "-"}</b></div>
            <div style="font-size:12px;">À bord: <b>${t.nb_a_bord}/${t.capacite_max}</b></div>
          </div>
        `,
      });

      busMarker.addListener("gmp-click", () => {
        onSelectTrajet(t.id);
        infoWindow.open({ anchor: busMarker, map });
      });

      if (t.id === selectedTrajetId) {
        infoWindow.open({ anchor: busMarker, map });
      }

      overlaysRef.current.push(busMarker, infoWindow);
    });

    if (hasBounds) {
      map.fitBounds(bounds, 40);
    }
  }, [ready, activeTrajets, routes, vehicles, drivers, selectedTrajetId, onSelectTrajet]);

  return (
    <div className="relative h-[340px] sm:h-[380px] w-full z-0">
      <div ref={mapRef} className="w-full h-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 text-xs font-bold text-text-secondary">
          {loadError || "Chargement de Google Maps..."}
        </div>
      )}
    </div>
  );
}

/**
 * Constructeur de Route avec Google Maps + Places/Geocoder + Directions API.
 */
export function RouteBuilderGoogleMap({
  stops,
  onAddStopFromMap,
  onDirectionsComputed,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysRef = useRef([]);
  const onAddStopRef = useRef(onAddStopFromMap);
  const onDirectionsRef = useRef(onDirectionsComputed);
  const [ready, setReady] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    onAddStopRef.current = onAddStopFromMap;
  }, [onAddStopFromMap]);

  useEffect(() => {
    onDirectionsRef.current = onDirectionsComputed;
  }, [onDirectionsComputed]);

  useEffect(() => {
    let mounted = true;
    loadGoogleMaps().then((maps) => {
      if (!mounted || !mapRef.current) return;
      if (!mapInstanceRef.current) {
        const map = new maps.Map(mapRef.current, {
          center: { lat: 35.9311, lng: 0.0891 },
          zoom: 13,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        map.addListener("click", (e) => {
          if (!e.latLng) return;
          const lat = Number(e.latLng.lat().toFixed(5));
          const lng = Number(e.latLng.lng().toFixed(5));
          onAddStopRef.current({
            nom_arret: `Arrêt (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
            lat,
            lng,
          });
        });

        mapInstanceRef.current = map;
      }
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !window.google?.maps?.marker?.AdvancedMarkerElement || !mapInstanceRef.current) return;
    const maps = window.google.maps;
    const { AdvancedMarkerElement } = maps.marker;
    const map = mapInstanceRef.current;

    overlaysRef.current.forEach((ov) => {
      if ("map" in ov) ov.map = null;
      else if (ov.setMap) ov.setMap(null);
    });
    overlaysRef.current = [];

    stops.forEach((s, idx) => {
      const marker = new AdvancedMarkerElement({
        position: { lat: s.lat, lng: s.lng },
        map,
        title: s.nom_arret,
        content: createNumberedStopElement(idx + 1),
      });
      overlaysRef.current.push(marker);
    });

    if (stops.length >= 2) {
      let cancelled = false;
      const directionsService = new maps.DirectionsService();
      const origin = { lat: stops[0].lat, lng: stops[0].lng };
      const destination = {
        lat: stops[stops.length - 1].lat,
        lng: stops[stops.length - 1].lng,
      };
      const waypoints = stops.slice(1, -1).map((s) => ({
        location: { lat: s.lat, lng: s.lng },
        stopover: true,
      }));

      directionsService.route(
        {
          origin,
          destination,
          waypoints,
          travelMode: maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (cancelled) return;
          if (status === "OK" && result?.routes?.[0]) {
            const route = result.routes[0];
            const poly = new maps.Polyline({
              path: route.overview_path,
              strokeColor: "#E3000F",
              strokeOpacity: 0.85,
              strokeWeight: 5,
              map,
            });
            overlaysRef.current.push(poly);

            const totalMeters = route.legs.reduce(
              (acc, leg) => acc + (leg.distance?.value || 0),
              0
            );
            const totalSeconds = route.legs.reduce(
              (acc, leg) => acc + (leg.duration?.value || 0),
              0
            );
            onDirectionsRef.current({
              distance_totale_km: Number((totalMeters / 1000).toFixed(1)),
              duree_estimee_min: Math.max(1, Math.round(totalSeconds / 60)),
            });
          } else {
            const fallbackPoly = new maps.Polyline({
              path: stops.map((s) => ({ lat: s.lat, lng: s.lng })),
              strokeColor: "#E3000F",
              strokeOpacity: 0.75,
              strokeWeight: 4,
              map,
            });
            overlaysRef.current.push(fallbackPoly);

            let totalKm = 0;
            for (let i = 1; i < stops.length; i++) {
              totalKm += haversineKm(stops[i - 1], stops[i]);
            }
            onDirectionsRef.current({
              distance_totale_km: Number(totalKm.toFixed(1)),
              duree_estimee_min: Math.max(1, Math.round((totalKm / 30) * 60)),
            });
          }
        }
      );

      return () => {
        cancelled = true;
      };
    }
  }, [ready, stops]);

  const handlePlaceSearch = () => {
    if (!query.trim() || !window.google?.maps || !mapInstanceRef.current) return;
    const maps = window.google.maps;
    setSearching(true);

    const runGeocoderFallback = () => {
      const geocoder = new maps.Geocoder();
      geocoder.geocode({ address: query, region: "DZ" }, (geoResults, geoStatus) => {
        if (geoStatus === "OK" && Array.isArray(geoResults)) {
          setResults(
            geoResults.slice(0, 5).map((r, i) => ({
              id: r.place_id || `geo_${i}`,
              name: r.formatted_address.split(",")[0],
              display_name: r.formatted_address,
              lat: r.geometry.location.lat(),
              lng: r.geometry.location.lng(),
            }))
          );
        } else {
          setResults([]);
        }
        setSearching(false);
      });
    };

    if (maps.places?.PlacesService) {
      const service = new maps.places.PlacesService(mapInstanceRef.current);
      service.textSearch({ query, region: "dz" }, (placeResults, status) => {
        if (
          status === maps.places.PlacesServiceStatus.OK &&
          Array.isArray(placeResults) &&
          placeResults.length > 0
        ) {
          setResults(
            placeResults.slice(0, 5).map((p, i) => ({
              id: p.place_id || `place_${i}`,
              name: p.name || p.formatted_address?.split(",")[0] || query,
              display_name: p.formatted_address
                ? `${p.name ? p.name + " — " : ""}${p.formatted_address}`
                : p.name,
              lat: p.geometry.location.lat(),
              lng: p.geometry.location.lng(),
            }))
          );
          setSearching(false);
        } else {
          runGeocoderFallback();
        }
      });
    } else {
      runGeocoderFallback();
    }
  };

  const handlePickPlace = (place) => {
    const lat = Number(Number(place.lat).toFixed(5));
    const lng = Number(Number(place.lng).toFixed(5));
    onAddStopRef.current({ nom_arret: place.name, lat, lng });
    mapInstanceRef.current?.panTo({ lat, lng });
    mapInstanceRef.current?.setZoom(14);
    setResults([]);
    setQuery("");
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handlePlaceSearch();
            }
          }}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-foreground text-sm outline-none focus:border-primary-red"
        />
        <button
          type="button"
          onClick={handlePlaceSearch}
          disabled={searching}
          className="px-4 py-2.5 rounded-xl bg-primary-red text-white text-xs font-bold hover:bg-primary-red/90 cursor-pointer"
        >
          {searching ? "..." : "Chercher"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 max-h-40 overflow-y-auto shadow-sm">
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => handlePickPlace(r)}
              className="w-full text-left px-3 py-2 text-xs text-foreground hover:bg-gray-50 cursor-pointer"
            >
              {r.display_name}
            </button>
          ))}
        </div>
      )}

      <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 relative z-0">
        <div ref={mapRef} className="w-full h-full" />
      </div>
      <p className="text-[11px] text-text-secondary">
        Google Maps • Cliquez sur la carte ou recherchez via Google Places ; distance et durée calculées via Google Directions.
      </p>
    </div>
  );
}

export const SupervisionLeafletMap = SupervisionGoogleMap;
export const RouteBuilderLeafletMap = RouteBuilderGoogleMap;
