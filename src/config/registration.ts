interface RegistrationConfig {
  opensAt: string | null;
  reservationsCloseAt: string | null;
  changesCloseAt: string | null;
  feePerDelegate: number;
  maxDelegates: number;
  idPrefix: string;
}

// Dates are ISO strings with an offset, e.g. "2027-01-20T08:00:00-05:00".
// A date that doesn't match that format keeps registration closed.
// Leave opensAt null to keep registration in "opens soon" mode.
// REGISTRATION_OPENS_AT overrides it; to test locally, set it in .env.development.local.
export const REGISTRATION: RegistrationConfig = {
  opensAt: process.env.REGISTRATION_OPENS_AT || null,
  reservationsCloseAt: null,
  // After this, advisors can still see their delegates but have to email us to change them.
  changesCloseAt: null,
  feePerDelegate: 40,
  maxDelegates: 100,
  idPrefix: "NGMUNIX",
};

export type ReservationPhase = "upcoming" | "open" | "closed";

const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const reported = new Set<string>();

function toDate(name: keyof RegistrationConfig): Date | null | "invalid" {
  const value = REGISTRATION[name];
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value.trim());
  if (ISO_WITH_OFFSET.test(value.trim()) && !Number.isNaN(date.getTime())) return date;
  if (!reported.has(value)) {
    reported.add(value);
    console.error(
      `Registration ${name} "${value}" isn't a date like 2027-01-20T08:00:00-05:00. Treating registration as closed.`
    );
  }
  return "invalid";
}

const passed = (deadline: Date | null | "invalid", now: Date) =>
  deadline === "invalid" || (deadline !== null && now >= deadline);

export function reservationPhase(now = new Date()): ReservationPhase {
  const opens = toDate("opensAt");
  if (opens === null || opens === "invalid" || now < opens) return "upcoming";
  if (passed(toDate("reservationsCloseAt"), now)) return "closed";
  return "open";
}

export function changesOpen(now = new Date()) {
  return reservationPhase(now) !== "upcoming" && !passed(toDate("changesCloseAt"), now);
}

export function estimatedFee(seats: number) {
  return `$${(seats * REGISTRATION.feePerDelegate).toLocaleString("en-US")}`;
}

export function delegateCount(count: number) {
  return `${count} ${count === 1 ? "delegate" : "delegates"}`;
}

export function feeBreakdown(seats: number) {
  return `(${estimatedFee(1)} x ${delegateCount(seats)})`;
}
