import { CONFERENCE } from "@/config/features";
import { estimatedFee } from "@/config/registration";
import { formatPhone } from "@/lib/registration/schema";
import type { Reservation } from "@/lib/registration/store";
import DelegateRoster from "./DelegateRoster";
import { Panel, textLink } from "./ui";

export default function ReservationCard({
  reservation,
  canEdit,
}: {
  reservation: Reservation;
  canEdit: boolean;
}) {
  return (
    <Panel>
      <h2 className="text-2xl font-bold text-black">{reservation.school}</h2>
      {reservation.schoolLocation && (
        <p className="mt-1 text-sm text-gray-600">{reservation.schoolLocation}</p>
      )}

      <dl className="mt-8 grid grid-cols-[9rem,1fr] gap-y-2 text-sm">
        <dt className="text-gray-500">Registration ID</dt>
        <dd className="text-black">{reservation.regId}</dd>
        <dt className="text-gray-500">Advisor</dt>
        <dd className="text-black">
          {reservation.advisorName}
          <br />
          {formatPhone(reservation.advisorPhone)}
        </dd>
        <dt className="text-gray-500">Delegates</dt>
        <dd className="text-black">{reservation.seats}</dd>
        <dt className="text-gray-500">Fee</dt>
        <dd className="text-black">{estimatedFee(reservation.seats)}, paid at the conference</dd>
      </dl>

      <DelegateRoster
        regId={reservation.regId}
        version={reservation.version}
        delegates={reservation.delegates}
        canEdit={canEdit}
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
