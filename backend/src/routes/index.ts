import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import path from 'path';
import fs from 'fs/promises';
import {
  loadDocument,
  getFileName,
  chunkText,
  generateEmbeddings,
  upsertChunks,
  deleteDocumentChunks,
  scrapeUrl,
  streamRagChat,
  initializeRag,
} from '../services/index.js';
import { dbPrepare } from '../db/index.js';
import { config } from '../config/index.js';

const router = Router();

const chatSchema = z.object({
  model: z.string().min(1),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })).min(1),
  stream: z.boolean().optional(),
});

const ragChatSchema = z.object({
  message: z.string().min(1),
  model: z.string().optional(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })).optional(),
});

const scrapeSchema = z.object({
  url: z.string().url(),
  title: z.string().optional(),
});

// Initialize RAG on startup
initializeRag().catch(console.error);

// GET /api/documents - List all documents
router.get('/documents', async (_req: Request, res: Response) => {
  try {
    const documents = dbPrepare.getAllDocuments.all();
    res.json({ documents });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch documents' });
  }
});

// POST /api/documents - Upload a document
router.post('/documents', async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const documentId = uuidv4();
    const title = req.body.title || getFileName(req.file.originalname);

    // Save initial document record
    dbPrepare.insertDocument.run(
      documentId,
      title,
      'upload',
      null,
      req.file.path,
      '',
      0,
      0,
      'processing',
      null
    );

    // Process document asynchronously
    processDocument(documentId, req.file.path, title).catch(console.error);

    res.json({
      document: {
        id: documentId,
        title,
        status: 'processing',
      },
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to upload document' });
  }
});

// POST /api/documents/scrape - Scrape a URL
router.post('/documents/scrape', async (req: Request, res: Response) => {
  try {
    const parsed = scrapeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors });
    }
    
    const { url, title } = parsed.data;
    const documentId = uuidv4();
    const documentTitle = title || new URL(url).hostname;

    // Save initial document record
    dbPrepare.insertDocument.run(
      documentId,
      documentTitle,
      'scrape',
      url,
      null,
      '',
      0,
      0,
      'processing',
      null
    );

    // Process scraped content asynchronously
    processScrape(documentId, url, documentTitle).catch(console.error);

    res.json({
      document: {
        id: documentId,
        title: documentTitle,
        status: 'processing',
      },
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to scrape URL' });
  }
});

// DELETE /api/documents/:id - Delete a document
router.delete('/documents/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete from Qdrant
    await deleteDocumentChunks(id);

    // Delete from SQLite
    dbPrepare.deleteChunksByDocumentId.run(id);
    dbPrepare.deleteDocument.run(id);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete document' });
  }
});

// POST /api/chat - Regular chat (non-RAG)
router.post('/chat', async (req: Request, res: Response) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors });
    }
    
    const { model, messages, stream } = parsed.data;

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const response = await fetch(`${config.OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream: true,
        }),
      });

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(decoder.decode(value));
        }
      } finally {
        reader.releaseLock();
        res.end();
      }
    } else {
      const response = await fetch(`${config.OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
        }),
      });

      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Chat failed' });
  }
});

// POST /api/chat/rag - RAG chat
router.post('/chat/rag', async (req: Request, res: Response) => {
  try {
    const parsed = ragChatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors });
    }
    
    const { message, model, history } = parsed.data;
    const chatModel = model || config.LLM_MODEL;
    const previousMessages = history || [];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let fullResponse = '';

    for await (const chunk of streamRagChat(message, previousMessages, chatModel)) {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    // Get sources for the response
    const { sources } = await import('../services/rag.js').then(m => 
      m.performRagQuery(message)
    );

    res.write(`data: ${JSON.stringify({ done: true, sources })}\n\n`);
    res.end();
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'RAG chat failed' });
  }
});

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Background document processing
async function processDocument(documentId: string, filePath: string, title: string): Promise<void> {
  try {
    // Load document
    const content = await loadDocument(filePath);
    const wordCount = content.split(/\s+/).length;

    // Chunk text
    const chunks = chunkText(content);
    const chunkCount = chunks.length;

    // Generate embeddings
    const embeddings = await generateEmbeddings(chunks);

    // Store in Qdrant
    await upsertChunks(documentId, chunks, embeddings);

    // Save chunks to database
    for (let i = 0; i < chunks.length; i++) {
      dbPrepare.insertChunk.run(
        `${documentId}_${i}`,
        documentId,
        chunks[i],
        i,
        JSON.stringify({})
      );
    }

    // Update document status
    dbPrepare.updateDocumentStatus.run('completed', null, chunkCount, documentId);

    // Update document content
    const db = (await import('../db/index.js')).db;
    db.prepare(`UPDATE documents SET content = ?, word_count = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(content, wordCount, documentId);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Processing failed';
    dbPrepare.updateDocumentStatus.run('failed', errorMessage, 0, documentId);
    console.error(`Document processing failed for ${documentId}:`, error);
  }
}

// Background scrape processing
async function processScrape(documentId: string, url: string, title: string): Promise<void> {
  try {
    const scraped = await scrapeUrl(url);
    const content = scraped.content;
    const wordCount = content.split(/\s+/).length;

    // Chunk text
    const chunks = chunkText(content);
    const chunkCount = chunks.length;

    // Generate embeddings
    const embeddings = await generateEmbeddings(chunks);

    // Store in Qdrant
    await upsertChunks(documentId, chunks, embeddings);

    // Save chunks to database
    for (let i = 0; i < chunks.length; i++) {
      dbPrepare.insertChunk.run(
        `${documentId}_${i}`,
        documentId,
        chunks[i],
        i,
        JSON.stringify({ url })
      );
    }

    // Update document
    const db = (await import('../db/index.js')).db;
    db.prepare(`UPDATE documents SET content = ?, word_count = ?, chunk_count = ?, status = 'completed', title = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(content, wordCount, chunkCount, scraped.title || title, documentId);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Scraping failed';
    dbPrepare.updateDocumentStatus.run('failed', errorMessage, 0, documentId);
    console.error(`Scrape processing failed for ${documentId}:`, error);
  }
}

export default router;
