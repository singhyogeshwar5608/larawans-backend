const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../database/larawans.db');
const dbDir = path.dirname(dbPath);

// Create database directory if it doesn't exist
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

db.serialize(async () => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Site settings table
  db.run(`CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Services table
  db.run(`CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    order_index INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Portfolio table
  db.run(`CREATE TABLE IF NOT EXISTS portfolio (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    image TEXT,
    category TEXT,
    client_name TEXT,
    project_url TEXT,
    order_index INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Blog posts table
  db.run(`CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT,
    excerpt TEXT,
    featured_image TEXT,
    tags TEXT,
    author TEXT,
    is_published INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Contact messages table
  db.run(`CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT,
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Navigation links table
  db.run(`CREATE TABLE IF NOT EXISTS navigation_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    url TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    location TEXT DEFAULT 'header'
  )`);

  // Media files table
  db.run(`CREATE TABLE IF NOT EXISTS media_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type TEXT,
    file_size INTEGER,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert default admin user
  const hashedPassword = await bcrypt.hash('yogi123', 10);
  db.run(`INSERT OR IGNORE INTO users (username, email, password, role) 
          VALUES (?, ?, ?, ?)`, 
          ['admin', 'admin@larawans.com', hashedPassword, 'admin']);

  // Insert default site settings
  const defaultSettings = [
    ['site_name', 'Larawans Digital'],
    ['site_tagline', 'Your Digital Growth Partner'],
    ['primary_color', '#0052CC'],
    ['secondary_color', '#00C6FF'],
    ['hero_title', 'Transform Your Digital Presence'],
    ['hero_subtitle', 'We create stunning websites, powerful apps, and data-driven marketing campaigns that drive real results.'],
    ['hero_cta_primary', 'Get Started'],
    ['hero_cta_secondary', 'View Our Work'],
    ['hero_background_type', 'gradient'],
    ['hero_background_value', 'linear-gradient(135deg, #0052CC 0%, #00C6FF 100%)'],
    ['about_title', 'About Larawans Digital'],
    ['about_content', 'We are a full-service digital marketing agency specializing in web development, mobile apps, social media advertising, and brand strategy. Our mission is to help businesses thrive in the digital age.'],
    ['about_image', '/uploads/about-image.jpg'],
    ['contact_email', 'hello@larawans.com'],
    ['contact_phone', '+1 (555) 123-4567'],
    ['contact_address', '123 Digital Street, Tech City, TC 12345'],
    ['facebook_url', 'https://facebook.com/larawans'],
    ['instagram_url', 'https://instagram.com/larawans'],
    ['twitter_url', 'https://twitter.com/larawans'],
    ['linkedin_url', 'https://linkedin.com/company/larawans'],
    ['footer_text', '© 2024 Larawans Digital. All rights reserved.'],
  ];

  const settingsStmt = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
  defaultSettings.forEach(([key, value]) => {
    settingsStmt.run(key, value);
  });
  settingsStmt.finalize();

  // Insert default services
  const defaultServices = [
    ['Website Development', 'Custom, responsive websites built with modern technologies that convert visitors into customers.', 'globe', 1],
    ['Mobile App Creation', 'Native and cross-platform mobile applications for iOS and Android that users love.', 'smartphone', 2],
    ['Facebook & Instagram Ads', 'Data-driven social media advertising campaigns that maximize ROI and reach your target audience.', 'target', 3],
    ['Chatbot Integration', 'AI-powered chatbots that provide 24/7 customer support and boost engagement.', 'message-circle', 4],
    ['Graphics Designing', 'Eye-catching visual designs that communicate your brand message effectively.', 'palette', 5],
    ['SEO Optimization', 'Search engine optimization strategies that improve rankings and drive organic traffic.', 'search', 6],
    ['Ecommerce Solutions', 'Complete ecommerce platforms with secure payment gateways and inventory management.', 'shopping-cart', 7],
    ['Brand Strategy', 'Comprehensive branding solutions that establish your unique identity in the market.', 'award', 8],
  ];

  const servicesStmt = db.prepare('INSERT OR IGNORE INTO services (title, description, icon, order_index) VALUES (?, ?, ?, ?)');
  defaultServices.forEach(service => {
    servicesStmt.run(...service);
  });
  servicesStmt.finalize();

  // Insert default navigation links
  const defaultNavLinks = [
    ['Home', '/', 1, 1, 'header'],
    ['About', '#about', 2, 1, 'header'],
    ['Services', '#services', 3, 1, 'header'],
    ['Portfolio', '#portfolio', 4, 1, 'header'],
    ['Blog', '#blog', 5, 1, 'header'],
    ['Contact', '#contact', 6, 1, 'header'],
  ];

  const navStmt = db.prepare('INSERT OR IGNORE INTO navigation_links (label, url, order_index, is_active, location) VALUES (?, ?, ?, ?, ?)');
  defaultNavLinks.forEach(link => {
    navStmt.run(...link);
  });
  navStmt.finalize();

  // Insert sample blog posts
  const sampleBlogs = [
    [
      '10 Web Design Trends for 2024',
      '10-web-design-trends-2024',
      'Discover the latest web design trends that will dominate 2024. From immersive 3D experiences to minimalist interfaces, learn what\'s shaping the future of web design.\n\n## 1. Immersive 3D Experiences\nWebGL and Three.js are making 3D web experiences more accessible than ever...\n\n## 2. Minimalist Interfaces\nLess is more. Clean, focused designs are helping users find what they need faster...',
      'Discover the latest web design trends that will dominate 2024.',
      '/uploads/blog1.jpg',
      'web design,trends,2024',
      'Larawans Team',
      1
    ],
    [
      'The Power of Social Media Marketing',
      'power-of-social-media-marketing',
      'Social media marketing has become essential for businesses of all sizes. Learn how to leverage platforms like Facebook, Instagram, and LinkedIn to grow your brand.\n\n## Why Social Media Matters\nWith billions of active users, social media platforms offer unparalleled reach...\n\n## Creating Engaging Content\nThe key to social media success is creating content that resonates...',
      'Learn how to leverage social media platforms to grow your brand and reach your target audience.',
      '/uploads/blog2.jpg',
      'social media,marketing,strategy',
      'Larawans Team',
      1
    ],
    [
      'SEO Best Practices for 2024',
      'seo-best-practices-2024',
      'Search engine optimization continues to evolve. Stay ahead of the curve with these essential SEO strategies for 2024.\n\n## Core Web Vitals\nGoogle\'s Core Web Vitals are now critical ranking factors...\n\n## Content Quality\nHigh-quality, relevant content remains the foundation of good SEO...',
      'Essential SEO strategies to improve your search rankings and drive organic traffic.',
      '/uploads/blog3.jpg',
      'seo,optimization,google',
      'Larawans Team',
      1
    ],
  ];

  const blogStmt = db.prepare('INSERT OR IGNORE INTO blog_posts (title, slug, content, excerpt, featured_image, tags, author, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  sampleBlogs.forEach(blog => {
    blogStmt.run(...blog);
  });
  blogStmt.finalize();

  console.log('✅ Database initialized successfully!');
  console.log('📧 Default admin credentials:');
  console.log('   Email: admin@larawans.com');
  console.log('   Password: admin123');
  console.log('⚠️  Please change the default password after first login!');
});

db.close();
