"use client";

import { useEffect, useRef, useState } from "react";
import { useEntrepriseData } from "@/context/EntrepriseDataContext";
import { api } from "@/lib/api";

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
    )}&libraries=marker&loading=async&callback=${callbackName}&language=fr&region=DZ`;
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

function decodePolyline(encoded) {
  if (!encoded || typeof encoded !== "string") return [];
  const points = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

function findClosestPointIndex(path, target) {
  if (!path || path.length === 0) return 0;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < path.length; i++) {
    const dLat = path[i].lat - target.lat;
    const dLng = path[i].lng - target.lng;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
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

function createUserLocationElement() {
  const el = document.createElement("div");
  el.style.width = "18px";
  el.style.height = "18px";
  el.style.borderRadius = "9999px";
  el.style.background = "#2563EB";
  el.style.border = "3px solid #FFFFFF";
  el.style.boxShadow = "0 0 0 4px rgba(37,99,235,0.28), 0 2px 6px rgba(0,0,0,0.3)";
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
  const dLat = ((Number(b.lat) - Number(a.lat)) * Math.PI) / 180;
  const dLng = ((Number(b.lng) - Number(a.lng)) * Math.PI) / 180;
  const lat1 = (Number(a.lat) * Math.PI) / 180;
  const lat2 = (Number(b.lat) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function computeHaversineMetrics(stops) {
  let totalKm = 0;
  let totalMin = 0;
  const offsets = [0];
  for (let i = 1; i < stops.length; i++) {
    const legKm = haversineKm(stops[i - 1], stops[i]) * 1.25;
    totalKm += legKm;
    const legMin = Math.max(1, Math.round((legKm / 30) * 60));
    totalMin += legMin;
    offsets.push(totalMin);
  }
  return {
    distance_totale_km: Number(totalKm.toFixed(1)),
    duree_estimee_min: Math.max(1, totalMin),
    stop_offsets_min: offsets,
  };
}

export function SupervisionGoogleMap({
  activeTrajets,
  routes,
  vehicles,
  drivers,
  positionsByTrip = {},
  selectedTrajetId,
  onSelectTrajet,
}) {
  const { t } = useEntrepriseData();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tripLayersRef = useRef({});
  const roadPathsRef = useRef({});
  const hasFitBoundsRef = useRef(false);
  const userMarkerRef = useRef(null);
  const onSelectRef = useRef(onSelectTrajet);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");

  useEffect(() => {
    onSelectRef.current = onSelectTrajet;
  }, [onSelectTrajet]);

  const handleMyPosition = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocError(t.routes.locationError);
      return;
    }
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const position = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        const map = mapInstanceRef.current;
        if (map) {
          map.panTo(position);
          map.setZoom(14);
          const AdvancedMarkerElement = window.google?.maps?.marker?.AdvancedMarkerElement;
          if (AdvancedMarkerElement) {
            if (userMarkerRef.current) {
              userMarkerRef.current.map = null;
            }
            userMarkerRef.current = new AdvancedMarkerElement({
              position,
              map,
              title: t.routes.myPosition,
              content: createUserLocationElement(),
              zIndex: 20,
            });
          }
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocError(t.routes.locationError);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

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

  // Build/sync static route overlays & bus markers when active trips/routes change
  const activeKey = activeTrajets
    .map((tr) => `${tr.id}:${tr.statut}:${tr.nb_a_bord}:${tr.id_route}`)
    .join("|");

  useEffect(() => {
    if (!ready || !window.google?.maps?.marker?.AdvancedMarkerElement || !mapInstanceRef.current) return;
    const maps = window.google.maps;
    const { AdvancedMarkerElement } = maps.marker;
    const map = mapInstanceRef.current;

    const currentIds = new Set(activeTrajets.map((tr) => tr.id));
    Object.keys(tripLayersRef.current).forEach((id) => {
      if (!currentIds.has(id)) {
        const layer = tripLayersRef.current[id];
        layer.infoWindow?.close();
        if (layer.busMarker) layer.busMarker.map = null;
        layer.stopMarkers?.forEach((m) => (m.map = null));
        layer.passedPoly?.setMap(null);
        layer.remainingPoly?.setMap(null);
        delete tripLayersRef.current[id];
      }
    });

    const bounds = new maps.LatLngBounds();
    let hasBounds = false;

    activeTrajets.forEach((tr) => {
      const route = routes.find((r) => r.id === tr.id_route);
      if (!route || route.arrets.length === 0) return;

      const decoded = decodePolyline(route.polyline);
      const roadPath =
        decoded.length >= 2
          ? decoded
          : route.arrets.map((a) => ({ lat: a.lat, lng: a.lng }));
      roadPathsRef.current[route.id] = roadPath;

      roadPath.forEach((pt) => {
        bounds.extend(pt);
        hasBounds = true;
      });

      const veh = vehicles.find((v) => v.id === tr.id_vehicule);
      const drv = drivers.find((d) => d.id === tr.id_driver);
      const isBroken = tr.statut === "EN_PANNE";
      const routeColor = route.color || "#E3000F";

      const livePos = positionsByTrip[tr.id]?.position?.coordinates;
      const busPos =
        Array.isArray(livePos) && livePos.length >= 2
          ? { lat: Number(livePos[1]), lng: Number(livePos[0]) }
          : roadPath[0];

      const closestIdx = findClosestPointIndex(roadPath, busPos);
      const passedPath = [...roadPath.slice(0, closestIdx + 1), busPos];
      const remainingPath = [busPos, ...roadPath.slice(closestIdx + 1)];

      let layer = tripLayersRef.current[tr.id];
      if (!layer) {
        const passedPoly = new maps.Polyline({
          path: passedPath,
          strokeColor: routeColor,
          strokeOpacity: 0.25,
          strokeWeight: 3,
          map,
        });
        const remainingPoly = new maps.Polyline({
          path: remainingPath,
          strokeColor: routeColor,
          strokeOpacity: 0.9,
          strokeWeight: 5,
          map,
        });
        const stopMarkers = route.arrets.map(
          (arret) =>
            new AdvancedMarkerElement({
              position: { lat: arret.lat, lng: arret.lng },
              map,
              title: `${arret.ordre}. ${arret.nom_arret}`,
              content: createStopDotElement(routeColor),
            })
        );
        const busMarker = new AdvancedMarkerElement({
          position: busPos,
          map,
          title: `${tr.id} • ${route.nom_route}`,
          content: createBusMarkerElement(isBroken),
          gmpClickable: true,
          zIndex: 10,
        });
        const infoWindow = new maps.InfoWindow({
          content: `
            <div style="font-family:sans-serif;min-width:170px;color:#111827;">
              <div style="font-weight:800;font-size:12px;color:${
                isBroken ? "#E3000F" : "#16A34A"
              };">${tr.id} • ${tr.statut}</div>
              <div style="font-weight:700;font-size:12px;margin-top:3px;">${route.nom_route}</div>
              <div style="font-size:12px;margin-top:3px;">Bus: <b>${veh?.matricule || "-"}</b></div>
              <div style="font-size:12px;">Chauffeur: <b>${drv?.nom || "-"}</b></div>
              <div style="font-size:12px;">À bord: <b>${tr.nb_a_bord}/${tr.capacite_max}</b></div>
            </div>
          `,
        });
        busMarker.addEventListener("gmp-click", () => {
          onSelectRef.current?.(tr.id);
          infoWindow.open({ anchor: busMarker, map });
        });
        layer = {
          passedPoly,
          remainingPoly,
          stopMarkers,
          busMarker,
          infoWindow,
          routeId: route.id,
        };
        tripLayersRef.current[tr.id] = layer;
      } else {
        layer.busMarker.content = createBusMarkerElement(isBroken);
        layer.infoWindow.setContent(`
          <div style="font-family:sans-serif;min-width:170px;color:#111827;">
            <div style="font-weight:800;font-size:12px;color:${
              isBroken ? "#E3000F" : "#16A34A"
            };">${tr.id} • ${tr.statut}</div>
            <div style="font-weight:700;font-size:12px;margin-top:3px;">${route.nom_route}</div>
            <div style="font-size:12px;margin-top:3px;">Bus: <b>${veh?.matricule || "-"}</b></div>
            <div style="font-size:12px;">Chauffeur: <b>${drv?.nom || "-"}</b></div>
            <div style="font-size:12px;">À bord: <b>${tr.nb_a_bord}/${tr.capacite_max}</b></div>
          </div>
        `);
      }

      if (tr.id === selectedTrajetId) {
        layer.infoWindow.open({ anchor: layer.busMarker, map });
      }
    });

    if (hasBounds && !hasFitBoundsRef.current) {
      map.fitBounds(bounds, 40);
      hasFitBoundsRef.current = true;
    }
  }, [ready, activeKey, routes, vehicles, drivers, selectedTrajetId]);

  // Smoothly update bus position & shrink remaining route polyline without reloading the map
  useEffect(() => {
    if (!ready) return;
    activeTrajets.forEach((tr) => {
      const layer = tripLayersRef.current[tr.id];
      const roadPath = roadPathsRef.current[tr.id_route];
      if (!layer || !roadPath || roadPath.length === 0) return;

      const livePos = positionsByTrip[tr.id]?.position?.coordinates;
      if (!Array.isArray(livePos) || livePos.length < 2) return;

      const busPos = { lat: Number(livePos[1]), lng: Number(livePos[0]) };
      layer.busMarker.position = busPos;

      const closestIdx = findClosestPointIndex(roadPath, busPos);
      layer.passedPoly.setPath([...roadPath.slice(0, closestIdx + 1), busPos]);
      layer.remainingPoly.setPath([busPos, ...roadPath.slice(closestIdx + 1)]);
    });
  }, [ready, positionsByTrip, activeTrajets]);

  return (
    <div className="relative h-[340px] sm:h-[380px] w-full z-0">
      <div ref={mapRef} className="w-full h-full" />
      {ready && (
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleMyPosition}
            disabled={locating}
            title={t.routes.currentLocationBtn}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-md text-foreground text-xs font-bold hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
          >
            <svg className="w-4 h-4 text-primary-red shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364 0A6.364 6.364 0 115.636 12a6.364 6.364 0 0112.728 0z" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
            <span>{locating ? t.routes.locating : t.routes.currentLocationBtn}</span>
          </button>
          {locError && (
            <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 text-[11px] font-semibold text-primary-red shadow">
              {locError}
            </span>
          )}
        </div>
      )}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 dark:bg-slate-900/80 text-xs font-bold text-text-secondary">
          {loadError || "Chargement de Google Maps..."}
        </div>
      )}
    </div>
  );
}

export function RouteBuilderGoogleMap({
  stops,
  onAddStopFromMap,
  onDirectionsComputed,
  readOnly = false,
  initialPolyline = "",
}) {
  const { t, locale } = useEntrepriseData();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysRef = useRef([]);
  const onAddStopRef = useRef(onAddStopFromMap);
  const onDirectionsRef = useRef(onDirectionsComputed);
  const readOnlyRef = useRef(readOnly);
  const [ready, setReady] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    onAddStopRef.current = onAddStopFromMap;
  }, [onAddStopFromMap]);

  useEffect(() => {
    onDirectionsRef.current = onDirectionsComputed;
  }, [onDirectionsComputed]);

  useEffect(() => {
    readOnlyRef.current = readOnly;
  }, [readOnly]);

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
          if (readOnlyRef.current || !e.latLng) return;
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

  const stopsKey = stops
    .map((s) => `${Number(s.lat).toFixed(5)},${Number(s.lng).toFixed(5)}`)
    .join("|");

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

    const bounds = new maps.LatLngBounds();
    let hasStopBounds = false;
    stops.forEach((s, idx) => {
      const pos = { lat: Number(s.lat), lng: Number(s.lng) };
      if (!Number.isNaN(pos.lat) && !Number.isNaN(pos.lng)) {
        bounds.extend(pos);
        hasStopBounds = true;
      }
      const marker = new AdvancedMarkerElement({
        position: pos,
        map,
        title: s.nom_arret,
        content: createNumberedStopElement(idx + 1),
      });
      overlaysRef.current.push(marker);
    });
    if (hasStopBounds) {
      if (stops.length === 1) {
        map.panTo(bounds.getCenter());
        map.setZoom(14);
      } else {
        map.fitBounds(bounds, 50);
      }
    }

    if (stops.length < 2) {
      onDirectionsRef.current?.({
        distance_totale_km: 0,
        duree_estimee_min: 0,
        stop_offsets_min: stops.map(() => 0),
      });
      return;
    }

    let cancelled = false;
    const fallbackMetrics = computeHaversineMetrics(stops);
    const decodedInitial = decodePolyline(initialPolyline);
    const drawFallback = () => {
      if (cancelled) return;
      const fallbackPoly = new maps.Polyline({
        path:
          decodedInitial.length >= 2
            ? decodedInitial
            : stops.map((s) => ({ lat: Number(s.lat), lng: Number(s.lng) })),
        strokeColor: "#E3000F",
        strokeOpacity: 0.75,
        strokeWeight: 4,
        map,
      });
      overlaysRef.current.push(fallbackPoly);
      onDirectionsRef.current?.(fallbackMetrics);
    };

    const coordsParam = stops
      .map((s) => `${Number(s.lng).toFixed(5)},${Number(s.lat).toFixed(5)}`)
      .join(";");

    fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`
    )
      .then((res) => {
        if (!res.ok) throw new Error("OSRM unavailable");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const route = data?.routes?.[0];
        if (!route || !route.geometry?.coordinates?.length) {
          drawFallback();
          return;
        }

        const path = route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
        const poly = new maps.Polyline({
          path,
          strokeColor: "#E3000F",
          strokeOpacity: 0.85,
          strokeWeight: 5,
          map,
        });
        overlaysRef.current.push(poly);

        const offsets = [0];
        let cumSec = 0;
        (route.legs || []).forEach((leg) => {
          cumSec += Number(leg.duration || 0);
          offsets.push(Math.max(1, Math.round(cumSec / 60)));
        });

        onDirectionsRef.current?.({
          distance_totale_km: Number(((route.distance || 0) / 1000).toFixed(1)),
          duree_estimee_min: Math.max(1, Math.round((route.duration || 0) / 60)),
          stop_offsets_min: offsets,
        });
      })
      .catch(() => {
        drawFallback();
      });

    return () => {
      cancelled = true;
    };
  }, [ready, stopsKey]);

  const handlePlaceSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed || readOnly) return;
    setSearching(true);
    setSearchMessage("");

    try {
      try {
        const backendPlaces = await api.searchPlaces(trimmed);
        if (Array.isArray(backendPlaces) && backendPlaces.length > 0) {
          setResults(
            backendPlaces.slice(0, 6).map((p, i) => ({
              id: `be_${i}`,
              name: p.nom || p.adresse?.split(",")[0] || trimmed,
              display_name: p.adresse ? `${p.nom ? p.nom + " — " : ""}${p.adresse}` : p.nom,
              lat: Number(p.latitude),
              lng: Number(p.longitude),
            }))
          );
          setSearching(false);
          return;
        }
      } catch {
        // Fallback to Nominatim
      }

      const lang = locale === "ar" ? "ar" : locale === "en" ? "en" : "fr";
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        trimmed
      )}&countrycodes=dz&limit=6&accept-language=${lang}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setResults(
          data.map((item) => ({
            id: String(item.place_id),
            name: item.name || item.display_name?.split(",")[0] || trimmed,
            display_name: item.display_name,
            lat: Number(item.lat),
            lng: Number(item.lon),
          }))
        );
      } else {
        setResults([]);
        setSearchMessage(t.routes.searchNoResults);
      }
    } catch {
      setResults([]);
      setSearchMessage(t.routes.searchNoResults);
    } finally {
      setSearching(false);
    }
  };

  const handleCurrentLocation = () => {
    if (readOnly) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setSearchMessage(t.routes.locationError);
      return;
    }
    setLocating(true);
    setSearchMessage("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        mapInstanceRef.current?.panTo({ lat, lng });
        mapInstanceRef.current?.setZoom(15);

        let placeName = t.routes.myPosition;
        try {
          const lang = locale === "ar" ? "ar" : locale === "en" ? "en" : "fr";
          const rev = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=${lang}`
          );
          if (rev.ok) {
            const revData = await rev.json();
            placeName =
              revData?.name ||
              revData?.address?.road ||
              revData?.address?.suburb ||
              revData?.display_name?.split(",")[0] ||
              t.routes.myPosition;
          }
        } catch {
          // Keep default
        }

        onAddStopRef.current({ nom_arret: placeName, lat, lng });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setSearchMessage(t.routes.locationError);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePickPlace = (place) => {
    if (readOnly) return;
    const lat = Number(Number(place.lat).toFixed(5));
    const lng = Number(Number(place.lng).toFixed(5));
    onAddStopRef.current({ nom_arret: place.name, lat, lng });
    mapInstanceRef.current?.panTo({ lat, lng });
    mapInstanceRef.current?.setZoom(14);
    setResults([]);
    setSearchMessage("");
    setQuery("");
  };

  return (
    <div className="space-y-2">
      {!readOnly && (
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={query}
            placeholder={t.routes.searchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handlePlaceSearch();
              }
            }}
            className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-foreground text-sm outline-none focus:border-primary-red"
          />
          <button
            type="button"
            onClick={handlePlaceSearch}
            disabled={searching}
            className="px-4 py-2.5 rounded-xl bg-primary-red text-white text-xs font-bold hover:bg-primary-red/90 cursor-pointer disabled:opacity-60"
          >
            {searching ? "..." : t.routes.searchBtn}
          </button>
          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={locating}
            title={t.routes.currentLocationBtn}
            className="px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-foreground text-xs font-bold hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
          >
            <svg className="w-4 h-4 text-primary-red shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364 0A6.364 6.364 0 115.636 12a6.364 6.364 0 0112.728 0z" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
            <span>{locating ? t.routes.locating : t.routes.currentLocationBtn}</span>
          </button>
        </div>
      )}

      {searchMessage && (
        <p className="text-xs font-semibold text-primary-red">{searchMessage}</p>
      )}

      {results.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-dark-card divide-y divide-gray-100 dark:divide-slate-800 max-h-40 overflow-y-auto shadow-sm">
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => handlePickPlace(r)}
              className="w-full text-left px-3 py-2 text-xs text-foreground hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {r.display_name}
            </button>
          ))}
        </div>
      )}

      <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 relative z-0">
        <div ref={mapRef} className="w-full h-full" />
      </div>
      <p className="text-[11px] text-text-secondary">
        {readOnly ? t.routes.lockedNote : t.routes.mapHint}
      </p>
    </div>
  );
}

export const SupervisionLeafletMap = SupervisionGoogleMap;
export const RouteBuilderLeafletMap = RouteBuilderGoogleMap;