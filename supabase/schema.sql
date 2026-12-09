CREATE TABLE public.spots (
    spot_id uuid DEFAULT gen_random_uuid(),
    owner_id uuid NOT NULL,
    latitude Decimal NOT NULL,
    longitude Decimal NOT NULL,
    price_per_day Decimal NOT NULL,
    venmo_handle VARCHAR(50) NOT NULL,
    spot_status VARCHAR(50) DEFAULT 'active' NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    spot_description VARCHAR(300),
    PRIMARY KEY (spot_id),
    FOREIGN KEY (owner_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT spot_status_ok CHECK (spot_status in ('active', 'paused', 'removed')),
    CONSTRAINT price_ok CHECK (price_per_day > 0)



);

CREATE TABLE public.claims (
    claim_id uuid DEFAULT gen_random_uuid(),
    spot_id uuid NOT NULL,
    driver_id uuid NOT NULL,
    license_plate VARCHAR (20) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    paid BOOLEAN NOT NULL DEFAULT FALSE,
    total_price Decimal NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (claim_id),
    FOREIGN KEY (spot_id) REFERENCES spots(spot_id), 
    FOREIGN KEY (driver_id) REFERENCES auth.users(id),
    CONSTRAINT start_end_date_ok CHECK (start_date <= end_date)


);


-- No double booking: a spot can't have two claims with overlapping dates (inclusive).
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE public.claims
    ADD CONSTRAINT no_overlapping_claims
    EXCLUDE USING gist (spot_id WITH =, daterange(start_date, end_date, '[]') WITH &&);

-- Row level security
ALTER TABLE public.spots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Create own spots" ON public.spots
    FOR INSERT TO authenticated
    WITH CHECK (owner_id = auth.uid());

CREATE POLICY "View active spots or own spots" ON public.spots
    FOR SELECT TO authenticated
    USING (spot_status = 'active' OR owner_id = auth.uid());

CREATE POLICY "Update own spots" ON public.spots
    FOR UPDATE TO authenticated
    USING (owner_id = auth.uid())
    WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Create own claims" ON public.claims
    FOR INSERT TO authenticated
    WITH CHECK (driver_id = auth.uid());

CREATE POLICY "View own claims or claims on own spots" ON public.claims
    FOR SELECT TO authenticated
    USING (
        driver_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.spots
                   WHERE spots.spot_id = claims.spot_id AND spots.owner_id = auth.uid())
    );

CREATE POLICY "Owners update claims on their spots" ON public.claims
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.spots
                   WHERE spots.spot_id = claims.spot_id AND spots.owner_id = auth.uid()));

-- Owners may only change "paid" on a claim, nothing else.
REVOKE UPDATE ON public.claims FROM authenticated;
GRANT UPDATE (paid) ON public.claims TO authenticated;

-- The database sets the price and paid status; whatever the client sends is ignored.
CREATE OR REPLACE FUNCTION public.set_claim_price()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    v_price numeric;
    v_status text;
    v_owner uuid;
BEGIN
    SELECT price_per_day, spot_status, owner_id
    INTO v_price, v_status, v_owner
    FROM public.spots
    WHERE spot_id = new.spot_id;

    IF v_status IS DISTINCT FROM 'active' THEN
        RAISE EXCEPTION 'Spot is not available';
    END IF;

    IF v_owner = new.driver_id THEN
        RAISE EXCEPTION 'You cannot claim your own spot';
    END IF;

    new.total_price := (new.end_date - new.start_date + 1) * v_price;
    new.paid := false;
    RETURN new;
END;
$$;

CREATE OR REPLACE TRIGGER before_claim_insert
    BEFORE INSERT ON public.claims
    FOR EACH ROW EXECUTE FUNCTION public.set_claim_price();

-- Rate limits. These count rows through RLS as the caller, which works because
-- owners can always see their own spots and drivers their own claims.

-- Max 5 new spots per user per hour.
CREATE OR REPLACE FUNCTION public.limit_spot_inserts()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF (
        SELECT count(*) FROM public.spots
        WHERE owner_id = new.owner_id
          AND created_at > now() - interval '1 hour'
    ) >= 5 THEN
        RAISE EXCEPTION 'Too many listings. Try again in an hour.';
    END IF;
    RETURN new;
END;
$$;

CREATE OR REPLACE TRIGGER rate_limit_spots
    BEFORE INSERT ON public.spots
    FOR EACH ROW EXECUTE FUNCTION public.limit_spot_inserts();

-- Max 10 new claims per user per hour.
CREATE OR REPLACE FUNCTION public.limit_claim_inserts()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF (
        SELECT count(*) FROM public.claims
        WHERE driver_id = new.driver_id
          AND created_at > now() - interval '1 hour'
    ) >= 10 THEN
        RAISE EXCEPTION 'Too many claims. Try again in an hour.';
    END IF;
    RETURN new;
END;
$$;

CREATE OR REPLACE TRIGGER rate_limit_claims
    BEFORE INSERT ON public.claims
    FOR EACH ROW EXECUTE FUNCTION public.limit_claim_inserts();

-- Booked dates for a spot, so drivers can see what's taken before claiming.
-- Drivers can't read other people's claims (RLS), so this runs as the definer
-- and returns only the dates: no driver, plate or price. Same visibility as
-- the spot itself: active spots, or your own. "Today" is Eastern, like the app.
CREATE OR REPLACE FUNCTION public.get_booked_dates(p_spot_id uuid)
RETURNS TABLE (start_date date, end_date date)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT c.start_date, c.end_date
    FROM public.claims c
    JOIN public.spots s ON s.spot_id = c.spot_id
    WHERE c.spot_id = p_spot_id
      AND c.end_date >= (now() AT TIME ZONE 'America/New_York')::date
      AND (s.spot_status = 'active' OR s.owner_id = auth.uid())
    ORDER BY c.start_date;
$$;

REVOKE EXECUTE ON FUNCTION public.get_booked_dates(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_booked_dates(uuid) TO authenticated;

-- Drivers keep seeing spots they've claimed after the owner pauses or removes
-- them, so "My claims" still shows where to park and who to Venmo.
-- The check lives in a SECURITY DEFINER function because a policy on spots that
-- queries claims directly loops back through the claims policy (which queries
-- spots) and Postgres rejects it as infinite recursion.
CREATE OR REPLACE FUNCTION public.has_claim_on(p_spot_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.claims
        WHERE spot_id = p_spot_id AND driver_id = auth.uid()
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_claim_on(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_claim_on(uuid) TO authenticated;

-- Postgres has no CREATE OR REPLACE POLICY; drop first so this section can be re-run.
DROP POLICY IF EXISTS "Drivers view spots they claimed" ON public.spots;
CREATE POLICY "Drivers view spots they claimed" ON public.spots
    FOR SELECT TO authenticated
    USING (public.has_claim_on(spot_id));
