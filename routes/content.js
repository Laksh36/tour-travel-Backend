const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// ─── GALLERY ─────────────────────────────────────────────────────────────────

// GET /api/gallery - Public
router.get('/gallery', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM gallery WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/gallery - Admin
router.post('/gallery', authMiddleware, async (req, res) => {
  try {
    const { image_url, caption, alt_text, sort_order } = req.body;
    if (!image_url) return res.status(400).json({ success: false, message: 'Image URL required' });
    const [result] = await db.execute(
      'INSERT INTO gallery (image_url, caption, alt_text, sort_order) VALUES (?,?,?,?)',
      [image_url, caption, alt_text || caption, sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Image added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/gallery/:id - Admin
router.put('/gallery/:id', authMiddleware, async (req, res) => {
  try {
    const { image_url, caption, alt_text, sort_order, is_active } = req.body;
    await db.execute(
      'UPDATE gallery SET image_url=?, caption=?, alt_text=?, sort_order=?, is_active=? WHERE id=?',
      [image_url, caption, alt_text, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id]
    );
    res.json({ success: true, message: 'Image updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/gallery/:id - Admin
router.delete('/gallery/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── TESTIMONIALS ─────────────────────────────────────────────────────────────

// GET /api/testimonials - Public
router.get('/testimonials', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY id DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/testimonials - Admin
router.post('/testimonials', authMiddleware, async (req, res) => {
  try {
    const { name, location, rating, review_text, avatar_url } = req.body;
    if (!name || !review_text) return res.status(400).json({ success: false, message: 'Name and review are required' });
    const [result] = await db.execute(
      'INSERT INTO testimonials (name, location, rating, review_text, avatar_url) VALUES (?,?,?,?,?)',
      [name, location, rating || 5, review_text, avatar_url || null]
    );
    res.status(201).json({ success: true, message: 'Testimonial added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/testimonials/:id - Admin
router.delete('/testimonials/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Testimonial deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── WHY US ──────────────────────────────────────────────────────────────────

// GET /api/why-us - Public
router.get('/why-us', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM why_us WHERE is_active = 1 ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/why-us - Admin
router.post('/why-us', authMiddleware, async (req, res) => {
  try {
    const { icon, title, description, sort_order } = req.body;
    const [result] = await db.execute(
      'INSERT INTO why_us (icon, title, description, sort_order) VALUES (?,?,?,?)',
      [icon, title, description, sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Item added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/why-us/:id - Admin
router.put('/why-us/:id', authMiddleware, async (req, res) => {
  try {
    const { icon, title, description, sort_order } = req.body;
    await db.execute('UPDATE why_us SET icon=?, title=?, description=?, sort_order=? WHERE id=?',
      [icon, title, description, sort_order || 0, req.params.id]);
    res.json({ success: true, message: 'Updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/why-us/:id - Admin
router.delete('/why-us/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM why_us WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── SITE SETTINGS ────────────────────────────────────────────────────────────

// GET /api/settings - Public
router.get('/settings', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT setting_key, setting_value FROM site_settings');
    const settings = {};
    rows.forEach(r => { settings[r.setting_key] = r.setting_value; });
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/settings - Admin
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const updates = req.body; // { key: value, ... }
    for (const [key, value] of Object.entries(updates)) {
      await db.execute(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, value, value]
      );
    }
    res.json({ success: true, message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── PAGE CONTENT ─────────────────────────────────────────────────────────────

// GET /api/page/:pageName - Public
router.get('/page/:pageName', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT section_key, content_value, content_type FROM page_content WHERE page_name = ?', [req.params.pageName]);
    const content = {};
    rows.forEach(r => {
      content[r.section_key] = r.content_type === 'json' ? JSON.parse(r.content_value) : r.content_value;
    });
    res.json({ success: true, data: content });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/page/:pageName - Admin
router.put('/page/:pageName', authMiddleware, async (req, res) => {
  try {
    const { pageName } = req.params;
    const updates = req.body;
    for (const [key, value] of Object.entries(updates)) {
      const isJson = typeof value === 'object';
      const strVal = isJson ? JSON.stringify(value) : value;
      await db.execute(
        'INSERT INTO page_content (page_name, section_key, content_value, content_type) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE content_value = ?, content_type = ?',
        [pageName, key, strVal, isJson ? 'json' : 'text', strVal, isJson ? 'json' : 'text']
      );
    }
    res.json({ success: true, message: 'Page content updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
