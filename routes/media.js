const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg|mp4|webm|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, videos, and PDFs are allowed.'));
    }
  }
});

// Upload file (protected)
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No file uploaded' 
      });
    }

    const filePath = `/uploads/${req.file.filename}`;

    const result = await runAsync(
      'INSERT INTO media_files (filename, original_name, file_path, file_type, file_size) VALUES (?, ?, ?, ?, ?)',
      [req.file.filename, req.file.originalname, filePath, req.file.mimetype, req.file.size]
    );

    res.json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        id: result.lastID,
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: filePath,
        type: req.file.mimetype,
        size: req.file.size
      }
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error' 
    });
  }
});

// Get all media files (protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const files = await allAsync(
      'SELECT * FROM media_files ORDER BY uploaded_at DESC'
    );

    res.json({
      success: true,
      files
    });
  } catch (error) {
    console.error('Get media files error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete media file (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const file = await getAsync(
      'SELECT * FROM media_files WHERE id = ?',
      [req.params.id]
    );

    if (!file) {
      return res.status(404).json({ 
        success: false, 
        message: 'File not found' 
      });
    }

    // Delete physical file
    const filePath = path.join(__dirname, '..', file.file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await runAsync('DELETE FROM media_files WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete media file error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
