/**
 * The admin form shows "Next day (+1)" and "1 stop"; the table stores 1.
 * Both lists are indexed by the stored number.
 */
export const ARRIVAL_DAYS = ["Same day", "Next day (+1)", "Two days later (+2)"] as const;
export const STOP_OPTIONS = ["Non-stop", "1 stop", "2 stops", "3 stops"] as const;

function indexOfLabel(labels: readonly string[], value: FormDataEntryValue | null): number {
  return Math.max(labels.indexOf(String(value ?? "")), 0);
}

export function labelsToNumbers(formData: FormData): { arriveDayOffset: number; stops: number } {
  return {
    arriveDayOffset: indexOfLabel(ARRIVAL_DAYS, formData.get("arrive_day_offset_label")),
    stops: indexOfLabel(STOP_OPTIONS, formData.get("stops_label")),
  };
}
