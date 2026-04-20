import { config } from '../config/index.js';
import type { SearchResult } from '../types/index.js';

const COLLECTION_NAME = 'documents';
const VECTOR_SIZE = 768;

async function qdrantRequest<T>(endpoint: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(`${config.QDRANT_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  
  if (!response.ok) {
    throw new Error(`Qdrant request failed: ${response.statusText}`);
  }
  
  return response.json();
}

export async function ensureCollection(): Promise<void> {
  const collections = await qdrantRequest<{ collections: { name: string }[] }>('/collections', 'GET');
  const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
  
  if (!exists) {
    await qdrantRequest(`/collections/${COLLECTION_NAME}`, 'PUT', {
      vectors: {
        size: VECTOR_SIZE,
        distance: 'Cosine',
      },
    });
  }
}

export async function upsertChunks(
  documentId: string,
  chunks: string[],
  embeddings: number[][]
): Promise<void> {
  const points = chunks.map((chunk, index) => ({
    id: `${documentId}_${index}`,
    vector: embeddings[index],
    payload: {
      documentId,
      chunkIndex: index,
      content: chunk,
    },
  }));
  
  await qdrantRequest(`/collections/${COLLECTION_NAME}/points`, 'PUT', { points });
}

export async function search(
  queryEmbedding: number[],
  limit: number = 5
): Promise<SearchResult[]> {
  interface ScrollResult {
    result: Array<{
      id: string;
      version: number;
      score: number;
      payload: Record<string, unknown>;
    }>;
  }

  const results = await qdrantRequest<ScrollResult>(`/collections/${COLLECTION_NAME}/points/search`, 'POST', {
    vector: queryEmbedding,
    limit,
    with_payload: true,
  });
  
  return results.result.map(result => ({
    chunk: {
      id: result.id,
      documentId: result.payload?.documentId as string,
      content: result.payload?.content as string,
      index: result.payload?.chunkIndex as number,
      metadata: {},
    },
    document: {
      id: result.payload?.documentId as string,
      title: '',
      source: 'upload',
      content: '',
      wordCount: 0,
      chunkCount: 0,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    score: result.score,
  }));
}

export async function deleteDocumentChunks(documentId: string): Promise<void> {
  interface ScrollResult {
    result: Array<{ id: string }>;
  }
  
  const scrollResult = await qdrantRequest<ScrollResult>(`/collections/${COLLECTION_NAME}/points/scroll`, 'POST', {
    filter: {
      must: [
        {
          key: 'documentId',
          match: { value: documentId },
        },
      ],
    },
    limit: 1000,
  });
  
  if (scrollResult.result && scrollResult.result.length > 0) {
    const ids = scrollResult.result.map(p => p.id);
    await qdrantRequest(`/collections/${COLLECTION_NAME}/points/delete`, 'POST', {
      points: ids,
    });
  }
}
