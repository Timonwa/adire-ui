/** A `YYYY-MM-DD` day as readers see it, such as "January 12, 2027", read in UTC so it never shifts a day. */
export function formatDay(day: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}
