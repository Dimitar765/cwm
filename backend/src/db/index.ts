import Database from 'better-sqlite3';
import { config } from '../config/index.js';
import fs from 'fs';
import path from 'path';

const dbPath = config.DATABASE_URL;
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source TEXT NOT NULL CHECK(source IN ('upload', 'scrape')),
    source_url TEXT,
    file_path TEXT,
    content TEXT NOT NULL,
    word_count INTEGER NOT NULL DEFAULT 0,
    chunk_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'completed', 'failed')),
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chunks (
    id TEXT PRIMARY KEY,
    document_id TEXT NOT NULL,
    content TEXT NOT NULL,
    index INTEGER NOT NULL,
    metadata TEXT NOT NULL DEFAULT '{}',
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_chunks_document_id ON chunks(document_id);
  CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
`);

export const dbPrepare = {
  insertDocument: db.prepare(`
    INSERT INTO documents (id, title, source, source_url, file_path, content, word_count, chunk_count, status, error, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `),
  
  getDocumentById: db.prepare(`
    SELECT * FROM documents WHERE id = ?
  `),
  
  getAllDocuments: db.prepare(`
    SELECT * FROM documents ORDER BY created_at DESC
  `),
  
  updateDocumentStatus: db.prepare(`
    UPDATE documents SET status = ?, error = ?, chunk_count = ?, updated_at = datetime('now') WHERE id = ?
  `),
  
  deleteDocument: db.prepare(`
    DELETE FROM documents WHERE id = ?
  `),
  
  insertChunk: db.prepare(`
    INSERT INTO chunks (id, document_id, content, index, metadata)
    VALUES (?, ?, ?, ?, ?)
  `),
  
  getChunksByDocumentId: db.prepare(`
    SELECT * FROM chunks WHERE document_id = ? ORDER BY index ASC
  `),
  
  deleteChunksByDocumentId: db.prepare(`
    DELETE FROM chunks WHERE document_id = ?
  `),
};

export { db };
