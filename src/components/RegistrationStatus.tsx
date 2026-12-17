"use client";

import { createContext, useContext } from "react";

const RegistrationOpenContext = createContext(false);

export function RegistrationStatusProvider({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  return (
    <RegistrationOpenContext.Provider value={open}>
      {children}
    </RegistrationOpenContext.Provider>
  );
}

export function useRegistrationOpen() {
  return useContext(RegistrationOpenContext);
}
