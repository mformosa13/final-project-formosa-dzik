import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getMySpotsWithClaims } from "@/lib/queries";
import { setSpotStatus } from "@/app/actions/spots";
import { markPaid } from "@/app/actions/claims";
import type { OwnerClaim, OwnerSpot } from "@/lib/types";
import { money, shortDate, spotName, todayInEastern } from "@/lib/format";
import FormError from "@/components/auth/FormError";
import RemoveSpotButton from "@/components/dashboard/RemoveSpotButton";
import EmptyState from "@/components/ui/EmptyState";
import LicensePlate from "@/components/ui/LicensePlate";
import StatusChip from "@/components/ui/StatusChip";
import WhenChip from "@/components/ui/WhenChip";
import { button, card, eyebrow } from "@/components/ui/styles";

// Owner dashboard: my spots, who is parked in them, and payments.
export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`${eyebrow} text-sign`}>Your lot</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">Dashboard</h1>
          <p className="mt-2 text-asphalt-3">Your spots, who&apos;s parked in them, and payments.</p>
        </div>
        <Link href="/spots/new" className={button.primary}>
          + List a new spot
        </Link>
      </header>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={<p className="py-8 font-mono text-gravel">Loading your spots...</p>}>
        <MySpots />
      </Suspense>
    </main>
  );
}

async function MySpots() {
  await io(); // Next.js 16: run this per request (it checks the login and today's date)
  const spots = (await getMySpotsWithClaims()) as OwnerSpot[];
  const today = todayInEastern();

  if (spots.length === 0) {
    return (
      <EmptyState message="You haven't listed any spots yet.">
        <Link href="/spots/new" className={button.primary}>
          List your spot
        </Link>
      </EmptyState>
    );
  }

  const spotCards = spots.map((spot, index) => (
    <SpotCard key={spot.spot_id} spot={spot} number={index + 1} today={today} />
  ));

  return <div className="flex flex-col gap-6">{spotCards}</div>;
}

// One of my spots, with pause/remove buttons and its claims
function SpotCard({ spot, number, today }: { spot: OwnerSpot; number: number; today: string }) {
  const isActive = spot.spot_status === "active";

  // Newest claims first
  const claims = [...spot.claims].sort((a, b) => b.start_date.localeCompare(a.start_date));

  // Claims where today is between the first and last day
  const parkedNow = claims.filter((c) => c.start_date <= today && today <= c.end_date);

  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-4 border-b-2 border-asphalt p-4 sm:p-5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-asphalt font-mono text-2xl font-bold text-paint">
          {String(number).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-extrabold">{spotName(spot.spot_description)}</h2>
          <p className="mt-0.5 flex items-center gap-2 font-mono text-sm text-asphalt-3">
            {money(spot.price_per_day)} / day
            <StatusChip color={isActive ? "green" : "yellow"} text={isActive ? "Active" : "Paused"} />
          </p>
        </div>
        <div className="flex gap-2">
          <form action={setSpotStatus}>
            <input type="hidden" name="spot_id" value={spot.spot_id} />
            <input type="hidden" name="status" value={isActive ? "paused" : "active"} />
            <button type="submit" className={`${button.outline} ${button.small}`}>
              {isActive ? "Pause listing" : "Resume listing"}
            </button>
          </form>
          <RemoveSpotButton spotId={spot.spot_id} />
        </div>
      </div>

      <div className="grid md:grid-cols-[16rem_1fr]">
        <div className="border-b-2 border-asphalt bg-curb-2/60 p-4 sm:p-5 md:border-r-2 md:border-b-0">
          <p className={`${eyebrow} mb-3 text-asphalt-3`}>Parked here today</p>
          <ParkedNowList claims={parkedNow} />
        </div>

        <div className="p-4 sm:p-5">
          <p className={`${eyebrow} mb-3 text-asphalt-3`}>All claims ({claims.length})</p>
          <ClaimList claims={claims} today={today} />
        </div>
      </div>
    </section>
  );
}

// License plates parked in this spot today
function ParkedNowList({ claims }: { claims: OwnerClaim[] }) {
  if (claims.length === 0) {
    return <p className="text-sm text-gravel">Empty right now.</p>;
  }

  const listItems = claims.map((claim) => (
    <li key={claim.claim_id} className="flex flex-col items-start gap-1">
      <LicensePlate plate={claim.license_plate} />
      <span className="text-xs text-asphalt-3">
        until {shortDate(claim.end_date)} · {claim.paid ? "paid" : "not paid yet"}
      </span>
    </li>
  ));

  return <ul className="flex flex-col gap-3">{listItems}</ul>;
}

// Every claim on this spot, with a "Mark as paid" button
function ClaimList({ claims, today }: { claims: OwnerClaim[]; today: string }) {
  if (claims.length === 0) {
    return <p className="text-sm text-gravel">No claims yet.</p>;
  }

  const listItems = claims.map((claim) => (
    <li key={claim.claim_id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <LicensePlate plate={claim.license_plate} />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-sm font-bold">
          {shortDate(claim.start_date)} – {shortDate(claim.end_date)}
        </p>
        <WhenChip startDate={claim.start_date} endDate={claim.end_date} today={today} />
      </div>
      <p className="font-mono font-bold">{money(claim.total_price)}</p>
      <PaymentButton claim={claim} />
    </li>
  ));

  return <ul className="divide-y-2 divide-curb-2">{listItems}</ul>;
}

function PaymentButton({ claim }: { claim: OwnerClaim }) {
  if (claim.paid) {
    return <StatusChip color="green" text="✓ Received" />;
  }

  return (
    <form action={markPaid}>
      <input type="hidden" name="claim_id" value={claim.claim_id} />
      <button type="submit" className={`${button.primary} ${button.small}`}>
        Mark as paid
      </button>
    </form>
  );
}
