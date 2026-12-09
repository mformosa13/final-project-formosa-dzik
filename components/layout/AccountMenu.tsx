"use client";

import { useState } from "react";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";

type AccountMenuProps = {
  email: string | null; // null means nobody is logged in
};

export default function AccountMenu({ email }: AccountMenuProps) {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen(!open)}>
        Account
      </button>

      {open && (
        <div className="absolute right-0 z-10 border bg-white p-2">
          {email ? (
            <ul>
              <li>Signed in as {email}</li>
              <li>
                <Link href="/dashboard" onClick={closeMenu}>
                  Dashboard
                </Link>
              </li>
              <li>
                <form action={logout}>
                  <button type="submit">Log out</button>
                </form>
              </li>
            </ul>
          ) : (
            <ul>
              <li>
                <Link href="/login" onClick={closeMenu}>
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/signup" onClick={closeMenu}>
                  Create account
                </Link>
              </li>
            </ul>
          )}
        </div>
      )}
    </span>
  );
}
