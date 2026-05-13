require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: [process.env.FRONTEND_URL || 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/packages',  require('./routes/packages'));
app.use('/api/inquiries', require('./routes/inquiries'));
app.use('/api',           require('./routes/content'));  // gallery, testimonials, settings, pages

// ─── SEO ROUTES (sitemap + robots) ───────────────────────────────────────────
app.use('/', require('./routes/seo'));  // /sitemap.xml  /robots.txt

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'A1 Tour Travels API is running',
    timestamp: new Date().toISOString()
  });
});

// ─── 404 ─────────────────────────────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ─── START ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 A1 Tour Travels API running on http://localhost:${PORT}`);
  console.log(`📋 Health:   http://localhost:${PORT}/api/health`);
  console.log(`🗺  Sitemap:  http://localhost:${PORT}/sitemap.xml`);
  console.log(`🤖 Robots:   http://localhost:${PORT}/robots.txt\n`);
});
