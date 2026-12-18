"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ZodTypeAny } from "zod";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { CONFERENCE } from "@/config/features";
import { REGISTRATION, estimatedFee, feeBreakdown } from "@/config/registration";
import {
  advisorSchema,
  delegatesStepSchema,
  formatAddress,
  formatPhone,
  PRONOUNS,
  PRONOUNS_OTHER,
  pronounsLabel,
  registrationSchema,
  schoolSchema,
  splitName,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/registration/schema";
import { cn } from "@/lib/utils";
import DelegateFields, {
  delegateErrorKeys,
  emptyDelegate,
  isBlank,
  loadPronouns,
  shiftDelegateErrors,
  toDelegateDraft,
  type DelegateDraft,
} from "./DelegateFields";
import DelegateTable from "./DelegateTable";
import {
  Panel,
  SelectInput,
  headingClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  textLink,
} from "./ui";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface Draft {
  advisorFirstName: string;
  advisorLastName: string;
  advisorPronouns: string;
  advisorPronounsOther: string;
  advisorPhone: string;
  school: string;
  schoolStreet: string;
  schoolCity: string;
  schoolState: string;
  schoolZip: string;
  seats: string;
  delegates: DelegateDraft[];
}

type DraftField = Exclude<keyof Draft, "delegates">;

interface Submitted {
  regId?: string;
}

const STEPS: { title: string; schema: ZodTypeAny }[] = [
  { title: "Advisor", schema: advisorSchema },
  { title: "School", schema: schoolSchema },
  { title: "Delegates", schema: delegatesStepSchema },
  { title: "Review", schema: registrationSchema },
];
const LAST_STEP = STEPS.length - 1;
const reviewListClass = "grid grid-cols-[5rem,minmax(0,1fr)] gap-x-3 gap-y-2 text-sm";

const fieldId = (key: string) => key.replace(/\./g, "-");

function stepOf(key: string) {
  if (key.startsWith("advisor")) return 0;
  if (key.startsWith("school")) return 1;
  return 2;
}

function seatCount(value: string) {
  const count = /^\d+$/.test(value.trim()) ? Number(value.trim()) : 0;
  return count >= 1 && count <= REGISTRATION.maxDelegates ? count : null;
}

function resizeDelegates(draft: Draft): Draft | string {
  const target = Number(draft.seats.trim());
  const rows = draft.delegates;
  let keep = rows.length;
  while (keep > target && isBlank(rows[keep - 1])) keep -= 1;
  if (keep > target) {
    return `Delegate ${keep} already has details. Use Remove below to go lower than ${keep}.`;
  }
  if (target === rows.length) return draft;
  return {
    ...draft,
    seats: String(target),
    delegates:
      target > rows.length
        ? [...rows, ...Array.from({ length: target - rows.length }, emptyDelegate)]
        : rows.slice(0, target),
  };
}

function advisorDisplayName(draft: Draft) {
  const name = `${draft.advisorFirstName.trim()} ${draft.advisorLastName.trim()}`.trim();
  return draft.advisorPronouns
    ? `${name} (${pronounsLabel(draft.advisorPronouns, draft.advisorPronounsOther)})`
    : name;
}

function loadDraft(storageKey: string, fallback: Draft): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved || typeof saved !== "object") return fallback;
    const text = (value: unknown, otherwise = "") => (typeof value === "string" ? value : otherwise);
    const savedDelegates: DelegateDraft[] = Array.isArray(saved.delegates)
      ? saved.delegates.slice(0, REGISTRATION.maxDelegates).map(toDelegateDraft)
      : [];
    const delegates = savedDelegates.length
      ? savedDelegates
      : Array.from({ length: seatCount(text(saved.seats)) ?? 0 }, emptyDelegate);
    const legacyName = typeof saved.advisorName === "string" ? splitName(saved.advisorName) : null;
    const [legacyCity, legacyState] =
      typeof saved.schoolCity === "string" ? [] : text(saved.schoolLocation).split(",");
    const advisorPronouns = loadPronouns(saved.advisorPronouns, saved.advisorPronounsOther);
    return {
      advisorFirstName: text(saved.advisorFirstName, legacyName?.first ?? fallback.advisorFirstName),
      advisorLastName: text(saved.advisorLastName, legacyName?.last ?? fallback.advisorLastName),
      advisorPronouns: advisorPronouns.pronouns,
      advisorPronounsOther: advisorPronouns.pronounsOther,
      advisorPhone: text(saved.advisorPhone),
      school: text(saved.school),
      schoolStreet: text(saved.schoolStreet),
      schoolCity: text(saved.schoolCity, legacyCity?.trim()),
      schoolState: text(saved.schoolState, legacyState?.trim()),
      schoolZip: text(saved.schoolZip),
      seats: delegates.length ? String(delegates.length) : text(saved.seats),
      delegates,
    };
  } catch {
    return fallback;
  }
}

export default function RegistrationForm({
  email,
  defaultName,
}: {
  email: string;
  defaultName: string;
}) {
  const router = useRouter();
  const storageKey = `ngmun-registration:${email}`;
  const [draft, setDraft] = useState<Draft>(() => ({
    advisorFirstName: splitName(defaultName).first,
    advisorLastName: splitName(defaultName).last,
    advisorPronouns: "",
    advisorPronounsOther: "",
    advisorPhone: "",
    school: "",
    schoolStreet: "",
    schoolCity: "",
    schoolState: "",
    schoolZip: "",
    seats: "",
    delegates: [],
  }));
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pendingFocus = useRef<{ id?: string; toTop?: boolean } | null>(null);

  useEffect(() => {
    setDraft((current) => loadDraft(storageKey, current));
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (!loaded || submitted) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {}
  }, [draft, loaded, submitted, storageKey]);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const element = target.id
      ? document.getElementById(target.id)
      : formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
        document.getElementById("add-delegate");
    if (target.toTop) {
      topRef.current?.scrollIntoView({ block: "start" });
      element?.focus({ preventScroll: true });
    } else {
      element?.focus();
    }
  });

  const delegates = draft.delegates;
  const atMax = delegates.length >= REGISTRATION.maxDelegates;
  const fee = estimatedFee(delegates.length);
  const seatsHint = `An estimate is fine. ${estimatedFee(1)} per delegate, paid at the conference.`;

  const clearError = (...keys: string[]) =>
    setErrors((current) => {
      if (!keys.some((key) => key in current)) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });

  const setField = (key: DraftField, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    clearError(key);
  };

  const setDelegate = (index: number, key: keyof DelegateDraft, value: string) => {
    setDraft((current) => ({
      ...current,
      delegates: current.delegates.map((delegate, i) =>
        i === index ? { ...delegate, [key]: value } : delegate
      ),
    }));
    clearError(...delegateErrorKeys(index, key));
  };

  const addDelegate = () => {
    if (atMax) return;
    pendingFocus.current = { id: fieldId(`delegates.${delegates.length}.firstName`) };
    setDraft((current) => ({
      ...current,
      seats: String(current.delegates.length + 1),
      delegates: [...current.delegates, emptyDelegate()],
    }));
    clearError("delegates", "seats");
  };

  const removeDelegate = (index: number) => {
    pendingFocus.current = { id: fieldId(`delegates.${Math.min(index, delegates.length - 2)}`) };
    setDraft((current) => ({
      ...current,
      seats: String(current.delegates.length - 1),
      delegates: current.delegates.filter((_, i) => i !== index),
    }));
    setErrors((current) => shiftDelegateErrors(current, index));
    clearError("seats");
  };

  const changeSeats = (value: string) => {
    const next = { ...draft, seats: value };
    const resized = seatCount(value) ? resizeDelegates(next) : next;
    setDraft(typeof resized === "string" ? next : resized);
    clearError("seats", "delegates");
  };

  const applySeats = () => {
    if (!seatCount(draft.seats)) return;
    const resized = resizeDelegates(draft);
    if (typeof resized === "string") setErrors((current) => ({ ...current, seats: resized }));
  };

  const goTo = (next: number) => {
    setFormError("");
    setStep(next);
    pendingFocus.current = { id: "step-heading", toTop: true };
  };

  const showErrors = (next: FieldErrors) => {
    const keys = Object.keys(next);
    if (!keys.length) return;
    setErrors(next);
    setStep(Math.min(...keys.map(stepOf)));
    pendingFocus.current = {};
  };

  const moveForward = (target: number) => {
    let next = draft;
    for (let index = step; index < target; index++) {
      const result = STEPS[index].schema.safeParse(next);
      if (!result.success) {
        const stepErrors = toFieldErrors(result.error.issues);
        if (stepErrors.seats) delete stepErrors.delegates;
        showErrors(stepErrors);
        return;
      }
      if (index === 2) {
        const resized = resizeDelegates(next);
        if (typeof resized === "string") {
          showErrors({ seats: resized });
          return;
        }
        next = resized;
      }
    }
    if (next !== draft) setDraft(next);
    setReached((current) => Math.max(current, target));
    goTo(target);
  };

  const goNext = () => moveForward(step + 1);

  const selectStep = (target: number) => {
    if (target < step) goTo(target);
    else if (target > step) moveForward(target);
  };

  const submit = async () => {
    if (submitting) return;
    setFormError("");

    const parsed = registrationSchema.safeParse(draft);
    if (!parsed.success) {
      showErrors(toFieldErrors(parsed.error.issues));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${basePath}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website }),
      });
      const data: Submitted & { error?: string; fieldErrors?: FieldErrors } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length) {
          showErrors(data.fieldErrors);
        } else {
          setFormError(data.error || `Something went wrong. Try again or email ${CONFERENCE.email}.`);
        }
        return;
      }

      try {
        localStorage.removeItem(storageKey);
      } catch {}
      setSubmitted({ regId: data.regId });
      pendingFocus.current = { id: "step-heading", toTop: true };
    } catch {
      setFormError(`Couldn't connect. Try again or email ${CONFERENCE.email}.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (step < LAST_STEP) goNext();
    else submit();
  };

  const control = (key: string, hint?: string) => ({
    id: fieldId(key),
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": fieldDescribedBy(fieldId(key), errors[key], hint),
  });

  const errorMessage = formError && (
    <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {formError}
    </p>
  );

  if (submitted) {
    return (
      <div ref={topRef} className="scroll-mt-28">
        <Panel>
          <h2 id="step-heading" tabIndex={-1} className={headingClass}>
            You&apos;re registered
          </h2>
          <dl className="mt-6 grid grid-cols-[9rem,1fr] gap-y-2 text-sm">
            <dt className="text-gray-500">School</dt>
            <dd className="text-black">{draft.school.trim()}</dd>
            {submitted.regId && (
              <>
                <dt className="text-gray-500">Registration ID</dt>
                <dd className="text-black">{submitted.regId}</dd>
              </>
            )}
            <dt className="text-gray-500">Delegates</dt>
            <dd className="text-black">{delegates.length}</dd>
            <dt className="text-gray-500">Fee</dt>
            <dd className="text-black">
              {fee}, paid at the conference
              <span className="block text-gray-500">{feeBreakdown(delegates.length)}</span>
            </dd>
          </dl>
          <p className="mt-6 text-sm text-black">
            We&apos;ll send out a confirmation email soon. Please email{" "}
            <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
              {CONFERENCE.email}
            </a>{" "}
            with any questions.
          </p>
          <button type="button" onClick={() => router.refresh()} className={cn(primaryButton, "mt-8")}>
            View registration
          </button>
        </Panel>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      <StepIndicator step={step} reached={reached} onSelect={selectStep} />

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6">
        <Panel>
          <h2 id="step-heading" tabIndex={-1} className={headingClass}>
            {STEPS[step].title}
          </h2>

          <div className="mt-8 space-y-6">
            {step === 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Field id="advisorFirstName" label="First name" error={errors.advisorFirstName}>
                    <input
                      {...control("advisorFirstName")}
                      className={inputClass}
                      autoComplete="given-name"
                      placeholder="John"
                      value={draft.advisorFirstName}
                      onChange={(event) => setField("advisorFirstName", event.target.value)}
                    />
                  </Field>
                  <Field id="advisorLastName" label="Last name" error={errors.advisorLastName}>
                    <input
                      {...control("advisorLastName")}
                      className={inputClass}
                      autoComplete="family-name"
                      placeholder="Smith"
                      value={draft.advisorLastName}
                      onChange={(event) => setField("advisorLastName", event.target.value)}
                    />
                  </Field>
                </div>
                <Field
                  id="advisorPronouns"
                  label="Pronouns"
                  error={errors.advisorPronouns ?? errors.advisorPronounsOther}
                  className="sm:w-60"
                >
                  <SelectInput
                    {...control("advisorPronouns")}
                    value={draft.advisorPronouns}
                    onChange={(event) => setField("advisorPronouns", event.target.value)}
                  >
                    <option value="">Select</option>
                    {PRONOUNS.map((pronoun) => (
                      <option key={pronoun} value={pronoun}>
                        {pronoun}
                      </option>
                    ))}
                  </SelectInput>
                  {draft.advisorPronouns === PRONOUNS_OTHER && (
                    <input
                      {...control("advisorPronounsOther")}
                      aria-label="Your pronouns"
                      className={inputClass}
                      maxLength={40}
                      placeholder="ze/zir"
                      value={draft.advisorPronounsOther}
                      onChange={(event) => setField("advisorPronounsOther", event.target.value)}
                    />
                  )}
                </Field>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-black">Email</p>
                  <p className="text-sm text-black">{email}</p>
                </div>
                <Field id="advisorPhone" label="Phone" error={errors.advisorPhone}>
                  <input
                    {...control("advisorPhone")}
                    type="tel"
                    className={inputClass}
                    autoComplete="tel"
                    placeholder="(617) 555-0123"
                    value={draft.advisorPhone}
                    onChange={(event) => setField("advisorPhone", event.target.value)}
                    onBlur={(event) => setField("advisorPhone", formatPhone(event.target.value))}
                  />
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <Field id="school" label="School name" error={errors.school}>
                  <input
                    {...control("school")}
                    className={inputClass}
                    autoComplete="organization"
                    placeholder="Noble and Greenough School"
                    value={draft.school}
                    onChange={(event) => setField("school", event.target.value)}
                  />
                </Field>
                <Field id="schoolStreet" label="Street address" error={errors.schoolStreet}>
                  <input
                    {...control("schoolStreet")}
                    className={inputClass}
                    autoComplete="address-line1"
                    placeholder="10 Campus Drive"
                    value={draft.schoolStreet}
                    onChange={(event) => setField("schoolStreet", event.target.value)}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                  <Field
                    id="schoolCity"
                    label="City"
                    error={errors.schoolCity}
                    className="col-span-2"
                  >
                    <input
                      {...control("schoolCity")}
                      className={inputClass}
                      autoComplete="address-level2"
                      placeholder="Dedham"
                      value={draft.schoolCity}
                      onChange={(event) => setField("schoolCity", event.target.value)}
                    />
                  </Field>
                  <Field id="schoolState" label="State" error={errors.schoolState}>
                    <input
                      {...control("schoolState")}
                      className={inputClass}
                      autoComplete="address-level1"
                      placeholder="MA"
                      value={draft.schoolState}
                      onChange={(event) => setField("schoolState", event.target.value)}
                    />
                  </Field>
                  <Field id="schoolZip" label="ZIP code" error={errors.schoolZip}>
                    <input
                      {...control("schoolZip")}
                      className={inputClass}
                      autoComplete="postal-code"
                      inputMode="numeric"
                      placeholder="02026"
                      value={draft.schoolZip}
                      onChange={(event) => setField("schoolZip", event.target.value)}
                    />
                  </Field>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>
                    You can find every committee on the{" "}
                    <Link href="/committees" target="_blank" className={textLink}>
                      Committees page
                    </Link>
                    , which has more information on each one.
                  </p>
                  <p>
                    Leave names, grades, experiences blank if you don&apos;t know them yet.
                    When we assign committees, we will take into consideration preferences
                    and experience levels to place each delegate.
                  </p>
                  <p>
                    You can return here at any point after submission to update or add new
                    information. Please email{" "}
                    <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
                      {CONFERENCE.email}
                    </a>{" "}
                    for any questions or concerns.
                  </p>
                </div>
                <Field id="seats" label="Number of delegates" hint={seatsHint} error={errors.seats}>
                  <input
                    {...control("seats", seatsHint)}
                    className={cn(inputClass, "sm:w-40")}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="10"
                    value={draft.seats}
                    onChange={(event) => changeSeats(event.target.value)}
                    onBlur={applySeats}
                  />
                </Field>
                <DelegateFields
                  delegates={delegates}
                  errors={errors}
                  onChange={setDelegate}
                  onAdd={addDelegate}
                  onRemove={removeDelegate}
                />
              </>
            )}

            {step === 3 && (
              <>
                <p className="text-sm text-gray-600">
                  Check that everything below is correct, then select Submit registration. Use
                  Edit to go back and change a section. After you submit, you can still come back
                  here to update your delegates. Please contact{" "}
                  <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
                    {CONFERENCE.email}
                  </a>{" "}
                  with any questions.
                </p>
                <div data-wide className="grid gap-10 lg:grid-cols-[minmax(0,1fr),18rem] lg:gap-8">
                  <ReviewSection title={`Delegates (${delegates.length})`} onEdit={() => goTo(2)}>
                    <DelegateTable delegates={delegates} />
                  </ReviewSection>
                  <aside className="space-y-6 border-t border-gray-200 pt-6 lg:sticky lg:top-28 lg:self-start lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <ReviewSection title="Advisor" onEdit={() => goTo(0)}>
                      <dl className={reviewListClass}>
                        <dt className="text-gray-500">Name</dt>
                        <dd className="min-w-0 break-words text-black">{advisorDisplayName(draft)}</dd>
                        <dt className="text-gray-500">Email</dt>
                        <dd className="min-w-0 break-words text-black">{email}</dd>
                        <dt className="text-gray-500">Phone</dt>
                        <dd className="min-w-0 text-black">{formatPhone(draft.advisorPhone)}</dd>
                      </dl>
                    </ReviewSection>
                    <ReviewSection title="School" onEdit={() => goTo(1)}>
                      <dl className={reviewListClass}>
                        <dt className="text-gray-500">School</dt>
                        <dd className="min-w-0 break-words text-black">{draft.school.trim()}</dd>
                        <dt className="text-gray-500">Address</dt>
                        <dd className="min-w-0 break-words text-black">{formatAddress(draft)}</dd>
                      </dl>
                    </ReviewSection>
                    <div className="flex justify-between gap-4 border-t border-gray-200 pt-6 text-sm">
                      <span className="font-semibold text-black">Fee</span>
                      <span className="text-right text-black">
                        {fee}, paid at the conference
                        <span className="block text-gray-500">{feeBreakdown(delegates.length)}</span>
                      </span>
                    </div>
                    {errorMessage}
                    <div className="flex flex-col gap-3">
                      <button type="submit" disabled={submitting} className={primaryButton}>
                        {submitting ? "Submitting..." : "Submit registration"}
                      </button>
                      <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
                        Back
                      </button>
                    </div>
                  </aside>
                </div>
              </>
            )}
          </div>

          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          {step < LAST_STEP && (
            <>
              {errorMessage && <div className="mt-8">{errorMessage}</div>}
              <div className="mt-10 flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? (
                  <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button type="submit" disabled={submitting} className={primaryButton}>
                  Next
                </button>
              </div>
            </>
          )}
        </Panel>
      </form>
    </div>
  );
}

function StepIndicator({
  step,
  reached,
  onSelect,
}: {
  step: number;
  reached: number;
  onSelect: (step: number) => void;
}) {
  return (
    <nav aria-label="Registration steps">
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map(({ title }, index) => {
          const current = index === step;
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => !current && onSelect(index)}
                disabled={index > reached}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${title}`}
                className={cn(
                  "group w-full border-t-4 pt-3 text-left disabled:cursor-default",
                  index <= step ? "border-[#4A90E2]" : "border-gray-200"
                )}
              >
                <span className={cn(labelClass, "block", current && "text-[#4A90E2]")}>
                  Step {index + 1}
                </span>
                <span
                  className={cn(
                    "mt-1 hidden text-sm font-semibold md:block",
                    current ? "text-black" : "text-gray-500",
                    !current && index <= reached && "group-hover:text-[#4A90E2]"
                  )}
                >
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-gray-200 pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between">
        <h3 className={labelClass}>{title}</h3>
        <button type="button" onClick={onEdit} aria-label={`Edit ${title}`} className={cn(textLink, "text-sm")}>
          Edit
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
