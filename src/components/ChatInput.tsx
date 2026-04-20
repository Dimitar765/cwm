import React, { useState, useRef, useEffect } from 'react'
import { Send, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useModelStore, useConversationStore } from '@/stores'
import { RagChatToggle } from './RagChatToggle'

export const ChatInput: React.FC = () => {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { selectedModel } = useModelStore()
  const { 
    isStreaming, 
    sendMessage, 
    stopStreaming, 
    currentConversation, 
    createConversation,
    isRagMode,
    setRagMode,
    isCreating,
    error,
    clearError,
  } = useConversationStore()
  
  const MAX_HEIGHT = 200
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const newHeight = Math.min(textareaRef.current.scrollHeight, MAX_HEIGHT)
      textareaRef.current.style.height = `${newHeight}px`
    }
  }, [input])
  
  const handleSubmit = async () => {
    if (!input.trim() || isStreaming || isCreating) return
    
    const message = input.trim()
    setInput('')
    
    if (!currentConversation) {
      await createConversation()
      if (!useConversationStore.getState().currentConversation) return
    }
    
    await sendMessage(message)
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }
  
  return (
    <div className="border-t border-zinc-800 bg-zinc-900 p-4">
      <div className="max-w-4xl mx-auto">
        {error && (
          <div className="mb-3 px-3 py-2 bg-red-900/50 border border-red-800 rounded-lg text-sm text-red-200 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-red-200">✕</button>
          </div>
        )}
        <div className="relative flex items-end gap-2 bg-zinc-800 rounded-xl p-2">
          <RagChatToggle 
            isEnabled={isRagMode} 
            onToggle={setRagMode}
            disabled={isStreaming}
          />
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={selectedModel ? `Message ${selectedModel}...` : 'Select a model to start chatting...'}
            disabled={!selectedModel}
            rows={1}
            className={cn(
              'flex-1 bg-transparent resize-none outline-none text-white placeholder-zinc-500',
              'px-3 py-2 text-sm leading-relaxed',
              'max-h-[200px] overflow-y-auto',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            style={{ maxHeight: `${MAX_HEIGHT}px` }}
          />
          {isStreaming ? (
            <button
              onClick={stopStreaming}
              className="flex-shrink-0 p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              <Square size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || !selectedModel}
              className={cn(
                'flex-shrink-0 p-2 rounded-lg transition-colors',
                input.trim() && selectedModel
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-zinc-700 cursor-not-allowed opacity-50'
              )}
            >
              <Send size={18} />
            </button>
          )}
        </div>
        <div className="text-xs text-zinc-500 mt-2 text-center">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  )
}
