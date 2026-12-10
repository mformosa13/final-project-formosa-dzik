import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import BlurredMap from "@/components/map/BlurredMap";
import HangTag from "@/components/ui/HangTag";
import { button, eyebrow } from "@/components/ui/styles";

// The problem NovaPark solves, shown as three parking stalls
const stalls = [
  { tag: "Freshmen", text: "Can't park on campus at all." },
  { tag: "Sophomores", text: "Only if they live on Cabrini Campus." },
  { tag: "NovaPark", text: "A neighbor's spare spot, minutes away." },
];

export default function Home() {
  return (
    <main>
      {/* Section 1: welcome and mission, on asphalt */}
      <section className="asphalt-grain relative flex min-h-[calc(100svh-4.25rem)] flex-col overflow-hidden text-curb">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16">
          <p className={`${eyebrow} mb-5 text-paint`}>Off-campus parking near Villanova</p>
          <h1 className="max-w-3xl text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl">
            Welcome to Nova<span className="text-paint">Park</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-curb/75 sm:text-xl">
            Can&apos;t park on campus? NovaPark connects Villanova students with
            nearby residents and businesses that have spare parking spots.
          </p>

          {/* Three "stalls" with painted lines between them */}
          <ol className="mt-12 grid max-w-4xl border-paint/70 sm:grid-cols-3 sm:border-x-4">
            {stalls.map((stall, i) => (
              <li
                key={stall.tag}
                className={`border-paint/70 py-5 sm:px-6 sm:py-8 ${i > 0 ? "border-t-4 sm:border-t-0 sm:border-l-4" : ""}`}
              >
                <span className="font-mono text-4xl font-bold text-paint/90">0{i + 1}</span>
                <p className="mt-2 font-bold uppercase tracking-wide">{stall.tag}</p>
                <p className="text-curb/70">{stall.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <a
          href="#get-started"
          className="mx-auto mb-8 flex flex-col items-center gap-1 text-sm font-semibold text-curb/60 transition hover:text-paint"
        >
          Scroll to get started
          <span aria-hidden="true" className="animate-bounce text-xl">↓</span>
        </a>
        <div aria-hidden="true" className="lane-line h-1.5" />
      </section>

      {/* Section 2: log in / create account over the blurred map */}
      <section
        id="get-started"
        className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-20"
      >
        <BlurredMap />
        <div aria-hidden="true" className="absolute inset-0 bg-curb/30" />

        <div className="relative z-[1000] flex w-full justify-center">
          <Suspense
            fallback={
              <HangTag label="Loading">
                <p className="text-gravel">Loading...</p>
              </HangTag>
            }
          >
            <HomeActions />
          </Suspense>
        </div>

        {/* OpenStreetMap requires credit wherever its map is shown */}
        <p className="absolute right-0 bottom-0 z-[1000] rounded-tl-md bg-white/90 px-2 py-0.5 text-xs text-asphalt-3">
          &copy;{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline">
            OpenStreetMap contributors
          </a>
        </p>
      </section>
    </main>
  );
}

// Logged out: log in / create account. Logged in: go to the map.
async function HomeActions() {
  await io(); // Next.js 16: run this per request (the login check reads the clock)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <HangTag label="Permit active">
        <h2 className="text-3xl font-extrabold tracking-tight">You&apos;re in.</h2>
        <p className="mt-2 mb-7 text-asphalt-3">Find a place to park, or rent out your own.</p>
        <div className="flex flex-col gap-3">
          <Link href="/spots" className={button.primary}>
            Find a spot
          </Link>
          <Link href="/spots/new" className={button.outline}>
            List your spot
          </Link>
        </div>
      </HangTag>
    );
  }

  return (
    <HangTag label="Parking permit">
      <h2 className="text-3xl font-extrabold tracking-tight">Get a spot.</h2>
      <p className="mt-2 mb-7 text-asphalt-3">
        Log in to see the map, search open spots and claim one.
      </p>
      <div className="flex flex-col gap-3">
        <Link href="/login" className={button.primary}>
          Log in
        </Link>
        <Link href="/signup" className={button.outline}>
          Create account
        </Link>
      </div>
    </HangTag>
  );
}
