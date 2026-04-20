export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  model?: string
}

export interface Conversation {
  id: string
  title: string
  model: string
  createdAt: number
  updatedAt: number
  messages: Message[]
}

export interface Model {
  name: string
  modified_at: string
  size: number
  digest: string
  details?: {
    format: string
    family: string
    parameter_size: string
    quantization_level: string
  }
}

export interface ModelResponse {
  models: Model[]
}

export interface ChatRequest {
  model: string
  messages: Array<{ role: string; content: string }>
  stream?: boolean
  options?: ModelOptions
}

export interface ModelOptions {
  temperature?: number
  top_p?: number
  top_k?: number
  num_predict?: number
  stop?: string[]
}

export interface ChatResponse {
  model: string
  created_at: string
  message: {
    role: string
    content: string
  }
  done: boolean
  total_duration?: number
  load_duration?: number
  prompt_eval_count?: number
  eval_count?: number
  eval_duration?: number
}

export interface Document {
  id: string
  title: string
  source: 'upload' | 'scrape'
  source_url?: string
  file_path?: string
  content: string
  word_count: number
  chunk_count: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  error?: string
  created_at: string
  updated_at: string
}

export interface Source {
  documentId: string
  title: string
  sourceUrl?: string
  chunkContent: string
}
