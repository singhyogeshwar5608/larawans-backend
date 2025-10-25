const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all active portfolio items (public)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    
    let query = 'SELECT * FROM portfolio WHERE is_active = 1';
    let params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY order_index ASC';

    const items = await allAsync(query, params);

    res.json({
      success: true,
      items
    });
  } catch (error) {
    console.error('Get portfolio items error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all portfolio items including inactive (protected)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const items = await allAsync(
      'SELECT * FROM portfolio ORDER BY order_index ASC'
    );

    res.json({
      success: true,
      items
    });
  } catch (error) {
    console.error('Get all portfolio items error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single portfolio item (public)
router.get('/:id', async (req, res) => {
  try {
    const item = await getAsync(
      'SELECT * FROM portfolio WHERE id = ?',
      [req.params.id]
    );

    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: 'Portfolio item not found' 
      });
    }

    res.json({
      success: true,
      item
    });
  } catch (error) {
    console.error('Get portfolio item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create portfolio item (protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, image, category, client_name, project_url, order_index, is_active } = req.body;

    if (!title) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title is required' 
      });
    }

    const result = await runAsync(
      'INSERT INTO portfolio (title, description, image, category, client_name, project_url, order_index, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, image, category, client_name, project_url, order_index || 0, is_active !== undefined ? is_active : 1]
    );

    res.json({
      success: true,
      message: 'Portfolio item created successfully',
      itemId: result.lastID
    });
  } catch (error) {
    console.error('Create portfolio item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update portfolio item (protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, description, image, category, client_name, project_url, order_index, is_active } = req.body;

    const item = await getAsync(
      'SELECT * FROM portfolio WHERE id = ?',
      [req.params.id]
    );

    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: 'Portfolio item not found' 
      });
    }

    await runAsync(
      'UPDATE portfolio SET title = ?, description = ?, image = ?, category = ?, client_name = ?, project_url = ?, order_index = ?, is_active = ? WHERE id = ?',
      [
        title || item.title,
        description !== undefined ? description : item.description,
        image !== undefined ? image : item.image,
        category !== undefined ? category : item.category,
        client_name !== undefined ? client_name : item.client_name,
        project_url !== undefined ? project_url : item.project_url,
        order_index !== undefined ? order_index : item.order_index,
        is_active !== undefined ? is_active : item.is_active,
        req.params.id
      ]
    );

    res.json({
      success: true,
      message: 'Portfolio item updated successfully'
    });
  } catch (error) {
    console.error('Update portfolio item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete portfolio item (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const item = await getAsync(
      'SELECT * FROM portfolio WHERE id = ?',
      [req.params.id]
    );

    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: 'Portfolio item not found' 
      });
    }

    await runAsync('DELETE FROM portfolio WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Portfolio item deleted successfully'
    });
  } catch (error) {
    console.error('Delete portfolio item error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
