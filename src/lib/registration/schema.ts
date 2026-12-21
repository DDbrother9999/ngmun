import { z } from "zod";
import COMMITTEES, { type Committee } from "@/StaffData/Committees";
import { REGISTRATION } from "@/config/registration";

export const GRADES = ["9", "10", "11", "12"] as const;
export const PRONOUNS = ["he/him", "she/her", "they/them", "Other"] as const;
export const PRONOUNS_OTHER = "Other";
export const PRONOUNS_OTHER_MAX = 40;
export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const DIETARY_OPTIONS = [
  "None",
  "Vegetarian",
  "Vegan",
  "Gluten-free",
  "Allergy or other",
] as const;
export const DIETARY_NEEDS_NOTES = "Allergy or other";
export const COMMITTEE_CHOICES = COMMITTEES.map((committee) => committee.code);

export function findCommittee(code: string) {
  return COMMITTEES.find((committee) => committee.code === code);
}

export function committeeLabel(committee: Committee) {
  return committee.type === "General Assembly"
    ? `${committee.committeeName}: ${committee.title}`
    : committee.title;
}

export function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { first: parts[0] ?? "", last: "" };
  return { first: parts.slice(0, -1).join(" "), last: parts[parts.length - 1] };
}

export function joinName(first?: string, last?: string) {
  return [first, last].map((part) => part?.trim()).filter(Boolean).join(" ");
}

export function pronounsLabel(pronouns?: string, other?: string) {
  return pronouns === PRONOUNS_OTHER ? other?.trim() || PRONOUNS_OTHER : pronouns ?? "";
}

export function withPronouns(name: string, pronouns?: string, other?: string) {
  const label = pronounsLabel(pronouns, other);
  return label ? `${name} (${label})` : name;
}

export function formatAddress(school: {
  schoolStreet: string;
  schoolCity: string;
  schoolState: string;
  schoolZip: string;
}) {
  const region = [school.schoolState.trim(), school.schoolZip.trim()].filter(Boolean).join(" ");
  return [school.schoolStreet.trim(), school.schoolCity.trim(), region].filter(Boolean).join(", ");
}

export function formatPhone(value: string) {
  const trimmed = value.trim();
  if (trimmed.startsWith("+") && !trimmed.startsWith("+1")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (national.length !== 10) return trimmed;
  return `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`;
}

const requiredText = (max: number) =>
  z.string().trim().min(1, "Required").max(max, "Too long");

const optionalChoice = (options: readonly string[], message: string) =>
  z.string().refine((value) => value === "" || options.includes(value), message);

const committeeChoice = optionalChoice(COMMITTEE_CHOICES, "Pick a committee");
const pronounChoice = optionalChoice(PRONOUNS, "Pick an option");
const pronounsOther = z.string().trim().max(PRONOUNS_OTHER_MAX, "Too long");

export const advisorSchema = z.object({
  advisorFirstName: requiredText(60),
  advisorLastName: requiredText(60),
  advisorPronouns: pronounChoice,
  advisorPronounsOther: pronounsOther,
  advisorPhone: z
    .string()
    .trim()
    .max(30, "Enter a valid phone number")
    .refine((value) => value.replace(/\D/g, "").length >= 10, "Enter a valid phone number")
    .transform(formatPhone),
});

export const schoolSchema = z.object({
  school: requiredText(120),
  schoolStreet: requiredText(120),
  schoolCity: requiredText(60),
  schoolState: requiredText(40),
  schoolZip: requiredText(12),
});

const delegateFields = z.object({
  firstName: z.string().trim().max(60, "Too long"),
  lastName: z.string().trim().max(60, "Too long"),
  pronouns: pronounChoice,
  pronounsOther,
  grade: optionalChoice(GRADES, "Pick a grade"),
  pref1: committeeChoice,
  pref2: committeeChoice,
  experience: optionalChoice(EXPERIENCE_LEVELS, "Pick a level"),
  dietary: z
    .string()
    .refine((value) => (DIETARY_OPTIONS as readonly string[]).includes(value), "Pick an option"),
  dietaryNotes: z.string().trim().max(200, "Too long"),
});

function checkDelegate(delegate: z.infer<typeof delegateFields>, ctx: z.RefinementCtx) {
  if (delegate.pref1 && delegate.pref1 === delegate.pref2) {
    ctx.addIssue({ code: "custom", path: ["pref2"], message: "Pick a different committee" });
  }
}

export const delegateSchema = delegateFields.superRefine(checkDelegate);

const delegateList = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item)
    .min(1, "Add at least one delegate")
    .max(REGISTRATION.maxDelegates, "Too many delegates");

export const delegatesSchema = z.object({ delegates: delegateList(delegateSchema) });

export const seatsSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .refine((value) => /^\d+$/.test(value), "Enter a whole number")
  .refine((value) => Number(value) >= 1, "Enter at least 1")
  .refine((value) => Number(value) <= REGISTRATION.maxDelegates, "Too many delegates");

export const delegatesStepSchema = delegatesSchema.extend({ seats: seatsSchema });

export const rosterSchema = z.object({
  regId: z.string().trim().min(1).max(40),
  version: z.string().trim().max(64),
  delegates: delegateList(
    delegateFields.extend({ id: z.string().trim().max(40) }).superRefine(checkDelegate)
  ),
});

export const registrationSchema = advisorSchema.merge(schoolSchema).merge(delegatesSchema);

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type DelegateInput = z.infer<typeof delegateSchema>;
export type RosterInput = z.infer<typeof rosterSchema>;
export type FieldErrors = Record<string, string>;

export function toFieldErrors(issues: z.ZodIssue[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
