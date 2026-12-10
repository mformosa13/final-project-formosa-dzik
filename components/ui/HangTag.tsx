import { eyebrow } from "./styles";

// A card shaped like a rear-view-mirror parking hang tag.
export default function HangTag({
  label,
  children,
}: {
  label: string; // stenciled text at the top, e.g. "Driver permit"
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full max-w-sm rounded-[2rem] border-2 border-asphalt bg-white px-7 pt-20 pb-8 shadow-[0_8px_0_var(--color-asphalt)] sm:px-9">
      {/* Yellow band and the slot that hooks over the mirror */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-14 rounded-t-[1.85rem] bg-paint" />
      <div
        aria-hidden="true"
        className="absolute top-4 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full border-2 border-asphalt bg-curb shadow-[inset_0_2px_4px_rgb(0_0_0/0.25)]"
      />
      <p className={`${eyebrow} mb-5 flex justify-between text-gravel`}>
        <span>{label}</span>
        <span>No. 0425</span>
      </p>
      {children}
    </div>
  );
}
