import { findCommittee, joinName, pronounsLabel } from "@/lib/registration/schema";
import type { DelegateDraft } from "./DelegateFields";

type DelegateRow = DelegateDraft & { committee?: string; position?: string };

const headClass = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.1em] text-gray-500";
const cellClass = "px-3 py-2 align-top text-black";

function dietaryLabel(delegate: DelegateRow) {
  return delegate.dietaryNotes ? `${delegate.dietary}: ${delegate.dietaryNotes}` : delegate.dietary;
}

export default function DelegateTable({ delegates }: { delegates: DelegateRow[] }) {
  const showAssignments = delegates.some((delegate) => delegate.committee || delegate.position);

  return (
    <div className="overflow-x-auto border border-gray-200">
      <table className="w-full min-w-[34rem] text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            <th scope="col" className={`${headClass} w-10`}>#</th>
            <th scope="col" className={headClass}>Name</th>
            <th scope="col" className={headClass}>Grade</th>
            <th scope="col" className={headClass}>1st choice</th>
            <th scope="col" className={headClass}>2nd choice</th>
            <th scope="col" className={headClass}>Experience</th>
            <th scope="col" className={headClass}>Dietary</th>
            {showAssignments && (
              <>
                <th scope="col" className={headClass}>Committee</th>
                <th scope="col" className={headClass}>Position</th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {delegates.map((delegate, index) => (
            <tr key={index}>
              <td className={`${cellClass} text-gray-500`}>{index + 1}</td>
              <td className={cellClass}>
                {joinName(delegate.firstName, delegate.lastName) || <span className="text-gray-500">Not named yet</span>}
                {delegate.pronouns && (
                  <span className="block text-gray-500">
                    {pronounsLabel(delegate.pronouns, delegate.pronounsOther)}
                  </span>
                )}
              </td>
              <td className={cellClass}>{delegate.grade || "—"}</td>
              <td className={cellClass}>{findCommittee(delegate.pref1)?.committeeName || "—"}</td>
              <td className={cellClass}>{findCommittee(delegate.pref2)?.committeeName || "—"}</td>
              <td className={cellClass}>{delegate.experience || "—"}</td>
              <td className={cellClass}>{dietaryLabel(delegate)}</td>
              {showAssignments && (
                <>
                  <td className={cellClass}>{delegate.committee || "—"}</td>
                  <td className={cellClass}>{delegate.position || "—"}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
