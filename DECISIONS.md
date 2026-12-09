# Decisions

## 2026-12-09: Booked dates come from a function, not a claims policy

Drivers need to see which dates are taken before claiming, but the claims table
holds license plates and who booked. Widening the claims SELECT policy would
expose those. `get_booked_dates(spot_id)` runs as `SECURITY DEFINER` and
returns only `start_date, end_date`, for spots the caller could already see
(active, or their own). Logged-out users cannot call it.

## 2026-12-09: "Drivers view spots they claimed" goes through has_claim_on()

A driver must keep seeing a spot they booked (location, Venmo handle) after the
owner pauses or removes it. A spots policy that queries claims directly fails
with "infinite recursion detected in policy" because the claims policy queries
spots. `has_claim_on()` is `SECURITY DEFINER`, so it reads claims without
re-entering the policies. Don't inline it back into the policy.
