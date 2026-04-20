import React, { useEffect, useState } from 'react'
import { FileText, Trash2, Upload, ExternalLink, RefreshCw, FolderOpen } from 'lucide-react'
import { DocumentUpload } from './DocumentUpload'
import { UrlScraper } from './UrlScraper'
import { fetchDocuments, deleteDocument } from '@/utils/api'
import type { Document } from '@/types'
import { cn } from '@/lib/utils'

interface KnowledgeBaseSidebarProps {
  isOpen: boolean
}

export const KnowledgeBaseSidebar: React.FC<KnowledgeBaseSidebarProps> = ({ isOpen }) => {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'files' | 'upload' | 'scrape'>('files')

  const loadDocuments = async () => {
    setIsLoading(true)
    try {
      const docs = await fetchDocuments()
      setDocuments(docs)
    } catch (err) {
      console.error('Failed to load documents:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadDocuments()
    }
  }, [isOpen])

  const handleDelete = async (id: string) => {
    try {
      await deleteDocument(id)
      setDocuments(docs => docs.filter(d => d.id !== id))
    } catch (err) {
      console.error('Failed to delete document:', err)
    }
  }

  const getStatusColor = (status: Document['status']) => {
    switch (status) {
      case 'completed': return 'text-emerald-500'
      case 'processing': return 'text-yellow-500'
      case 'failed': return 'text-red-500'
      default: return 'text-zinc-500'
    }
  }

  if (!isOpen) return null

  return (
    <div className="w-80 h-full bg-zinc-900 border-l border-zinc-800 flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-zinc-800">
        <button
          onClick={() => setActiveTab('files')}
          className={cn(
            'flex-1 py-3 text-sm font-medium transition-colors',
            activeTab === 'files' 
              ? 'text-white border-b-2 border-blue-500' 
              : 'text-zinc-400 hover:text-white'
          )}
        >
          <FolderOpen className="w-4 h-4 inline-block mr-2" />
          Files
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={cn(
            'flex-1 py-3 text-sm font-medium transition-colors',
            activeTab === 'upload' 
              ? 'text-white border-b-2 border-blue-500' 
              : 'text-zinc-400 hover:text-white'
          )}
        >
          <Upload className="w-4 h-4 inline-block mr-2" />
          Upload
        </button>
        <button
          onClick={() => setActiveTab('scrape')}
          className={cn(
            'flex-1 py-3 text-sm font-medium transition-colors',
            activeTab === 'scrape' 
              ? 'text-white border-b-2 border-blue-500' 
              : 'text-zinc-400 hover:text-white'
          )}
        >
          <ExternalLink className="w-4 h-4 inline-block mr-2" />
          Scrape
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'files' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-white">Knowledge Base</h3>
              <button
                onClick={loadDocuments}
                disabled={isLoading}
                className="p-1 hover:bg-zinc-800 rounded transition-colors"
              >
                <RefreshCw className={cn('w-4 h-4 text-zinc-400', isLoading && 'animate-spin')} />
              </button>
            </div>
            
            {documents.length === 0 ? (
              <p className="text-sm text-zinc-500 text-center py-8">
                No documents yet. Upload or scrape some content.
              </p>
            ) : (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 bg-zinc-800/50 rounded-lg group"
                  >
                    <div className="flex items-start gap-3">
                      <FileText className="w-4 h-4 text-zinc-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {doc.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn('text-xs', getStatusColor(doc.status))}>
                            {doc.status}
                          </span>
                          <span className="text-xs text-zinc-600">
                            • {doc.chunk_count} chunks
                          </span>
                        </div>
                        {doc.source_url && (
                          <p className="text-xs text-zinc-500 truncate mt-1">
                            {doc.source_url}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1 opacity-0 group-hover:opacity-100 hover:bg-zinc-700 rounded transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'upload' && (
          <DocumentUpload onUploadComplete={loadDocuments} />
        )}

        {activeTab === 'scrape' && (
          <UrlScraper onScrapeComplete={loadDocuments} />
        )}
      </div>
    </div>
  )
}
