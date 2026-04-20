import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), 'backend', '.env') });

export const config = {
  PORT: parseInt(process.env.PORT || '3001', 10),
  QDRANT_URL: process.env.QDRANT_URL || 'http://qdrant:6333',
  OLLAMA_URL: process.env.OLLAMA_URL || 'http://ollama:11434',
  EMBEDDING_MODEL: process.env.EMBEDDING_MODEL || 'nomic-embed-text',
  LLM_MODEL: process.env.LLM_MODEL || 'llama3.2',
  CHUNK_SIZE: parseInt(process.env.CHUNK_SIZE || '1000', 10),
  CHUNK_OVERLAP: parseInt(process.env.CHUNK_OVERLAP || '100', 10),
  DATABASE_URL: process.env.DATABASE_URL || './data/chatwithme.db',
};
