import { z } from "zod";
import COMMITTEES from "@/StaffData/Committees";
import { REGISTRATION } from "@/config/registration";

export const GRADES = ["9", "10", "11", "12"] as const;
export const DIETARY_OPTIONS = [
  "None",
  "Vegetarian",
  "Vegan",
  "Gluten-free",
  "Allergy or other",
] as const;
export const DIETARY_NEEDS_NOTES = "Allergy or other";
export const COMMITTEE_CHOICES = COMMITTEES.map((committee) => committee.committeeName);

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

const committeeChoice = z
  .string()
  .refine((value) => value === "" || COMMITTEE_CHOICES.includes(value), "Pick a committee");

export const advisorSchema = z.object({
  advisorName: requiredText(100),
  advisorPhone: z
    .string()
    .trim()
    .max(30, "Enter a valid phone number")
    .refine((value) => value.replace(/\D/g, "").length >= 10, "Enter a valid phone number")
    .transform(formatPhone),
});

export const schoolSchema = z.object({
  school: requiredText(120),
  schoolLocation: requiredText(80),
});

export const schoolStepSchema = schoolSchema.extend({
  seats: z
    .string()
    .trim()
    .min(1, "Required")
    .refine((value) => /^\d+$/.test(value), "Enter a whole number")
    .refine((value) => Number(value) >= 1, "Enter at least 1")
    .refine((value) => Number(value) <= REGISTRATION.maxDelegates, "Too many delegates"),
});

const delegateFields = z.object({
  name: z.string().trim().max(100, "Too long"),
  grade: z
    .string()
    .refine((value) => value === "" || (GRADES as readonly string[]).includes(value), "Pick a grade"),
  pref1: committeeChoice,
  pref2: committeeChoice,
  dietary: z
    .string()
    .refine((value) => (DIETARY_OPTIONS as readonly string[]).includes(value), "Pick an option"),
  dietaryNotes: z.string().trim().max(200, "Too long"),
});

function checkDelegate(delegate: z.infer<typeof delegateFields>, ctx: z.RefinementCtx) {
  if (delegate.pref1 && delegate.pref1 === delegate.pref2) {
    ctx.addIssue({ code: "custom", path: ["pref2"], message: "Pick a different committee" });
  }
  if (delegate.dietary === DIETARY_NEEDS_NOTES && !delegate.dietaryNotes) {
    ctx.addIssue({ code: "custom", path: ["dietaryNotes"], message: "Tell us what to avoid" });
  }
}

export const delegateSchema = delegateFields.superRefine(checkDelegate);

const delegateList = <T extends z.ZodTypeAny>(item: T) =>
  z
    .array(item)
    .min(1, "Add at least one delegate")
    .max(REGISTRATION.maxDelegates, "Too many delegates");

export const delegatesSchema = z.object({ delegates: delegateList(delegateSchema) });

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
