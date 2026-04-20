import React, { useState } from 'react'
import { ChevronDown, ChevronUp, FileText, ExternalLink } from 'lucide-react'
import type { Source } from '@/types'

interface SourceCitationsProps {
  sources: Source[]
}

export const SourceCitations: React.FC<SourceCitationsProps> = ({ sources }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (sources.length === 0) return null

  return (
    <div className="mt-4 border-t border-zinc-800 pt-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
      >
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
        <FileText className="w-4 h-4" />
        <span>{sources.length} source{sources.length !== 1 ? 's' : ''}</span>
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-2">
          {sources.map((source, index) => (
            <div
              key={`${source.documentId}-${index}`}
              className="p-3 bg-zinc-800/50 rounded-lg"
            >
              <div className="flex items-start gap-2">
                <span className="text-xs font-mono text-blue-500 mt-0.5">
                  [{index + 1}]
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">
                    {source.title}
                  </p>
                  {source.sourceUrl && (
                    <a
                      href={source.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-zinc-500 hover:text-blue-400 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {source.sourceUrl}
                    </a>
                  )}
                  <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                    {source.chunkContent}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
