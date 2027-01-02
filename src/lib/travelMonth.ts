/** Month names offered by the "Preferred travel month" select on ad pages. */
export const TRAVEL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** How far ahead to place the date when the visitor leaves the month open. */
const NO_MONTH_DAYS_AHEAD = 60;

/** YYYY-MM-DD from the visitor's own calendar day, without a UTC shift. */
function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Turns a travel month into the date the shared enquiry endpoint asks for.
 * The endpoint rejects dates that have passed, so the result never does:
 *  - a later month gives its 15th, this year or next
 *  - the current month gives the 15th until that day arrives, then the last
 *    day of the month
 *  - no month gives a date about two months ahead
 *
 * The date is a placeholder for the team, not a date the traveller gave.
 */
export function travelDateForMonth(month: string, now: Date = new Date()): string {
  const monthIndex = TRAVEL_MONTHS.findIndex((name) => name === month);

  if (monthIndex === -1) {
    return toISODate(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + NO_MONTH_DAYS_AHEAD),
    );
  }

  const isCurrentMonth = monthIndex === now.getMonth();
  if (isCurrentMonth && now.getDate() >= 15) {
    return toISODate(new Date(now.getFullYear(), monthIndex + 1, 0));
  }

  const year = monthIndex < now.getMonth() ? now.getFullYear() + 1 : now.getFullYear();
  return toISODate(new Date(year, monthIndex, 15));
}
