import { parseDate } from "./schedule";
export function shortDate(s: string | null | undefined): string {
  if (!s) return "—";
  return parseDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
export function longDate(s: string | null | undefined): string {
  if (!s) return "—";
  return parseDate(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
