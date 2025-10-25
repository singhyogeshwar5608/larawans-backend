const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/larawans.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log('🔧 Enhancing database schema...');

  // Theme settings table
  db.run(`CREATE TABLE IF NOT EXISTS theme_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    theme_name TEXT DEFAULT 'default',
    primary_color TEXT DEFAULT '#0052CC',
    secondary_color TEXT DEFAULT '#00C6FF',
    accent_color TEXT DEFAULT '#FF6B6B',
    background_color TEXT DEFAULT '#FFFFFF',
    text_color TEXT DEFAULT '#333333',
    heading_font TEXT DEFAULT 'Inter',
    body_font TEXT DEFAULT 'Inter',
    font_size_base TEXT DEFAULT '16px',
    border_radius TEXT DEFAULT '8px',
    spacing_unit TEXT DEFAULT '8px',
    dark_mode_enabled INTEGER DEFAULT 0,
    custom_css TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ Theme settings table created');
  });

  // Products/Services with pricing table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    price REAL,
    currency TEXT DEFAULT 'USD',
    pricing_type TEXT DEFAULT 'fixed',
    features TEXT,
    image TEXT,
    cta_text TEXT DEFAULT 'Enquire Now',
    cta_type TEXT DEFAULT 'enquire',
    is_featured INTEGER DEFAULT 0,
    show_on_homepage INTEGER DEFAULT 1,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    order_index INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ Products table created');
  });

  // Dynamic pages table
  db.run(`CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT,
    template TEXT DEFAULT 'standard',
    featured_image TEXT,
    seo_title TEXT,
    seo_description TEXT,
    seo_keywords TEXT,
    meta_tags TEXT,
    is_published INTEGER DEFAULT 1,
    show_in_menu INTEGER DEFAULT 0,
    parent_page_id INTEGER,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ Pages table created');
  });

  // Page templates table
  db.run(`CREATE TABLE IF NOT EXISTS page_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    layout_type TEXT DEFAULT 'standard',
    sections TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ Page templates table created');
  });

  // Enhanced site settings for general settings
  db.run(`CREATE TABLE IF NOT EXISTS general_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT,
    company_tagline TEXT,
    company_address TEXT,
    company_email TEXT,
    company_phone TEXT,
    whatsapp_number TEXT,
    facebook_url TEXT,
    instagram_url TEXT,
    twitter_url TEXT,
    linkedin_url TEXT,
    youtube_url TEXT,
    pinterest_url TEXT,
    tiktok_url TEXT,
    site_logo TEXT,
    site_favicon TEXT,
    footer_copyright TEXT,
    google_analytics_id TEXT,
    facebook_pixel_id TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ General settings table created');
  });

  // Sliders/Hero sections table
  db.run(`CREATE TABLE IF NOT EXISTS sliders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subtitle TEXT,
    image TEXT,
    cta_text TEXT,
    cta_link TEXT,
    order_index INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (!err) console.log('✅ Sliders table created');
  });

  // Insert default theme settings
  db.run(`INSERT OR IGNORE INTO theme_settings (id, theme_name) VALUES (1, 'default')`, (err) => {
    if (!err) console.log('✅ Default theme settings inserted');
  });

  // Insert default general settings
  db.run(`INSERT OR IGNORE INTO general_settings (
    id, company_name, company_tagline, company_email, company_phone
  ) VALUES (
    1, 'Larawans Digital', 'Your Digital Growth Partner', 
    'hello@larawans.com', '+1 (555) 123-4567'
  )`, (err) => {
    if (!err) console.log('✅ Default general settings inserted');
  });

  // Insert default page templates
  const templates = [
    ['Standard Page', 'Basic page layout with title and content', 'standard', '[]'],
    ['Service Page', 'Service detail page with features and pricing', 'service', '[]'],
    ['Landing Page', 'Marketing landing page with hero and CTA', 'landing', '[]'],
    ['Blog Layout', 'Blog post layout with sidebar', 'blog', '[]']
  ];

  const templateStmt = db.prepare(`
    INSERT OR IGNORE INTO page_templates (name, description, layout_type, sections) 
    VALUES (?, ?, ?, ?)
  `);
  
  templates.forEach(template => {
    templateStmt.run(...template);
  });
  templateStmt.finalize();
  console.log('✅ Default page templates inserted');

  console.log('\n🎉 Database enhancement completed successfully!');
});

db.close();
