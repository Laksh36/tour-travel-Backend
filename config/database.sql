-- ============================================================
-- Tour & Travel Website - Database Setup Script
-- Run this file in MySQL to create all tables and seed data
-- Usage: Import via phpMyAdmin OR run: mysql -u root a1tour < database.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS a1tour CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE a1tour;

-- ─── ADMINS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('superadmin', 'editor') DEFAULT 'editor',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── SITE SETTINGS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS site_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── PAGES CONTENT ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS page_content (
  id INT AUTO_INCREMENT PRIMARY KEY,
  page_name VARCHAR(50) NOT NULL,
  section_key VARCHAR(100) NOT NULL,
  content_value LONGTEXT,
  content_type ENUM('text', 'image', 'json') DEFAULT 'text',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_page_section (page_name, section_key)
);

-- ─── PACKAGES ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE,
  duration VARCHAR(100),
  price VARCHAR(50),
  category ENUM('Domestic', 'International') DEFAULT 'Domestic',
  image_url TEXT,
  highlights JSON,
  badge VARCHAR(50),
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── GALLERY ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gallery (
  id INT AUTO_INCREMENT PRIMARY KEY,
  image_url TEXT NOT NULL,
  caption VARCHAR(255),
  alt_text VARCHAR(255),
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── TESTIMONIALS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100),
  rating TINYINT DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── INQUIRIES ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(20) NOT NULL,
  destination VARCHAR(200),
  travel_date DATE,
  pax VARCHAR(10) DEFAULT '2',
  message TEXT,
  status ENUM('New', 'Contacted', 'Closed') DEFAULT 'New',
  admin_notes TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── WHY US ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS why_us (
  id INT AUTO_INCREMENT PRIMARY KEY,
  icon VARCHAR(10),
  title VARCHAR(100) NOT NULL,
  description TEXT,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user (password: Admin@123)
INSERT IGNORE INTO admins (name, email, password, role) VALUES
('Super Admin', 'admin@a1tour.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS2V2Im', 'superadmin');

-- Site Settings
INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
('site_name', 'Wanderlust Travels'),
('tagline', 'Your Journey, Our Passion'),
('phone', '+91 98765 43210'),
('email', 'hello@wanderlusttravels.com'),
('address', '12, MG Road, Jaipur, Rajasthan 302001'),
('whatsapp', '+919876543210'),
('facebook', 'https://facebook.com/wanderlusttravels'),
('instagram', 'https://instagram.com/wanderlusttravels'),
('meta_title', 'Wanderlust Travels - Best Tour Packages from Jaipur'),
('meta_description', 'Explore India and the world with Wanderlust Travels. Best tour packages, honeymoon packages, group tours and more.');

-- Page Content - Home
INSERT IGNORE INTO page_content (page_name, section_key, content_value, content_type) VALUES
('home', 'hero_heading', 'Discover the World''s Most Beautiful Destinations', 'text'),
('home', 'hero_subheading', 'Handcrafted tours across India and the globe. Let us take care of everything.', 'text'),
('home', 'hero_bg_image', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80', 'image'),
('about', 'heading', 'About Wanderlust Travels', 'text'),
('about', 'about_text', 'Founded in 2010, Wanderlust Travels has been crafting unforgettable journeys for thousands of travellers across India and beyond. Our passionate team of travel experts combines local knowledge with global connections to deliver experiences that go far beyond the ordinary.', 'text'),
('about', 'about_image', 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80', 'image'),
('about', 'highlights', '["10+ Years Experience","5000+ Happy Travellers","150+ Destinations","24/7 Support"]', 'json');

-- Packages
INSERT IGNORE INTO packages (name, slug, duration, price, category, image_url, highlights, badge, sort_order) VALUES
('Royal Rajasthan', 'royal-rajasthan', '7 Days / 6 Nights', '₹24,999', 'Domestic', 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80', '["Jaipur • Jodhpur • Udaipur","Heritage Hotels","Cultural Shows"]', 'Best Seller', 1),
('Kerala Backwaters', 'kerala-backwaters', '5 Days / 4 Nights', '₹18,499', 'Domestic', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80', '["Alleppey Houseboat","Munnar Tea Gardens","Kovalam Beach"]', 'Popular', 2),
('Bali Bliss', 'bali-bliss', '6 Days / 5 Nights', '₹42,999', 'International', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80', '["Ubud • Seminyak • Kuta","Temple Tours","Rice Terraces"]', 'Trending', 3),
('Kashmir Paradise', 'kashmir-paradise', '6 Days / 5 Nights', '₹28,999', 'Domestic', 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=600&q=80', '["Dal Lake Shikara","Gulmarg Gondola","Pahalgam Valley"]', 'New', 4),
('Thailand Explorer', 'thailand-explorer', '8 Days / 7 Nights', '₹52,999', 'International', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=600&q=80', '["Bangkok • Phuket • Chiang Mai","Island Hopping","Elephant Sanctuary"]', '', 5),
('Goa Getaway', 'goa-getaway', '4 Days / 3 Nights', '₹12,999', 'Domestic', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80', '["North & South Goa","Beach Activities","Portuguese Heritage"]', 'Budget', 6);

-- Gallery
INSERT IGNORE INTO gallery (image_url, caption, sort_order) VALUES
('https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80', 'Taj Mahal at Sunrise', 1),
('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', 'Swiss Alps Adventure', 2),
('https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=600&q=80', 'Bali Temple Serenity', 3),
('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80', 'Mediterranean Escape', 4),
('https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=600&q=80', 'Iceland Northern Lights', 5),
('https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=600&q=80', 'Santorini Sunset', 6);

-- Testimonials
INSERT IGNORE INTO testimonials (name, location, rating, review_text) VALUES
('Priya Sharma', 'Delhi', 5, 'Absolutely magical experience! The Rajasthan tour was perfectly planned. Every hotel, guide, and transfer was seamless. Will definitely book again!'),
('Rahul Mehta', 'Mumbai', 5, 'Bali trip exceeded all expectations. The team was responsive and the itinerary was packed with amazing experiences. Highly recommend Wanderlust!'),
('Anita Patel', 'Ahmedabad', 4, 'Kerala backwaters was a dream. The houseboat experience was unforgettable. Great value for money and excellent customer service throughout.');

-- Why Us
INSERT IGNORE INTO why_us (icon, title, description, sort_order) VALUES
('✈', 'Customized Tours', 'Every trip tailored to your preferences, budget, and travel style.', 1),
('🛡', 'Safe & Secure', 'IATA certified agency with comprehensive travel insurance options.', 2),
('💬', '24/7 Support', 'Our team is always available before, during and after your trip.', 3),
('💰', 'Best Price Promise', 'Competitive pricing with no hidden charges. Price match guarantee.', 4);
