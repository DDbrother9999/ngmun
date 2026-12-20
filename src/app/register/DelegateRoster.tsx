"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CONFERENCE } from "@/config/features";
import { REGISTRATION } from "@/config/registration";
import { rosterSchema, toFieldErrors, type FieldErrors } from "@/lib/registration/schema";
import type { Delegate, Reservation } from "@/lib/registration/store";
import DelegateFields, {
  delegateErrorKeys,
  emptyDelegate,
  shiftDelegateErrors,
  toDelegateDraft,
  type DelegateDraft,
} from "./DelegateFields";
import DelegateTable from "./DelegateTable";
import { cn } from "@/lib/utils";
import { SummarySection, primaryButton, secondaryButton, textLink } from "./ui";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

type RosterDraft = DelegateDraft & { id: string };

const SHOWN_ERROR = new RegExp(`^delegates(\\.\\d+\\.(${Object.keys(emptyDelegate()).join("|")}))?$`);

function toDraft(delegate: Delegate): RosterDraft {
  return { id: delegate.id ?? "", ...toDelegateDraft(delegate) };
}

export default function DelegateRoster({
  regId,
  version,
  delegates,
  canEdit,
  onSaved,
}: {
  regId: string;
  version: string;
  delegates: Delegate[];
  canEdit: boolean;
  onSaved: (saved: Pick<Reservation, "delegates" | "version">) => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<RosterDraft[] | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [saved, setSaved] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const focusTarget = useRef<string | null>(null);
  const idPrefix = `${regId}-`;
  const ids = {
    edit: `${idPrefix}edit-delegates`,
    heading: `${idPrefix}edit-heading`,
    add: `${idPrefix}add-delegate`,
  };

  useEffect(() => {
    const target = focusTarget.current;
    if (!target) return;
    const element =
      target === "invalid"
        ? formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
          document.getElementById(ids.add)
        : document.getElementById(target);
    if (!element) return;
    focusTarget.current = null;
    element.focus();
  });

  const startEditing = () => {
    setDraft(delegates.length ? delegates.map(toDraft) : [{ ...emptyDelegate(), id: "" }]);
    setErrors({});
    setFormError("");
    setSaved(false);
    focusTarget.current = ids.heading;
  };

  const stopEditing = () => {
    setDraft(null);
    setErrors({});
    setFormError("");
    focusTarget.current = ids.edit;
  };

  const clearErrors = (keys: string[]) =>
    setErrors((current) => {
      if (!keys.some((key) => key in current)) return current;
      const next = { ...current };
      keys.forEach((key) => delete next[key]);
      return next;
    });

  const setDelegate = (index: number, key: keyof DelegateDraft, value: string) => {
    setDraft((current) =>
      current && current.map((delegate, i) => (i === index ? { ...delegate, [key]: value } : delegate))
    );
    clearErrors(delegateErrorKeys(index, key));
  };

  const addDelegate = () => {
    if (!draft || draft.length >= REGISTRATION.maxDelegates) return;
    focusTarget.current = `${idPrefix}delegates-${draft.length}-firstName`;
    setDraft([...draft, { ...emptyDelegate(), id: "" }]);
    clearErrors(["delegates"]);
  };

  const removeDelegate = (index: number) => {
    if (!draft) return;
    focusTarget.current = `${idPrefix}delegates-${Math.min(index, draft.length - 2)}`;
    setDraft((current) => current && current.filter((_, i) => i !== index));
    setErrors((current) => shiftDelegateErrors(current, index));
  };

  const showErrors = (next: FieldErrors) => {
    if (Object.keys(next).some((key) => !SHOWN_ERROR.test(key))) {
      setFormError(`Couldn't save your changes. Reload the page and try again, or email ${CONFERENCE.email}.`);
      return;
    }
    setErrors(next);
    focusTarget.current = "invalid";
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft || saving) return;
    setFormError("");

    const parsed = rosterSchema.safeParse({ regId, version, delegates: draft });
    if (!parsed.success) {
      showErrors(toFieldErrors(parsed.error.issues));
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${basePath}/api/register/delegates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data: {
        error?: string;
        fieldErrors?: FieldErrors;
        delegates?: Delegate[];
        version?: string;
      } = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length) {
          showErrors(data.fieldErrors);
        } else {
          setFormError(data.error || `Something went wrong. Try again or email ${CONFERENCE.email}.`);
        }
        return;
      }

      focusTarget.current = ids.edit;
      const finish = () => {
        setDraft(null);
        setErrors({});
        setSaved(true);
        router.refresh();
      };
      if (data.delegates && data.version) {
        onSaved({ delegates: data.delegates, version: data.version });
        finish();
      } else {
        startRefresh(finish);
      }
    } catch {
      setFormError(`Couldn't connect. Try again or email ${CONFERENCE.email}.`);
    } finally {
      setSaving(false);
    }
  };

  if (draft) {
    const busy = saving || refreshing;
    return (
      <form ref={formRef} onSubmit={save} noValidate>
        <SummarySection title="Edit delegates" headingId={ids.heading}>
          <div className="space-y-6">
            <DelegateFields
              delegates={draft}
              errors={errors}
              idPrefix={idPrefix}
              onChange={setDelegate}
              onAdd={addDelegate}
              onRemove={removeDelegate}
            />
            {formError && (
              <p role="alert" className="text-sm text-red-600">
                {formError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={stopEditing} disabled={busy} className={secondaryButton}>
                Cancel
              </button>
              <button type="submit" disabled={busy} className={primaryButton}>
                {busy ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </SummarySection>
      </form>
    );
  }

  return (
    <SummarySection
      title={`Delegates (${delegates.length})`}
      action={
        canEdit && (
          <div className="flex items-baseline gap-4">
            <p role="status" className="text-sm text-gray-600">
              {saved ? "Changes saved." : ""}
            </p>
            <button
              type="button"
              id={ids.edit}
              onClick={startEditing}
              aria-label="Edit delegates"
              className={cn(textLink, "text-sm")}
            >
              {delegates.length ? "Edit" : "Add"}
            </button>
          </div>
        )
      }
    >
      {delegates.length > 0 ? (
        <DelegateTable delegates={delegates} />
      ) : (
        <p className="text-sm text-gray-600">No delegates yet.</p>
      )}
    </SummarySection>
  );
}
