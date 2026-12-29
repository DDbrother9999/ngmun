// Flip these to bring the full site back online for NGMUN IX.
export const FEATURES = {
  SAVE_THE_DATE: true,
  SHOW_EVENT_INFO: true,
  SHOW_EVENT_INFO_CARD: true,
  SHOW_COMMITTEES: true,
  SHOW_STAFF: true,
  SHOW_SECRETARIAT_LETTER: true,
  EMAIL_SIGNUP: true,
} as const;

export const CONFERENCE = {
  name: "NGMUN IX",
  sessionLabel: "THE NINTH SESSION",
  date: "Sunday, May 2, 2027",
  shortDate: "May 2, 2027",
  dateOrdinal: "May 2nd, 2027",
  address: "10 Campus Drive, Dedham, MA 02026",
  email: "ngmun@nobles.edu",
} as const;

// APPS_SCRIPT_URL from .env. Without it, signup falls back to a mailto: link.
export const EMAIL_SIGNUP_ENDPOINT = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || "";

export const EMAIL_SIGNUP_FORM_TYPE = "email_signup";
