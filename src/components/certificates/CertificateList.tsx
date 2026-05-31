import { useState } from 'react'
import { Award, Plus, Trash2, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react'
import { useEmployeeCertificates, useDeleteCertificate, useRenewCertificate } from '../../hooks/useCertificates'
import { AddCertificateModal } from './AddCertificateModal'
import { Badge } from '../ui/Badge'
import type { CertificateWithStatus } from '../../lib/types'

const STATUS_CONFIG = {
  active: { badge: 'success' as const, icon: CheckCircle, label: 'Active' },
  renewed: { badge: 'success' as const, icon: RefreshCw, label: 'Renewed' },
  expiring_soon: { badge: 'warning' as const, icon: AlertTriangle, label: 'Expiring Soon' },
  expired: { badge: 'danger' as const, icon: AlertTriangle, label: 'Expired' },
}

interface CertificateListProps {
  employeeId: string
  orgId: string
  canEdit?: boolean
}

export function CertificateList({ employeeId, orgId, canEdit }: CertificateListProps) {
  const { data: certs, isPending } = useEmployeeCertificates(employeeId)
  const { mutate: deleteCert } = useDeleteCertificate()
  const { mutate: renewCert } = useRenewCertificate()
  const [showAdd, setShowAdd] = useState(false)
  const [renewingId, setRenewingId] = useState<string | null>(null)
  const [renewDate, setRenewDate] = useState('')

  if (isPending) return null

  function handleRenew(cert: CertificateWithStatus) {
    if (renewingId === cert.id && renewDate) {
      renewCert({ id: cert.id, newExpiresAt: renewDate })
      setRenewingId(null)
      setRenewDate('')
    } else {
      setRenewingId(cert.id)
      // Default to 1 year from today
      const next = new Date()
      next.setFullYear(next.getFullYear() + 1)
      setRenewDate(next.toISOString().slice(0, 10))
    }
  }

  const active = certs?.filter(c => c.computed_status === 'active' || c.computed_status === 'renewed') ?? []
  const expiring = certs?.filter(c => c.computed_status === 'expiring_soon') ?? []
  const expired = certs?.filter(c => c.computed_status === 'expired') ?? []

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award size={16} className="text-accent" />
          <h3 className="text-sm font-bold text-ink">Certificates</h3>
          {certs && certs.length > 0 && (
            <span className="text-xs text-ink-muted">({certs.length})</span>
          )}
        </div>
        {canEdit && (
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-border text-ink-secondary hover:bg-canvas transition-colors"
          >
            <Plus size={12} /> Add
          </button>
        )}
      </div>

      {(!certs || certs.length === 0) && (
        <p className="text-xs text-ink-muted">No certificates tracked yet.</p>
      )}

      {/* Expiring soon — show alert */}
      {expiring.length > 0 && (
        <div className="mb-3 p-3 rounded-lg bg-warning/5 border border-warning/20">
          <p className="text-xs font-semibold text-warning mb-2">
            <AlertTriangle size={12} className="inline mr-1" />
            {expiring.length} certificate{expiring.length !== 1 ? 's' : ''} expiring within 30 days
          </p>
          {expiring.map(cert => (
            <CertRow key={cert.id} cert={cert} canEdit={canEdit} onDelete={deleteCert} onRenew={handleRenew} renewingId={renewingId} renewDate={renewDate} setRenewDate={setRenewDate} />
          ))}
        </div>
      )}

      {/* Expired */}
      {expired.length > 0 && (
        <div className="mb-3 p-3 rounded-lg bg-danger/5 border border-danger/20">
          <p className="text-xs font-semibold text-danger mb-2">
            {expired.length} expired
          </p>
          {expired.map(cert => (
            <CertRow key={cert.id} cert={cert} canEdit={canEdit} onDelete={deleteCert} onRenew={handleRenew} renewingId={renewingId} renewDate={renewDate} setRenewDate={setRenewDate} />
          ))}
        </div>
      )}

      {/* Active */}
      {active.length > 0 && (
        <div className="space-y-2">
          {active.map(cert => (
            <CertRow key={cert.id} cert={cert} canEdit={canEdit} onDelete={deleteCert} onRenew={handleRenew} renewingId={renewingId} renewDate={renewDate} setRenewDate={setRenewDate} />
          ))}
        </div>
      )}

      {showAdd && (
        <AddCertificateModal orgId={orgId} employeeId={employeeId} onClose={() => setShowAdd(false)} />
      )}
    </div>
  )
}

function CertRow({
  cert, canEdit, onDelete, onRenew, renewingId, renewDate, setRenewDate,
}: {
  cert: CertificateWithStatus
  canEdit?: boolean
  onDelete: (id: string) => void
  onRenew: (cert: CertificateWithStatus) => void
  renewingId: string | null
  renewDate: string
  setRenewDate: (d: string) => void
}) {
  const status = STATUS_CONFIG[cert.computed_status]
  const Icon = status.icon

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas group">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Icon size={14} className={`shrink-0 ${cert.computed_status === 'active' || cert.computed_status === 'renewed' ? 'text-success' : cert.computed_status === 'expiring_soon' ? 'text-warning' : 'text-danger'}`} />
        <div className="min-w-0">
          <p className="text-sm text-ink font-medium truncate">{cert.name}</p>
          <p className="text-[10px] text-ink-muted">{cert.issuer}{cert.credential_id ? ` · ${cert.credential_id}` : ''}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Badge variant={status.badge}>{status.label}</Badge>
        {cert.days_until_expiry != null && (
          <span className="text-[10px] text-ink-muted w-16 text-right">
            {cert.days_until_expiry > 0 ? `${cert.days_until_expiry}d left` : `${Math.abs(cert.days_until_expiry)}d ago`}
          </span>
        )}
        {!cert.expires_at && (
          <span className="text-[10px] text-ink-muted w-16 text-right">No expiry</span>
        )}
        {canEdit && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {cert.expires_at && (
              <button
                onClick={() => onRenew(cert)}
                className="p-1 rounded text-ink-muted hover:text-accent hover:bg-accent/10 transition-colors"
                title="Renew"
              >
                <RefreshCw size={12} />
              </button>
            )}
            <button
              onClick={() => { if (window.confirm(`Delete "${cert.name}"?`)) onDelete(cert.id) }}
              className="p-1 rounded text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors"
              title="Delete"
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>
      {renewingId === cert.id && (
        <div className="flex items-center gap-2 ml-2">
          <input
            type="date"
            value={renewDate}
            onChange={e => setRenewDate(e.target.value)}
            className="px-2 py-1 text-xs rounded border border-border bg-surface text-ink"
          />
          <button
            onClick={() => onRenew(cert)}
            className="px-2 py-1 text-xs rounded bg-accent text-white"
          >
            Confirm
          </button>
        </div>
      )}
    </div>
  )
}
