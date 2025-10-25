const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../database/larawans.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log('🔧 Updating services table...');

  // Add new columns to services table
  const columns = [
    { name: 'slug', type: 'TEXT', default: '' },
    { name: 'short_description', type: 'TEXT', default: '' },
    { name: 'full_description', type: 'TEXT', default: '' },
    { name: 'image', type: 'TEXT', default: '' },
    { name: 'banner_image', type: 'TEXT', default: '' },
    { name: 'video_url', type: 'TEXT', default: '' },
    { name: 'features', type: 'TEXT', default: '' },
    { name: 'seo_title', type: 'TEXT', default: '' },
    { name: 'seo_description', type: 'TEXT', default: '' },
    { name: 'seo_keywords', type: 'TEXT', default: '' }
  ];

  columns.forEach(col => {
    db.run(`ALTER TABLE services ADD COLUMN ${col.name} ${col.type}`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error(`Error adding ${col.name}:`, err.message);
      } else if (!err) {
        console.log(`✅ Added column: ${col.name}`);
      }
    });
  });

  // Generate slugs for existing services
  setTimeout(() => {
    db.all('SELECT id, title, slug FROM services', (err, services) => {
      if (err) {
        console.error('Error fetching services:', err);
        return;
      }

      services.forEach(service => {
        if (!service.slug) {
          const slug = service.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
          
          db.run('UPDATE services SET slug = ? WHERE id = ?', [slug, service.id], (err) => {
            if (err) {
              console.error(`Error updating slug for service ${service.id}:`, err);
            } else {
              console.log(`✅ Generated slug for: ${service.title} -> ${slug}`);
            }
          });
        }
      });

      setTimeout(() => {
        console.log('\n🎉 Services table updated successfully!');
        db.close();
      }, 1000);
    });
  }, 500);
});
