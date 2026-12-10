"use client";

import { useState } from "react";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

const itemStyle =
  "block w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-asphalt hover:bg-curb-2";

// The "Account" button in the navbar. Clicking it opens a small menu.
// email is null when nobody is logged in.
export default function AccountMenu({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);

  function toggleMenu() {
    setOpen(!open);
  }

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border-2 border-curb/25 px-3 py-1.5 text-sm font-bold transition hover:border-paint hover:text-paint"
      >
        <span className={`h-2 w-2 rounded-full ${email ? "bg-go" : "bg-gravel"}`} />
        Account ▾
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border-2 border-asphalt bg-white p-2 text-asphalt shadow-[0_5px_0_var(--color-asphalt)]">
          {email ? (
            <LoggedInMenu email={email} closeMenu={closeMenu} />
          ) : (
            <LoggedOutMenu closeMenu={closeMenu} />
          )}
        </div>
      )}
    </div>
  );
}

function LoggedInMenu({ email, closeMenu }: { email: string; closeMenu: () => void }) {
  return (
    <>
      <p className="border-b border-curb-2 px-3 pt-1 pb-2.5 text-xs text-gravel">
        Signed in as
        <span className="block truncate text-sm font-bold text-asphalt">{email}</span>
      </p>
      {/* Page links, repeated here for phones where the navbar hides them */}
      <Link href="/spots" onClick={closeMenu} className={`${itemStyle} sm:hidden`}>
        Find a spot
      </Link>
      <Link href="/spots/new" onClick={closeMenu} className={`${itemStyle} sm:hidden`}>
        List your spot
      </Link>
      <Link href="/claims" onClick={closeMenu} className={itemStyle}>
        My claims
      </Link>
      <Link href="/dashboard" onClick={closeMenu} className={itemStyle}>
        Dashboard
      </Link>
      <form action={logout}>
        <button type="submit" className={`${itemStyle} text-stop`}>
          Log out
        </button>
      </form>
    </>
  );
}

function LoggedOutMenu({ closeMenu }: { closeMenu: () => void }) {
  return (
    <>
      <Link href="/login" onClick={closeMenu} className={itemStyle}>
        Log in
      </Link>
      <Link href="/signup" onClick={closeMenu} className={itemStyle}>
        Create account
      </Link>
    </>
  );
}
