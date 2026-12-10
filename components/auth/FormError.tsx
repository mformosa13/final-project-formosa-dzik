// Shows the ?error=... message that the server actions send back on failure.
// The URL is read at request time, so this must be wrapped in <Suspense>.
export default async function FormError({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { error } = await searchParams;

  if (typeof error !== "string") return null;

  return (
    <p
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-lg border-2 border-stop bg-stop/8 px-4 py-3 font-semibold text-stop"
    >
      <span
        aria-hidden="true"
        className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-stop text-sm font-extrabold text-white"
      >
        !
      </span>
      {error}
    </p>
  );
}
