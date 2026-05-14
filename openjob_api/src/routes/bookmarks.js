const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../config/database');
const authMiddleware = require('../middlewares/auth');
const { cacheMiddleware, invalidateCache } = require('../middlewares/cache');

const router = express.Router();

router.post('/jobs/:jobId/bookmark', authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.userId;
    const id = `bookmark-${nanoid(16)}`;
    await pool.query(
      'INSERT INTO bookmarks (id, user_id, job_id) VALUES ($1, $2, $3)',
      [id, userId, jobId]
    );
    await invalidateCache(`bookmarks:${userId}`);
    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/jobs/:jobId/bookmark/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM bookmarks WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
    }
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.delete('/jobs/:jobId/bookmark', authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.userId;
    const result = await pool.query(
      'DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2 RETURNING id',
      [userId, jobId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
    }
    await invalidateCache(`bookmarks:${userId}`);
    return res.status(200).json({ status: 'success', message: 'Bookmark deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/bookmarks', authMiddleware, cacheMiddleware((req) => `bookmarks:${req.userId}`), async (req, res) => {
  try {
    const userId = req.userId;
    const result = await pool.query(
      'SELECT * FROM bookmarks WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return res.status(200).json({ status: 'success', data: { bookmarks: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

module.exports = router;
