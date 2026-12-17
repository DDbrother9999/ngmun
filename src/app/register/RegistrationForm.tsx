"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ZodTypeAny } from "zod";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { CONFERENCE } from "@/config/features";
import { REGISTRATION, estimatedFee } from "@/config/registration";
import {
  advisorSchema,
  delegatesSchema,
  formatPhone,
  registrationSchema,
  schoolStepSchema,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/registration/schema";
import { cn } from "@/lib/utils";
import DelegateFields, {
  delegateErrorKeys,
  emptyDelegate,
  isBlank,
  shiftDelegateErrors,
  type DelegateDraft,
} from "./DelegateFields";
import DelegateTable from "./DelegateTable";
import {
  Panel,
  headingClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  textLink,
} from "./ui";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface Draft {
  advisorName: string;
  advisorPhone: string;
  school: string;
  schoolLocation: string;
  seats: string;
  delegates: DelegateDraft[];
}

type DraftField = Exclude<keyof Draft, "delegates">;

interface Submitted {
  regId?: string;
}

const STEPS: { title: string; schema: ZodTypeAny }[] = [
  { title: "Advisor", schema: advisorSchema },
  { title: "School", schema: schoolStepSchema },
  { title: "Delegates", schema: delegatesSchema },
  { title: "Review", schema: registrationSchema },
];
const LAST_STEP = STEPS.length - 1;

const fieldId = (key: string) => key.replace(/\./g, "-");

function stepOf(key: string) {
  if (key.startsWith("advisor")) return 0;
  if (key.startsWith("school") || key === "seats") return 1;
  return 2;
}

function resizeDelegates(draft: Draft): Draft | string {
  const target = Number(draft.seats.trim());
  const rows = draft.delegates;
  let keep = rows.length;
  while (keep > target && isBlank(rows[keep - 1])) keep -= 1;
  if (keep > target) {
    return `Delegate ${keep} already has details. Enter ${keep} or more, then use Remove on the next step.`;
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

function loadDraft(storageKey: string, fallback: Draft): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved || typeof saved !== "object") return fallback;
    const text = (value: unknown, otherwise = "") => (typeof value === "string" ? value : otherwise);
    const delegates: DelegateDraft[] = Array.isArray(saved.delegates)
      ? saved.delegates.slice(0, REGISTRATION.maxDelegates).map((delegate: Record<string, unknown> | null) => ({
          name: text(delegate?.name),
          grade: text(delegate?.grade),
          pref1: text(delegate?.pref1),
          pref2: text(delegate?.pref2),
          dietary: text(delegate?.dietary, "None"),
          dietaryNotes: text(delegate?.dietaryNotes),
        }))
      : [];
    return {
      advisorName: text(saved.advisorName, fallback.advisorName),
      advisorPhone: text(saved.advisorPhone),
      school: text(saved.school),
      schoolLocation: text(saved.schoolLocation),
      seats: text(saved.seats, delegates.length ? String(delegates.length) : ""),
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
    advisorName: defaultName,
    advisorPhone: "",
    school: "",
    schoolLocation: "",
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
    pendingFocus.current = { id: fieldId(`delegates.${delegates.length}.name`) };
    setDraft((current) => ({
      ...current,
      seats: String(current.delegates.length + 1),
      delegates: [...current.delegates, emptyDelegate()],
    }));
    clearError("delegates", "seats");
  };

  const removeDelegate = (index: number) => {
    pendingFocus.current = { id: "add-delegate" };
    setDraft((current) => ({
      ...current,
      seats: String(current.delegates.length - 1),
      delegates: current.delegates.filter((_, i) => i !== index),
    }));
    setErrors((current) => shiftDelegateErrors(current, index));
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
        showErrors(toFieldErrors(result.error.issues));
        return;
      }
      if (index === 1) {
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
            <dd className="text-black">{fee}, paid at the conference</dd>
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
                <Field id="advisorName" label="Name" error={errors.advisorName}>
                  <input
                    {...control("advisorName")}
                    className={inputClass}
                    autoComplete="name"
                    value={draft.advisorName}
                    onChange={(event) => setField("advisorName", event.target.value)}
                  />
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
                    value={draft.school}
                    onChange={(event) => setField("school", event.target.value)}
                  />
                </Field>
                <Field
                  id="schoolLocation"
                  label="City and state"
                  hint="For example, Dedham, MA"
                  error={errors.schoolLocation}
                >
                  <input
                    {...control("schoolLocation", "For example, Dedham, MA")}
                    className={inputClass}
                    value={draft.schoolLocation}
                    onChange={(event) => setField("schoolLocation", event.target.value)}
                  />
                </Field>
                <Field id="seats" label="Number of delegates" hint={seatsHint} error={errors.seats}>
                  <input
                    {...control("seats", seatsHint)}
                    className={cn(inputClass, "sm:w-40")}
                    inputMode="numeric"
                    autoComplete="off"
                    value={draft.seats}
                    onChange={(event) => setField("seats", event.target.value)}
                  />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <p className="text-sm text-gray-600">
                  Leave names and grades blank if you don&apos;t know them yet. We
                  assign committees, and your choices help us place each delegate.
                </p>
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
                <ReviewSection title="Advisor" onEdit={() => goTo(0)}>
                  <dl className="grid grid-cols-[9rem,1fr] gap-y-2 text-sm">
                    <dt className="text-gray-500">Name</dt>
                    <dd className="text-black">{draft.advisorName.trim()}</dd>
                    <dt className="text-gray-500">Email</dt>
                    <dd className="text-black">{email}</dd>
                    <dt className="text-gray-500">Phone</dt>
                    <dd className="text-black">{formatPhone(draft.advisorPhone)}</dd>
                  </dl>
                </ReviewSection>
                <ReviewSection title="School" onEdit={() => goTo(1)}>
                  <dl className="grid grid-cols-[9rem,1fr] gap-y-2 text-sm">
                    <dt className="text-gray-500">School</dt>
                    <dd className="text-black">{draft.school.trim()}</dd>
                    <dt className="text-gray-500">City and state</dt>
                    <dd className="text-black">{draft.schoolLocation.trim()}</dd>
                  </dl>
                </ReviewSection>
                <ReviewSection title={`Delegates (${delegates.length})`} onEdit={() => goTo(2)}>
                  <DelegateTable delegates={delegates} />
                </ReviewSection>
                <div className="flex justify-between border-t border-gray-200 pt-6 text-sm">
                  <span className="font-semibold text-black">Fee</span>
                  <span className="text-black">{fee}, paid at the conference</span>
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

          {formError && (
            <p role="alert" className="mt-8 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="mt-10 flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
                Back
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={submitting} className={primaryButton}>
              {step < LAST_STEP ? "Next" : submitting ? "Submitting..." : "Submit registration"}
            </button>
          </div>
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
