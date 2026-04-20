import * as cheerio from 'cheerio';
import { config } from '../config/index.js';

interface ScrapedContent {
  title: string;
  content: string;
  url: string;
}

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\r\n\t]+/g, '\n')
    .trim();
}

function extractTitle($: cheerio.CheerioAPI): string {
  // Try various title sources in order of preference
  return (
    $('meta[property="og:title"]').attr('content') ||
    $('meta[name="twitter:title"]').attr('content') ||
    $('title').text() ||
    $('h1').first().text() ||
    'Untitled'
  );
}

function extractMainContent($: cheerio.CheerioAPI): string {
  // Remove unwanted elements
  $('script, style, nav, header, footer, aside, .advertisement, .ad, .sidebar, .comments, .social-share, .related-posts').remove();
  
  // Try to find main content areas
  const mainSelectors = [
    'article',
    'main',
    '[role="main"]',
    '.post-content',
    '.article-content',
    '.entry-content',
    '.content',
    '#content',
  ];
  
  let content = '';
  
  for (const selector of mainSelectors) {
    const element = $(selector).first();
    if (element.length > 0) {
      content = element.text();
      break;
    }
  }
  
  // Fallback to body if no main content found
  if (!content) {
    content = $('body').text();
  }
  
  return cleanText(content);
}

export async function scrapeUrl(url: string): Promise<ScrapedContent> {
  try {
    // Validate URL
    const parsedUrl = new URL(url);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Only HTTP and HTTPS URLs are supported');
    }
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
    }
    
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const title = extractTitle($);
    const content = extractMainContent($);
    
    if (!content || content.length < 50) {
      throw new Error('Could not extract meaningful content from the page');
    }
    
    return {
      title,
      content,
      url,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Scraping failed: ${error.message}`);
    }
    throw new Error('Scraping failed: Unknown error');
  }
}
