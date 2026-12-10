// Shared Tailwind class strings, so buttons and inputs look the same everywhere.
// Use them on <button>, <Link> or <a>: className={button.primary}

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-bold " +
  "transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sign";

export const button = {
  // Painted-line yellow with a hard "curb" shadow
  primary: `${base} bg-paint text-asphalt shadow-[0_3px_0_var(--color-asphalt)] border-2 border-asphalt hover:bg-paint-dark`,
  dark: `${base} bg-asphalt text-curb border-2 border-asphalt hover:bg-asphalt-3`,
  outline: `${base} border-2 border-asphalt text-asphalt hover:bg-asphalt hover:text-curb`,
  danger: `${base} border-2 border-stop text-stop hover:bg-stop hover:text-white`,
  small: "px-3 py-1.5 text-sm",
};

export const input =
  "w-full rounded-lg border-2 border-asphalt-3/30 bg-white px-3.5 py-2.5 text-asphalt " +
  "placeholder:text-gravel focus:border-sign focus:outline-none focus:ring-4 focus:ring-sign/15";

export const label = "mb-1.5 block text-sm font-bold uppercase tracking-wide text-asphalt-3";

// White card with a dark border and offset shadow, like a sign panel
export const card =
  "rounded-2xl border-2 border-asphalt bg-white shadow-[0_6px_0_var(--color-asphalt)]";

// Small all-caps mono label, like stenciled text
export const eyebrow = "font-mono text-xs font-bold uppercase tracking-[0.2em]";
