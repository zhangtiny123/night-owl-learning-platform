import type { CourseWorkspace, StudentMastery } from "@/api/contracts";
import { Badge, Skeleton, StatusState } from "@/components/ui";
import { humanize, statusTone } from "@/features/student-shared/presentation";

export function CourseCompetencyPanel({
  course,
  error,
  isPending,
  mastery,
  refreshFailed
}: {
  course: CourseWorkspace["course"];
  error: unknown;
  isPending: boolean;
  mastery: StudentMastery | undefined;
  refreshFailed: boolean;
}) {
  const masteryByKey = new Map(mastery?.items.map((item) => [item.key, item]));
  return (
    <aside aria-labelledby="course-competency-heading" className="border-t border-slate-200 pt-7 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
      <h2 className="text-lg font-semibold" id="course-competency-heading">Competency context</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">Persisted progress for competencies mapped to this course.</p>
      {isPending ? <div className="mt-5 space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div> : null}
      {error && !mastery ? (
        <StatusState className="mt-5" state="error" title="Progress is temporarily unavailable">
          Course materials remain available while competency progress recovers.
        </StatusState>
      ) : null}
      {refreshFailed && mastery ? (
        <p className="mt-5 border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-950" role="status">
          Showing the last loaded competency progress.
        </p>
      ) : null}
      {mastery ? (
        course.competencies.length ? (
          <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
            {course.competencies.map((competency) => {
              const progress = masteryByKey.get(competency.key);
              const state = progress?.state ?? "not_started";
              return (
                <li className="py-4" key={competency.key}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{competency.title}</p>
                    <Badge tone={statusTone(state)}>{humanize(state)}</Badge>
                  </div>
                  {competency.plain_language ? <p className="mt-2 text-sm leading-6 text-slate-600">{competency.plain_language}</p> : null}
                  {progress?.proof ? (
                    <p className="mt-2 text-xs font-medium text-emerald-800">
                      Evidence recorded {formatDate(progress.proof.demonstrated_at)}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-slate-600">This course does not have mapped competencies yet.</p>
        )
      ) : null}
    </aside>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}
