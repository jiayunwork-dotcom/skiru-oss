import { Award, AlertTriangle } from 'lucide-react'
import { useCertificates } from '../../hooks/useCertificates'
import { Badge } from '../ui/Badge'
import { Avatar } from '../ui/Avatar'

export function ExpiringCertsCard() {
  const { data: certs } = useCertificates()

  const expiring = certs?.filter(c =>
    c.computed_status === 'expiring_soon' || c.computed_status === 'expired'
  ).slice(0, 5) ?? []

  if (expiring.length === 0) return null

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Award size={14} className="text-warning" />
        <h3 className="text-sm font-bold text-ink">Certificate Alerts</h3>
        <Badge variant="warning">{expiring.length}</Badge>
      </div>
      <div className="space-y-2.5">
        {expiring.map(cert => (
          <div key={cert.id} className="flex items-center gap-2.5">
            <Avatar name={cert.employee_name} color={cert.avatar_color} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-ink truncate">{cert.name}</p>
              <p className="text-[10px] text-ink-muted">{cert.employee_name} · {cert.issuer}</p>
            </div>
            <div className="shrink-0 text-right">
              {cert.computed_status === 'expired' ? (
                <Badge variant="danger">Expired</Badge>
              ) : (
                <span className="flex items-center gap-1 text-[10px] text-warning font-medium">
                  <AlertTriangle size={10} />
                  {cert.days_until_expiry}d
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
