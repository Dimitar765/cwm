import React, { useEffect, useRef } from 'react'
import { MessageSquare } from 'lucide-react'
import { ChatMessage } from './ChatMessage'
import { SourceCitations } from './SourceCitations'
import { useConversationStore } from '@/stores'

export const ChatArea: React.FC = () => {
  const { currentConversation, isStreaming, streamingContent, sources, isRagMode } = useConversationStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentConversation?.messages, streamingContent, sources])

  if (!currentConversation) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-zinc-500">
          <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-medium mb-2">No conversation selected</h2>
          <p>Start a new chat from the sidebar</p>
        </div>
      </div>
    )
  }

  const messages = currentConversation.messages
  const lastMessage = messages[messages.length - 1]

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 ? (
        <div className="h-full flex items-center justify-center">
          <div className="text-center text-zinc-500">
            <h2 className="text-xl font-medium mb-2">Start a conversation</h2>
            <p>Type a message below to begin</p>
            {isRagMode && (
              <p className="mt-2 text-sm text-blue-400">
                Using knowledge base - sources will be cited
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          {messages.slice(0, -1).map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
          {lastMessage && (
            <div>
              <ChatMessage
                key={lastMessage.id}
                message={lastMessage}
                isStreaming={isStreaming && lastMessage.role === 'assistant'}
                streamingContent={streamingContent}
              />
              {/* Show sources for the last assistant message when in RAG mode */}
              {!isStreaming && lastMessage.role === 'assistant' && isRagMode && sources.length > 0 && (
                <div className="px-4 md:px-6 pb-4">
                  <SourceCitations sources={sources} />
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  )
}
