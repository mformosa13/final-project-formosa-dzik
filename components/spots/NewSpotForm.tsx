"use client";

import { useState } from "react";
import { createSpot } from "@/app/actions/spots";
import PinDropMap from "@/components/map/PinDropMap";
import { button, card, input, label } from "@/components/ui/styles";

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
    <form action={createSpot} className="grid gap-6 lg:grid-cols-[1fr_24rem]">
      {/* Step 1: the map */}
      <section className={`${card} flex min-w-0 flex-col overflow-hidden`}>
        <StepHeading number={1} title="Drop a pin where the spot is" />
        <div className="flex-1">
          <PinDropMap onPick={handlePick} />
        </div>
        <p
          className={`border-t-2 border-asphalt px-5 py-3 font-mono text-sm ${
            hasPin ? "bg-go/10 text-go" : "bg-curb-2 text-asphalt-3"
          }`}
        >
          {hasPin ? `✓ Pin at ${latitude}, ${longitude}` : "Click the map to drop a pin."}
        </p>

        {/* The map fills these in */}
        <input type="hidden" name="latitude" value={latitude ?? ""} />
        <input type="hidden" name="longitude" value={longitude ?? ""} />
      </section>

      {/* Step 2: the details */}
      <section className={`${card} flex min-w-0 flex-col`}>
        <StepHeading number={2} title="Add the details" />
        <div className="flex flex-1 flex-col gap-5 p-5">
          <div>
            <label htmlFor="price_per_day" className={label}>
              Price per day
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono font-bold text-gravel">
                $
              </span>
              <input
                id="price_per_day"
                name="price_per_day"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="8.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className={`${input} pl-8 font-mono`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="venmo_handle" className={label}>
              Your Venmo handle
            </label>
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
              className={input}
            />
            <p className="mt-1.5 text-xs text-gravel">Drivers pay you here after they claim.</p>
          </div>

          <div>
            <label htmlFor="spot_description" className={label}>
              Description <span className="font-normal normal-case text-gravel">(optional)</span>
            </label>
            <textarea
              id="spot_description"
              name="spot_description"
              maxLength={300}
              rows={3}
              placeholder="e.g. Driveway on County Line Rd, left side"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${input} resize-none`}
            />
            <p className="mt-1 text-right font-mono text-xs text-gravel">
              {description.length}/300
            </p>
          </div>

          <div className="mt-auto">
            <button type="submit" disabled={!hasPin} className={`${button.primary} w-full`}>
              List my spot
            </button>
            {!hasPin && (
              <p className="mt-2 text-center text-sm text-asphalt-3">
                Drop a pin on the map first.
              </p>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}

// "1  Drop a pin..." heading, with the number painted like a stall number
function StepHeading({ number, title }: { number: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 border-b-2 border-asphalt bg-asphalt px-5 py-3 text-curb">
      <span className="font-mono text-2xl font-bold text-paint">0{number}</span>
      <span className="font-bold">{title}</span>
    </h2>
  );
}
