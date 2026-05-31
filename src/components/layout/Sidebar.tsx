import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Grid3X3, Users, BarChart2,
  BookOpen, GitBranch, FileText, Settings, LogOut
} from 'lucide-react'
import { useT } from '../../lib/i18n'
import { supabase } from '../../lib/supabase'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'

export function Sidebar() {
  const t = useT()
  const navigate = useNavigate()
  const { employee } = useAuthEmployee()
  const isAdmin = employee?.org_role === 'owner' || employee?.org_role === 'admin'

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard',    icon: LayoutDashboard, label: t('nav.dashboard'),    adminOnly: false },
    { to: '/matrix',       icon: Grid3X3,         label: t('nav.matrix'),       adminOnly: false },
    { to: '/employees',    icon: Users,            label: t('nav.employees'),    adminOnly: true },
    { to: '/gap-analysis', icon: BarChart2,        label: t('nav.gapAnalysis'),  adminOnly: true },
    { to: '/roles-skills', icon: BookOpen,         label: t('nav.rolesSkills'),  adminOnly: true },
    { to: '/teams',        icon: GitBranch,        label: t('nav.teams'),        adminOnly: true },
    { to: '/reports',      icon: FileText,         label: t('nav.reports'),      adminOnly: false },
  ].filter(item => !item.adminOnly || isAdmin)

  return (
    <aside className="w-[220px] flex-shrink-0 bg-surface border-r border-border flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <img src="/logo-skiru.svg" alt="Skiru" className="h-7" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-2 mb-2">{t('nav.mainMenu')}</p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-colors relative ${
                isActive
                  ? 'bg-accent-subtle text-accent before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-accent before:rounded-r'
                  : 'text-ink-secondary hover:bg-border-light hover:text-ink'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Settings & Logout at bottom */}
      <div className="px-3 pb-4 border-t border-border pt-3 space-y-0.5">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
              isActive
                ? 'bg-accent-subtle text-accent'
                : 'text-ink-secondary hover:bg-border-light hover:text-ink'
            }`
          }
        >
          <Settings size={16} />
          {t('nav.settings')}
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-ink-secondary hover:bg-border-light hover:text-ink"
        >
          <LogOut size={16} />
          {t('nav.logout')}
        </button>
      </div>
    </aside>
  )
}
