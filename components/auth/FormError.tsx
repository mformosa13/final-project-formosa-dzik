// Shows the ?error=... message that the server actions send back on failure.
// The URL is read at request time, so this must be wrapped in <Suspense>.
export default async function FormError({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { error } = await searchParams;

  if (typeof error !== "string") return null;

  return <p role="alert">Error: {error}</p>;
}
