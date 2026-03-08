const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const eventsRouter = require('./routes/events');
const { fetchRSSFeeds } = require('./feeds/rss');
const { fetchRedditFeeds } = require('./feeds/reddit');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/events', eventsRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Schedule feed fetches every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  console.log('Fetching feeds...');
  await fetchRSSFeeds();
  await fetchRedditFeeds();
});

// Initial fetch on startup
(async () => {
  console.log('Running initial feed fetch...');
  await fetchRSSFeeds();
  await fetchRedditFeeds();
})();

app.listen(PORT, () => {
  console.log(`Missile Tracker backend running on http://localhost:${PORT}`);
});
