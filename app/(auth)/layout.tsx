// Shared background for the log in and sign up pages: an asphalt lot with stall lines.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="asphalt-grain relative flex min-h-[calc(100svh-4.25rem)] items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="stall-lines absolute inset-x-0 top-0 h-40 opacity-60" />
      <div aria-hidden="true" className="stall-lines absolute inset-x-0 bottom-0 h-40 opacity-60" />
      <div className="relative w-full max-w-sm">{children}</div>
    </main>
  );
}
