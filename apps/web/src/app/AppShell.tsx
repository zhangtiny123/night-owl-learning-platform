import {
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  History,
  Gauge,
  GraduationCap,
  ListChecks,
  LogOut,
  Menu,
  MoonStar,
  Radar,
  UsersRound,
  X
} from "lucide-react"
import { type ReactNode, useState } from "react"
import type { Principal } from "@/api/contracts"
import { useAuth } from "@/auth/AuthProvider"
import { Button } from "@/components/ui"
import { Link, useNavigation } from "./navigation"

const studentNavItems = [
  { href: "/student", label: "Overview", icon: Gauge },
  { href: "/student/courses", label: "Courses", icon: BookOpen },
  { href: "/student/progress", label: "Progress", icon: GraduationCap },
  { href: "/student/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/student/support", label: "Support", icon: HeartHandshake }
]

const evaluatorNavItems = [{ href: "/evaluator", label: "Evaluation queue", icon: ListChecks }]
const mentorNavItems = [{ href: "/mentor", label: "Roster", icon: UsersRound }]
const adminNavItems = [
  { href: "/admin/operations", label: "Operations", icon: Radar },
  { href: "/admin/audit", label: "Audit trail", icon: History }
]

const navigationByRole = {
  admin: adminNavItems,
  evaluator: evaluatorNavItems,
  mentor: mentorNavItems,
  student: studentNavItems
} as const

export function AppShell({ children, principal }: { children: ReactNode; principal: Principal }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useNavigation()
  const { signOut } = useAuth()
  const navItems =
    navigationByRole[principal.role as keyof typeof navigationByRole] ?? studentNavItems

  const navigation = (
    <nav
      aria-label={`${principal.role.charAt(0).toUpperCase()}${principal.role.slice(1)} workspace`}
      className="space-y-1"
    >
      {navItems.map(({ href, icon: Icon, label }) => {
        const active =
          href === "/student"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${
              active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
            href={href}
            key={href}
            onClick={() => setMobileOpen(false)}
          >
            <Icon aria-hidden="true" size={18} />
            {label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2"
        href="#main-content"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-slate-950 px-4 py-6 text-white lg:flex">
        <Brand />
        <div className="mt-10 flex-1">{navigation}</div>
        <Account principal={principal} signOut={signOut} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
        <Brand compact />
        <Button
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((open) => !open)}
          variant="ghost"
        >
          {mobileOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
        </Button>
      </header>
      {mobileOpen ? (
        <div className="fixed inset-x-0 top-16 z-20 border-b border-slate-800 bg-slate-950 p-4 text-white lg:hidden">
          {navigation}
          <div className="mt-4 border-t border-white/10 pt-4">
            <Account principal={principal} signOut={signOut} />
          </div>
        </div>
      ) : null}

      <main className="min-h-screen lg:pl-64" id="main-content">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
          {children}
        </div>
      </main>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
        <MoonStar aria-hidden="true" size={19} />
      </span>
      <div className={compact ? "text-slate-950" : "text-white"}>
        <p className="text-sm font-semibold leading-none">Night Owl</p>
        <p className={`mt-1 text-xs ${compact ? "text-slate-500" : "text-slate-400"}`}>
          Learning workspace
        </p>
      </div>
    </div>
  )
}

function Account({ principal, signOut }: { principal: Principal; signOut: () => Promise<void> }) {
  return (
    <div>
      <p className="truncate text-sm font-medium text-white">Verified {principal.role}</p>
      <p className="mt-1 truncate text-xs text-slate-400">{principal.actor_id}</p>
      <button
        className="mt-4 flex min-h-10 items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
        onClick={() => void signOut()}
        type="button"
      >
        <LogOut aria-hidden="true" size={16} /> Sign out
      </button>
      <Link
        className="mt-3 flex min-h-10 items-center gap-2 text-xs font-medium text-slate-400 hover:text-white"
        href={`/legacy/${encodeURIComponent(principal.role)}`}
      >
        <MoonStar aria-hidden="true" size={15} /> Legacy preview
      </Link>
    </div>
  )
}
