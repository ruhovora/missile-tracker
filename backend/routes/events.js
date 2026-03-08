const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    res.json(await db.getAll());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await db.getById(parseInt(req.params.id));
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req, res) => {
  const {
    title, description, event_type,
    origin_lat, origin_lng, origin_name,
    target_lat, target_lng, target_name,
    source, source_url, occurred_at
  } = req.body;

  if (!title || !occurred_at) {
    return res.status(400).json({ error: 'title and occurred_at are required' });
  }

  try {
    const created = await db.insert({
      title, description: description || '',
      event_type: event_type || 'unknown',
      origin_lat: origin_lat ? parseFloat(origin_lat) : null,
      origin_lng: origin_lng ? parseFloat(origin_lng) : null,
      origin_name: origin_name || '',
      target_lat: target_lat ? parseFloat(target_lat) : null,
      target_lng: target_lng ? parseFloat(target_lng) : null,
      target_name: target_name || '',
      source: source || 'manual',
      source_url: source_url || '',
      occurred_at
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const existing = await db.getById(parseInt(req.params.id));
    if (!existing) return res.status(404).json({ error: 'Event not found' });
    const updated = await db.update(parseInt(req.params.id), req.body);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db.delete(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Event not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
