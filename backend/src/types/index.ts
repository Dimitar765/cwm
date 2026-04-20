export interface Document {
  id: string;
  title: string;
  source: 'upload' | 'scrape';
  sourceUrl?: string;
  filePath?: string;
  content: string;
  wordCount: number;
  chunkCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Chunk {
  id: string;
  documentId: string;
  content: string;
  index: number;
  metadata: Record<string, unknown>;
}

export interface SearchResult {
  chunk: Chunk;
  document: Document;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

export interface RagResponse {
  message: string;
  sources: {
    documentId: string;
    title: string;
    sourceUrl?: string;
    chunkContent: string;
  }[];
}
