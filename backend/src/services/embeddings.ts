import { config } from '../config/index.js';

interface OllamaEmbeddingResponse {
  embedding: number[];
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  const embeddings: number[][] = [];
  
  // Generate embeddings one at a time to avoid overwhelming Ollama
  // TODO: Consider batching if performance is an issue
  for (const text of texts) {
    const response = await fetch(`${config.OLLAMA_URL}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.EMBEDDING_MODEL,
        prompt: text,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to generate embedding: ${response.statusText}`);
    }
    
    const data: OllamaEmbeddingResponse = await response.json();
    embeddings.push(data.embedding);
  }
  
  return embeddings;
}

export async function generateSingleEmbedding(text: string): Promise<number[]> {
  const embeddings = await generateEmbeddings([text]);
  return embeddings[0];
}
