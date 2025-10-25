const express = require('express');
const { allAsync, getAsync, runAsync } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all published blog posts (public)
router.get('/', async (req, res) => {
  try {
    const posts = await allAsync(
      'SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      posts
    });
  } catch (error) {
    console.error('Get blog posts error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all blog posts including drafts (protected)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const posts = await allAsync(
      'SELECT * FROM blog_posts ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      posts
    });
  } catch (error) {
    console.error('Get all blog posts error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single blog post by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const post = await getAsync(
      'SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1',
      [req.params.slug]
    );

    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: 'Blog post not found' 
      });
    }

    res.json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get blog post error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get single blog post by ID (protected)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await getAsync(
      'SELECT * FROM blog_posts WHERE id = ?',
      [req.params.id]
    );

    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: 'Blog post not found' 
      });
    }

    res.json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get blog post error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create blog post (protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, slug, content, excerpt, featured_image, tags, author, is_published } = req.body;

    if (!title || !slug) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title and slug are required' 
      });
    }

    // Check if slug already exists
    const existing = await getAsync(
      'SELECT * FROM blog_posts WHERE slug = ?',
      [slug]
    );

    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: 'Slug already exists' 
      });
    }

    const result = await runAsync(
      'INSERT INTO blog_posts (title, slug, content, excerpt, featured_image, tags, author, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, slug, content, excerpt, featured_image, tags, author, is_published !== undefined ? is_published : 1]
    );

    res.json({
      success: true,
      message: 'Blog post created successfully',
      postId: result.lastID
    });
  } catch (error) {
    console.error('Create blog post error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update blog post (protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, slug, content, excerpt, featured_image, tags, author, is_published } = req.body;

    const post = await getAsync(
      'SELECT * FROM blog_posts WHERE id = ?',
      [req.params.id]
    );

    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: 'Blog post not found' 
      });
    }

    // Check if slug is being changed and if it already exists
    if (slug && slug !== post.slug) {
      const existing = await getAsync(
        'SELECT * FROM blog_posts WHERE slug = ? AND id != ?',
        [slug, req.params.id]
      );

      if (existing) {
        return res.status(400).json({ 
          success: false, 
          message: 'Slug already exists' 
        });
      }
    }

    await runAsync(
      'UPDATE blog_posts SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, tags = ?, author = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        title || post.title,
        slug || post.slug,
        content !== undefined ? content : post.content,
        excerpt !== undefined ? excerpt : post.excerpt,
        featured_image !== undefined ? featured_image : post.featured_image,
        tags !== undefined ? tags : post.tags,
        author || post.author,
        is_published !== undefined ? is_published : post.is_published,
        req.params.id
      ]
    );

    res.json({
      success: true,
      message: 'Blog post updated successfully'
    });
  } catch (error) {
    console.error('Update blog post error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete blog post (protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await getAsync(
      'SELECT * FROM blog_posts WHERE id = ?',
      [req.params.id]
    );

    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: 'Blog post not found' 
      });
    }

    await runAsync('DELETE FROM blog_posts WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Blog post deleted successfully'
    });
  } catch (error) {
    console.error('Delete blog post error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
