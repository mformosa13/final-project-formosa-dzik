// Small helpers shared by the pages.

// 8.5 -> "$8.50"
export function money(amount: number | string) {
  return "$" + Number(amount).toFixed(2);
}

// Today's date as "YYYY-MM-DD" in Villanova's time zone (same rule the claim action uses)
export function todayInEastern() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

// "2026-12-09" -> "Dec 9"
export function shortDate(isoDate: string) {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

// A spot's name for display: its description, or a fallback
export function spotName(description: string | null) {
  return description || "Parking spot";
}

// Turns a Venmo handle into a link to that person's Venmo profile
export function venmoLink(handle: string) {
  return "https://venmo.com/u/" + encodeURIComponent(handle);
}
