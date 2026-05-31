import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SkillsPage } from './SkillsPage'

vi.mock('../hooks/useAuthEmployee', () => ({
  useAuthEmployee: () => ({ employee: { id: 'e1', org_id: 'o1' } }),
}))

vi.mock('../hooks/useSkills', () => ({
  useSkills: () => ({ data: [], isPending: false }),
}))

vi.mock('../hooks/useCategories', () => ({
  useCategories: () => ({ data: [], isPending: false }),
  useCreateCategory: () => ({ mutate: vi.fn() }),
  useUpdateCategory: () => ({ mutate: vi.fn() }),
  useDeleteCategory: () => ({ mutate: vi.fn() }),
}))

vi.mock('../hooks/useSkillMutations', () => ({
  useCreateSkill: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteSkill: () => ({ mutate: vi.fn() }),
  useUpdateSkill: () => ({ mutate: vi.fn() }),
}))

vi.mock('../hooks/useFocusSkills', () => ({
  useToggleFocusSkill: () => ({ mutate: vi.fn() }),
}))

vi.mock('../hooks/useSuggestSkills', () => ({
  useSuggestSkills: () => ({ mutateAsync: vi.fn(), isPending: false }),
}))

vi.mock('../lib/supabase', () => ({
  supabase: {},
}))

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      {children}
    </QueryClientProvider>
  )
}

describe('SkillsPage', () => {
  it('renders the Skills heading', () => {
    render(<SkillsPage />, { wrapper })
    expect(screen.getByText('Skills')).toBeInTheDocument()
  })

  it('renders the Add Category button', () => {
    render(<SkillsPage />, { wrapper })
    expect(screen.getByRole('button', { name: /add category/i })).toBeInTheDocument()
  })
})
