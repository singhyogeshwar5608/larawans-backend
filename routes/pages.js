const express = require('express');
const { getAsync, allAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all pages (admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const pages = await allAsync(`
      SELECT * FROM pages 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      pages: pages || []
    });
  } catch (error) {
    console.error('Get pages error:', error);
    res.json({ success: true, pages: [] });
  }
});

// Get published pages (public)
router.get('/published', async (req, res) => {
  try {
    const pages = await allAsync(`
      SELECT * FROM pages 
      WHERE is_published = 1 
      ORDER BY order_index ASC, created_at DESC
    `);
    
    res.json({
      success: true,
      pages: pages || []
    });
  } catch (error) {
    console.error('Get published pages error:', error);
    res.json({ success: true, pages: [] });
  }
});

// Get single page by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const page = await getAsync(
      'SELECT * FROM pages WHERE slug = ? AND is_published = 1',
      [req.params.slug]
    );

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    res.json({
      success: true,
      page
    });
  } catch (error) {
    console.error('Get page by slug error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create page
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      slug,
      content,
      template,
      featured_image,
      seo_title,
      seo_description,
      seo_keywords,
      is_published,
      show_in_menu
    } = req.body;

    if (!title || !slug) {
      return res.status(400).json({
        success: false,
        message: 'Title and slug are required'
      });
    }

    const result = await runAsync(`
      INSERT INTO pages (
        title, slug, content, template, featured_image,
        seo_title, seo_description, seo_keywords,
        is_published, show_in_menu
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title,
      slug,
      content || '',
      template || 'standard',
      featured_image || '',
      seo_title || '',
      seo_description || '',
      seo_keywords || '',
      is_published ? 1 : 0,
      show_in_menu ? 1 : 0
    ]);

    res.json({
      success: true,
      message: 'Page created successfully',
      pageId: result.lastID
    });
  } catch (error) {
    console.error('Create page error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update page
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      content,
      template,
      featured_image,
      seo_title,
      seo_description,
      seo_keywords,
      is_published,
      show_in_menu
    } = req.body;

    await runAsync(`
      UPDATE pages SET
        title = ?,
        slug = ?,
        content = ?,
        template = ?,
        featured_image = ?,
        seo_title = ?,
        seo_description = ?,
        seo_keywords = ?,
        is_published = ?,
        show_in_menu = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title,
      slug,
      content || '',
      template || 'standard',
      featured_image || '',
      seo_title || '',
      seo_description || '',
      seo_keywords || '',
      is_published ? 1 : 0,
      show_in_menu ? 1 : 0,
      id
    ]);

    res.json({
      success: true,
      message: 'Page updated successfully'
    });
  } catch (error) {
    console.error('Update page error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete page
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await runAsync('DELETE FROM pages WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Page deleted successfully'
    });
  } catch (error) {
    console.error('Delete page error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
