"use client";

import { useState } from "react";
import { CONFERENCE } from "@/config/features";
import { formatPhone, withPronouns } from "@/lib/registration/schema";
import type { Reservation } from "@/lib/registration/store";
import DelegateRoster from "./DelegateRoster";
import {
  DetailList,
  FeeRow,
  Panel,
  SummaryColumns,
  SummarySection,
  headingClass,
  textLink,
} from "./ui";

type Roster = Pick<Reservation, "delegates" | "version">;

const rosterOf = ({ delegates, version }: Reservation): Roster => ({ delegates, version });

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

  const onSaved = (saved: Roster) => {
    setKnownVersions((versions) => [...versions, saved.version]);
    setRoster(saved);
  };

  return (
    <Panel>
      <h2 className={headingClass}>{reservation.school}</h2>
      <p className="mt-1 text-sm text-gray-600">Registration ID {reservation.regId}</p>

      <SummaryColumns
        className="mt-8"
        aside={
          <>
            <SummarySection title="Advisor">
              <DetailList
                items={[
                  ["Name", withPronouns(reservation.advisorName, reservation.advisorPronouns)],
                  ["Email", reservation.advisorEmail],
                  ["Phone", formatPhone(reservation.advisorPhone)],
                ]}
              />
            </SummarySection>
            <SummarySection title="School">
              <DetailList
                items={[
                  ["School", reservation.school],
                  ["Address", reservation.schoolAddress || "—"],
                ]}
              />
            </SummarySection>
            <FeeRow seats={roster.delegates.length} />
            <p className="text-sm text-gray-600">
              {canEdit ? "To change the school or advisor, email" : "To make changes, email"}{" "}
              <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
                {CONFERENCE.email}
              </a>
              .
            </p>
          </>
        }
      >
        <DelegateRoster
          regId={reservation.regId}
          version={roster.version}
          delegates={roster.delegates}
          canEdit={canEdit}
          onSaved={onSaved}
        />
      </SummaryColumns>
    </Panel>
  );
}
