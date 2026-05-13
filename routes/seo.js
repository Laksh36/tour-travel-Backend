const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ── robots.txt ────────────────────────────────────────────────────────────────
router.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.SITE_URL || 'https://www.a1tourtravels.com';
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /

# Sitemaps
Sitemap: ${baseUrl}/sitemap.xml

# Disallow admin pages from indexing
Disallow: /admin
Disallow: /admin/*
Disallow: /api/

# Allow important pages
Allow: /$
Allow: /#packages
Allow: /#about
Allow: /#gallery
Allow: /#contact
`);
});

// ── sitemap.xml ───────────────────────────────────────────────────────────────
router.get('/sitemap.xml', async (req, res) => {
  const baseUrl = process.env.SITE_URL || 'https://www.a1tourtravels.com';
  const today = new Date().toISOString().split('T')[0];

  let packagesXml = '';
  try {
    const [packages] = await db.execute('SELECT slug, updated_at FROM packages WHERE is_active = 1');
    packagesXml = packages.map(p => `
  <url>
    <loc>${baseUrl}/#packages</loc>
    <lastmod>${new Date(p.updated_at).toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('');
  } catch (e) {}

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <!-- Home Page -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- About Section -->
  <url>
    <loc>${baseUrl}/#about</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Packages Section -->
  <url>
    <loc>${baseUrl}/#packages</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>

  <!-- Gallery Section -->
  <url>
    <loc>${baseUrl}/#gallery</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>

  <!-- Contact Section -->
  <url>
    <loc>${baseUrl}/#contact</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>

</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

module.exports = router;
