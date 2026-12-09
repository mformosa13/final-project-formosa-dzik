import Link from "next/link";
import { Suspense } from "react";
import { login } from "../actions";
import FormError from "@/components/auth/FormError";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main>
      <h1>Log in</h1>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      {/* The login server action reads the "email" and "password" fields */}
      <form action={login}>
        <p>
          <label htmlFor="email">Email</label>
          <br />
          <input id="email" name="email" type="email" required autoComplete="email" />
        </p>
        <p>
          <label htmlFor="password">Password</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </p>
        <button type="submit">Log in</button>
      </form>

      <p>
        Don&apos;t have an account? <Link href="/signup">Create one</Link>
      </p>
    </main>
  );
}
