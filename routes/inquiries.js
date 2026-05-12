const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// POST /api/inquiries - Public (submit inquiry)
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, destination, travel_date, pax, message } = req.body;
    if (!name || !phone)
      return res.status(400).json({ success: false, message: 'Name and phone are required.' });

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const travelDateVal = travel_date || null;

    const [result] = await db.execute(
      'INSERT INTO inquiries (name, email, phone, destination, travel_date, pax, message, ip_address) VALUES (?,?,?,?,?,?,?,?)',
      [name, email || null, phone, destination || null, travelDateVal, pax || '2', message || null, ip]
    );
    res.status(201).json({ success: true, message: 'Inquiry submitted successfully! We will contact you soon.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/inquiries - Admin only
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = 'SELECT * FROM inquiries';
    const params = [];
    if (status && status !== 'All') {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;

    const [rows] = await db.execute(query, params);

    // Count total
    let countQuery = 'SELECT COUNT(*) as total FROM inquiries';
    const countParams = [];
    if (status && status !== 'All') {
      countQuery += ' WHERE status = ?';
      countParams.push(status);
    }
    const [countRows] = await db.execute(countQuery, countParams);

    res.json({
      success: true,
      data: rows,
      total: countRows[0].total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/inquiries/stats - Admin only
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [total] = await db.execute('SELECT COUNT(*) as count FROM inquiries');
    const [newCount] = await db.execute("SELECT COUNT(*) as count FROM inquiries WHERE status = 'New'");
    const [contacted] = await db.execute("SELECT COUNT(*) as count FROM inquiries WHERE status = 'Contacted'");
    const [closed] = await db.execute("SELECT COUNT(*) as count FROM inquiries WHERE status = 'Closed'");
    const [today] = await db.execute("SELECT COUNT(*) as count FROM inquiries WHERE DATE(created_at) = CURDATE()");

    res.json({
      success: true,
      data: {
        total: total[0].count,
        new: newCount[0].count,
        contacted: contacted[0].count,
        closed: closed[0].count,
        today: today[0].count
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/inquiries/:id - Admin only
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, admin_notes } = req.body;
    await db.execute(
      'UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?',
      [status, admin_notes || null, req.params.id]
    );
    res.json({ success: true, message: 'Inquiry updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/inquiries/:id - Admin only
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
