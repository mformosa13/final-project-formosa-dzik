import Link from "next/link";
import { Suspense } from "react";
import { signup } from "../actions";
import FormError from "@/components/auth/FormError";
import HangTag from "@/components/ui/HangTag";
import { button, input, label } from "@/components/ui/styles";

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <HangTag label="New permit">
      <h1 className="text-3xl font-extrabold tracking-tight">Create account</h1>
      <p className="mt-1 mb-6 text-asphalt-3">Sign up with your email to find or list a spot.</p>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      {/* The signup server action reads the "email" and "password" fields */}
      <form action={signup} className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={input} />
        </div>
        <div>
          <label htmlFor="password" className={label}>
            Password (6+ characters)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className={input}
          />
        </div>
        <button type="submit" className={`${button.primary} mt-2`}>
          Create account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-asphalt-3">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-sign underline-offset-2 hover:underline">
          Log in
        </Link>
      </p>
    </HangTag>
  );
}
