import { NextResponse } from "next/server";
import { CONFERENCE } from "@/config/features";
import { changesOpen } from "@/config/registration";
import { getSignedInUser } from "@/lib/auth";
import { rosterSchema, toFieldErrors } from "@/lib/registration/schema";
import { getRegistrationStore } from "@/lib/registration/store";

export async function POST(request: Request) {
  if (!changesOpen()) {
    return NextResponse.json(
      { error: `Changes are closed. Email ${CONFERENCE.email} to make changes.` },
      { status: 403 }
    );
  }

  const user = await getSignedInUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const parsed = rosterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Check the highlighted fields.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      },
      { status: 400 }
    );
  }

  try {
    const result = await getRegistrationStore().updateDelegates({
      ...parsed.data,
      advisorEmail: user.email,
    });

    if (result.status === "not_found") {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }
    if (result.status === "stale") {
      return NextResponse.json(
        { error: "Your delegates changed since you opened this page. Reload and try again." },
        { status: 409 }
      );
    }
    return NextResponse.json({ status: "updated" });
  } catch (error) {
    console.error("Delegate update failed", error);
    return NextResponse.json(
      { error: `Couldn't save your changes. Try again or email ${CONFERENCE.email}.` },
      { status: 502 }
    );
  }
}
