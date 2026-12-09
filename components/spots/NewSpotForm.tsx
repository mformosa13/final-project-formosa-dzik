"use client";

import { useState } from "react";
import { createSpot } from "@/app/actions/spots";
import PinDropMap from "@/components/map/PinDropMap";

// Form for listing a spot. The field names match what the createSpot action reads.
export default function NewSpotForm() {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  // Kept in state so they survive if the server sends back an error
  const [price, setPrice] = useState("");
  const [venmo, setVenmo] = useState("");
  const [description, setDescription] = useState("");

  function handlePick(lat: number, lng: number) {
    setLatitude(lat);
    setLongitude(lng);
  }

  const hasPin = latitude !== null && longitude !== null;

  return (
    <form action={createSpot}>
      <h2>1. Drop a pin where the spot is</h2>
      <PinDropMap onPick={handlePick} />
      <p>{hasPin ? `Pin at ${latitude}, ${longitude}` : "Click the map to drop a pin."}</p>

      {/* The map fills these in */}
      <input type="hidden" name="latitude" value={latitude ?? ""} />
      <input type="hidden" name="longitude" value={longitude ?? ""} />

      <h2>2. Details</h2>
      <p>
        <label htmlFor="price_per_day">Price per day ($)</label>
        <br />
        <input
          id="price_per_day"
          name="price_per_day"
          type="number"
          min="0.01"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
      </p>
      <p>
        <label htmlFor="venmo_handle">Your Venmo handle</label>
        <br />
        <input
          id="venmo_handle"
          name="venmo_handle"
          type="text"
          placeholder="@your-venmo"
          pattern="@?[A-Za-z0-9_\-]{5,30}"
          title="Your Venmo username, 5 to 30 letters, numbers, - or _"
          value={venmo}
          onChange={(e) => setVenmo(e.target.value)}
          required
        />
      </p>
      <p>
        <label htmlFor="spot_description">Description (optional)</label>
        <br />
        <textarea
          id="spot_description"
          name="spot_description"
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Driveway on County Line Rd, left side"
        />
      </p>

      <button type="submit" disabled={!hasPin}>
        List my spot
      </button>
      {!hasPin && <p>Drop a pin on the map before listing.</p>}
    </form>
  );
}
