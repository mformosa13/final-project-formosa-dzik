import { Suspense } from "react";
import FormError from "@/components/auth/FormError";
import NewSpotForm from "@/components/spots/NewSpotForm";
import { eyebrow } from "@/components/ui/styles";

export default function NewListingPage({ searchParams }: PageProps<"/spots/new">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6">
        <p className={`${eyebrow} text-sign`}>For residents and businesses</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">
          List your spot
        </h1>
        <p className="mt-2 max-w-2xl text-asphalt-3">
          Turn a spare driveway or lot space into a little income from Villanova students.
        </p>
      </header>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <NewSpotForm />
    </main>
  );
}
