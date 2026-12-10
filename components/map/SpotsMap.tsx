"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { MapSpot } from "@/lib/types";
import { money, spotName } from "@/lib/format";
import { createAreaMap, priceIcon } from "./mapSettings";

type SpotsMapProps = {
  spots: MapSpot[];
  showClaimLinks?: boolean; // false on the claim page, where you're already claiming
};

// How the Leaflet maps work: Leaflet isn't a React library, so React can't draw it
// with JSX. Instead, useRef gives us the empty <div>, and useEffect (which runs after
// the page appears in the browser) creates the Leaflet map inside it. The function
// returned from useEffect removes the map again when the component goes away.
//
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

      spots.forEach((spot) => {
        const marker = L.marker([Number(spot.latitude), Number(spot.longitude)], {
          icon: priceIcon(L, spot.price_per_day),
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

  return <div ref={mapDiv} className="h-full min-h-80 w-full" />;
}

// Builds the popup with textContent (not HTML strings), so a description
// someone typed can never inject HTML into the page.
function makePopup(spot: MapSpot, showClaimLink: boolean) {
  const box = document.createElement("div");
  box.className = "min-w-44";

  const title = document.createElement("p");
  title.className = "m-0! font-bold text-asphalt";
  title.textContent = spotName(spot.spot_description);

  const price = document.createElement("p");
  price.className = "m-0! font-mono text-asphalt-3";
  price.textContent = money(spot.price_per_day) + " / day";

  box.append(title, price);

  if (showClaimLink) {
    const link = document.createElement("a");
    link.href = `/spots/${spot.spot_id}/claim`;
    link.className =
      "mt-2.5 block rounded-md border-2 border-asphalt bg-paint px-3 py-1.5 text-center font-bold text-asphalt! no-underline";
    link.textContent = "Claim this spot →";
    box.append(link);
  }

  return box;
}
