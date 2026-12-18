"use client";

import { useState } from "react";
import { CONFERENCE } from "@/config/features";
import { formatPhone, withPronouns } from "@/lib/registration/schema";
import type { Reservation } from "@/lib/registration/store";
import DelegateRoster from "./DelegateRoster";
import { FeeSummary, Panel, textLink } from "./ui";

type Roster = Pick<Reservation, "delegates" | "version" | "seats">;

const rosterOf = ({ delegates, version, seats }: Reservation): Roster => ({ delegates, version, seats });

export default function ReservationCard({
  reservation,
  canEdit,
}: {
  reservation: Reservation;
  canEdit: boolean;
}) {
  const [roster, setRoster] = useState(() => rosterOf(reservation));
  const [knownVersions, setKnownVersions] = useState([reservation.version]);

  if (!knownVersions.includes(reservation.version)) {
    setKnownVersions([...knownVersions, reservation.version]);
    setRoster(rosterOf(reservation));
  }

  const onSaved = (saved: Pick<Reservation, "delegates" | "version">) => {
    setKnownVersions((versions) => [...versions, saved.version]);
    setRoster({ ...saved, seats: saved.delegates.length });
  };

  return (
    <Panel>
      <h2 className="text-2xl font-bold text-black">{reservation.school}</h2>
      {reservation.schoolAddress && (
        <p className="mt-1 text-sm text-gray-600">{reservation.schoolAddress}</p>
      )}

      <dl className="mt-8 grid grid-cols-[9rem,1fr] gap-y-2 text-sm">
        <dt className="text-gray-500">Registration ID</dt>
        <dd className="text-black">{reservation.regId}</dd>
        <dt className="text-gray-500">Advisor</dt>
        <dd className="text-black">
          {withPronouns(reservation.advisorName, reservation.advisorPronouns)}
          <br />
          {formatPhone(reservation.advisorPhone)}
        </dd>
        <dt className="text-gray-500">Delegates</dt>
        <dd className="text-black">{roster.seats}</dd>
        <dt className="text-gray-500">Fee</dt>
        <dd className="text-black">
          <FeeSummary seats={roster.seats} />
        </dd>
      </dl>

      <DelegateRoster
        regId={reservation.regId}
        version={roster.version}
        delegates={roster.delegates}
        canEdit={canEdit}
        onSaved={onSaved}
      />

      <p className="mt-8 text-sm text-black">
        {canEdit ? "To change the school or advisor, email" : "To make changes, email"}{" "}
        <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
          {CONFERENCE.email}
        </a>
        .
      </p>
    </Panel>
  );
}
