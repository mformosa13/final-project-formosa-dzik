// The blue "P" parking sign used as NovaPark's logo mark.
export default function ParkingSign({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-7 w-7 text-lg rounded-md border-2",
    md: "h-9 w-9 text-2xl rounded-lg border-[3px]",
    lg: "h-16 w-16 text-5xl rounded-xl border-4",
  };
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center border-white bg-sign font-extrabold leading-none text-white shadow-md ${sizes[size]}`}
    >
      <span className="translate-y-[0.06em]">P</span>
    </span>
  );
}
