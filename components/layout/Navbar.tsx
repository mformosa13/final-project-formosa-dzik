import { io } from "next/cache";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ParkingSign from "@/components/ui/ParkingSign";
import AccountMenu from "./AccountMenu";

const links = [
  { href: "/spots", label: "Find a spot" },
  { href: "/spots/new", label: "List your spot" },
  { href: "/claims", label: "My claims" },
  { href: "/dashboard", label: "Dashboard" },
];

// Server component: looks up who is logged in, then draws the nav bar.
export default async function Navbar() {
  await io(); // Next.js 16: run this per request (the login check reads the clock)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <NavbarShell>
      <AccountMenu email={user?.email ?? null} />
    </NavbarShell>
  );
}

// The bar itself. Also shown on its own while the login check loads.
export function NavbarShell({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-[1100] bg-asphalt text-curb">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-6">
        <Link href="/" className="mr-auto flex items-center gap-2.5">
          <ParkingSign />
          <span className="text-xl font-extrabold tracking-tight">
            Nova<span className="text-paint">Park</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 sm:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-semibold text-curb/80 transition hover:bg-asphalt-3 hover:text-paint"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {children ?? <span className="h-9 w-24" />}
      </nav>
      {/* Dashed lane line under the bar */}
      <div aria-hidden="true" className="lane-line h-1 opacity-90" />
    </header>
  );
}
