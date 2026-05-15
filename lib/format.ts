// Convert a UTC ISO timestamp to IST display string
export function toIST(iso: string): Date {
  return new Date(iso);
}

export function formatDayHeading(date: Date): string {
  // "Friday, May 15, 2026" — IST
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatBatchTime(date: Date): string {
  // "11:30 PM" — IST
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatPostTime(date: Date): string {
  // "11:18 PM"
  return formatBatchTime(date);
}

export function formatRelative(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.round(diffMs / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDayHeading(date);
}

export function dayKey(iso: string): string {
  // YYYY-MM-DD in IST — used for grouping
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  const day = parts.find((p) => p.type === "day")!.value;
  return `${y}-${m}-${day}`;
}

export function formatBudget(min: number | null, max: number | null, text: string | null): string | null {
  if (text) return text;
  if (!min && !max) return null;
  const fmt = (n: number) => {
    if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(2).replace(/\.?0+$/, "")}Cr`;
    if (n >= 100_000) return `${(n / 100_000).toFixed(2).replace(/\.?0+$/, "")}L`;
    return n.toLocaleString();
  };
  if (min && max && min !== max) return `${fmt(min)}–${fmt(max)}`;
  return fmt(min ?? max!);
}
