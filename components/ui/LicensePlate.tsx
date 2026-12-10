// Shows a license plate number styled like a small plate.
export default function LicensePlate({ plate }: { plate: string }) {
  return (
    <span className="inline-flex flex-col items-center rounded-md border-2 border-asphalt bg-white px-2.5 pt-0.5 pb-1 shadow-[inset_0_0_0_2px_white,inset_0_0_0_3px_var(--color-sign)]">
      <span className="text-[8px] font-bold uppercase leading-none tracking-[0.25em] text-sign">
        NovaPark
      </span>
      <span className="font-mono text-base font-bold leading-tight tracking-widest text-asphalt">
        {plate}
      </span>
    </span>
  );
}
