import fs from 'fs/promises';
import path from 'path';
import pdf from 'pdf-parse';

export async function loadPdf(filePath: string): Promise<string> {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdf(dataBuffer);
  return data.text;
}

export async function loadMarkdown(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf-8');
}

export async function loadText(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf-8');
}

export async function loadDocument(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  
  switch (ext) {
    case '.pdf':
      return loadPdf(filePath);
    case '.md':
    case '.markdown':
      return loadMarkdown(filePath);
    case '.txt':
    case '.text':
    case '.log':
      return loadText(filePath);
    default:
      // Try as text, fallback to empty string if fails
      try {
        return await loadText(filePath);
      } catch {
        throw new Error(`Unsupported file type: ${ext}`);
      }
  }
}

export function getFileExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

export function getFileName(filePath: string): string {
  return path.basename(filePath, path.extname(filePath));
}
