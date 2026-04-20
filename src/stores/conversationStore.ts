import { create } from 'zustand'
import type { Conversation, Message, Source } from '@/types'
import { generateId } from '@/lib/utils'
import { 
  saveConversation, 
  getAllConversations, 
  deleteConversation as deleteFromDB,
  getConversation,
  addMessageToConversation,
  updateConversationTitle,
} from '@/utils/storage'
import { chatStream } from '@/utils/ollama'
import { streamRagChat } from '@/utils/api'
import { useModelStore } from './modelStore'

interface ConversationState {
  conversations: Conversation[]
  currentConversation: Conversation | null
  isStreaming: boolean
  streamingContent: string
  isLoading: boolean
  isCreating: boolean
  error: string | null
  abortController: AbortController | null
  isRagMode: boolean
  sources: Source[]
  
  loadConversations: () => Promise<void>
  createConversation: () => Promise<Conversation>
  selectConversation: (id: string) => Promise<void>
  deleteConversation: (id: string) => Promise<void>
  renameConversation: (id: string, title: string) => Promise<void>
  sendMessage: (content: string) => Promise<void>
  stopStreaming: () => void
  setRagMode: (enabled: boolean) => void
  clearError: () => void
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  currentConversation: null,
  isStreaming: false,
  streamingContent: '',
  isLoading: false,
  isCreating: false,
  error: null,
  abortController: null,
  isRagMode: false,
  sources: [],
  
  clearError: (): void => set({ error: null }),
  
  loadConversations: async (): Promise<void> => {
    set({ isLoading: true, error: null })
    try {
      const conversations = await getAllConversations()
      set({ conversations, isLoading: false })
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : 'Failed to load conversations' })
    }
  },
  
  createConversation: async (): Promise<Conversation> => {
    set({ isCreating: true, error: null })
    const modelStore = useModelStore.getState()
    const conversation: Conversation = {
      id: generateId(),
      title: 'New Chat',
      model: modelStore.selectedModel || '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    }
    
    try {
      await saveConversation(conversation)
      set((state) => ({ 
        conversations: [conversation, ...state.conversations],
        currentConversation: conversation,
        sources: [],
        isCreating: false,
      }))
      return conversation
    } catch (error) {
      set({ isCreating: false, error: error instanceof Error ? error.message : 'Failed to create conversation' })
      throw error
    }
  },
  
  selectConversation: async (id: string): Promise<void> => {
    const conversation = await getConversation(id)
    if (conversation) {
      set({ currentConversation: conversation, sources: [] })
      useModelStore.getState().setSelectedModel(conversation.model)
    }
  },
  
  deleteConversation: async (id: string): Promise<void> => {
    await deleteFromDB(id)
    set((state) => ({
      conversations: state.conversations.filter(c => c.id !== id),
      currentConversation: state.currentConversation?.id === id ? null : state.currentConversation,
    }))
  },
  
  renameConversation: async (id: string, title: string): Promise<void> => {
    await updateConversationTitle(id, title)
    set((state) => ({
      conversations: state.conversations.map(c => 
        c.id === id ? { ...c, title } : c
      ),
      currentConversation: state.currentConversation?.id === id 
        ? { ...state.currentConversation, title } 
        : state.currentConversation,
    }))
  },
  
  setRagMode: (enabled: boolean): void => {
    set({ isRagMode: enabled, sources: [] })
  },
  
  sendMessage: async (content: string): Promise<void> => {
    const { currentConversation, isRagMode } = get()
    const { selectedModel, options } = useModelStore.getState()
    
    if (!currentConversation || !selectedModel) return
    
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }
    
    currentConversation.messages.push(userMessage)
    await addMessageToConversation(currentConversation.id, userMessage)
    
    const assistantMessageId = generateId()
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      model: selectedModel,
    }
    
    currentConversation.messages.push(assistantMessage)
    
    set(() => ({
      currentConversation: { ...currentConversation },
      isStreaming: true,
      streamingContent: '',
      abortController: new AbortController(),
      sources: [],
      error: null,
    }))
    
    try {
      const messages = currentConversation.messages
        .filter(m => m.role !== 'system' || m.content)
        .slice(0, -1)
        .map(m => ({ role: m.role, content: m.content }))
      
      let fullContent = ''
      let sources: Source[] = []
      
      if (isRagMode) {
        for await (const chunk of streamRagChat(content, selectedModel, messages)) {
          if (chunk.content) {
            fullContent += chunk.content
            set({ streamingContent: fullContent })
          }
          if (chunk.done && chunk.sources) {
            sources = chunk.sources
          }
        }
      } else {
        for await (const chunk of chatStream({
          model: selectedModel,
          messages: [...messages, { role: 'user', content }],
          options,
        }, get().abortController!.signal)) {
          fullContent += chunk
          set({ streamingContent: fullContent })
        }
      }
      
      assistantMessage.content = fullContent
      await addMessageToConversation(currentConversation.id, assistantMessage)
      
      set((state) => ({
        currentConversation: { 
          ...state.currentConversation!,
          messages: [...state.currentConversation!.messages.slice(0, -1), assistantMessage],
        },
        isStreaming: false,
        streamingContent: '',
        sources,
        abortController: null,
      }))
      
      await get().loadConversations()
      
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        const partialContent = get().streamingContent
        assistantMessage.content = partialContent || 'Response cancelled'
        await addMessageToConversation(currentConversation.id, assistantMessage)
      } else {
        const errorMessage = error instanceof Error ? error.message : 'Failed to send message'
        assistantMessage.content = errorMessage
        await addMessageToConversation(currentConversation.id, assistantMessage)
        set({ error: errorMessage })
      }
      set({ isStreaming: false, streamingContent: '', abortController: null })
    }
  },
  
  stopStreaming: (): void => {
    get().abortController?.abort()
    set({ abortController: null })
  },
}))
