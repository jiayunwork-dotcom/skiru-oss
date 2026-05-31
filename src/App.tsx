import { Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { RequireAuth } from './components/layout/RequireAuth'
import { RequireAdmin } from './components/layout/RequireAdmin'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { lazy, Suspense } from 'react'

const DashboardPage       = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const MatrixPage          = lazy(() => import('./pages/MatrixPage').then(m => ({ default: m.MatrixPage })))
const EmployeesPage       = lazy(() => import('./pages/EmployeesPage').then(m => ({ default: m.EmployeesPage })))
const EmployeeProfilePage = lazy(() => import('./pages/EmployeeProfilePage').then(m => ({ default: m.EmployeeProfilePage })))
const GapAnalysisPage     = lazy(() => import('./pages/GapAnalysisPage').then(m => ({ default: m.GapAnalysisPage })))
const RolesAndSkillsPage  = lazy(() => import('./pages/RolesAndSkillsPage').then(m => ({ default: m.RolesAndSkillsPage })))
const TeamsPage           = lazy(() => import('./pages/TeamsPage').then(m => ({ default: m.TeamsPage })))
const ReportsPage         = lazy(() => import('./pages/ReportsPage').then(m => ({ default: m.ReportsPage })))
const SettingsPage        = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })))

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard"     element={<Suspense fallback={null}><DashboardPage /></Suspense>} />
        <Route path="/matrix"        element={<Suspense fallback={null}><MatrixPage /></Suspense>} />
        <Route path="/employees"     element={<RequireAdmin><Suspense fallback={null}><EmployeesPage /></Suspense></RequireAdmin>} />
        <Route path="/employees/:id" element={<Suspense fallback={null}><EmployeeProfilePage /></Suspense>} />
        <Route path="/gap-analysis"  element={<RequireAdmin><Suspense fallback={null}><GapAnalysisPage /></Suspense></RequireAdmin>} />
        <Route path="/roles-skills"  element={<RequireAdmin><Suspense fallback={null}><RolesAndSkillsPage /></Suspense></RequireAdmin>} />
        <Route path="/skills"        element={<Navigate to="/roles-skills" replace />} />
        <Route path="/roles"         element={<Navigate to="/roles-skills" replace />} />
        <Route path="/teams"         element={<RequireAdmin><Suspense fallback={null}><TeamsPage /></Suspense></RequireAdmin>} />
        <Route path="/reports"       element={<Suspense fallback={null}><ReportsPage /></Suspense>} />
<Route path="/settings"      element={<Suspense fallback={null}><SettingsPage /></Suspense>} />
      </Route>
    </Routes>
  )
}
