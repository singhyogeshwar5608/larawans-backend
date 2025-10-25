const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all services (public)
router.get('/', async (req, res) => {
  try {
    const services = await allAsync(
      'SELECT * FROM services WHERE is_active = 1 ORDER BY order_index ASC'
    );

    res.json({
      success: true,
      services
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all services including inactive (protected)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const services = await allAsync(
      'SELECT * FROM services ORDER BY order_index ASC'
    );

    res.json({
      success: true,
      services
    });
  } catch (error) {
    console.error('Get all services error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get service by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const service = await getAsync(
      'SELECT * FROM services WHERE slug = ?',
      [req.params.slug]
    );

    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    res.json({
      success: true,
      service
    });
  } catch (error) {
    console.error('Get service by slug error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single service (public)
router.get('/:id', async (req, res) => {
  try {
    const service = await getAsync(
      'SELECT * FROM services WHERE id = ?',
      [req.params.id]
    );

    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    res.json({
      success: true,
      service
    });
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create service (protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, icon, order_index, is_active } = req.body;

    if (!title) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title is required' 
      });
    }

    const result = await runAsync(
      'INSERT INTO services (title, description, icon, order_index, is_active) VALUES (?, ?, ?, ?, ?)',
      [title, description, icon, order_index || 0, is_active !== undefined ? is_active : 1]
    );

    res.json({
      success: true,
      message: 'Service created successfully',
      serviceId: result.lastID
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update service (protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, description, icon, order_index, is_active } = req.body;

    const service = await getAsync(
      'SELECT * FROM services WHERE id = ?',
      [req.params.id]
    );

    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    await runAsync(
      'UPDATE services SET title = ?, description = ?, icon = ?, order_index = ?, is_active = ? WHERE id = ?',
      [
        title || service.title,
        description !== undefined ? description : service.description,
        icon || service.icon,
        order_index !== undefined ? order_index : service.order_index,
        is_active !== undefined ? is_active : service.is_active,
        req.params.id
      ]
    );

    res.json({
      success: true,
      message: 'Service updated successfully'
    });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete service (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const service = await getAsync(
      'SELECT * FROM services WHERE id = ?',
      [req.params.id]
    );

    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    await runAsync('DELETE FROM services WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Service deleted successfully'
    });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
