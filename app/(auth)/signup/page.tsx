import Link from "next/link";
import { Suspense } from "react";
import { signup } from "../actions";
import FormError from "@/components/auth/FormError";

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <main>
      <h1>Create account</h1>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      {/* The signup server action reads the "email" and "password" fields */}
      <form action={signup}>
        <p>
          <label htmlFor="email">Email</label>
          <br />
          <input id="email" name="email" type="email" required autoComplete="email" />
        </p>
        <p>
          <label htmlFor="password">Password (at least 6 characters)</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </p>
        <button type="submit">Create account</button>
      </form>

      <p>
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </main>
  );
}
