import {
  AlertTriangle,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Compass,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Users
} from "lucide-react";
import { assessments, auditEvents, courses, degreePlan, evaluatorQueue, mentorRoster, student } from "./data/mockPlatform";
import { Alert, Badge, Button, Panel, ProgressBar, Skeleton, StatusState, Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui";

const studentNav = ["Home", "Degree Plan", "Courses", "Assessments", "Support", "Messages", "Resources", "Settings"];

function statusTone(status: string) {
  if (["Completed", "Passed", "On track", "Ready for Assessment"].includes(status)) return "success";
  if (["Blocked", "Needs outreach", "Revision Needed"].includes(status)) return "danger";
  if (["In Review", "Scheduled", "Submitted"].includes(status)) return "warning";
  return "info";
}

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3" href="#main">
        Skip to content
      </a>
      <div className="grid min-h-screen lg:grid-cols-[272px_1fr]">
        <aside className="border-r border-border bg-card px-5 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold">Night Owl</p>
              <p className="text-sm text-muted-foreground">Learning Platform</p>
            </div>
          </div>
          <nav className="mt-8 space-y-1" aria-label="Student navigation">
            {studentNav.map((item, index) => (
              <a
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  index === 0 ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                }`}
                href={`#${item.toLowerCase().replaceAll(" ", "-")}`}
                key={item}
              >
                {index === 0 ? <LayoutDashboard size={18} aria-hidden="true" /> : <Compass size={18} aria-hidden="true" />}
                {item}
              </a>
            ))}
          </nav>
        </aside>

        <main id="main" className="px-5 py-5 lg:px-8">
          <header className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">{student.program}</p>
              <h1 className="text-3xl font-bold tracking-normal">Welcome back, {student.name}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative">
                <span className="sr-only">Search resources</span>
                <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} aria-hidden="true" />
                <input className="h-10 w-full rounded-md border border-input bg-card pl-10 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-72" placeholder="Search courses, support, policies" />
              </label>
              <Button variant="secondary"><Bell size={16} aria-hidden="true" />Notifications</Button>
            </div>
          </header>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
            <section className="space-y-5" aria-label="Student dashboard">
              <Alert aria-label="Assessment blocker needs attention" tone="danger">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex gap-3">
                    <AlertTriangle className="mt-1 text-danger" aria-hidden="true" />
                    <div>
                      <h2 className="text-lg font-bold">Assessment blocker needs attention</h2>
                      <p className="text-sm text-foreground">Cloud Security is waiting on prerequisite evidence from Linux Foundations.</p>
                    </div>
                  </div>
                  <Button variant="secondary">Review blocker</Button>
                </div>
              </Alert>

              <div className="grid gap-5 md:grid-cols-3">
                <Panel>
                  <p className="text-sm text-muted-foreground">Current term</p>
                  <p className="mt-2 text-2xl font-bold">Jun 1 - Nov 30</p>
                  <ProgressBar value={54} label="Term progress" />
                </Panel>
                <Panel>
                  <p className="text-sm text-muted-foreground">Completed courses</p>
                  <p className="mt-2 text-3xl font-bold">{student.completedCourses}</p>
                  <p className="text-sm text-muted-foreground">{student.remainingCourses} remaining in program</p>
                </Panel>
                <Panel>
                  <p className="text-sm text-muted-foreground">Assigned mentor</p>
                  <p className="mt-2 text-2xl font-bold">{student.mentor}</p>
                  <Button className="mt-4 w-full" variant="secondary"><HeartHandshake size={16} aria-hidden="true" />Message mentor</Button>
                </Panel>
              </div>

              <Panel>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-xl font-bold">Next best action</h2>
                    <p className="text-muted-foreground">{student.nextAction.detail}</p>
                  </div>
                  <Button><FileCheck2 size={16} aria-hidden="true" />{student.nextAction.target}</Button>
                </div>
              </Panel>

              <section className="grid gap-4 lg:grid-cols-3" aria-label="Visible platform states">
                <StatusState
                  action={<Button variant="secondary">Refresh plan</Button>}
                  state="success"
                  title="Plan synced"
                >
                  Degree plan updates were saved for student and mentor views.
                </StatusState>
                <StatusState state="loading" title="Loading recommendations">
                  <div className="mt-3 space-y-2">
                    <Skeleton className="h-3 w-11/12" />
                    <Skeleton className="h-3 w-8/12" />
                  </div>
                </StatusState>
                <StatusState
                  action={<Button disabled variant="secondary">No evidence to upload</Button>}
                  state="empty"
                  title="No pending artifacts"
                >
                  New uploads appear here after an evaluator requests revision.
                </StatusState>
              </section>

              <section id="courses" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Active courses</h2>
                  <Button variant="ghost">View all</Button>
                </div>
                <div className="grid gap-4 lg:grid-cols-3">
                  {courses.map((course) => (
                    <Panel key={course.id} className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-muted-foreground">{course.code}</p>
                          <h3 className="text-lg font-bold">{course.title}</h3>
                        </div>
                        <Badge tone={statusTone(course.status)}>{course.status}</Badge>
                      </div>
                      <ProgressBar value={course.progress} label="Course progress" />
                      <ProgressBar value={course.readiness} label="Assessment readiness" />
                      <p className="text-sm text-muted-foreground">{course.lastActivity}</p>
                      <Button className="w-full" disabled={course.status === "Blocked"} variant="secondary"><BookOpen size={16} aria-hidden="true" />Open course</Button>
                    </Panel>
                  ))}
                </div>
              </section>

              <section id="degree-plan" className="grid gap-5 lg:grid-cols-2">
                <Panel>
                  <h2 className="text-xl font-bold">Degree plan</h2>
                  <div className="mt-4 space-y-3">
                    {degreePlan.map((item) => (
                      <div className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0" key={item.course}>
                        <div>
                          <p className="font-semibold">{item.course}</p>
                          <p className="text-sm text-muted-foreground">{item.credits} competency units{item.blocker ? ` - ${item.blocker}` : ""}</p>
                        </div>
                        <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                </Panel>
                <Panel>
                  <h2 className="text-xl font-bold">Competency graph</h2>
                  <div className="mt-4 space-y-3">
                    {courses[0].competencies.map((competency, index) => (
                      <div className="flex items-center justify-between gap-3" key={competency}>
                        <span>{competency}</span>
                        <Badge tone={index < 2 ? "success" : "warning"}>{index < 2 ? "Demonstrated" : "Under Review"}</Badge>
                      </div>
                    ))}
                  </div>
                </Panel>
              </section>
            </section>

            <aside className="space-y-5" aria-label="Assessment and support summary">
              <Panel id="assessments">
                <h2 className="text-xl font-bold">Assessment center</h2>
                <Tabs className="mt-4" defaultValue="ready">
                  <TabsList aria-label="Assessment queues">
                    <TabsTrigger value="ready">Ready</TabsTrigger>
                    <TabsTrigger value="submitted">Submitted</TabsTrigger>
                    <TabsTrigger value="errors">Issues</TabsTrigger>
                  </TabsList>
                  <TabsContent className="space-y-4" value="ready">
                    {assessments.slice(0, 1).map((assessment) => (
                      <div className="rounded-md border border-border p-3" key={assessment.id}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{assessment.course}</p>
                          <Badge tone={statusTone(assessment.status)}>{assessment.status}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{assessment.type} - {assessment.eligibility}</p>
                        <Button className="mt-3 w-full" variant="secondary"><CalendarCheck size={16} aria-hidden="true" />{assessment.action}</Button>
                      </div>
                    ))}
                  </TabsContent>
                  <TabsContent className="space-y-4" value="submitted">
                    {assessments.slice(1).map((assessment) => (
                      <div className="rounded-md border border-border p-3" key={assessment.id}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{assessment.course}</p>
                          <Badge tone={statusTone(assessment.status)}>{assessment.status}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{assessment.type} - {assessment.eligibility}</p>
                        <Button className="mt-3 w-full" variant="secondary"><CalendarCheck size={16} aria-hidden="true" />{assessment.action}</Button>
                      </div>
                    ))}
                  </TabsContent>
                  <TabsContent value="errors">
                    <StatusState
                      action={<Button variant="destructive">Resolve revision</Button>}
                      state="error"
                      title="One rubric revision needs review"
                    >
                      Faculty feedback is ready for the Cloud Security artifact.
                    </StatusState>
                  </TabsContent>
                </Tabs>
              </Panel>

              <Panel>
                <h2 className="text-xl font-bold">Mentor workbench</h2>
                <div className="mt-4 space-y-3">
                  {mentorRoster.map((row) => (
                    <div className="grid grid-cols-[1fr_auto] gap-2 text-sm" key={row.name}>
                      <div>
                        <p className="font-semibold">{row.name}</p>
                        <p className="text-muted-foreground">{row.pace}</p>
                      </div>
                      <Badge tone={statusTone(row.risk)}>{row.risk}</Badge>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <h2 className="text-xl font-bold">Evaluator queue</h2>
                <div className="mt-4 space-y-3">
                  {evaluatorQueue.map((item) => (
                    <div className="flex items-start justify-between gap-3 text-sm" key={item.id}>
                      <div>
                        <p className="font-semibold">{item.id}</p>
                        <p className="text-muted-foreground">{item.course} - {item.age}</p>
                      </div>
                      <Badge tone="info">{item.status}</Badge>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel>
                <h2 className="text-xl font-bold">Admin health</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><ShieldCheck className="text-success" aria-hidden="true" /><p className="font-semibold">OIDC</p><p className="text-muted-foreground">Healthy</p></div>
                  <div><Users className="text-warning" aria-hidden="true" /><p className="font-semibold">CRM</p><p className="text-muted-foreground">Stubbed</p></div>
                  <div><ClipboardCheck className="text-success" aria-hidden="true" /><p className="font-semibold">Events</p><p className="text-muted-foreground">Active</p></div>
                  <div><BookOpen className="text-warning" aria-hidden="true" /><p className="font-semibold">Open edX</p><p className="text-muted-foreground">Mock adapter</p></div>
                </div>
              </Panel>

              <Panel>
                <h2 className="text-xl font-bold">Recent audit events</h2>
                <ol className="mt-4 space-y-3">
                  {auditEvents.map((event) => (
                    <li className="text-sm" key={`${event.event}-${event.time}`}>
                      <p className="font-semibold">{event.event}</p>
                      <p className="text-muted-foreground">{event.actor} - {event.subject}</p>
                    </li>
                  ))}
                </ol>
              </Panel>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
