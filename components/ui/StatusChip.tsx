// A small colored label, like "Now", "Paid" or "Paused".
// color can be "green", "yellow", "blue", "red" or "gray".
export default function StatusChip({ color, text }: { color: string; text: string }) {
  let colorClasses = "bg-asphalt/5 text-asphalt-3 border-asphalt/20"; // gray

  if (color === "green") {
    colorClasses = "bg-go/10 text-go border-go/40";
  } else if (color === "yellow") {
    colorClasses = "bg-paint/25 text-asphalt border-paint-dark/60";
  } else if (color === "blue") {
    colorClasses = "bg-sign/10 text-sign border-sign/40";
  } else if (color === "red") {
    colorClasses = "bg-stop/10 text-stop border-stop/40";
  }

  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider ${colorClasses}`}
    >
      {text}
    </span>
  );
}
