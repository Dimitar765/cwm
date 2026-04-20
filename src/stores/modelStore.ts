import { create } from 'zustand'
import type { Model, ModelOptions } from '@/types'
import { fetchModels } from '@/utils/ollama'

interface ModelState {
  models: Model[]
  selectedModel: string | null
  options: ModelOptions
  isLoading: boolean
  error: string | null
  fetchModels: () => Promise<void>
  setSelectedModel: (model: string) => void
  setOptions: (options: Partial<ModelOptions>) => void
}

const DEFAULT_OPTIONS: ModelOptions = {
  temperature: 0.7,
  top_p: 0.9,
  top_k: 40,
  num_predict: -1,
}

export const useModelStore = create<ModelState>((set) => ({
  models: [],
  selectedModel: null,
  options: DEFAULT_OPTIONS,
  isLoading: false,
  error: null,
  
  fetchModels: async (): Promise<void> => {
    set({ isLoading: true, error: null })
    try {
      const models = await fetchModels()
      set({ 
        models, 
        isLoading: false,
        selectedModel: models.length > 0 ? models[0].name : null,
      })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch models',
        isLoading: false,
      })
    }
  },
  
  setSelectedModel: (model: string): void => set({ selectedModel: model }),
  setOptions: (options: Partial<ModelOptions>): void => set((state) => ({ options: { ...state.options, ...options } })),
}))