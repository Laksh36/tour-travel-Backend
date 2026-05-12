const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// GET /api/packages - Public
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM packages WHERE is_active = 1';
    const params = [];
    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY sort_order ASC, id ASC';
    const [rows] = await db.execute(query, params);
    // Parse JSON highlights
    const packages = rows.map(p => ({
      ...p,
      highlights: typeof p.highlights === 'string' ? JSON.parse(p.highlights) : p.highlights
    }));
    res.json({ success: true, data: packages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/packages/:id - Public
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM packages WHERE id = ? AND is_active = 1', [req.params.id]);
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Package not found' });
    const p = rows[0];
    p.highlights = typeof p.highlights === 'string' ? JSON.parse(p.highlights) : p.highlights;
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/packages - Admin only
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, duration, price, category, image_url, highlights, badge, description, sort_order } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Package name is required.' });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const highlightsJson = JSON.stringify(highlights || []);

    const [result] = await db.execute(
      'INSERT INTO packages (name, slug, duration, price, category, image_url, highlights, badge, description, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [name, slug, duration, price, category || 'Domestic', image_url, highlightsJson, badge, description, sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Package created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/packages/:id - Admin only
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, duration, price, category, image_url, highlights, badge, description, is_active, sort_order } = req.body;
    const highlightsJson = JSON.stringify(highlights || []);

    await db.execute(
      'UPDATE packages SET name=?, duration=?, price=?, category=?, image_url=?, highlights=?, badge=?, description=?, is_active=?, sort_order=? WHERE id=?',
      [name, duration, price, category, image_url, highlightsJson, badge, description, is_active !== undefined ? is_active : 1, sort_order || 0, req.params.id]
    );
    res.json({ success: true, message: 'Package updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/packages/:id - Admin only
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM packages WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Package deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
