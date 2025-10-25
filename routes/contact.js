const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Submit contact form (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and message are required' 
      });
    }

    const result = await runAsync(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, subject, message]
    );

    res.json({
      success: true,
      message: 'Message sent successfully',
      messageId: result.lastID
    });
  } catch (error) {
    console.error('Submit contact form error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all contact messages (protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const messages = await allAsync(
      'SELECT * FROM contact_messages ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('Get contact messages error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single contact message (protected)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const message = await getAsync(
      'SELECT * FROM contact_messages WHERE id = ?',
      [req.params.id]
    );

    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: 'Message not found' 
      });
    }

    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Get contact message error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Mark message as read (protected)
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const message = await getAsync(
      'SELECT * FROM contact_messages WHERE id = ?',
      [req.params.id]
    );

    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: 'Message not found' 
      });
    }

    await runAsync(
      'UPDATE contact_messages SET is_read = 1 WHERE id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      message: 'Message marked as read'
    });
  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete contact message (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const message = await getAsync(
      'SELECT * FROM contact_messages WHERE id = ?',
      [req.params.id]
    );

    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: 'Message not found' 
      });
    }

    await runAsync('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete contact message error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
