const axios = require('axios');
const db = require('../db');
const { parseArticle } = require('./locationParser');

const SUBREDDITS = ['worldnews', 'iran', 'israelpalestine', 'MiddleEastNews'];

const KEYWORDS = [
  'missile', 'ballistic', 'rocket', 'strike', 'airstrike', 'attack',
  'drone', 'intercept', 'iron dome', 'air defense', 'launch',
  'iran', 'israel', 'tehran', 'tel aviv', 'hezbollah'
];

function matchesKeywords(text) {
  const lower = (text || '').toLowerCase();
  return KEYWORDS.some(kw => lower.includes(kw));
}

async function fetchRedditFeeds() {
  let newCount = 0;

  for (const sub of SUBREDDITS) {
    try {
      const response = await axios.get(`https://www.reddit.com/r/${sub}/new.json?limit=25`, {
        headers: { 'User-Agent': 'missile-tracker/1.0' },
        timeout: 10000
      });

      const posts = response.data?.data?.children || [];

      for (const post of posts) {
        const { title, selftext, permalink, created_utc } = post.data;
        const text = `${title} ${selftext}`;
        if (!matchesKeywords(text)) continue;

        const sourceUrl = `https://reddit.com${permalink}`;
        if (await db.existsByUrl(sourceUrl)) continue;

        const description = selftext ? selftext.substring(0, 500) : '';
        const parsed = parseArticle(title, description);

        await db.insert({
          title,
          description,
          ...parsed,
          source: `Reddit r/${sub}`,
          source_url: sourceUrl,
          occurred_at: new Date(created_utc * 1000).toISOString()
        });

        newCount++;
      }
    } catch (err) {
      console.error(`Reddit fetch failed for r/${sub}:`, err.message);
    }
  }

  if (newCount > 0) console.log(`Reddit: added ${newCount} new events`);
}

module.exports = { fetchRedditFeeds };
