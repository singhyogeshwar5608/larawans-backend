const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all settings (public)
router.get('/', async (req, res) => {
  try {
    const settings = await allAsync('SELECT * FROM site_settings');
    
    // Convert array to object
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });

    res.json({
      success: true,
      settings: settingsObj
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single setting by key (public)
router.get('/:key', async (req, res) => {
  try {
    const setting = await getAsync(
      'SELECT * FROM site_settings WHERE key = ?',
      [req.params.key]
    );

    if (!setting) {
      return res.status(404).json({ 
        success: false, 
        message: 'Setting not found' 
      });
    }

    res.json({
      success: true,
      setting
    });
  } catch (error) {
    console.error('Get setting error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update setting (protected)
router.put('/:key', authMiddleware, async (req, res) => {
  try {
    const { value } = req.body;

    // Check if setting exists
    const existing = await getAsync(
      'SELECT * FROM site_settings WHERE key = ?',
      [req.params.key]
    );

    if (existing) {
      // Update existing setting
      await runAsync(
        'UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?',
        [value, req.params.key]
      );
    } else {
      // Create new setting
      await runAsync(
        'INSERT INTO site_settings (key, value) VALUES (?, ?)',
        [req.params.key, value]
      );
    }

    res.json({
      success: true,
      message: 'Setting updated successfully'
    });
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Bulk update settings (protected)
router.post('/bulk-update', authMiddleware, async (req, res) => {
  try {
    const { settings } = req.body;

    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid settings data' 
      });
    }

    // Update each setting
    for (const [key, value] of Object.entries(settings)) {
      const existing = await getAsync(
        'SELECT * FROM site_settings WHERE key = ?',
        [key]
      );

      if (existing) {
        await runAsync(
          'UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?',
          [value, key]
        );
      } else {
        await runAsync(
          'INSERT INTO site_settings (key, value) VALUES (?, ?)',
          [key, value]
        );
      }
    }

    res.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Bulk update settings error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
