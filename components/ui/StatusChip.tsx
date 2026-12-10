// A small colored label, e.g. "Now", "Paid", "Paused".
const tones = {
  go: "bg-go/12 text-go border-go/40",
  stop: "bg-stop/10 text-stop border-stop/40",
  paint: "bg-paint/25 text-asphalt border-paint-dark/60",
  sign: "bg-sign/10 text-sign border-sign/40",
  gray: "bg-asphalt/5 text-asphalt-3 border-asphalt/20",
};

export default function StatusChip({
  tone,
  children,
}: {
  tone: keyof typeof tones;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
