import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getActiveSpots } from "@/lib/queries";
import type { MapSpot } from "@/lib/types";
import { money, spotName } from "@/lib/format";
import SpotsMap from "@/components/map/SpotsMap";

export default function BrowseSpotsPage() {
  return (
    <main>
      <h1>Find a spot</h1>
      <p>Click a pin to see the price, then claim the spot.</p>

      <Suspense fallback={<p>Loading spots...</p>}>
        <SpotList />
      </Suspense>
    </main>
  );
}

async function SpotList() {
  await io(); // load spots fresh on every request
  const spots = (await getActiveSpots()) as MapSpot[];

  if (spots.length === 0) {
    return (
      <>
        <SpotsMap spots={[]} />
        <p>
          No spots are listed right now.{" "}
          <Link href="/spots/new">List your spot</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <SpotsMap spots={spots} />

      {/* The same spots as a list, cheapest first */}
      <h2>All open spots ({spots.length})</h2>
      <ul>
        {[...spots]
          .sort((a, b) => Number(a.price_per_day) - Number(b.price_per_day))
          .map((spot) => (
            <li key={spot.spot_id}>
              {spotName(spot.spot_description)}: {money(spot.price_per_day)} per
              day <Link href={`/spots/${spot.spot_id}/claim`}>Claim</Link>
            </li>
          ))}
      </ul>
    </>
  );
}
