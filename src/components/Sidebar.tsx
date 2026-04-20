import React, { useState, useEffect } from 'react'
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X,
  Settings,
  PanelLeftClose,
  PanelLeft,
  BookOpen
} from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { useConversationStore } from '@/stores'
import { KnowledgeBaseSidebar } from './KnowledgeBaseSidebar'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  onOpenSettings: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, onOpenSettings }) => {
  const { 
    conversations, 
    currentConversation, 
    loadConversations, 
    createConversation, 
    selectConversation, 
    deleteConversation,
    renameConversation 
  } = useConversationStore()
  
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [kbOpen, setKbOpen] = useState(false)
  
  useEffect(() => {
    loadConversations()
  }, [loadConversations])
  
  const handleNewChat = async () => {
    await createConversation()
  }
  
  const handleStartEdit = (id: string, title: string) => {
    setEditingId(id)
    setEditTitle(title)
  }
  
  const handleSaveEdit = async () => {
    if (editingId && editTitle.trim()) {
      await renameConversation(editingId, editTitle.trim())
    }
    setEditingId(null)
    setEditTitle('')
  }
  
  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
  }
  
  return (
    <>
      <div className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col bg-zinc-900 border-r border-zinc-800 transition-all duration-300',
        isOpen ? 'w-64' : 'w-0 overflow-hidden'
      )}>
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <h1 className="font-bold text-lg">Chats</h1>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-zinc-800 rounded transition-colors"
          >
            <PanelLeftClose size={20} />
          </button>
        </div>
        
        <div className="p-2">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={cn(
                'group flex items-center gap-2 rounded-lg mb-1 transition-colors',
                currentConversation?.id === conv.id 
                  ? 'bg-zinc-700' 
                  : 'hover:bg-zinc-800'
              )}
            >
              {editingId === conv.id ? (
                <div className="flex-1 flex items-center gap-1 p-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit()
                      if (e.key === 'Escape') handleCancelEdit()
                    }}
                    className="flex-1 bg-zinc-800 px-2 py-1 rounded text-sm outline-none"
                    autoFocus
                  />
                  <button onClick={handleSaveEdit} className="p-1 hover:bg-zinc-600 rounded">
                    <Check size={14} />
                  </button>
                  <button onClick={handleCancelEdit} className="p-1 hover:bg-zinc-600 rounded">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => selectConversation(conv.id)}
                    className="flex-1 text-left p-2"
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquare size={16} className="text-zinc-500" />
                      <span className="truncate text-sm">{conv.title}</span>
                    </div>
                    <div className="text-xs text-zinc-500 mt-1 ml-6">
                      {formatDate(conv.updatedAt)}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 pr-2 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStartEdit(conv.id, conv.title)
                      }}
                      className="p-1 hover:bg-zinc-600 rounded"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteConversation(conv.id)
                      }}
                      className="p-1 hover:bg-red-600 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        
        <div className="border-t border-zinc-800 p-2">
          <button
            onClick={() => setKbOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-300"
          >
            <BookOpen size={18} />
            Knowledge Base
          </button>
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Settings size={18} />
            Settings
          </button>
        </div>
      </div>
      
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed top-4 left-4 z-20 p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
        >
          <PanelLeft size={20} />
        </button>
      )}
      
      {/* Knowledge Base Sidebar */}
      <KnowledgeBaseSidebar isOpen={kbOpen} />
      
      {kbOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setKbOpen(false)}
        />
      )}
    </>
  )
}
