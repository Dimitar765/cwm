import React from 'react'
import { BookOpen, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RagChatToggleProps {
  isEnabled: boolean
  onToggle: (enabled: boolean) => void
  disabled?: boolean
}

export const RagChatToggle: React.FC<RagChatToggleProps> = ({ 
  isEnabled, 
  onToggle,
  disabled = false 
}) => {
  return (
    <button
      onClick={() => onToggle(!isEnabled)}
      disabled={disabled}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium',
        'transition-colors',
        isEnabled 
          ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30' 
          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      title={isEnabled ? 'Using knowledge base' : 'Using direct chat'}
    >
      {isEnabled ? (
        <>
          <BookOpen className="w-4 h-4" />
          <span>KB</span>
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4" />
          <span>AI</span>
        </>
      )}
    </button>
  )
}
