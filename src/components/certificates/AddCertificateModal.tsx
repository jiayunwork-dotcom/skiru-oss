import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { useCreateCertificate } from '../../hooks/useCertificates'
import { useSkills } from '../../hooks/useSkills'

interface AddCertificateModalProps {
  orgId: string
  employeeId: string
  onClose: () => void
}

export function AddCertificateModal({ orgId, employeeId, onClose }: AddCertificateModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const [name, setName] = useState('')
  const [issuer, setIssuer] = useState('')
  const [credentialId, setCredentialId] = useState('')
  const [skillId, setSkillId] = useState('')
  const [issuedAt, setIssuedAt] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [notes, setNotes] = useState('')

  const { mutate: createCert, isPending } = useCreateCertificate()
  const { data: skills } = useSkills()

  function handleSave() {
    if (!name.trim() || !issuer.trim() || !issuedAt) return
    createCert(
      {
        org_id: orgId,
        employee_id: employeeId,
        name: name.trim(),
        issuer: issuer.trim(),
        credential_id: credentialId.trim() || undefined,
        skill_id: skillId || null,
        issued_at: issuedAt,
        expires_at: expiresAt || null,
        notes: notes.trim() || undefined,
      },
      { onSuccess: onClose }
    )
  }

  return (
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
      <div className="pointer-events-auto bg-surface border border-border rounded-2xl shadow-xl w-full max-w-md animate-modal">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-semibold text-ink">Add Certificate</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:bg-canvas transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Certificate Name *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="AWS Solutions Architect"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Issuer *</label>
              <input
                type="text"
                value={issuer}
                onChange={e => setIssuer(e.target.value)}
                placeholder="Amazon Web Services"
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Credential ID</label>
              <input
                type="text"
                value={credentialId}
                onChange={e => setCredentialId(e.target.value)}
                placeholder="ABC-123-XYZ"
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Related Skill</label>
            <select
              value={skillId}
              onChange={e => setSkillId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              <option value="">None</option>
              {skills?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Issued Date *</label>
              <input
                type="date"
                value={issuedAt}
                onChange={e => setIssuedAt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-secondary block mb-1">Expires</label>
              <input
                type="date"
                value={expiresAt}
                onChange={e => setExpiresAt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink-secondary block mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional notes…"
              className="w-full px-3 py-2 rounded-lg border border-border bg-surface text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-ink-secondary hover:bg-canvas transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || !issuer.trim() || !issuedAt || isPending}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50 hover:bg-accent/90 transition-colors"
          >
            {isPending ? 'Adding…' : 'Add Certificate'}
          </button>
        </div>
      </div>
      </div>
    </div>
  )
}
