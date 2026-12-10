import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getActiveSpots } from "@/lib/queries";
import type { MapSpot } from "@/lib/types";
import { money, spotName } from "@/lib/format";
import SpotsMap from "@/components/map/SpotsMap";
import { button, eyebrow } from "@/components/ui/styles";

export default function BrowseSpotsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6">
        <p className={`${eyebrow} text-sign`}>Open spots near campus</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">Find a spot</h1>
        <p className="mt-2 text-asphalt-3">
          Tap a price tag on the map, or pick from the list, then claim it.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="grid h-[70svh] place-items-center rounded-2xl border-2 border-asphalt bg-curb-2 font-mono text-gravel">
            Loading spots...
          </div>
        }
      >
        <SpotList />
      </Suspense>
    </main>
  );
}

async function SpotList() {
  await io(); // Next.js 16: load spots fresh on every request
  const spots = (await getActiveSpots()) as MapSpot[];
  const cheapestFirst = [...spots].sort(
    (a, b) => Number(a.price_per_day) - Number(b.price_per_day)
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      {/* Map */}
      <div className="h-[55svh] min-w-0 overflow-hidden rounded-2xl border-2 border-asphalt shadow-[0_6px_0_var(--color-asphalt)] lg:h-[70svh]">
        <SpotsMap spots={spots} />
      </div>

      {/* List, styled as a row of numbered stalls */}
      <aside className="flex min-w-0 flex-col lg:h-[70svh]">
        <h2 className="mb-3 flex items-baseline justify-between">
          <span className="text-lg font-extrabold">All open spots</span>
          <span className="font-mono text-sm text-gravel">{spots.length} open</span>
        </h2>

        {spots.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-asphalt/40 p-6 text-center">
            <p className="font-bold">No spots are listed right now.</p>
            <p className="mt-1 mb-4 text-sm text-asphalt-3">Have a driveway? Be the first.</p>
            <Link href="/spots/new" className={button.primary}>
              List your spot
            </Link>
          </div>
        ) : (
          <ol className="flex flex-col gap-3 overflow-y-auto pr-1 pb-2">
            {cheapestFirst.map((spot, i) => (
              <li key={spot.spot_id}>
                <Link
                  href={`/spots/${spot.spot_id}/claim`}
                  className="group flex items-stretch overflow-hidden rounded-xl border-2 border-asphalt bg-white transition hover:-translate-y-0.5 hover:shadow-[0_4px_0_var(--color-asphalt)]"
                >
                  {/* Painted stall number */}
                  <span className="grid w-14 shrink-0 place-items-center bg-asphalt font-mono text-xl font-bold text-paint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
                    <span className="truncate font-bold">{spotName(spot.spot_description)}</span>
                    <span className="font-mono text-sm text-asphalt-3">
                      {money(spot.price_per_day)} / day
                    </span>
                  </span>
                  <span className="grid place-items-center px-4 font-bold text-sign transition group-hover:translate-x-0.5">
                    Claim →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </aside>
    </div>
  );
}
