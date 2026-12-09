import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { getSpot } from "@/lib/queries";
import { isMySpot } from "@/lib/claimQueries";
import type { SpotDetails } from "@/lib/types";
import { money, spotName, todayInEastern, venmoLink } from "@/lib/format";
import FormError from "@/components/auth/FormError";
import SpotsMap from "@/components/map/SpotsMap";
import ClaimForm from "@/components/spots/ClaimForm";

// Spot ids are UUIDs; anything else in the URL can't be a real spot
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ClaimSpotPage({
  params,
  searchParams,
}: PageProps<"/spots/[spotId]/claim">) {
  return (
    <main>
      <h1>Claim a spot</h1>
      <Suspense fallback={<p>Loading spot...</p>}>
        <ClaimDetails params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ClaimDetails({
  params,
  searchParams,
}: PageProps<"/spots/[spotId]/claim">) {
  await io(); // uses the login check and today's date, so run it per request
  const { spotId } = await params;
  const { success, total } = await searchParams;

  const spot = UUID.test(spotId) ? ((await getSpot(spotId)) as SpotDetails | null) : null;

  if (!spot) {
    return (
      <p>
        This spot doesn&apos;t exist or isn&apos;t available.{" "}
        <Link href="/spots">Back to the map</Link>
      </p>
    );
  }

  // After a successful claim, the action sends us back here with ?success=1&total=...
  if (success === "1") {
    return (
      <>
        <h2>You claimed {spotName(spot.spot_description)}!</h2>
        <p>
          Total due: <strong>{money(String(total))}</strong>
        </p>
        <p>
          Pay the owner on Venmo:{" "}
          <a href={venmoLink(spot.venmo_handle)} target="_blank" rel="noopener noreferrer">
            @{spot.venmo_handle}
          </a>
        </p>
        <p>The owner will mark your claim as paid once they get your payment.</p>
        <p>
          <Link href="/spots">Back to the map</Link>
        </p>
      </>
    );
  }

  if (await isMySpot(spot.spot_id)) {
    return (
      <>
        <h2>{spotName(spot.spot_description)}</h2>
        <p>
          This is your spot, so you can&apos;t claim it. To claim a spot, log
          in with a different account. You can see who&apos;s parked here on
          your <Link href="/dashboard">dashboard</Link>.
        </p>
      </>
    );
  }

  if (spot.spot_status !== "active") {
    return (
      <p>
        This spot is not taking claims right now.{" "}
        <Link href="/spots">Back to the map</Link>
      </p>
    );
  }

  return (
    <>
      <h2>{spotName(spot.spot_description)}</h2>
      <p>{money(spot.price_per_day)} per day</p>
      <SpotsMap spots={[spot]} showClaimLinks={false} />

      <FormError searchParams={searchParams} />

      <ClaimForm
        spotId={spot.spot_id}
        pricePerDay={Number(spot.price_per_day)}
        today={todayInEastern()}
      />
      <p>
        After you claim, you&apos;ll get the owner&apos;s Venmo link to pay.
      </p>
    </>
  );
}
