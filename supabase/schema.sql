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


