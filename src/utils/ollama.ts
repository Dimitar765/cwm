import type { Model, ChatRequest, ChatResponse } from '@/types'

const OLLAMA_BASE_URL = 'http://localhost:11434'
const DEFAULT_TIMEOUT = 60000

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeout: number = DEFAULT_TIMEOUT,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  
  const signal = externalSignal 
    ? AbortSignal.any([externalSignal, controller.signal])
    : controller.signal
  
  try {
    const response = await fetch(url, { ...options, signal })
    return response
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function fetchModels(): Promise<Model[]> {
  const response = await fetchWithTimeout(`${OLLAMA_BASE_URL}/api/tags`)
  if (!response.ok) throw new Error('Failed to fetch models')
  const data = await response.json()
  return data.models || []
}

export async function chat(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetchWithTimeout(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...request, stream: false }),
  })
  if (!response.ok) throw new Error('Failed to send message')
  return response.json()
}

export async function* chatStream(
  request: ChatRequest,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const response = await fetchWithTimeout(
    `${OLLAMA_BASE_URL}/api/chat`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...request, stream: true }),
    },
    DEFAULT_TIMEOUT,
    signal
  )
  
  if (!response.ok) throw new Error('Failed to send message')
  
  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')
  
  const decoder = new TextDecoder()
  
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter(Boolean)
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line) as ChatResponse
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

export async function checkOllamaConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}
