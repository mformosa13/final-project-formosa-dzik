"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { MapSpot } from "@/lib/types";
import { money, spotName } from "@/lib/format";
import { createAreaMap, pinIcon } from "./mapSettings";

type SpotsMapProps = {
  spots: MapSpot[];
  showClaimLinks?: boolean; // false on the claim page, where you're already claiming
};

// A map with one pin per parking spot. Clicking a pin shows its price and a claim link.
export default function SpotsMap({ spots, showClaimLinks = true }: SpotsMapProps) {
  const mapDiv = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    // Leaflet needs the browser's window, so load it only after the page mounts.
    import("leaflet").then((L) => {
      if (cancelled || !mapDiv.current) return;

      map = createAreaMap(L, mapDiv.current);
      const icon = pinIcon(L);

      spots.forEach((spot) => {
        const marker = L.marker([Number(spot.latitude), Number(spot.longitude)], {
          icon,
        }).addTo(map!);
        marker.bindPopup(makePopup(spot, showClaimLinks));
      });

      // With only one spot (claim page), center the map on it
      if (spots.length === 1) {
        map.setView([Number(spots[0].latitude), Number(spots[0].longitude)], 16);
      }
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [spots, showClaimLinks]);

  return <div ref={mapDiv} className="h-96 w-full" />;
}

// Builds the popup with textContent (not HTML strings), so a description
// someone typed can never inject HTML into the page.
function makePopup(spot: MapSpot, showClaimLink: boolean) {
  const box = document.createElement("div");

  const title = document.createElement("strong");
  title.textContent = spotName(spot.spot_description);
  box.append(title, document.createElement("br"), money(spot.price_per_day) + " per day");

  if (showClaimLink) {
    const link = document.createElement("a");
    link.href = `/spots/${spot.spot_id}/claim`;
    link.textContent = "Claim this spot";
    box.append(document.createElement("br"), link);
  }

  return box;
}
