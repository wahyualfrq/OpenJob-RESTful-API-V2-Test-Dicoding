const express = require('express');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const pool = require('../config/database');
const validate = require('../middlewares/validate');
const { UserPayloadSchema } = require('../validators/schemas');
const { cacheMiddleware } = require('../middlewares/cache');

const router = express.Router();

router.post('/', validate(UserPayloadSchema), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const id = `user-${nanoid(16)}`;

    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        status: 'failed',
        message: 'Email already in use',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5)',
      [id, name, email, hashedPassword, role || 'user']
    );

    return res.status(201).json({
      status: 'success',
      data: { id },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'failed',
      message: 'Internal server error',
    });
  }
});

router.get('/:id', cacheMiddleware((req) => `users:${req.params.id}`), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'failed',
        message: 'User not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'failed',
      message: 'Internal server error',
    });
  }
});

module.exports = router;
