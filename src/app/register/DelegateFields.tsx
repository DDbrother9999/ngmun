"use client";

import { Field, fieldDescribedBy } from "@/components/ui/field";
import { REGISTRATION, estimatedFee } from "@/config/registration";
import {
  DIETARY_NEEDS_NOTES,
  DIETARY_OPTIONS,
  GRADES,
  type FieldErrors,
} from "@/lib/registration/schema";
import COMMITTEES from "@/StaffData/Committees";
import { SelectInput, inputClass, secondaryButton } from "./ui";

export interface DelegateDraft {
  name: string;
  grade: string;
  pref1: string;
  pref2: string;
  dietary: string;
  dietaryNotes: string;
}

const GENERAL_ASSEMBLY = COMMITTEES.filter((committee) => committee.type === "General Assembly");
const CRISIS = COMMITTEES.filter((committee) => committee.type === "Crisis");

export const emptyDelegate = (): DelegateDraft => ({
  name: "",
  grade: "",
  pref1: "",
  pref2: "",
  dietary: "None",
  dietaryNotes: "",
});

export const isBlank = (delegate: DelegateDraft) =>
  !delegate.name.trim() &&
  !delegate.grade &&
  !delegate.pref1 &&
  !delegate.pref2 &&
  delegate.dietary === "None" &&
  !delegate.dietaryNotes.trim();

export function delegateErrorKeys(index: number, key: keyof DelegateDraft) {
  const prefix = `delegates.${index}.`;
  if (key === "pref1" || key === "pref2") return [`${prefix}pref1`, `${prefix}pref2`];
  if (key === "dietary") return [`${prefix}dietary`, `${prefix}dietaryNotes`];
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

export function delegateCount(count: number) {
  return `${count} ${count === 1 ? "delegate" : "delegates"}`;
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
      <ol className="divide-y divide-gray-200 border-y border-gray-200">
        {delegates.map((delegate, index) => {
          const key = (field: keyof DelegateDraft) => `delegates.${index}.${field}`;
          return (
            <li key={index} className="relative py-6">
              <fieldset>
                <legend className="text-sm font-bold text-black">Delegate {index + 1}</legend>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-6">
                  <Field
                    id={fieldId(key("name"))}
                    label="Name"
                    error={errors[key("name")]}
                    className="md:col-span-4"
                  >
                    <input
                      {...control(key("name"))}
                      className={inputClass}
                      autoComplete="off"
                      value={delegate.name}
                      onChange={(event) => onChange(index, "name", event.target.value)}
                    />
                  </Field>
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
                      <option value="">Not sure yet</option>
                      {GRADES.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade}th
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
        <p className="text-sm text-gray-600">
          {delegateCount(delegates.length)} · {estimatedFee(delegates.length)}, paid at the conference
        </p>
      </div>
      {errors.delegates && (
        <p id={errorId} className="text-sm text-red-600">
          {errors.delegates}
        </p>
      )}
    </>
  );
}
