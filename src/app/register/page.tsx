import Link from "next/link";
import AuthProvider from "@/components/AuthProvider";
import NotifySignup from "@/components/NotifySignup";
import { CONFERENCE, FEATURES } from "@/config/features";
import { changesOpen, reservationPhase } from "@/config/registration";
import { getSignedInUser, signInProvider } from "@/lib/auth";
import { getRegistrationStore, type Reservation } from "@/lib/registration/store";
import { SignInButton, SignOutButton } from "./AuthButtons";
import RegisterAnother from "./RegisterAnother";
import RegisterShell from "./RegisterShell";
import RegistrationForm from "./RegistrationForm";
import ReservationCard from "./ReservationCard";
import { Panel, headingClass, secondaryButton } from "./ui";

export const dynamic = "force-dynamic";

const subtitle = `${CONFERENCE.name} · ${CONFERENCE.date}`;

function Message({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Panel>
      <h2 className={headingClass}>{title}</h2>
      <p className="mt-3 text-sm text-gray-600">{children}</p>
      {action && <div className="mt-8">{action}</div>}
    </Panel>
  );
}

function OpensSoon() {
  return (
    <RegisterShell title="Registration Opens Soon" subtitle={subtitle}>
      <Panel>
        <h2 className={headingClass}>Registration is not open yet</h2>
        <p className="mt-3 text-sm text-gray-600">
          Thank you for your interest! More information including registration,
          committees, and background guides will be released soon.
        </p>
        {FEATURES.EMAIL_SIGNUP && (
          <div className="mt-8 border-t border-gray-200 pt-8">
            <p className="mb-4 text-sm text-black">
              Leave your email and we&apos;ll let you know the moment registration
              opens.
            </p>
            <NotifySignup variant="card" />
          </div>
        )}
      </Panel>
      <Link href="/ngmun" className={`${secondaryButton} mt-8`}>
        Back to the homepage
      </Link>
    </RegisterShell>
  );
}

async function loadReservations(email: string) {
  try {
    return await getRegistrationStore().listReservations(email);
  } catch (error) {
    console.error("Loading reservations failed", error);
    return null;
  }
}

export default async function RegisterPage() {
  const phase = reservationPhase();
  if (phase === "upcoming") return <OpensSoon />;

  const open = phase === "open";
  const title = open ? "Registration" : "Registration Closed";
  const user = await getSignedInUser();

  if (!user) {
    return (
      <RegisterShell title={title} subtitle={subtitle}>
        <AuthProvider session={null}>
          <Message
            title={open ? "Register your school" : "Already registered?"}
            action={<SignInButton provider={signInProvider} />}
          >
            {open
              ? "Sign in with Google using your official school email to register or to see your registration."
              : "Sign in with Google to see your registration."}
          </Message>
        </AuthProvider>
      </RegisterShell>
    );
  }

  const reservations: Reservation[] | null = await loadReservations(user.email);

  let content: React.ReactNode;
  if (reservations === null) {
    content = (
      <Message title="Couldn't load your registration">
        Try again in a minute or email {CONFERENCE.email}.
      </Message>
    );
  } else if (reservations.length === 0) {
    content = open ? (
      <RegistrationForm email={user.email} defaultName={user.name} />
    ) : (
      <Message title="No registration found">
        Nothing is registered under {user.email}. If you registered with a
        different Google account, sign out and try that one.
      </Message>
    );
  } else {
    content = (
      <div className="space-y-8">
        {reservations.map((reservation) => (
          <ReservationCard
            key={reservation.regId}
            reservation={reservation}
            canEdit={changesOpen()}
          />
        ))}
        {open && <RegisterAnother email={user.email} defaultName={user.name} />}
      </div>
    );
  }

  return (
    <RegisterShell title={title} subtitle={subtitle}>
      <AuthProvider session={user.session}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
          <span>Signed in as {user.email}</span>
          <SignOutButton />
        </div>
        {content}
      </AuthProvider>
    </RegisterShell>
  );
}
