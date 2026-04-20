# Implementation Plan: ChatWithMe RAG Feature

## New Components

| Component | Purpose |
|-----------|---------|
| `KnowledgeBaseSidebar` | Document list + upload + scrape UI |
| `DocumentUpload` | Drag-drop file upload |
| `UrlScraper` | URL input + scrape button |
| `RagChatToggle` | Switch between direct/RAG mode |
| `SourceCitations` | Show sources in chat response |

### Modified Components

| Component | Changes |
|-----------|---------|
| `Sidebar.tsx` | Add Knowledge Base section |
| `ChatArea.tsx` | Handle RAG responses + sources |
| `ChatInput.tsx` | Toggle RAG mode |
| `conversationStore.ts` | Add `isRagMode` state |

---

## Implementation Steps

### Step 1: Infrastructure (1-2 hours)
- [x] Create `docker-compose.yml`
- [x] Start Qdrant and verify port 6333
- [x] Ensure Ollama is running

### Step 2: Backend Foundation (3-4 hours)
- [x] Initialize Node.js project
- [x] Set up Express + TypeScript
- [x] Create database schema
- [x] Implement document upload (multer)

### Step 3: Document Processing (4-6 hours)
- [x] Implement PDF loader
- [x] Implement Markdown/Text loader
- [x] Implement chunking logic
- [x] Implement embedding generation
- [x] Implement Qdrant upsert

### Step 4: Web Scraper (2-3 hours)
- [x] Implement URL scraping
- [x] Add content cleaning
- [x] Process scraped content through pipeline

### Step 5: RAG Pipeline (3-4 hours)
- [x] Implement semantic search
- [x] Build RAG prompt
- [x] Implement streaming response
- [x] Add source tracking

### Step 6: Frontend Integration (4-6 hours)
- [x] Add Knowledge Base UI section
- [x] Implement document upload UI
- [x] Add URL scrape UI
- [x] Connect RAG chat endpoint
- [x] Display sources in chat

### Step 7: Testing & Polish (2-3 hours)
- [ ] Test with 1000+ documents
- [ ] Optimize chunk sizes
- [ ] Add error handling
- [ ] UI polish

---

## Files Created/Modified

### Backend (new)
- `backend/src/services/documentLoader.ts` - PDF, Markdown, Text loaders
- `backend/src/services/chunker.ts` - Text chunking with overlap
- `backend/src/services/embeddings.ts` - Ollama embeddings
- `backend/src/services/qdrant.ts` - Qdrant REST API client
- `backend/src/services/scraper.ts` - URL scraping with cheerio
- `backend/src/services/rag.ts` - RAG pipeline
- `backend/src/services/index.ts` - Services export

### Backend (modified)
- `backend/src/routes/index.ts` - Document and chat endpoints
- `backend/src/config/index.ts` - Configuration

### Frontend (new)
- `src/components/KnowledgeBaseSidebar.tsx` - Knowledge base UI
- `src/components/DocumentUpload.tsx` - Drag-drop upload
- `src/components/UrlScraper.tsx` - URL scraping UI
- `src/components/RagChatToggle.tsx` - RAG mode toggle
- `src/components/SourceCitations.tsx` - Source display
- `src/utils/api.ts` - API utilities
- `src/types/index.ts` - Document, Source types

### Frontend (modified)
- `src/components/Sidebar.tsx` - Added KB button
- `src/components/ChatArea.tsx` - Sources display
- `src/components/ChatInput.tsx` - RAG toggle
- `src/stores/conversationStore.ts` - RAG mode state
- `src/components/index.ts` - Exports
