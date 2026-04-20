import { generateSingleEmbedding } from './embeddings.js';
import { search, ensureCollection } from './qdrant.js';
import { dbPrepare } from '../db/index.js';
import { config } from '../config/index.js';
import type { SearchResult, RagResponse } from '../types/index.js';

export async function initializeRag(): Promise<void> {
  await ensureCollection();
}

export async function performRagQuery(
  query: string,
  limit: number = 5
): Promise<RagResponse> {
  // Generate embedding for the query
  const queryEmbedding = await generateSingleEmbedding(query);
  
  // Search in Qdrant
  const searchResults = await search(queryEmbedding, limit);
  
  if (searchResults.length === 0) {
    return {
      message: '',
      sources: [],
    };
  }
  
  // Get document details for each result
  const sources = await Promise.all(
    searchResults.map(async (result) => {
      const doc = dbPrepare.getDocumentById.get(result.chunk.documentId);
      return {
        documentId: result.chunk.documentId,
        title: doc?.title || 'Unknown',
        sourceUrl: doc?.source_url || undefined,
        chunkContent: result.chunk.content,
      };
    })
  );
  
  // Build RAG prompt
  const context = searchResults
    .map((r, i) => `[Source ${i + 1}]\n${r.chunk.content}`)
    .join('\n\n---\n\n');
  
  const ragPrompt = `You are a helpful AI assistant. Use the following context from the user's knowledge base to answer their question. If the context doesn't contain relevant information to answer the question, say so.

Context:
${context}

Question: ${query}

Answer:`;
  
  return {
    message: ragPrompt,
    sources,
  };
}

export async function* streamRagChat(
  query: string,
  previousMessages: Array<{ role: string; content: string }>,
  model: string = config.LLM_MODEL
): AsyncGenerator<string> {
  const { message: ragPrompt, sources } = await performRagQuery(query);
  
  // Build messages including RAG context
  const messages = [
    ...previousMessages,
    { role: 'user', content: ragPrompt },
  ];
  
  // Stream from Ollama
  const response = await fetch(`${config.OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`Ollama request failed: ${response.statusText}`);
  }
  
  if (!response.body) {
    throw new Error('No response body');
  }
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          if (data.message?.content) {
            yield data.message.content;
          }
        } catch {
          // Skip invalid JSON
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
