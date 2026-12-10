"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

type AccountMenuProps = {
  email: string | null; // null means nobody is logged in
};

const item =
  "block w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-asphalt hover:bg-curb-2";

export default function AccountMenu({ email }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the menu when clicking anywhere outside it
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border-2 border-curb/25 px-3 py-1.5 text-sm font-bold transition hover:border-paint hover:text-paint"
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${email ? "bg-go" : "bg-gravel"}`}
        />
        Account
        <span aria-hidden="true" className={`text-xs transition ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border-2 border-asphalt bg-white p-2 text-asphalt shadow-[0_5px_0_var(--color-asphalt)]">
          {email ? (
            <>
              <p className="border-b border-curb-2 px-3 pt-1 pb-2.5 text-xs text-gravel">
                Signed in as
                <span className="block truncate text-sm font-bold text-asphalt">{email}</span>
              </p>
              {/* Page links, repeated here for small screens where the bar hides them */}
              <Link href="/spots" onClick={closeMenu} className={`${item} sm:hidden`}>
                Find a spot
              </Link>
              <Link href="/spots/new" onClick={closeMenu} className={`${item} sm:hidden`}>
                List your spot
              </Link>
              <Link href="/dashboard" onClick={closeMenu} className={item}>
                Dashboard
              </Link>
              <form action={logout}>
                <button type="submit" className={`${item} text-stop`}>
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" onClick={closeMenu} className={item}>
                Log in
              </Link>
              <Link href="/signup" onClick={closeMenu} className={item}>
                Create account
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
