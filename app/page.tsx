import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import BlurredMap from "@/components/map/BlurredMap";

export default function Home() {
  return (
    <main>
      {/* Section 1: welcome and mission, no map */}
      <section className="flex h-[calc(100vh-2rem)] flex-col items-center justify-center text-center">
        <h1>Welcome to NovaPark</h1>
        <p>
          Can&apos;t park on campus? NovaPark connects Villanova students with
          nearby residents and businesses that have spare parking spots.
        </p>
        <p>Scroll down to get started</p>
      </section>

      {/* Section 2: log in / create account over the blurred map */}
      <section className="relative h-screen overflow-hidden">
        {/* Blurred Leaflet map in the background; you can't click it */}
        <BlurredMap />

        <div className="relative z-[1000] flex h-full items-center justify-center text-center">
          <div className="bg-white p-6">
            <Suspense fallback={<p>Loading...</p>}>
              <HomeActions />
            </Suspense>
          </div>
        </div>

        {/* OpenStreetMap requires credit wherever its map is shown */}
        <p className="absolute bottom-0 right-0 z-[1000] bg-white text-xs">
          &copy;{" "}
          <a href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>
        </p>
      </section>
    </main>
  );
}

// Logged out: log in / create account. Logged in: go to the map.
async function HomeActions() {
  await io(); // the login check reads the clock, so run it per request
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <p>
        <Link href="/spots">Find a spot</Link> or{" "}
        <Link href="/spots/new">list your spot</Link>
      </p>
    );
  }

  return (
    <p>
      <Link href="/login">Log in</Link> or{" "}
      <Link href="/signup">Create account</Link>
    </p>
  );
}
