import { Suspense } from "react";
import FormError from "@/components/auth/FormError";
import NewSpotForm from "@/components/spots/NewSpotForm";

export default function NewListingPage({ searchParams }: PageProps<"/spots/new">) {
  return (
    <main>
      <h1>List your spot</h1>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <NewSpotForm />
    </main>
  );
}
