import type * as Leaflet from "leaflet";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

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

// Leaflet's default pin images break in Next.js builds, so we point it at them directly.
export function pinIcon(L: typeof Leaflet) {
  return L.icon({
    iconUrl: iconUrl.src,
    iconRetinaUrl: iconRetinaUrl.src,
    shadowUrl: shadowUrl.src,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
}
