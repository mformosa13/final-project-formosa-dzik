import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getBookedDates, getSpot } from "@/lib/queries";
import { isMySpot } from "@/lib/isMySpot";
import type { BookedDates, SpotDetails } from "@/lib/types";
import { money, shortDate, spotName, todayInEastern, venmoLink } from "@/lib/format";
import FormError from "@/components/auth/FormError";
import SpotsMap from "@/components/map/SpotsMap";
import ClaimForm from "@/components/spots/ClaimForm";
import ParkingSign from "@/components/ui/ParkingSign";
import { button, card, eyebrow } from "@/components/ui/styles";

// Spot ids are UUIDs; anything else in the URL can't be a real spot
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ClaimSpotPage({
  params,
  searchParams,
}: PageProps<"/spots/[spotId]/claim">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <Link href="/spots" className="text-sm font-bold text-sign hover:underline">
        ← Back to the map
      </Link>
      <Suspense
        fallback={<p className="mt-10 font-mono text-gravel">Loading spot...</p>}
      >
        <ClaimDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ClaimDetails({
  params,
  searchParams,
}: PageProps<"/spots/[spotId]/claim">) {
  await io(); // Next.js 16: run this per request (it checks the login and today's date)
  const { spotId } = await params;
  const { success, total } = await searchParams;

  const spot = UUID.test(spotId) ? ((await getSpot(spotId)) as SpotDetails | null) : null;

  if (!spot) {
    return (
      <Notice title="Spot not found">
        This spot doesn&apos;t exist or isn&apos;t available anymore.
      </Notice>
    );
  }

  // After a successful claim, the action sends us back here with ?success=1&total=...
  if (success === "1") {
    return <ParkingPass spot={spot} total={String(total)} />;
  }

  if (await isMySpot(spot.spot_id)) {
    return (
      <Notice title="This is your spot">
        You can&apos;t claim your own spot. To claim one, log in with a
        different account. You can see who&apos;s parked here on your{" "}
        <Link href="/dashboard" className="font-bold text-sign underline">
          dashboard
        </Link>
        .
      </Notice>
    );
  }

  if (spot.spot_status !== "active") {
    return (
      <Notice title="Not taking claims">
        The owner has paused this spot for now. Try another one on the map.
      </Notice>
    );
  }

  // Dates other drivers already have (only dates, no names or plates)
  const bookedDates = (await getBookedDates(spot.spot_id)) as BookedDates[];

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_24rem]">
      {/* The spot */}
      <section className={`${card} flex min-w-0 flex-col overflow-hidden`}>
        <div className="flex items-start justify-between gap-4 border-b-2 border-asphalt p-5">
          <div>
            <p className={`${eyebrow} text-sign`}>Claim a spot</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight break-words sm:text-3xl">
              {spotName(spot.spot_description)}
            </h1>
          </div>
          <p className="shrink-0 rounded-lg border-2 border-asphalt bg-paint px-3 py-1.5 text-center font-mono leading-tight font-bold">
            {money(spot.price_per_day)}
            <span className="block text-xs font-normal">per day</span>
          </p>
        </div>
        <div className="h-72 flex-1 lg:h-auto lg:min-h-96">
          <SpotsMap spots={[spot]} showClaimLinks={false} />
        </div>
      </section>

      {/* The form */}
      <section className={`${card} min-w-0 p-5`}>
        <h2 className="mb-4 text-xl font-extrabold">Your stay</h2>
        <FormError searchParams={searchParams} />
        <BookedDatesList bookedDates={bookedDates} />
        <ClaimForm
          spotId={spot.spot_id}
          pricePerDay={Number(spot.price_per_day)}
          today={todayInEastern()}
          bookedDates={bookedDates}
        />
        <p className="mt-4 text-center text-xs text-gravel">
          After you claim, you&apos;ll get the owner&apos;s Venmo link to pay.
        </p>
      </section>
    </div>
  );
}

// List of dates that are already taken, so drivers can pick free ones.
function BookedDatesList({ bookedDates }: { bookedDates: BookedDates[] }) {
  if (bookedDates.length === 0) {
    return <p className="mb-4 text-sm font-semibold text-go">✓ No upcoming bookings. Every day is open.</p>;
  }

  const listItems = bookedDates.map((booking) => (
    <li key={booking.start_date + booking.end_date}>
      {shortDate(booking.start_date)} – {shortDate(booking.end_date)}
    </li>
  ));

  return (
    <div className="mb-4 rounded-lg border-2 border-stop/30 bg-stop/5 px-4 py-3 text-sm">
      <p className="font-bold text-stop">Already booked:</p>
      <ul className="mt-1 font-mono text-asphalt-3">{listItems}</ul>
    </div>
  );
}

// Shown after a successful claim: a parking pass with a tear-off stub.
function ParkingPass({ spot, total }: { spot: SpotDetails; total: string }) {
  return (
    <div className="mx-auto mt-8 max-w-md">
      <div className="overflow-hidden rounded-2xl border-2 border-asphalt bg-white shadow-[0_8px_0_var(--color-asphalt)]">
        {/* Top: pass header */}
        <div className="asphalt-grain flex items-center gap-3 px-6 py-5 text-curb">
          <ParkingSign size="md" />
          <div>
            <p className={`${eyebrow} text-paint`}>Parking pass</p>
            <p className="text-xl font-extrabold">Spot claimed!</p>
          </div>
        </div>

        <div className="space-y-1 px-6 py-5">
          <p className={`${eyebrow} text-gravel`}>Spot</p>
          <p className="text-lg font-bold">{spotName(spot.spot_description)}</p>
        </div>

        {/* Perforated tear line */}
        <div aria-hidden="true" className="relative h-0 border-t-2 border-dashed border-asphalt/40">
          <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full border-2 border-asphalt bg-curb" />
          <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full border-2 border-asphalt bg-curb" />
        </div>

        {/* Stub: amount and Venmo */}
        <div className="px-6 py-5">
          <div className="flex items-baseline justify-between">
            <p className={`${eyebrow} text-gravel`}>Total due</p>
            <p className="font-mono text-3xl font-bold">{money(total)}</p>
          </div>
          <a
            href={venmoLink(spot.venmo_handle)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${button.primary} mt-5 w-full`}
          >
            Pay @{spot.venmo_handle} on Venmo ↗
          </a>
          <p className="mt-3 text-center text-sm text-asphalt-3">
            The owner marks your claim as paid once they get it.
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/claims" className={button.outline}>
          See my claims
        </Link>
        <Link href="/spots" className={button.dark}>
          Back to the map
        </Link>
      </div>
    </div>
  );
}

// A friendly message box for "not found", "your own spot" and "paused".
function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={`${card} mx-auto mt-10 max-w-lg p-8 text-center`}>
      <div className="flex justify-center">
        <ParkingSign size="lg" />
      </div>
      <h1 className="mt-5 text-2xl font-extrabold">{title}</h1>
      <p className="mt-2 text-asphalt-3">{children}</p>
      <Link href="/spots" className={`${button.primary} mt-6`}>
        Find another spot
      </Link>
    </div>
  );
}
