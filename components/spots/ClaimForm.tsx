"use client";

import { useState } from "react";
import { claimSpot } from "@/app/actions/claims";
import { money } from "@/lib/format";

type ClaimFormProps = {
  spotId: string;
  pricePerDay: number;
  today: string; // "YYYY-MM-DD", the earliest start date allowed
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Form for claiming a spot. Field names match what the claimSpot action reads.
export default function ClaimForm({ spotId, pricePerDay, today }: ClaimFormProps) {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  // Kept in state so it survives if the server sends back an error
  const [plate, setPlate] = useState("");

  // Both days count: Dec 9 to Dec 9 is 1 day (same rule as the database)
  const days =
    startDate && endDate && endDate >= startDate
      ? (Date.parse(endDate) - Date.parse(startDate)) / DAY_MS + 1
      : 0;
  const total = Math.round(days * pricePerDay * 100) / 100;

  return (
    <form action={claimSpot}>
      <input type="hidden" name="spot_id" value={spotId} />

      <p>
        <label htmlFor="license_plate">License plate</label>
        <br />
        <input
          id="license_plate"
          name="license_plate"
          type="text"
          maxLength={20}
          value={plate}
          onChange={(e) => setPlate(e.target.value)}
          required
          autoComplete="off"
        />
      </p>
      <p>
        <label htmlFor="start_date">First day</label>
        <br />
        <input
          id="start_date"
          name="start_date"
          type="date"
          min={today}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
      </p>
      <p>
        <label htmlFor="end_date">Last day</label>
        <br />
        <input
          id="end_date"
          name="end_date"
          type="date"
          min={startDate || today}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
      </p>

      {days > 0 ? (
        <p>
          {days} {days === 1 ? "day" : "days"} &times; {money(pricePerDay)} ={" "}
          <strong>{money(total)}</strong>
        </p>
      ) : (
        <p>The last day must be on or after the first day.</p>
      )}

      <button type="submit" disabled={days === 0}>
        Claim spot
      </button>
    </form>
  );
}
