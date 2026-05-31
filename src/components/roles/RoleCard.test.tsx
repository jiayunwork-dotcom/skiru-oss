import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { RoleCard } from './RoleCard'
import type { RoleWithSkillSets } from '../../lib/types'

const mockRole: RoleWithSkillSets = {
  id: 'r1',
  org_id: 'o1',
  name: 'Frontend Engineer',
  description: 'Builds UIs.',
  created_at: '2026-03-28T00:00:00Z',
  skill_sets: [
    {
      id: 'rss1',
      role_id: 'r1',
      skill_set_id: 'ss1',
      priority: 'critical',
      skill_set: {
        id: 'ss1',
        org_id: 'o1',
        name: 'React',
        sort_order: 1,
        created_at: '2026-03-28T00:00:00Z',
      },
    },
  ],
}

describe('RoleCard', () => {
  it('renders role name and description', () => {
    render(<RoleCard role={mockRole} onDelete={vi.fn()} />)
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument()
    expect(screen.getByText('Builds UIs.')).toBeInTheDocument()
  })

  it('renders skill set tags', () => {
    render(<RoleCard role={mockRole} onDelete={vi.fn()} />)
    expect(screen.getByText('React')).toBeInTheDocument()
  })

  it('calls onDelete when delete button is clicked', () => {
    const onDelete = vi.fn()
    render(<RoleCard role={mockRole} onDelete={onDelete} />)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith('r1')
  })
})
