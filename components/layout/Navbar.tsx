import { io } from "next/cache";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AccountMenu from "./AccountMenu";

// Server component: looks up who is logged in, then draws the nav links.
export default async function Navbar() {
  await io(); // the login check reads the clock, so run it per request
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <nav>
      <Link href="/">NovaPark</Link> |{" "}
      <Link href="/spots">Find a spot</Link> |{" "}
      <Link href="/spots/new">List your spot</Link> |{" "}
      <Link href="/dashboard">Dashboard</Link> |{" "}
      <AccountMenu email={user?.email ?? null} />
    </nav>
  );
}
