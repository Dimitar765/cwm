import React from 'react'
import { X, Sliders } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useModelStore } from '@/stores'

interface SettingsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const { options, setOptions } = useModelStore()
  
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-40 transition-opacity',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          'fixed right-0 top-0 bottom-0 w-80 bg-zinc-900 border-l border-zinc-800 z-50 transform transition-transform duration-300',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Sliders size={20} />
            <h2 className="font-bold">Model Settings</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Temperature: {options.temperature?.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={options.temperature ?? 0.7}
              onChange={(e) => setOptions({ temperature: parseFloat(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Higher = more creative, Lower = more focused
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Top P: {options.top_p?.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={options.top_p ?? 0.9}
              onChange={(e) => setOptions({ top_p: parseFloat(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Nucleus sampling threshold
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Top K: {options.top_k}
            </label>
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={options.top_k ?? 40}
              onChange={(e) => setOptions({ top_k: parseInt(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <p className="text-xs text-zinc-500 mt-1">
              Limit vocabulary to top K tokens
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Max Tokens: {options.num_predict === -1 ? 'Unlimited' : options.num_predict}
            </label>
            <input
              type="range"
              min="-1"
              max="4096"
              step="64"
              value={options.num_predict ?? -1}
              onChange={(e) => setOptions({ num_predict: parseInt(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <p className="text-xs text-zinc-500 mt-1">
              -1 = unlimited (model default)
            </p>
          </div>
          
          <div className="pt-4 border-t border-zinc-800">
            <button
              onClick={() => setOptions({
                temperature: 0.7,
                top_p: 0.9,
                top_k: 40,
                num_predict: -1,
              })}
              className="w-full px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
            >
              Reset to Defaults
            </button>
          </div>
        </div>
      </div>
    </>
  )
}