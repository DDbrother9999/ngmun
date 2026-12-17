import { NextResponse } from "next/server";
import { CONFERENCE } from "@/config/features";
import { reservationPhase } from "@/config/registration";
import { getSignedInUser } from "@/lib/auth";
import { registrationSchema, toFieldErrors } from "@/lib/registration/schema";
import { getRegistrationStore } from "@/lib/registration/store";

export async function POST(request: Request) {
  if (reservationPhase() !== "open") {
    return NextResponse.json({ error: "Registration isn't open." }, { status: 403 });
  }

  const user = await getSignedInUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if ("website" in body && body.website) {
    return NextResponse.json({ status: "created" });
  }

  const parsed = registrationSchema.safeParse(body);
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
    const result = await getRegistrationStore().reserve({
      ...parsed.data,
      advisorEmail: user.email,
    });

    if (result.status === "existing") {
      return NextResponse.json(
        {
          error: "Check the highlighted fields.",
          fieldErrors: { school: "Already registered" },
        },
        { status: 409 }
      );
    }

    return NextResponse.json({ status: "created", regId: result.regId });
  } catch (error) {
    console.error("Reservation failed", error);
    return NextResponse.json(
      { error: `Couldn't save your registration. Try again or email ${CONFERENCE.email}.` },
      { status: 502 }
    );
  }
}
