import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getMyClaims } from "@/lib/queries";
import type { DriverClaim } from "@/lib/types";
import { money, shortDate, spotName, todayInEastern, venmoLink } from "@/lib/format";
import EmptyState from "@/components/ui/EmptyState";
import LicensePlate from "@/components/ui/LicensePlate";
import StatusChip from "@/components/ui/StatusChip";
import WhenChip from "@/components/ui/WhenChip";
import { button, card, eyebrow } from "@/components/ui/styles";

// Driver view: every spot I've claimed, and who to pay.
export default function MyClaimsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-8">
        <p className={`${eyebrow} text-sign`}>Your parking passes</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">My claims</h1>
        <p className="mt-2 text-asphalt-3">Spots you&apos;ve claimed, and who to pay on Venmo.</p>
      </header>

      <Suspense fallback={<p className="py-8 font-mono text-gravel">Loading your claims...</p>}>
        <ClaimCards />
      </Suspense>
    </main>
  );
}

async function ClaimCards() {
  await io(); // Next.js 16: run this per request (it checks the login and today's date)
  const claims = (await getMyClaims()) as unknown as DriverClaim[];
  const today = todayInEastern();

  if (claims.length === 0) {
    return (
      <EmptyState message="You haven't claimed any spots yet.">
        <Link href="/spots" className={button.primary}>
          Find a spot
        </Link>
      </EmptyState>
    );
  }

  const cards = claims.map((claim) => <ClaimCard key={claim.claim_id} claim={claim} today={today} />);

  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards}</ul>;
}

function ClaimCard({ claim, today }: { claim: DriverClaim; today: string }) {
  return (
    <li className={`${card} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold">
          {claim.spot ? spotName(claim.spot.spot_description) : "Spot no longer listed"}
        </p>
        <WhenChip startDate={claim.start_date} endDate={claim.end_date} today={today} />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <LicensePlate plate={claim.license_plate} />
        <p className="font-mono text-xl font-bold">{money(claim.total_price)}</p>
      </div>
      <p className="mt-2 mb-4 font-mono text-sm text-asphalt-3">
        {shortDate(claim.start_date)} – {shortDate(claim.end_date)}
      </p>
      <div className="mt-auto border-t-2 border-dashed border-curb-2 pt-4">
        <PayStatus claim={claim} />
      </div>
    </li>
  );
}

// Paid already, or a button to pay the owner on Venmo
function PayStatus({ claim }: { claim: DriverClaim }) {
  if (claim.paid) {
    return <StatusChip color="green" text="✓ Owner received payment" />;
  }

  if (!claim.spot) {
    return <StatusChip color="gray" text="Not paid yet" />;
  }

  return (
    <a
      href={venmoLink(claim.spot.venmo_handle)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${button.primary} ${button.small} w-full`}
    >
      Pay @{claim.spot.venmo_handle} ↗
    </a>
  );
}
