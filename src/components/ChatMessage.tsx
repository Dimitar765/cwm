import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, User, Bot } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Message } from '@/types'

interface ChatMessageProps {
  message: Message
  isStreaming?: boolean
  streamingContent?: string
}

const CodeBlock: React.FC<{
  language: string
  children: string
}> = ({ language, children }) => {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <div className="relative group my-4 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between bg-zinc-800 px-4 py-2 text-xs text-zinc-400">
        <span>{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-white transition-colors"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{ margin: 0, borderRadius: 0 }}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  )
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  isStreaming, 
  streamingContent 
}) => {
  const isUser = message.role === 'user'
  const content = isStreaming ? streamingContent : message.content
  
  return (
    <div className={cn(
      'flex gap-4 p-4 md:p-6',
      isUser ? 'bg-transparent' : 'bg-zinc-800/50'
    )}>
      <div className={cn(
        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
        isUser ? 'bg-blue-600' : 'bg-emerald-600'
      )}>
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="flex-1 min-w-0 prose prose-invert max-w-none">
        <div className="text-sm font-medium text-zinc-400 mb-1">
          {isUser ? 'You' : message.model || 'Assistant'}
        </div>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '')
              const isInline = !match && !String(children).includes('\n')
              
              if (isInline) {
                return (
                  <code className="bg-zinc-700 px-1.5 py-0.5 rounded text-sm" {...props}>
                    {children}
                  </code>
                )
              }
              
              return (
                <CodeBlock language={match ? match[1] : ''}>
                  {String(children).replace(/\n$/, '')}
                </CodeBlock>
              )
            },
            pre({ children }) {
              return <>{children}</>
            },
          }}
        >
          {content || ''}
        </ReactMarkdown>
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-white animate-pulse ml-1" />
        )}
      </div>
    </div>
  )
}