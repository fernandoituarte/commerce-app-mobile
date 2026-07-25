import type { OpeningHours, OpeningHoursWindow } from "../types";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function finalizeHM(hRaw: string, mRaw: string): string | null {
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Accepts shorthand the user is likely to type — "18", "930", "0930",
// "18:5" — and turns it into a proper "HH:mm", so a slightly-incomplete
// entry never silently fails validation and drops the whole day.
export function normalizeTime(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  if (/^\d{1,2}:\d{1,2}$/.test(cleaned)) {
    const [h, m] = cleaned.split(":");
    return finalizeHM(h, m);
  }
  if (/^\d{1,2}$/.test(cleaned)) {
    return finalizeHM(cleaned, "0");
  }
  if (/^\d{3,4}$/.test(cleaned)) {
    const m = cleaned.slice(-2);
    const h = cleaned.slice(0, -2);
    return finalizeHM(h, m);
  }
  return null;
}

export function isValidTime(raw: string): boolean {
  const normalized = normalizeTime(raw);
  return normalized !== null && TIME_PATTERN.test(normalized);
}

export interface OpeningHoursValidationResult {
  value: OpeningHours | null;
  /** Day keys whose windows failed to normalize — the caller should block save and let the user fix these instead of silently dropping the day. */
  invalidDays: string[];
}

// Normalizes every window's times and drops only days the user explicitly
// closed (empty windows array). Days with unparsable times are reported in
// invalidDays instead of being dropped, so a save is never allowed to
// silently delete a day's hours because of a malformed time.
export function buildOpeningHoursPayload(
  hours: OpeningHours | null,
): OpeningHoursValidationResult {
  if (!hours) return { value: null, invalidDays: [] };

  const cleaned: OpeningHours = {};
  const invalidDays: string[] = [];

  (Object.keys(hours) as (keyof OpeningHours)[]).forEach((day) => {
    const windows = hours[day] ?? [];
    if (windows.length === 0) return; // explicitly closed that day

    const normalized: OpeningHoursWindow[] = [];
    let dayHasError = false;

    windows.forEach((w) => {
      const open = normalizeTime(w.open);
      const close = normalizeTime(w.close);
      if (!open || !close) {
        dayHasError = true;
        return;
      }
      normalized.push({ open, close });
    });

    if (dayHasError) {
      invalidDays.push(day);
    } else {
      cleaned[day] = normalized;
    }
  });

  if (invalidDays.length > 0) return { value: null, invalidDays };

  return { value: Object.keys(cleaned).length > 0 ? cleaned : null, invalidDays: [] };
}
