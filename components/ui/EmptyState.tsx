// Dashed box shown when a list is empty, with a button below the message.
export default function EmptyState({
  message,
  children,
}: {
  message: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-asphalt/40 px-6 py-10 text-center">
      <p className="font-bold text-asphalt-3">{message}</p>
      {children}
    </div>
  );
}
