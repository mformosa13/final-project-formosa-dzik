import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getMySpotsWithClaims } from "@/lib/queries";
import { getMyClaims } from "@/lib/claimQueries";
import { setSpotStatus } from "@/app/actions/spots";
import { markPaid } from "@/app/actions/claims";
import type { DriverClaim, OwnerClaim, OwnerSpot } from "@/lib/types";
import { money, shortDate, spotName, todayInEastern, venmoLink } from "@/lib/format";
import FormError from "@/components/auth/FormError";
import RemoveSpotButton from "@/components/dashboard/RemoveSpotButton";
import LicensePlate from "@/components/ui/LicensePlate";
import StatusChip from "@/components/ui/StatusChip";
import { button, card, eyebrow } from "@/components/ui/styles";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`${eyebrow} text-sign`}>Your lot</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">Dashboard</h1>
        </div>
        <Link href="/spots/new" className={button.primary}>
          + List a new spot
        </Link>
      </header>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      {/* Owner view first: this is the dashboard the project description asks for */}
      <SectionTitle title="My spots" note="Spots you've listed, and who's parked in them." />
      <Suspense fallback={<Loading text="Loading your spots..." />}>
        <MySpots />
      </Suspense>

      <div className="mt-14">
        <SectionTitle title="My claims" note="Spots you've claimed as a driver." />
        <Suspense fallback={<Loading text="Loading your claims..." />}>
          <MyClaims />
        </Suspense>
      </div>
    </main>
  );
}

/* ---------------- Owner: my spots ---------------- */

async function MySpots() {
  await io(); // uses the login check and today's date, so run it per request
  const spots = (await getMySpotsWithClaims()) as OwnerSpot[];
  const today = todayInEastern();

  if (spots.length === 0) {
    return (
      <Empty text="You haven't listed any spots yet.">
        <Link href="/spots/new" className={button.primary}>
          List your spot
        </Link>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {spots.map((spot, i) => (
        <SpotCard key={spot.spot_id} spot={spot} number={i + 1} today={today} />
      ))}
    </div>
  );
}

function SpotCard({ spot, number, today }: { spot: OwnerSpot; number: number; today: string }) {
  // Newest claims first
  const claims = [...spot.claims].sort((a, b) => b.start_date.localeCompare(a.start_date));
  const parkedNow = claims.filter((c) => c.start_date <= today && today <= c.end_date);
  const active = spot.spot_status === "active";

  return (
    <section className={`${card} overflow-hidden ${active ? "" : "opacity-80"}`}>
      {/* Header: stall number, name, price, status, controls */}
      <div className="flex flex-wrap items-center gap-4 border-b-2 border-asphalt p-4 sm:p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-asphalt font-mono text-2xl font-bold text-paint">
          {String(number).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-extrabold">{spotName(spot.spot_description)}</h3>
          <p className="mt-0.5 flex items-center gap-2 font-mono text-sm text-asphalt-3">
            {money(spot.price_per_day)} / day
            <StatusChip tone={active ? "go" : "paint"}>{active ? "Active" : "Paused"}</StatusChip>
          </p>
        </div>
        <div className="flex gap-2">
          <form action={setSpotStatus}>
            <input type="hidden" name="spot_id" value={spot.spot_id} />
            <input type="hidden" name="status" value={active ? "paused" : "active"} />
            <button type="submit" className={`${button.outline} ${button.small}`}>
              {active ? "Pause listing" : "Resume listing"}
            </button>
          </form>
          <RemoveSpotButton spotId={spot.spot_id} />
        </div>
      </div>

      <div className="grid gap-0 md:grid-cols-[16rem_1fr]">
        {/* Parked here today */}
        <div className="border-b-2 border-asphalt bg-curb-2/60 p-4 sm:p-5 md:border-r-2 md:border-b-0">
          <p className={`${eyebrow} mb-3 text-asphalt-3`}>Parked here today</p>
          {parkedNow.length === 0 ? (
            <p className="text-sm text-gravel">Empty right now.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {parkedNow.map((c) => (
                <li key={c.claim_id} className="flex flex-col items-start gap-1">
                  <LicensePlate plate={c.license_plate} />
                  <span className="text-xs text-asphalt-3">
                    until {shortDate(c.end_date)} · {c.paid ? "paid" : "not paid yet"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* All claims */}
        <div className="p-4 sm:p-5">
          <p className={`${eyebrow} mb-3 text-asphalt-3`}>All claims ({claims.length})</p>
          {claims.length === 0 ? (
            <p className="text-sm text-gravel">No claims yet.</p>
          ) : (
            <ul className="divide-y-2 divide-curb-2">
              {claims.map((c) => (
                <OwnerClaimRow key={c.claim_id} claim={c} today={today} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function OwnerClaimRow({ claim, today }: { claim: OwnerClaim; today: string }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <LicensePlate plate={claim.license_plate} />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-sm font-bold">
          {shortDate(claim.start_date)} – {shortDate(claim.end_date)}
        </p>
        <WhenChip claim={claim} today={today} />
      </div>
      <p className="font-mono font-bold">{money(claim.total_price)}</p>
      {claim.paid ? (
        <StatusChip tone="go">✓ Received</StatusChip>
      ) : (
        <form action={markPaid}>
          <input type="hidden" name="claim_id" value={claim.claim_id} />
          <button type="submit" className={`${button.primary} ${button.small}`}>
            Mark as paid
          </button>
        </form>
      )}
    </li>
  );
}

/* ---------------- Driver: my claims ---------------- */

async function MyClaims() {
  await io(); // uses the login check and today's date, so run it per request
  const claims = (await getMyClaims()) as unknown as DriverClaim[];
  const today = todayInEastern();

  if (claims.length === 0) {
    return (
      <Empty text="You haven't claimed any spots.">
        <Link href="/spots" className={button.primary}>
          Find a spot
        </Link>
      </Empty>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {claims.map((c) => (
        <li key={c.claim_id} className={`${card} flex flex-col p-5`}>
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">
              {c.spots ? spotName(c.spots.spot_description) : "Spot no longer listed"}
            </p>
            <WhenChip claim={c} today={today} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <LicensePlate plate={c.license_plate} />
            <p className="font-mono text-xl font-bold">{money(c.total_price)}</p>
          </div>
          <p className="mt-2 mb-4 font-mono text-sm text-asphalt-3">
            {shortDate(c.start_date)} – {shortDate(c.end_date)}
          </p>
          <div className="mt-auto border-t-2 border-dashed border-curb-2 pt-4">
            {c.paid ? (
              <StatusChip tone="go">✓ Owner received payment</StatusChip>
            ) : c.spots ? (
              <a
                href={venmoLink(c.spots.venmo_handle)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${button.primary} ${button.small} w-full`}
              >
                Pay @{c.spots.venmo_handle} ↗
              </a>
            ) : (
              <StatusChip tone="gray">Not paid yet</StatusChip>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Small shared pieces ---------------- */

// "Past", "Now" or "Upcoming" for a claim's dates
function WhenChip({ claim, today }: { claim: { start_date: string; end_date: string }; today: string }) {
  if (claim.end_date < today) return <StatusChip tone="gray">Past</StatusChip>;
  if (claim.start_date > today) return <StatusChip tone="sign">Upcoming</StatusChip>;
  return <StatusChip tone="go">Now</StatusChip>;
}

function SectionTitle({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline gap-x-3 border-b-4 border-asphalt pb-2">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <p className="text-sm text-asphalt-3">{note}</p>
    </div>
  );
}

function Empty({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-asphalt/40 px-6 py-10 text-center">
      <p className="font-bold text-asphalt-3">{text}</p>
      {children}
    </div>
  );
}

function Loading({ text }: { text: string }) {
  return <p className="py-8 font-mono text-gravel">{text}</p>;
}
