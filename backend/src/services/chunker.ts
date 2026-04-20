import { config } from '../config/index.js';

export function chunkText(
  text: string,
  chunkSize: number = config.CHUNK_SIZE,
  overlap: number = config.CHUNK_OVERLAP
): string[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();
    if (!trimmedParagraph) continue;
    
    // If single paragraph exceeds chunk size, split by sentences
    if (trimmedParagraph.length > chunkSize) {
      // Save current chunk if non-empty
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        // Keep overlap from end
        const overlapText = currentChunk.slice(-overlap);
        currentChunk = overlapText;
      }
      
      // Split long paragraph by sentences
      const sentences = trimmedParagraph.split(/(?<=[.!?])\s+/);
      for (const sentence of sentences) {
        if ((currentChunk + sentence).length > chunkSize && currentChunk.trim()) {
          chunks.push(currentChunk.trim());
          const overlapText = currentChunk.slice(-overlap);
          currentChunk = overlapText + sentence;
        } else {
          currentChunk += (currentChunk ? ' ' : '') + sentence;
        }
      }
    } else if ((currentChunk + '\n\n' + trimmedParagraph).length > chunkSize) {
      // Current chunk is full, push it
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        // Keep overlap from end
        const overlapText = currentChunk.slice(-overlap);
        currentChunk = overlapText;
      }
      currentChunk += (currentChunk ? '\n\n' : '') + trimmedParagraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + trimmedParagraph;
    }
  }
  
  // Don't forget the last chunk
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}
