import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, CalendarDays,
  ClipboardCheck, BookOpen, GraduationCap
} from 'lucide-react'

const nav = [
  { to: '/',                icon: LayoutDashboard, label: 'Dashboard'       },
  { to: '/eleves',          icon: Users,            label: 'Élèves'          },
  { to: '/emploi-du-temps', icon: CalendarDays,     label: 'Emploi du temps' },
  { to: '/presences',       icon: ClipboardCheck,   label: 'Présences'       },
  { to: '/notes',           icon: BookOpen,          label: 'Notes'           },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-base-100 shadow flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-base-200 flex items-center gap-3">
        <GraduationCap className="w-8 h-8 text-primary" />
        <div>
          <p className="font-bold text-base leading-tight">ClasseManager</p>
          <p className="text-xs text-base-content/50">3ème A — 2024/2025</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-primary text-primary-content font-medium'
                  : 'text-base-content/60 hover:bg-base-200 hover:text-base-content'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-base-200">
        <div className="flex items-center gap-2">
          <div className="avatar placeholder">
            <div className="bg-primary/20 text-primary rounded-full w-8 text-xs">
              <span>PR</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium leading-tight">Prof. Roger</p>
            <p className="text-xs text-base-content/40">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  )
}