const Parser = require('rss-parser');
const db = require('../db');
const { parseArticle } = require('./locationParser');

const parser = new Parser();

const RSS_FEEDS = [
  { name: 'Reuters World', url: 'https://feeds.reuters.com/Reuters/worldNews' },
  { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { name: 'Times of Israel', url: 'https://www.timesofisrael.com/feed/' },
  { name: 'Jerusalem Post', url: 'https://www.jpost.com/Rss/RssFeedsHeadlines.aspx' },
];

const KEYWORDS = [
  'missile', 'ballistic', 'rocket', 'strike', 'airstrike', 'attack',
  'drone', 'intercept', 'iron dome', 'air defense', 'launch', 'explosion',
  'iran', 'israel', 'tehran', 'tel aviv', 'hezbollah', 'hamas'
];

function matchesKeywords(text) {
  const lower = (text || '').toLowerCase();
  return KEYWORDS.some(kw => lower.includes(kw));
}

async function fetchRSSFeeds() {
  let newCount = 0;

  for (const feed of RSS_FEEDS) {
    try {
      const result = await parser.parseURL(feed.url);

      for (const item of result.items) {
        const text = `${item.title} ${item.contentSnippet || item.content || ''}`;
        if (!matchesKeywords(text)) continue;
        if (item.link && await db.existsByUrl(item.link)) continue;

        const description = item.contentSnippet || item.content || '';
        const parsed = parseArticle(item.title, description);

        await db.insert({
          title: item.title,
          description,
          ...parsed,
          source: feed.name,
          source_url: item.link || '',
          occurred_at: item.isoDate || new Date().toISOString()
        });

        newCount++;
      }
    } catch (err) {
      console.error(`RSS fetch failed for ${feed.name}:`, err.message);
    }
  }

  if (newCount > 0) console.log(`RSS: added ${newCount} new events`);
}

module.exports = { fetchRSSFeeds };
