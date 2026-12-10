"use client";

import { useState } from "react";
import { claimSpot } from "@/app/actions/claims";
import { money } from "@/lib/format";
import type { BookedDates } from "@/lib/types";
import { button, input, label } from "@/components/ui/styles";

type ClaimFormProps = {
  spotId: string;
  pricePerDay: number;
  today: string; // "YYYY-MM-DD", the earliest start date allowed
  bookedDates: BookedDates[];
};

const ONE_DAY = 24 * 60 * 60 * 1000; // in milliseconds

// Form for claiming a spot. Field names match what the claimSpot action reads.
export default function ClaimForm({ spotId, pricePerDay, today, bookedDates }: ClaimFormProps) {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [plate, setPlate] = useState("");

  // Count the days. Both days count: Dec 9 to Dec 9 is 1 day (same rule as the database).
  let days = 0;
  if (startDate && endDate && endDate >= startDate) {
    days = (Date.parse(endDate) - Date.parse(startDate)) / ONE_DAY + 1;
  }
  const total = Math.round(days * pricePerDay * 100) / 100; // round to cents

  // Check if the chosen dates overlap a booking someone else already has
  let overlapsBooking = false;
  for (const booking of bookedDates) {
    if (startDate <= booking.end_date && endDate >= booking.start_date) {
      overlapsBooking = true;
    }
  }

  return (
    <form action={claimSpot} className="flex flex-col gap-4">
      <input type="hidden" name="spot_id" value={spotId} />

      <div>
        <label htmlFor="license_plate" className={label}>
          License plate
        </label>
        <input
          id="license_plate"
          name="license_plate"
          type="text"
          maxLength={20}
          placeholder="ABC 1234"
          value={plate}
          onChange={(e) => setPlate(e.target.value.toUpperCase())}
          required
          autoComplete="off"
          className={`${input} font-mono text-lg font-bold tracking-widest uppercase`}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="start_date" className={label}>
            First day
          </label>
          <input
            id="start_date"
            name="start_date"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            className={`${input} px-2.5 font-mono text-sm`}
          />
        </div>
        <div>
          <label htmlFor="end_date" className={label}>
            Last day
          </label>
          <input
            id="end_date"
            name="end_date"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
            className={`${input} px-2.5 font-mono text-sm`}
          />
        </div>
      </div>

      {/* Live total, like a parking meter readout */}
      <div className="rounded-xl bg-asphalt px-4 py-3 font-mono text-curb">
        {days > 0 ? (
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-curb/70">
              {days} {days === 1 ? "day" : "days"} &times; {money(pricePerDay)}
            </span>
            <span className="text-2xl font-bold text-paint">{money(total)}</span>
          </div>
        ) : (
          <p className="text-sm text-paint">The last day must be on or after the first day.</p>
        )}
      </div>

      {overlapsBooking && (
        <p role="alert" className="text-sm font-semibold text-stop">
          Someone already has this spot on one of those days. Pick different dates.
        </p>
      )}

      <button type="submit" disabled={days === 0 || overlapsBooking} className={button.primary}>
        Claim spot
      </button>
    </form>
  );
}
