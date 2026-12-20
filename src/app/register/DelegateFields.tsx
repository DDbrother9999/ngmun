"use client";

import { Field, fieldDescribedBy } from "@/components/ui/field";
import { REGISTRATION, delegateCount, estimatedFee } from "@/config/registration";
import {
  COMMITTEE_CHOICES,
  DIETARY_NEEDS_NOTES,
  DIETARY_OPTIONS,
  EXPERIENCE_LEVELS,
  GRADES,
  PRONOUNS,
  PRONOUNS_OTHER,
  PRONOUNS_OTHER_MAX,
  splitName,
  type FieldErrors,
} from "@/lib/registration/schema";
import COMMITTEES from "@/StaffData/Committees";
import { SelectInput, inputClass, secondaryButton } from "./ui";

export interface DelegateDraft {
  firstName: string;
  lastName: string;
  pronouns: string;
  pronounsOther: string;
  grade: string;
  pref1: string;
  pref2: string;
  experience: string;
  dietary: string;
  dietaryNotes: string;
}

const GENERAL_ASSEMBLY = COMMITTEES.filter((committee) => committee.type === "General Assembly");
const CRISIS = COMMITTEES.filter((committee) => committee.type === "Crisis");

export const emptyDelegate = (): DelegateDraft => ({
  firstName: "",
  lastName: "",
  pronouns: "",
  pronounsOther: "",
  grade: "",
  pref1: "",
  pref2: "",
  experience: "",
  dietary: "None",
  dietaryNotes: "",
});

type SavedDelegate = Partial<Record<keyof DelegateDraft | "name", unknown>>;

export const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

function pick(value: unknown, options: readonly string[]) {
  const wanted = text(value).trim().toLowerCase();
  return options.find((option) => option.toLowerCase() === wanted);
}

export function loadPronouns(value: unknown, other: unknown) {
  const saved = text(value).trim();
  const pronouns = pick(saved, PRONOUNS);
  return {
    pronouns: pronouns ?? (saved ? PRONOUNS_OTHER : ""),
    pronounsOther: text(other) || (pronouns ? "" : saved),
  };
}

export function toDelegateDraft(saved: SavedDelegate | null | undefined): DelegateDraft {
  const delegate = saved ?? {};
  const oldName =
    delegate.firstName === undefined && delegate.lastName === undefined
      ? splitName(text(delegate.name))
      : null;
  const dietary = pick(delegate.dietary, DIETARY_OPTIONS);
  const otherDietary = dietary ? "" : text(delegate.dietary).trim();
  return {
    firstName: oldName ? oldName.first : text(delegate.firstName),
    lastName: oldName ? oldName.last : text(delegate.lastName),
    ...loadPronouns(delegate.pronouns, delegate.pronounsOther),
    grade: pick(text(delegate.grade).replace(/\D/g, ""), GRADES) ?? "",
    pref1: pick(delegate.pref1, COMMITTEE_CHOICES) ?? "",
    pref2: pick(delegate.pref2, COMMITTEE_CHOICES) ?? "",
    experience: pick(delegate.experience, EXPERIENCE_LEVELS) ?? "",
    dietary: dietary ?? (otherDietary ? DIETARY_NEEDS_NOTES : "None"),
    dietaryNotes: text(delegate.dietaryNotes) || otherDietary,
  };
}

export const isBlank = (delegate: DelegateDraft) =>
  !delegate.firstName.trim() &&
  !delegate.lastName.trim() &&
  !delegate.pronouns &&
  !delegate.grade &&
  !delegate.pref1 &&
  !delegate.pref2 &&
  !delegate.experience &&
  delegate.dietary === "None" &&
  !delegate.dietaryNotes.trim();

export function delegateErrorKeys(index: number, key: keyof DelegateDraft) {
  const prefix = `delegates.${index}.`;
  if (key === "pref1" || key === "pref2") return [`${prefix}pref1`, `${prefix}pref2`];
  if (key === "dietary") return [`${prefix}dietary`, `${prefix}dietaryNotes`];
  if (key === "pronouns") return [`${prefix}pronouns`, `${prefix}pronounsOther`];
  return [prefix + key];
}

export function shiftDelegateErrors(errors: FieldErrors, removed: number): FieldErrors {
  const next: FieldErrors = {};
  for (const [key, message] of Object.entries(errors)) {
    const match = key.match(/^delegates\.(\d+)\.(.+)$/);
    if (!match) {
      next[key] = message;
      continue;
    }
    const index = Number(match[1]);
    if (index === removed) continue;
    next[index > removed ? `delegates.${index - 1}.${match[2]}` : key] = message;
  }
  return next;
}

type FieldControl = React.AriaAttributes & { id: string; name: string };

export function PronounsField({
  control,
  otherControl,
  otherLabel,
  value,
  other,
  error,
  className,
  onChange,
  onOtherChange,
}: {
  control: FieldControl;
  otherControl: FieldControl;
  otherLabel: string;
  value: string;
  other: string;
  error?: string;
  className?: string;
  onChange: (value: string) => void;
  onOtherChange: (value: string) => void;
}) {
  return (
    <Field id={control.id} label="Pronouns" error={error} className={className}>
      <SelectInput {...control} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Select</option>
        {PRONOUNS.map((pronoun) => (
          <option key={pronoun} value={pronoun}>
            {pronoun}
          </option>
        ))}
      </SelectInput>
      {value === PRONOUNS_OTHER && (
        <input
          {...otherControl}
          aria-label={otherLabel}
          className={inputClass}
          maxLength={PRONOUNS_OTHER_MAX}
          placeholder="they/them"
          value={other}
          onChange={(event) => onOtherChange(event.target.value)}
        />
      )}
    </Field>
  );
}

export default function DelegateFields({
  delegates,
  errors,
  idPrefix = "",
  onChange,
  onAdd,
  onRemove,
}: {
  delegates: DelegateDraft[];
  errors: FieldErrors;
  idPrefix?: string;
  onChange: (index: number, key: keyof DelegateDraft, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}) {
  const fieldId = (key: string) => idPrefix + key.replace(/\./g, "-");
  const control = (key: string) => ({
    id: fieldId(key),
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": fieldDescribedBy(fieldId(key), errors[key]),
  });
  const errorId = `${idPrefix}delegates-error`;

  return (
    <>
      {delegates.length > 0 && (
        <ol className="divide-y divide-gray-200 border-y border-gray-200">
          {delegates.map((delegate, index) => {
            const key = (field: keyof DelegateDraft) => `delegates.${index}.${field}`;
            return (
              <li key={index} className="relative py-6">
                <fieldset>
                  <legend
                    id={fieldId(`delegates.${index}`)}
                    tabIndex={-1}
                    className="text-sm font-bold text-black outline-none"
                  >
                    Delegate {index + 1}
                  </legend>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-6">
                    <Field
                      id={fieldId(key("firstName"))}
                      label="First name"
                      error={errors[key("firstName")]}
                      className="md:col-span-3"
                    >
                      <input
                        {...control(key("firstName"))}
                        className={inputClass}
                        autoComplete="off"
                        placeholder="John"
                        value={delegate.firstName}
                        onChange={(event) => onChange(index, "firstName", event.target.value)}
                      />
                    </Field>
                    <Field
                      id={fieldId(key("lastName"))}
                      label="Last name"
                      error={errors[key("lastName")]}
                      className="md:col-span-3"
                    >
                      <input
                        {...control(key("lastName"))}
                        className={inputClass}
                        autoComplete="off"
                        placeholder="Smith"
                        value={delegate.lastName}
                        onChange={(event) => onChange(index, "lastName", event.target.value)}
                      />
                    </Field>
                    <PronounsField
                      control={control(key("pronouns"))}
                      otherControl={control(key("pronounsOther"))}
                      otherLabel={`Delegate ${index + 1} pronouns`}
                      value={delegate.pronouns}
                      other={delegate.pronounsOther}
                      error={errors[key("pronouns")] ?? errors[key("pronounsOther")]}
                      className="md:col-span-2"
                      onChange={(value) => onChange(index, "pronouns", value)}
                      onOtherChange={(value) => onChange(index, "pronounsOther", value)}
                    />
                    <Field
                      id={fieldId(key("grade"))}
                      label="Grade"
                      error={errors[key("grade")]}
                      className="md:col-span-2"
                    >
                      <SelectInput
                        {...control(key("grade"))}
                        value={delegate.grade}
                        onChange={(event) => onChange(index, "grade", event.target.value)}
                      >
                        <option value="">Select</option>
                        {GRADES.map((grade) => (
                          <option key={grade} value={grade}>
                            {grade}th
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    <Field
                      id={fieldId(key("experience"))}
                      label="MUN experience"
                      error={errors[key("experience")]}
                      className="md:col-span-2"
                    >
                      <SelectInput
                        {...control(key("experience"))}
                        value={delegate.experience}
                        onChange={(event) => onChange(index, "experience", event.target.value)}
                      >
                        <option value="">Select</option>
                        {EXPERIENCE_LEVELS.map((level) => (
                          <option key={level} value={level}>
                            {level}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    {(["pref1", "pref2"] as const).map((pref) => (
                      <Field
                        key={pref}
                        id={fieldId(key(pref))}
                        label={pref === "pref1" ? "1st choice" : "2nd choice"}
                        error={errors[key(pref)]}
                        className="md:col-span-3"
                      >
                        <SelectInput
                          {...control(key(pref))}
                          value={delegate[pref]}
                          onChange={(event) => onChange(index, pref, event.target.value)}
                        >
                          <option value="">No preference</option>
                          <optgroup label="General Assembly">
                            {GENERAL_ASSEMBLY.map((committee) => (
                              <option key={committee.id} value={committee.committeeName}>
                                {committee.committeeName}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Crisis">
                            {CRISIS.map((committee) => (
                              <option key={committee.id} value={committee.committeeName}>
                                {committee.committeeName}
                              </option>
                            ))}
                          </optgroup>
                        </SelectInput>
                      </Field>
                    ))}
                    <Field
                      id={fieldId(key("dietary"))}
                      label="Dietary needs"
                      error={errors[key("dietary")]}
                      className="md:col-span-3"
                    >
                      <SelectInput
                        {...control(key("dietary"))}
                        value={delegate.dietary}
                        onChange={(event) => onChange(index, "dietary", event.target.value)}
                      >
                        {DIETARY_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    {delegate.dietary === DIETARY_NEEDS_NOTES && (
                      <Field
                        id={fieldId(key("dietaryNotes"))}
                        label="Details"
                        error={errors[key("dietaryNotes")]}
                        className="md:col-span-3"
                      >
                        <input
                          {...control(key("dietaryNotes"))}
                          className={inputClass}
                          placeholder="Peanut allergy"
                          value={delegate.dietaryNotes}
                          onChange={(event) => onChange(index, "dietaryNotes", event.target.value)}
                        />
                      </Field>
                    )}
                  </div>
                </fieldset>
                {delegates.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    aria-label={`Remove delegate ${index + 1}`}
                    className="absolute right-0 top-6 text-sm text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          id={`${idPrefix}add-delegate`}
          onClick={onAdd}
          disabled={delegates.length >= REGISTRATION.maxDelegates}
          aria-describedby={errors.delegates ? errorId : undefined}
          className={secondaryButton}
        >
          Add delegate
        </button>
        {delegates.length > 0 && (
          <p className="text-sm text-gray-600">
            {delegateCount(delegates.length)} · {estimatedFee(delegates.length)}, paid at the conference
          </p>
        )}
      </div>
      {errors.delegates && (
        <p id={errorId} className="text-sm text-red-600">
          {errors.delegates}
        </p>
      )}
    </>
  );
}
