"use client";

import { setSpotStatus } from "@/app/actions/spots";
import { button } from "@/components/ui/styles";

// Removing can't be undone from the app, so ask before submitting.
export default function RemoveSpotButton({ spotId }: { spotId: string }) {
  function confirmRemove(event: React.FormEvent<HTMLFormElement>) {
    const ok = window.confirm(
      "Remove this spot? It will disappear from the map and your dashboard. This can't be undone."
    );
    if (!ok) event.preventDefault();
  }

  return (
    <form action={setSpotStatus} onSubmit={confirmRemove}>
      <input type="hidden" name="spot_id" value={spotId} />
      <input type="hidden" name="status" value="removed" />
      <button type="submit" className={`${button.danger} ${button.small}`}>
        Remove
      </button>
    </form>
  );
}
