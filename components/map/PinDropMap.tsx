"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { createAreaMap, dropIcon } from "./mapSettings";

type PinDropMapProps = {
  onPick: (latitude: number, longitude: number) => void;
};

// How the Leaflet maps work: Leaflet isn't a React library, so React can't draw it
// with JSX. Instead, useRef gives us the empty <div>, and useEffect (which runs after
// the page appears in the browser) creates the Leaflet map inside it. The function
// returned from useEffect removes the map again when the component goes away.
//
// A map where clicking drops (or moves) a single pin and reports where it is.
export default function PinDropMap({ onPick }: PinDropMapProps) {
  const mapDiv = useRef<HTMLDivElement>(null);

  // Keep the latest onPick in a ref so the map doesn't have to be rebuilt when it changes
  const onPickRef = useRef(onPick);
  useEffect(() => {
    onPickRef.current = onPick;
  });

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    import("leaflet").then((L) => {
      if (cancelled || !mapDiv.current) return;

      map = createAreaMap(L, mapDiv.current);
      const icon = dropIcon(L);
      let marker: import("leaflet").Marker | null = null;

      map.on("click", (event) => {
        const { lat, lng } = event.latlng;

        if (marker) {
          marker.setLatLng(event.latlng);
        } else {
          marker = L.marker(event.latlng, { icon }).addTo(map!);
        }

        // 6 decimal places is about 10 cm, plenty for a parking spot
        onPickRef.current(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
      });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return <div ref={mapDiv} className="h-full min-h-80 w-full cursor-crosshair sm:min-h-96" />;
}
