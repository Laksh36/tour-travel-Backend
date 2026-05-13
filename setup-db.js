// ─── Full Database Setup Script ───────────────────────────────────────────
// Run this ONCE to create all tables and admin user
// Usage: node setup-db.js
// Run from the backend folder

require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function setup() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'a1tour',
  });

  console.log('\n🔧 Setting up a1tour database...\n');

  // ── ADMINS ──────────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('superadmin','editor') DEFAULT 'editor',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: admins');

  // ── SITE SETTINGS ────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      setting_key VARCHAR(100) UNIQUE NOT NULL,
      setting_value TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: site_settings');

  // ── PAGE CONTENT ─────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS page_content (
      id INT AUTO_INCREMENT PRIMARY KEY,
      page_name VARCHAR(50) NOT NULL,
      section_key VARCHAR(100) NOT NULL,
      content_value LONGTEXT,
      content_type ENUM('text','image','json') DEFAULT 'text',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_page_section (page_name, section_key)
    )
  `);
  console.log('✅ Table: page_content');

  // ── PACKAGES ─────────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS packages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      slug VARCHAR(200) UNIQUE,
      duration VARCHAR(100),
      price VARCHAR(50),
      category ENUM('Domestic','International') DEFAULT 'Domestic',
      image_url TEXT,
      highlights JSON,
      badge VARCHAR(50),
      description TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      sort_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: packages');

  // ── GALLERY ──────────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS gallery (
      id INT AUTO_INCREMENT PRIMARY KEY,
      image_url TEXT NOT NULL,
      caption VARCHAR(255),
      alt_text VARCHAR(255),
      sort_order INT DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: gallery');

  // ── TESTIMONIALS ─────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      location VARCHAR(100),
      rating TINYINT DEFAULT 5,
      review_text TEXT NOT NULL,
      avatar_url TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: testimonials');

  // ── INQUIRIES ────────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150),
      phone VARCHAR(20) NOT NULL,
      destination VARCHAR(200),
      travel_date DATE,
      pax VARCHAR(10) DEFAULT '2',
      message TEXT,
      status ENUM('New','Contacted','Closed') DEFAULT 'New',
      admin_notes TEXT,
      ip_address VARCHAR(45),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table: inquiries');

  // ── WHY US ───────────────────────────────────────────────────────────────
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS why_us (
      id INT AUTO_INCREMENT PRIMARY KEY,
      icon VARCHAR(10),
      title VARCHAR(100) NOT NULL,
      description TEXT,
      sort_order INT DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE
    )
  `);
  console.log('✅ Table: why_us');

  console.log('\n🌱 Seeding data...\n');

  // ── ADMIN USER ───────────────────────────────────────────────────────────
  await conn.execute('DELETE FROM admins WHERE email = ?', ['admin@a1tour.com']);
  const hash = bcrypt.hashSync('Admin@123', 10);
  await conn.execute(
    'INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['Super Admin', 'admin@a1tour.com', hash, 'superadmin']
  );
  const verified = bcrypt.compareSync('Admin@123', hash);
  console.log('✅ Admin user created — verified:', verified);

  // ── SITE SETTINGS ────────────────────────────────────────────────────────
  const settings = [
    ['site_name', 'A1 Tour Travels'],
    ['tagline', 'Your Journey, Our Passion'],
    ['phone', '+91 98765 43210'],
    ['email', 'hello@a1tour.com'],
    ['address', 'Jaipur, Rajasthan 302001'],
    ['whatsapp', '+919876543210'],
    ['meta_title', 'A1 Tour Travels - Best Tour Packages'],
    ['meta_description', 'Explore India and the world with A1 Tour Travels. Best tour packages, honeymoon, family and group tours.'],
    ['meta_keywords', 'tour packages, travel agency, rajasthan tour, kerala tour, bali tour, kashmir tour, honeymoon packages, group tours'],
    ['og_image', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80'],
    ['og_title', 'A1 Tour Travels - Best Tour Packages'],
    ['og_description', 'Explore India and the world with A1 Tour Travels. Best domestic and international tour packages at unbeatable prices.'],
    ['robots', 'index, follow'],
    ['twitter_handle', '@a1tourtravels'],
    ['google_analytics', ''],
    ['fb_pixel', ''],
    ['google_verification', ''],
  ];
  for (const [k, v] of settings) {
    await conn.execute(
      'INSERT INTO site_settings (setting_key, setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=?',
      [k, v, v]
    );
  }
  console.log('✅ Site settings seeded');

  // ── PAGE CONTENT ─────────────────────────────────────────────────────────
  const pages = [
    ['home', 'hero_heading',    "Discover the World's Most Beautiful Destinations", 'text'],
    ['home', 'hero_subheading', 'Handcrafted tours across India and the globe.', 'text'],
    ['home', 'hero_bg_image',   'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80', 'image'],
    ['about', 'heading',        'About A1 Tour Travels', 'text'],
    ['about', 'about_text',     'Founded with a passion for travel, A1 Tour Travels crafts unforgettable journeys across India and beyond.', 'text'],
    ['about', 'about_image',    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80', 'image'],
    ['about', 'highlights',     '["10+ Years Experience","5000+ Happy Travellers","150+ Destinations","24/7 Support"]', 'json'],
  ];
  for (const [page, key, val, type] of pages) {
    await conn.execute(
      'INSERT INTO page_content (page_name,section_key,content_value,content_type) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE content_value=?',
      [page, key, val, type, val]
    );
  }
  console.log('✅ Page content seeded');

  // ── PACKAGES ─────────────────────────────────────────────────────────────
  const packages = [
    ['Royal Rajasthan', 'royal-rajasthan', '7 Days / 6 Nights', '₹24,999', 'Domestic', 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80', '["Jaipur · Jodhpur · Udaipur","Heritage Hotels","Cultural Shows"]', 'Best Seller', 1],
    ['Kerala Backwaters', 'kerala-backwaters', '5 Days / 4 Nights', '₹18,499', 'Domestic', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80', '["Alleppey Houseboat","Munnar Tea Gardens","Kovalam Beach"]', 'Popular', 2],
    ['Bali Bliss', 'bali-bliss', '6 Days / 5 Nights', '₹42,999', 'International', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80', '["Ubud · Seminyak · Kuta","Temple Tours","Rice Terraces"]', 'Trending', 3],
    ['Kashmir Paradise', 'kashmir-paradise', '6 Days / 5 Nights', '₹28,999', 'Domestic', 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=600&q=80', '["Dal Lake Shikara","Gulmarg Gondola","Pahalgam Valley"]', 'New', 4],
    ['Thailand Explorer', 'thailand-explorer', '8 Days / 7 Nights', '₹52,999', 'International', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=600&q=80', '["Bangkok · Phuket · Chiang Mai","Island Hopping","Elephant Sanctuary"]', '', 5],
    ['Goa Getaway', 'goa-getaway', '4 Days / 3 Nights', '₹12,999', 'Domestic', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80', '["North & South Goa","Beach Activities","Portuguese Heritage"]', 'Budget', 6],
  ];
  await conn.execute('DELETE FROM packages');
  for (const [name, slug, dur, price, cat, img, hl, badge, ord] of packages) {
    await conn.execute(
      'INSERT INTO packages (name,slug,duration,price,category,image_url,highlights,badge,sort_order) VALUES (?,?,?,?,?,?,?,?,?)',
      [name, slug, dur, price, cat, img, hl, badge, ord]
    );
  }
  console.log('✅ Packages seeded (6 packages)');

  // ── GALLERY ──────────────────────────────────────────────────────────────
  const gallery = [
    ['https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80', 'Taj Mahal at Sunrise', 1],
    ['https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', 'Swiss Alps Adventure', 2],
    ['https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=600&q=80', 'Bali Temple Serenity', 3],
    ['https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80', 'Mediterranean Escape', 4],
    ['https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=600&q=80', 'Iceland Northern Lights', 5],
    ['https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=600&q=80', 'Santorini Sunset', 6],
  ];
  await conn.execute('DELETE FROM gallery');
  for (const [url, cap, ord] of gallery) {
    await conn.execute('INSERT INTO gallery (image_url,caption,sort_order) VALUES (?,?,?)', [url, cap, ord]);
  }
  console.log('✅ Gallery seeded (6 images)');

  // ── TESTIMONIALS ─────────────────────────────────────────────────────────
  await conn.execute('DELETE FROM testimonials');
  const testimonials = [
    ['Priya Sharma', 'Delhi', 5, 'Absolutely magical! The Rajasthan tour was perfectly planned. Every hotel, guide, and transfer was seamless.'],
    ['Rahul Mehta', 'Mumbai', 5, 'Bali trip exceeded all expectations. The team was responsive and the itinerary was amazing.'],
    ['Anita Patel', 'Ahmedabad', 4, 'Kerala backwaters was a dream. Great value for money and excellent customer service.'],
  ];
  for (const [name, loc, rating, text] of testimonials) {
    await conn.execute('INSERT INTO testimonials (name,location,rating,review_text) VALUES (?,?,?,?)', [name, loc, rating, text]);
  }
  console.log('✅ Testimonials seeded');

  // ── WHY US ───────────────────────────────────────────────────────────────
  await conn.execute('DELETE FROM why_us');
  const whyUs = [
    ['✈', 'Customized Tours', 'Every trip tailored to your preferences, budget, and travel style.', 1],
    ['🛡', 'Safe & Secure', 'IATA certified agency with comprehensive travel insurance options.', 2],
    ['💬', '24/7 Support', 'Our team is always available before, during and after your trip.', 3],
    ['💰', 'Best Price Promise', 'Competitive pricing with no hidden charges. Price match guarantee.', 4],
  ];
  for (const [icon, title, desc, ord] of whyUs) {
    await conn.execute('INSERT INTO why_us (icon,title,description,sort_order) VALUES (?,?,?,?)', [icon, title, desc, ord]);
  }
  console.log('✅ Why Us seeded');

  await conn.end();

  console.log('\n🎉 Database setup complete!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Admin Login:');
  console.log('  URL      → http://localhost:3000/admin/login');
  console.log('  Email    → admin@a1tour.com');
  console.log('  Password → Admin@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

setup().catch(err => {
  console.error('\n❌ Setup failed:', err.message);
  if (err.code === 'ECONNREFUSED') console.error('👉 Make sure XAMPP MySQL is running!');
  if (err.code === 'ER_ACCESS_DENIED_ERROR') console.error('👉 Check DB_PASSWORD in your .env file');
  process.exit(1);
});
