import { GoogleGenAI } from "@google/genai";
import { Article } from "../types";

// Initialize the API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

// Helper to parse a "DD/MM/YYYY" string into a Date object for sorting.
// Returns a very old date if parsing fails, so invalid dates go to the bottom.
const parseDateUK = (dateString: string): Date => {
  const parts = dateString.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (parts) {
    // parts[2] is month, parts[1] is day, parts[3] is year
    return new Date(parseInt(parts[3]), parseInt(parts[2]) - 1, parseInt(parts[1]));
  }
  // Fallback for unexpected date formats or "Recent"
  return new Date(0); 
};

// Helper to parse the custom text format we request from the model
// Format requested:
// HEADLINE: <text>
// DATE: <text>
// SUMMARY: <text>
// SOURCE_URL: <url>
// ===END_ITEM===
const parseNewsResponse = (text: string, category: 'loss' | 'merger'): Article[] => {
  const articles: Article[] = [];
  const items = text.split('===END_ITEM===');

  items.forEach((item) => {
    const headlineMatch = item.match(/HEADLINE:\s*(.+)/);
    const dateMatch = item.match(/DATE:\s*(.+)/);
    const summaryMatch = item.match(/SUMMARY:\s*(.+)/);
    const urlMatch = item.match(/SOURCE_URL:\s*(.+)/);

    if (headlineMatch && summaryMatch) {
      const url = urlMatch ? urlMatch[1].trim() : '';
      const headline = headlineMatch[1].trim();
      
      if (headline && url) {
        // Fix for btoa error: Use a simple hash function instead of btoa to handle Unicode characters safely
        let hash = 0;
        const uniqueString = headline + url;
        for (let i = 0; i < uniqueString.length; i++) {
          const char = uniqueString.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash; // Convert to 32bit integer
        }
        // Create a safe alphanumeric ID
        const id = 'news_' + Math.abs(hash).toString(36);

        articles.push({
          id, 
          headline,
          date: dateMatch ? dateMatch[1].trim() : '01/01/1970',
          summary: summaryMatch[1].trim(),
          url,
          category
        });
      }
    }
  });

  return articles;
};

export const fetchNewsArticles = async (
  category: 'loss' | 'merger', 
  year: number, 
  month: string,
  location: string = 'Worldwide'
): Promise<Article[]> => {
  
  const isUK = location === 'UK' || location === 'UK Only';
  
  // Explicitly define scope to ensure Worldwide includes UK
  const regionText = isUK 
    ? 'specifically in the United Kingdom (UK)' 
    : 'globally (Worldwide, including UK, US, Europe, Asia, and International markets)';

  const topic = category === 'loss' 
    ? `"Major Losses" ${regionText} in the insurance and reinsurance sector (catastrophes, large claims, man-made disasters)` 
    : `"Mergers and Acquisitions" (M&A) ${regionText} in the insurance and reinsurance sector`;

  // Construct time context based on filters
  let timeContext = '';
  if (month === 'all') {
    timeContext = `during the year ${year}`;
  } else {
    // Convert string '1' to 'January', etc.
    const monthName = new Date(year, parseInt(month) - 1).toLocaleString('default', { month: 'long' });
    timeContext = `in ${monthName} ${year}`;
  }

  // Explicit instruction for location filtering
  const locationInstruction = isUK 
      ? "Strictly filter for news involving UK companies, UK assets, or the UK insurance market."
      : "Include news from all regions (UK, US, Europe, Asia, etc). Do not exclude any region.";

  const prompt = `
    Find the top 20 most significant news articles published ${timeContext} related to ${topic}.
    
    You must use Google Search to find real articles published ${timeContext}.
    ${locationInstruction}
    
    Return 20 unique, distinct articles if available. Prioritize the most impactful events.
    
    Format each article exactly as follows in a text block, and separate them with "===END_ITEM===".
    Do not use Markdown formatting (like ** or ##) inside the fields.
    
    HEADLINE: [The Article Headline]
    DATE: [The publication date in DD/MM/YYYY format]
    SUMMARY: [A short paragraph summary of the event]
    SOURCE_URL: [The direct URL to the article found in search]
    ===END_ITEM===
    
    Do not include any introductory text or conclusion. Start directly with the first item.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || '';
    const parsed = parseNewsResponse(text, category);
    
    // Client-side deduplication based on URL
    const uniqueArticles = parsed.reduce((acc, current) => {
      const x = acc.find(item => item.url === current.url || item.headline === current.headline);
      if (!x) {
        return acc.concat([current]);
      } else {
        return acc;
      }
    }, [] as Article[]);

    // **FIX**: Sort articles by date, newest first.
    const sortedArticles = uniqueArticles.sort((a, b) => {
      const dateA = parseDateUK(a.date).getTime();
      const dateB = parseDateUK(b.date).getTime();
      return dateB - dateA; // Sort in descending order
    });

    return sortedArticles;

  } catch (error) {
    console.error(`Error fetching ${category} news:`, error);
    throw error;
  }
};