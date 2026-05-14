const express = require('express');
const pool = require('../config/database');
const authMiddleware = require('../middlewares/auth');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
      [req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'User not found' });
    }
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/applications', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/bookmarks', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM bookmarks WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    return res.status(200).json({ status: 'success', data: { bookmarks: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

module.exports = router;
