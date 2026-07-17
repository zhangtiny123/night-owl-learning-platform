import { CloudOff, ExternalLink, FileText, LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { CourseWorkspace } from "@/api/contracts";
import { Badge, StatusState } from "@/components/ui";
import { humanize } from "@/features/student-shared/presentation";

export function CourseOutline({ blocked, workspace }: { blocked: boolean; workspace: CourseWorkspace }) {
  const units = workspace.learning_units;
  return (
    <section aria-labelledby="learning-path-heading">
      <h2 className="text-xl font-semibold" id="learning-path-heading">Learning path</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Ordered course units and school-LMS resources. Open one unit at a time to keep your place.
      </p>
      {units.length ? (
        <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {units.map((unit, index) => (
            <li className="py-1" key={unit.key}>
              <UnitDisclosure
                blocked={blocked}
                initiallyOpen={index === 0}
                providerAvailable={workspace.provider.status === "available"}
                unit={unit}
              />
            </li>
          ))}
        </ol>
      ) : (
        <StatusState className="mt-6" state="empty" title="Course materials are being prepared">
          The course remains on your plan, but its learning outline does not contain published units yet.
        </StatusState>
      )}
    </section>
  );
}

function UnitDisclosure({
  blocked,
  initiallyOpen,
  providerAvailable,
  unit
}: {
  blocked: boolean;
  initiallyOpen: boolean;
  providerAvailable: boolean;
  unit: CourseWorkspace["learning_units"][number];
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <details className="group py-4" onToggle={(event) => setOpen(event.currentTarget.open)} open={open}>
      <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 rounded-sm py-2 focus-visible:outline-none">
        <span>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Learning unit</span>
          <span className="mt-1 block font-semibold text-slate-950">{unit.title}</span>
        </span>
        <span aria-hidden="true" className="mt-2 text-sm font-semibold text-amber-700 group-open:rotate-45">+</span>
      </summary>
      <div className="pb-3 pl-0 pt-2 sm:pl-4">
        {unit.description ? <p className="max-w-2xl text-sm leading-6 text-slate-600">{unit.description}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {unit.competencies.map((competency) => (
            <Badge key={`${unit.key}-${competency.key}`} tone="info">{competency.title}</Badge>
          ))}
        </div>
        {unit.resources.length ? (
          <ul className="mt-5 divide-y divide-slate-100 border-y border-slate-100">
            {unit.resources.map((resource) => (
              <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between" key={resource.id}>
                <div className="flex gap-3">
                  <FileText aria-hidden="true" className="mt-0.5 shrink-0 text-slate-500" size={17} />
                  <div>
                    <p className="text-sm font-semibold">{resource.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{humanize(resource.resource_type)}</p>
                  </div>
                </div>
                {blocked ? (
                  <span className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-amber-800">
                    <LockKeyhole aria-hidden="true" size={16} /> Available after the blocker clears
                  </span>
                ) : providerAvailable ? (
                  <a
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-none"
                    href={resource.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Open resource <ExternalLink aria-hidden="true" size={15} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-amber-800">
                    <CloudOff aria-hidden="true" size={16} /> Resource temporarily unavailable
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No school-LMS resources are available for this unit right now.</p>
        )}
      </div>
    </details>
  );
}
