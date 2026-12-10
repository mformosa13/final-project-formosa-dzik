import type * as Leaflet from "leaflet";

// Villanova's campus, the center of every map
export const VILLANOVA: [number, number] = [40.0376, -75.3433];

// Corners of the area the maps are allowed to show (about a mile around campus)
export const AREA_SOUTHWEST: [number, number] = [40.015, -75.375];
export const AREA_NORTHEAST: [number, number] = [40.06, -75.31];

export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Creates a Leaflet map in `div` that can't be scrolled or zoomed out past the Villanova area.
export function createAreaMap(L: typeof Leaflet, div: HTMLElement) {
  const map = L.map(div, {
    center: VILLANOVA,
    zoom: 15,
    minZoom: 14,
    maxBounds: L.latLngBounds(AREA_SOUTHWEST, AREA_NORTHEAST),
    maxBoundsViscosity: 1.0, // hard stop at the edge
  });
  L.tileLayer(TILE_URL, { attribution: ATTRIBUTION }).addTo(map);
  return map;
}

// We use our own pins (below) instead of Leaflet's default image pins,
// which also don't load correctly in Next.js builds.

// Browse map pin: a yellow price tag, e.g. "$8". (CSS lives in globals.css as .np-pin)
export function priceIcon(L: typeof Leaflet, pricePerDay: number) {
  const price = Number(pricePerDay);
  const text = Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
  return L.divIcon({
    className: "np-pin-wrap",
    html: `<span class="np-pin">${text}</span>`,
    iconSize: [0, 0],
    popupAnchor: [0, -34],
  });
}

// Listing map pin: a blue "P" parking sign. (CSS lives in globals.css as .np-drop)
export function dropIcon(L: typeof Leaflet) {
  return L.divIcon({
    className: "np-pin-wrap",
    html: '<span class="np-drop">P</span>',
    iconSize: [0, 0],
  });
}
