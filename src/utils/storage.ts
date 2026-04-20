import { openDB, DBSchema, IDBPDatabase } from 'idb'
import type { Conversation, Message } from '@/types'

interface ChatDBSchema extends DBSchema {
  conversations: {
    key: string
    value: Conversation
    indexes: { 'by-updated': number }
  }
}

const DB_NAME = 'chatwithme-db'
const DB_VERSION = 1

let db: IDBPDatabase<ChatDBSchema> | null = null

async function getDB(): Promise<IDBPDatabase<ChatDBSchema>> {
  if (db) return db
  
  db = await openDB<ChatDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(database) {
      const store = database.createObjectStore('conversations', { keyPath: 'id' })
      store.createIndex('by-updated', 'updatedAt')
    },
  })
  
  return db
}

export async function saveConversation(conversation: Conversation): Promise<void> {
  const database = await getDB()
  await database.put('conversations', conversation)
}

export async function getConversation(id: string): Promise<Conversation | undefined> {
  const database = await getDB()
  return database.get('conversations', id)
}

export async function getAllConversations(): Promise<Conversation[]> {
  const database = await getDB()
  const conversations = await database.getAllFromIndex('conversations', 'by-updated')
  return conversations.reverse()
}

export async function deleteConversation(id: string): Promise<void> {
  const database = await getDB()
  await database.delete('conversations', id)
}

export async function updateConversationTitle(id: string, title: string): Promise<void> {
  const database = await getDB()
  const conversation = await database.get('conversations', id)
  if (conversation) {
    conversation.title = title
    conversation.updatedAt = Date.now()
    await database.put('conversations', conversation)
  }
}

export async function addMessageToConversation(conversationId: string, message: Message): Promise<void> {
  const database = await getDB()
  const conversation = await database.get('conversations', conversationId)
  if (conversation) {
    conversation.messages.push(message)
    conversation.updatedAt = Date.now()
    if (conversation.messages.length === 1) {
      conversation.title = message.content.substring(0, 50) + (message.content.length > 50 ? '...' : '')
    }
    await database.put('conversations', conversation)
  }
}

export async function updateMessage(conversationId: string, messageId: string, content: string): Promise<void> {
  const database = await getDB()
  const conversation = await database.get('conversations', conversationId)
  if (conversation) {
    const message = conversation.messages.find(m => m.id === messageId)
    if (message) {
      message.content = content
      conversation.updatedAt = Date.now()
      await database.put('conversations', conversation)
    }
  }
}
