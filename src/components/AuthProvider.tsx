"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";

const basePath = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api/auth`;

export default function AuthProvider({
  session,
  children,
}: {
  session: Session | null;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider basePath={basePath} session={session} refetchOnWindowFocus={false}>
      {children}
    </SessionProvider>
  );
}
