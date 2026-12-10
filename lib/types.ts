// Shapes of the data that lib/queries.ts returns (matches supabase/schema.sql).

export type SpotStatus = "active" | "paused" | "removed";

// A spot as shown on the browse map (getActiveSpots)
export type MapSpot = {
  spot_id: string;
  latitude: number;
  longitude: number;
  price_per_day: number;
  spot_description: string | null;
};

// One spot on the claim page (getSpot)
export type SpotDetails = MapSpot & {
  venmo_handle: string;
  spot_status: SpotStatus;
};

// A claim on one of the owner's spots (getMySpotsWithClaims)
export type OwnerClaim = {
  claim_id: string;
  license_plate: string;
  start_date: string; // "YYYY-MM-DD"
  end_date: string;
  total_price: number;
  paid: boolean;
};

// One of the owner's spots, with its claims (getMySpotsWithClaims)
export type OwnerSpot = MapSpot & {
  spot_status: SpotStatus;
  claims: OwnerClaim[];
};

// A claim I made as a driver (getMyClaims in lib/queries.ts)
export type DriverClaim = {
  claim_id: string;
  license_plate: string;
  start_date: string;
  end_date: string;
  total_price: number;
  paid: boolean;
  spot: {
    spot_id: string;
    spot_description: string | null;
    venmo_handle: string;
    spot_status: SpotStatus;
  } | null;
};

// A date range someone already booked (getBookedDates in lib/queries.ts)
export type BookedDates = {
  start_date: string;
  end_date: string;
};
