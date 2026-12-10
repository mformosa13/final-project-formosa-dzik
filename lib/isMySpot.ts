// Claim page helper: is this spot listed by the person who is logged in?
// (Owners can't claim their own spot, so the claim page shows a message instead.)
import { createClient } from "@/lib/supabase/server";

export async function isMySpot(spotId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data } = await supabase
    .from("spots")
    .select("spot_id")
    .eq("spot_id", spotId)
    .eq("owner_id", user.id)
    .maybeSingle();

  return data !== null;
}
