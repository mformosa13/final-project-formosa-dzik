// Read-only queries the frontend needs that lib/queries.ts doesn't have yet.
// They only read data the database's security rules already let the user see.
import { createClient } from "@/lib/supabase/server";

// Dashboard: the claims I've made as a driver, newest first.
// `spots` is null if that spot has since been paused or removed (drivers can't see those).
export async function getMyClaims() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("claims")
    .select(`
      claim_id, license_plate, start_date, end_date, total_price, paid,
      spots ( spot_id, spot_description, venmo_handle )
    `)
    .eq("driver_id", user.id)
    .order("start_date", { ascending: false });

  if (error) throw error;
  return data;
}

// Claim page: is this spot listed by the person looking at it?
export async function isMySpot(spotId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("spots")
    .select("spot_id")
    .eq("spot_id", spotId)
    .eq("owner_id", user.id)
    .maybeSingle();

  return data !== null;
}
