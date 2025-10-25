const express = require('express');
const { getAsync, allAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all products (public)
router.get('/', async (req, res) => {
  try {
    const products = await allAsync(`
      SELECT * FROM products 
      WHERE is_active = 1 
      ORDER BY order_index ASC, created_at DESC
    `);
    
    res.json({
      success: true,
      products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all products (admin - includes inactive)
router.get('/admin', authMiddleware, async (req, res) => {
  try {
    const products = await allAsync(`
      SELECT * FROM products 
      ORDER BY order_index ASC, created_at DESC
    `);
    
    res.json({
      success: true,
      products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get single product by ID or slug
router.get('/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    const isNumeric = /^\d+$/.test(identifier);
    
    const product = isNumeric
      ? await getAsync('SELECT * FROM products WHERE id = ?', [identifier])
      : await getAsync('SELECT * FROM products WHERE slug = ?', [identifier]);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    res.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create product
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title,
      slug,
      description,
      short_description,
      price,
      currency,
      pricing_type,
      features,
      image,
      cta_text,
      cta_type,
      is_featured,
      show_on_homepage,
      seo_title,
      seo_description,
      seo_keywords
    } = req.body;

    if (!title || !slug) {
      return res.status(400).json({
        success: false,
        message: 'Title and slug are required'
      });
    }

    // Check if slug already exists
    const existing = await getAsync('SELECT id FROM products WHERE slug = ?', [slug]);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A product with this slug already exists'
      });
    }

    const result = await runAsync(`
      INSERT INTO products (
        title, slug, description, short_description, price, currency,
        pricing_type, features, image, cta_text, cta_type, is_featured,
        show_on_homepage, seo_title, seo_description, seo_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title,
      slug,
      description || '',
      short_description || '',
      price || null,
      currency || 'USD',
      pricing_type || 'fixed',
      features || '',
      image || '',
      cta_text || 'Enquire Now',
      cta_type || 'enquire',
      is_featured ? 1 : 0,
      show_on_homepage ? 1 : 0,
      seo_title || '',
      seo_description || '',
      seo_keywords || ''
    ]);

    res.json({
      success: true,
      message: 'Product created successfully',
      productId: result.lastID
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update product
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      description,
      short_description,
      price,
      currency,
      pricing_type,
      features,
      image,
      cta_text,
      cta_type,
      is_featured,
      show_on_homepage,
      seo_title,
      seo_description,
      seo_keywords,
      is_active
    } = req.body;

    // Check if product exists
    const existing = await getAsync('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if slug is taken by another product
    const slugCheck = await getAsync(
      'SELECT id FROM products WHERE slug = ? AND id != ?',
      [slug, id]
    );
    if (slugCheck) {
      return res.status(400).json({
        success: false,
        message: 'A product with this slug already exists'
      });
    }

    await runAsync(`
      UPDATE products SET
        title = ?,
        slug = ?,
        description = ?,
        short_description = ?,
        price = ?,
        currency = ?,
        pricing_type = ?,
        features = ?,
        image = ?,
        cta_text = ?,
        cta_type = ?,
        is_featured = ?,
        show_on_homepage = ?,
        seo_title = ?,
        seo_description = ?,
        seo_keywords = ?,
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title,
      slug,
      description || '',
      short_description || '',
      price || null,
      currency || 'USD',
      pricing_type || 'fixed',
      features || '',
      image || '',
      cta_text || 'Enquire Now',
      cta_type || 'enquire',
      is_featured ? 1 : 0,
      show_on_homepage ? 1 : 0,
      seo_title || '',
      seo_description || '',
      seo_keywords || '',
      is_active !== undefined ? (is_active ? 1 : 0) : 1,
      id
    ]);

    res.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete product
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await getAsync('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await runAsync('DELETE FROM products WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
