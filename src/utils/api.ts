import type { Document, Source } from '@/types'

const API_URL = 'http://localhost:3001/api'
const DEFAULT_TIMEOUT = 60000

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout: number = DEFAULT_TIMEOUT
): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await fetch(url, { ...options, signal: controller.signal })
    return response
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function fetchDocuments(): Promise<Document[]> {
  const response = await fetchWithTimeout(`${API_URL}/documents`)
  if (!response.ok) throw new Error('Failed to fetch documents')
  const data = await response.json()
  return data.documents
}

export async function uploadDocument(file: File, title?: string): Promise<Document> {
  const formData = new FormData()
  formData.append('file', file)
  if (title) formData.append('title', title)

  const response = await fetchWithTimeout(`${API_URL}/documents`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) throw new Error('Failed to upload document')
  const data = await response.json()
  return data.document
}

export async function scrapeUrl(url: string, title?: string): Promise<Document> {
  const response = await fetchWithTimeout(`${API_URL}/documents/scrape`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, title }),
  })
  if (!response.ok) throw new Error('Failed to scrape URL')
  const data = await response.json()
  return data.document
}

export async function deleteDocument(id: string): Promise<void> {
  const response = await fetchWithTimeout(`${API_URL}/documents/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Failed to delete document')
}

export async function* streamChat(
  model: string,
  messages: Array<{ role: string; content: string }>
): AsyncGenerator<string> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT)
  
  const response = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: true }),
    signal: controller.signal,
  })
  clearTimeout(timeoutId)

  if (!response.ok) throw new Error('Chat failed')
  if (!response.body) throw new Error('No response body')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n').filter(line => line.trim())
      for (const line of lines) {
        try {
          const data = JSON.parse(line)
          if (data.message?.content) {
            yield data.message.content
          }
        } catch {
          // Skip invalid JSON
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export async function* streamRagChat(
  message: string,
  model: string,
  history: Array<{ role: string; content: string }>
): AsyncGenerator<{ content: string; done?: boolean; sources?: Source[] }> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT)
  
  const response = await fetch(`${API_URL}/chat/rag`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, model, history }),
    signal: controller.signal,
  })
  clearTimeout(timeoutId)

  if (!response.ok) throw new Error('RAG chat failed')
  if (!response.body) throw new Error('No response body')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n').filter(line => line.trim())
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            yield data
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
