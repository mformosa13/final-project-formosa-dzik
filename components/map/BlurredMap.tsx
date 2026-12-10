"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { TILE_URL, VILLANOVA } from "./mapSettings";

// How the Leaflet maps work: Leaflet isn't a React library, so React can't draw it
// with JSX. Instead, useRef gives us the empty <div>, and useEffect (which runs after
// the page appears in the browser) creates the Leaflet map inside it. The function
// returned from useEffect removes the map again when the component goes away.
//
// A blurred Leaflet map that can't be moved or clicked, used behind the home page.
export default function BlurredMap() {
  const mapDiv = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    // Leaflet needs the browser's window, so load it only after the page mounts.
    import("leaflet").then((L) => {
      if (cancelled || !mapDiv.current) return;

      map = L.map(mapDiv.current, {
        center: VILLANOVA,
        zoom: 15,
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        touchZoom: false,
        keyboard: false,
      });

      L.tileLayer(TILE_URL).addTo(map);
    });

    // Clean up when the component goes away, so the map isn't created twice.
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div
      ref={mapDiv}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-4 blur-[3px] saturate-75"
    />
  );
}
        