"use client";

import { useState } from "react";
import RegistrationForm from "./RegistrationForm";
import { secondaryButton } from "./ui";

export default function RegisterAnother(props: { email: string; defaultName: string }) {
  const [open, setOpen] = useState(false);

  if (open) return <RegistrationForm {...props} />;

  return (
    <button type="button" onClick={() => setOpen(true)} className={secondaryButton}>
      Register another school
    </button>
  );
}
