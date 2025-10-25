const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get navigation links by location (public)
router.get('/', async (req, res) => {
  try {
    const { location } = req.query;
    
    let query = 'SELECT * FROM navigation_links WHERE is_active = 1';
    let params = [];

    if (location) {
      query += ' AND location = ?';
      params.push(location);
    }

    query += ' ORDER BY order_index ASC';

    const links = await allAsync(query, params);

    res.json({
      success: true,
      links
    });
  } catch (error) {
    console.error('Get navigation links error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all navigation links (protected)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const links = await allAsync(
      'SELECT * FROM navigation_links ORDER BY location, order_index ASC'
    );

    res.json({
      success: true,
      links
    });
  } catch (error) {
    console.error('Get all navigation links error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create navigation link (protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { label, url, order_index, is_active, location } = req.body;

    if (!label || !url) {
      return res.status(400).json({ 
        success: false, 
        message: 'Label and URL are required' 
      });
    }

    const result = await runAsync(
      'INSERT INTO navigation_links (label, url, order_index, is_active, location) VALUES (?, ?, ?, ?, ?)',
      [label, url, order_index || 0, is_active !== undefined ? is_active : 1, location || 'header']
    );

    res.json({
      success: true,
      message: 'Navigation link created successfully',
      linkId: result.lastID
    });
  } catch (error) {
    console.error('Create navigation link error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update navigation link (protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { label, url, order_index, is_active, location } = req.body;

    const link = await getAsync(
      'SELECT * FROM navigation_links WHERE id = ?',
      [req.params.id]
    );

    if (!link) {
      return res.status(404).json({ 
        success: false, 
        message: 'Navigation link not found' 
      });
    }

    await runAsync(
      'UPDATE navigation_links SET label = ?, url = ?, order_index = ?, is_active = ?, location = ? WHERE id = ?',
      [
        label || link.label,
        url || link.url,
        order_index !== undefined ? order_index : link.order_index,
        is_active !== undefined ? is_active : link.is_active,
        location || link.location,
        req.params.id
      ]
    );

    res.json({
      success: true,
      message: 'Navigation link updated successfully'
    });
  } catch (error) {
    console.error('Update navigation link error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete navigation link (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const link = await getAsync(
      'SELECT * FROM navigation_links WHERE id = ?',
      [req.params.id]
    );

    if (!link) {
      return res.status(404).json({ 
        success: false, 
        message: 'Navigation link not found' 
      });
    }

    await runAsync('DELETE FROM navigation_links WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Navigation link deleted successfully'
    });
  } catch (error) {
    console.error('Delete navigation link error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
