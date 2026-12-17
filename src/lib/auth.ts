import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);
const devLoginEnabled = process.env.NODE_ENV === "development" && !googleConfigured;

export const signInProvider = devLoginEnabled ? "dev" : "google";

export const authOptions: NextAuthOptions = {
  providers: devLoginEnabled
    ? [
        CredentialsProvider({
          id: "dev",
          name: "Dev login",
          credentials: { email: { label: "Email", type: "email" } },
          authorize(credentials) {
            const email = credentials?.email?.trim().toLowerCase();
            return email ? { id: email, email, name: email.split("@")[0] } : null;
          },
        }),
      ]
    : [
        GoogleProvider({
          clientId: process.env.GOOGLE_CLIENT_ID ?? "",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
          authorization: { params: { prompt: "select_account" } },
        }),
      ],
  session: { strategy: "jwt" },
  secret:
    process.env.NEXTAUTH_SECRET ??
    (process.env.NODE_ENV === "development" ? "ngmun-local-dev-only" : undefined),
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      return (profile as { email_verified?: boolean } | undefined)?.email_verified === true;
    },
  },
};

export async function getSignedInUser() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.trim().toLowerCase();
  if (!session || !email) return null;
  return { session, email, name: session.user?.name ?? "" };
}
