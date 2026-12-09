import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getMySpotsWithClaims } from "@/lib/queries";
import { getMyClaims } from "@/lib/claimQueries";
import { setSpotStatus } from "@/app/actions/spots";
import { markPaid } from "@/app/actions/claims";
import type { DriverClaim, OwnerClaim, OwnerSpot } from "@/lib/types";
import { money, spotName, todayInEastern, venmoLink } from "@/lib/format";
import FormError from "@/components/auth/FormError";
import RemoveSpotButton from "@/components/dashboard/RemoveSpotButton";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main>
      <h1>Dashboard</h1>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <h2>My claims</h2>
      <p>Spots you&apos;ve claimed as a driver.</p>
      <Suspense fallback={<p>Loading your claims...</p>}>
        <MyClaims />
      </Suspense>

      <h2>My spots</h2>
      <p>
        Spots you&apos;ve listed, and who has claimed them.{" "}
        <Link href="/spots/new">List a new spot</Link>
      </p>
      <Suspense fallback={<p>Loading your spots...</p>}>
        <MySpots />
      </Suspense>
    </main>
  );
}

async function MyClaims() {
  await io(); // uses the login check and today's date, so run it per request
  const claims = (await getMyClaims()) as unknown as DriverClaim[];
  const today = todayInEastern();

  if (claims.length === 0) {
    return (
      <p>
        You haven&apos;t claimed any spots. <Link href="/spots">Find a spot</Link>
      </p>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Spot</th>
          <th>Plate</th>
          <th>From</th>
          <th>To</th>
          <th>When</th>
          <th>Total</th>
          <th>Payment</th>
        </tr>
      </thead>
      <tbody>
        {claims.map((c) => (
          <tr key={c.claim_id}>
            <td>{c.spots ? spotName(c.spots.spot_description) : "Spot no longer listed"}</td>
            <td>{c.license_plate}</td>
            <td>{c.start_date}</td>
            <td>{c.end_date}</td>
            <td>{whenLabel(c, today)}</td>
            <td>{money(c.total_price)}</td>
            <td>
              {c.paid ? (
                "Owner received it"
              ) : c.spots ? (
                <a href={venmoLink(c.spots.venmo_handle)} target="_blank" rel="noopener noreferrer">
                  Pay @{c.spots.venmo_handle}
                </a>
              ) : (
                "Not paid yet"
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// "Past", "Now" or "Upcoming" for a claim's dates
function whenLabel(claim: { start_date: string; end_date: string }, today: string) {
  if (claim.end_date < today) return "Past";
  if (claim.start_date > today) return "Upcoming";
  return "Now";
}

async function MySpots() {
  await io(); // uses the login check and today's date, so run it per request
  const spots = (await getMySpotsWithClaims()) as OwnerSpot[];
  const today = todayInEastern();

  if (spots.length === 0) {
    return <p>You haven&apos;t listed any spots yet.</p>;
  }

  return spots.map((spot) => (
    <SpotSection key={spot.spot_id} spot={spot} today={today} />
  ));
}

function SpotSection({ spot, today }: { spot: OwnerSpot; today: string }) {
  // Newest claims first
  const claims = [...spot.claims].sort((a, b) => b.start_date.localeCompare(a.start_date));
  const parkedNow = claims.filter((c) => c.start_date <= today && today <= c.end_date);

  return (
    <section>
      <hr />
      <h3>{spotName(spot.spot_description)}</h3>
      <p>
        {money(spot.price_per_day)} per day. Status:{" "}
        <strong>{spot.spot_status === "active" ? "Active" : "Paused"}</strong>
      </p>

      {/* Pause / resume, and remove */}
      <form action={setSpotStatus}>
        <input type="hidden" name="spot_id" value={spot.spot_id} />
        <input
          type="hidden"
          name="status"
          value={spot.spot_status === "active" ? "paused" : "active"}
        />
        <button type="submit">
          {spot.spot_status === "active" ? "Pause listing" : "Resume listing"}
        </button>
      </form>
      <RemoveSpotButton spotId={spot.spot_id} />

      <h4>Parked here today</h4>
      {parkedNow.length === 0 ? (
        <p>Nobody.</p>
      ) : (
        <ul>
          {parkedNow.map((c) => (
            <li key={c.claim_id}>
              <strong>{c.license_plate}</strong> until {c.end_date}
              {c.paid ? " (paid)" : " (not paid yet)"}
            </li>
          ))}
        </ul>
      )}

      <h4>All claims</h4>
      {claims.length === 0 ? (
        <p>No claims yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Plate</th>
              <th>From</th>
              <th>To</th>
              <th>When</th>
              <th>Total</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((c) => (
              <ClaimRow key={c.claim_id} claim={c} today={today} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function ClaimRow({ claim, today }: { claim: OwnerClaim; today: string }) {
  return (
    <tr>
      <td>{claim.license_plate}</td>
      <td>{claim.start_date}</td>
      <td>{claim.end_date}</td>
      <td>{whenLabel(claim, today)}</td>
      <td>{money(claim.total_price)}</td>
      <td>
        {claim.paid ? (
          "Received"
        ) : (
          <form action={markPaid}>
            <input type="hidden" name="claim_id" value={claim.claim_id} />
            <button type="submit">Mark as paid</button>
          </form>
        )}
      </td>
    </tr>
  );
}
