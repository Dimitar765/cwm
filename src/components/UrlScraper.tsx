import React, { useState } from 'react'
import { Link, Loader2 } from 'lucide-react'
import { scrapeUrl } from '@/utils/api'
import { cn } from '@/lib/utils'

interface UrlScraperProps {
  onScrapeComplete?: () => void
}

export const UrlScraper: React.FC<UrlScraperProps> = ({ onScrapeComplete }) => {
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsLoading(true)
    setError(null)

    try {
      await scrapeUrl(url)
      setUrl('')
      onScrapeComplete?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scraping failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-4 border-t border-zinc-800">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="relative">
          <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter URL to scrape..."
            disabled={isLoading}
            className={cn(
              'w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg',
              'text-sm text-white placeholder:text-zinc-500',
              'focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
              'disabled:opacity-50'
            )}
          />
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className={cn(
            'w-full py-2 px-4 rounded-lg text-sm font-medium',
            'bg-blue-600 hover:bg-blue-700 text-white',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'flex items-center justify-center gap-2'
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Scraping...
            </>
          ) : (
            'Scrape URL'
          )}
        </button>
        
        {error && (
          <p className="text-xs text-red-500">{error}</p>
        )}
      </form>
    </div>
  )
}
