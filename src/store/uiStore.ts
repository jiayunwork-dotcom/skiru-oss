import { create } from 'zustand'

interface UIStore {
  selectedTeam: string | null
  setSelectedTeam: (team: string | null) => void
  heatmapEnabled: boolean
  toggleHeatmap: () => void
  gapFilter: 'all' | 'critical' | 'high' | 'medium' | 'low'
  setGapFilter: (filter: UIStore['gapFilter']) => void
}

export const useUIStore = create<UIStore>((set) => ({
  selectedTeam: null,
  setSelectedTeam: (team) => set({ selectedTeam: team }),
  heatmapEnabled: true,
  toggleHeatmap: () => set((s) => ({ heatmapEnabled: !s.heatmapEnabled })),
  gapFilter: 'all',
  setGapFilter: (filter) => set({ gapFilter: filter }),
}))
