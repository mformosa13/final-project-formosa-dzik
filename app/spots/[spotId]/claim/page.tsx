import { Suspense } from "react";

export default function ClaimSpotPage({
  params,
}: PageProps<"/spots/[spotId]/claim">) {
  return (
    <main>
      <h1>Claim a spot</h1>
      <Suspense fallback={<p>Loading spot…</p>}>
        {params.then(({ spotId }) => (
          <p>Spot {spotId}</p>
        ))}
      </Suspense>
    </main>
  );
}
