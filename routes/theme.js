const express = require('express');
const { getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get theme settings
router.get('/', async (req, res) => {
  try {
    const theme = await getAsync('SELECT * FROM theme_settings WHERE id = 1');
    
    res.json({
      success: true,
      theme: theme || {
        primary_color: '#0052CC',
        secondary_color: '#00C6FF',
        accent_color: '#FF6B6B',
        background_color: '#FFFFFF',
        text_color: '#333333',
        heading_font: 'Inter',
        body_font: 'Inter',
        font_size_base: '16px',
        border_radius: '8px',
        spacing_unit: '8px',
        dark_mode_enabled: 0,
        custom_css: ''
      }
    });
  } catch (error) {
    console.error('Get theme error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update theme settings
router.put('/', authMiddleware, async (req, res) => {
  try {
    const {
      primary_color,
      secondary_color,
      accent_color,
      background_color,
      text_color,
      heading_font,
      body_font,
      font_size_base,
      border_radius,
      spacing_unit,
      dark_mode_enabled,
      custom_css
    } = req.body;

    // Check if theme settings exist
    const existing = await getAsync('SELECT * FROM theme_settings WHERE id = 1');

    if (existing) {
      // Update existing
      await runAsync(`
        UPDATE theme_settings SET
          primary_color = ?,
          secondary_color = ?,
          accent_color = ?,
          background_color = ?,
          text_color = ?,
          heading_font = ?,
          body_font = ?,
          font_size_base = ?,
          border_radius = ?,
          spacing_unit = ?,
          dark_mode_enabled = ?,
          custom_css = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
      `, [
        primary_color,
        secondary_color,
        accent_color,
        background_color,
        text_color,
        heading_font,
        body_font,
        font_size_base,
        border_radius,
        spacing_unit,
        dark_mode_enabled ? 1 : 0,
        custom_css
      ]);
    } else {
      // Insert new
      await runAsync(`
        INSERT INTO theme_settings (
          primary_color, secondary_color, accent_color, background_color,
          text_color, heading_font, body_font, font_size_base,
          border_radius, spacing_unit, dark_mode_enabled, custom_css
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        primary_color,
        secondary_color,
        accent_color,
        background_color,
        text_color,
        heading_font,
        body_font,
        font_size_base,
        border_radius,
        spacing_unit,
        dark_mode_enabled ? 1 : 0,
        custom_css
      ]);
    }

    res.json({
      success: true,
      message: 'Theme settings updated successfully'
    });
  } catch (error) {
    console.error('Update theme error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Reset theme to defaults
router.post('/reset', authMiddleware, async (req, res) => {
  try {
    await runAsync(`
      UPDATE theme_settings SET
        primary_color = '#0052CC',
        secondary_color = '#00C6FF',
        accent_color = '#FF6B6B',
        background_color = '#FFFFFF',
        text_color = '#333333',
        heading_font = 'Inter',
        body_font = 'Inter',
        font_size_base = '16px',
        border_radius = '8px',
        spacing_unit = '8px',
        dark_mode_enabled = 0,
        custom_css = '',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `);

    res.json({
      success: true,
      message: 'Theme reset to defaults'
    });
  } catch (error) {
    console.error('Reset theme error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
