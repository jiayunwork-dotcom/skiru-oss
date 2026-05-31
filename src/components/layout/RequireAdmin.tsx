import { Navigate } from 'react-router-dom'
import { useAuthEmployee } from '../../hooks/useAuthEmployee'

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { employee } = useAuthEmployee()

  if (!employee) return null // still loading

  if (employee.org_role !== 'owner' && employee.org_role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
