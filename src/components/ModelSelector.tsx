import React from 'react'
import { ChevronDown, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useModelStore } from '@/stores'
import { formatBytes } from '@/lib/utils'

export const ModelSelector: React.FC = () => {
  const { models, selectedModel, setSelectedModel, isLoading, error } = useModelStore()
  const [isOpen, setIsOpen] = React.useState(false)
  
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin" />
        Loading models...
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-400 text-sm">
        <AlertCircle size={16} />
        {error}
      </div>
    )
  }
  
  if (models.length === 0) {
    return (
      <div className="text-zinc-400 text-sm">
        No models installed. Run <code className="bg-zinc-800 px-1 rounded">ollama pull &lt;model&gt;</code> to install one.
      </div>
    )
  }
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
      >
        <span className="font-medium">{selectedModel || 'Select model'}</span>
        <ChevronDown size={16} className={cn('transition-transform', isOpen && 'rotate-180')} />
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-1 w-72 bg-zinc-800 rounded-lg shadow-xl z-20 overflow-hidden border border-zinc-700">
            {models.map((model) => (
              <button
                key={model.name}
                onClick={() => {
                  setSelectedModel(model.name)
                  setIsOpen(false)
                }}
                className={cn(
                  'w-full text-left px-3 py-2 hover:bg-zinc-700 transition-colors',
                  selectedModel === model.name && 'bg-zinc-700'
                )}
              >
                <div className="font-medium">{model.name}</div>
                <div className="text-xs text-zinc-400 flex gap-2">
                  <span>{formatBytes(model.size)}</span>
                  {model.details && (
                    <>
                      <span>•</span>
                      <span>{model.details.parameter_size}</span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}