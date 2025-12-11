import axios from 'axios';
import * as cheerio from 'cheerio';

export const scrapeUrl = async (url: string) => {
  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; StashBot/1.0)',
      },
      timeout: 10000, // 10s timeout
    });

    const $ = cheerio.load(data);

    // Remove scripts, styles, and other non-content elements
    $('script').remove();
    $('style').remove();
    $('nav').remove();
    $('footer').remove();
    $('header').remove();
    $('iframe').remove();

    const title = $('title').text().trim() || 'No Title';
    
    // Get text from body, aiming for the main content
    // This is a naive implementation; a real one would use Readability or similar.
    const text = $('body').text().replace(/\s+/g, ' ').trim();

    // Truncate text to avoid token limits (approx 10k chars)
    const truncatedText = text.slice(0, 15000);

    return { title, text: truncatedText };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    throw new Error('Failed to scrape URL');
  }
};
