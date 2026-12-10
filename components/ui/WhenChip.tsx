import StatusChip from "./StatusChip";

// Shows "Past", "Now" or "Upcoming" for a claim, based on today's date.
// Dates are "YYYY-MM-DD" strings, so they can be compared directly.
export default function WhenChip({
  startDate,
  endDate,
  today,
}: {
  startDate: string;
  endDate: string;
  today: string;
}) {
  if (endDate < today) {
    return <StatusChip color="gray" text="Past" />;
  }
  if (startDate > today) {
    return <StatusChip color="blue" text="Upcoming" />;
  }
  return <StatusChip color="green" text="Now" />;
}
