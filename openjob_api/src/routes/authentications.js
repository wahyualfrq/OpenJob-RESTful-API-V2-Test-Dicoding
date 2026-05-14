const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../config/database');
const TokenManager = require('../utils/TokenManager');
const validate = require('../middlewares/validate');
const authMiddleware = require('../middlewares/auth');
const { LoginPayloadSchema, RefreshTokenPayloadSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/', validate(LoginPayloadSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query('SELECT id, password FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({
        status: 'failed',
        message: 'Invalid email or password',
      });
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'failed',
        message: 'Invalid email or password',
      });
    }

    const accessToken = TokenManager.generateAccessToken({ id: user.id });
    const refreshToken = TokenManager.generateRefreshToken({ id: user.id });

    await pool.query('INSERT INTO authentications (token) VALUES ($1)', [refreshToken]);

    return res.status(200).json({
      status: 'success',
      data: {
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'failed',
      message: 'Internal server error',
    });
  }
});

router.put('/', validate(RefreshTokenPayloadSchema), async (req, res) => {
  try {
    const { refreshToken } = req.body;

    let payload;
    try {
      payload = TokenManager.verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(400).json({
        status: 'failed',
        message: 'Invalid refresh token',
      });
    }

    const result = await pool.query('SELECT token FROM authentications WHERE token = $1', [refreshToken]);
    if (result.rows.length === 0) {
      return res.status(400).json({
        status: 'failed',
        message: 'Refresh token not found in database',
      });
    }

    const accessToken = TokenManager.generateAccessToken({ id: payload.id });

    return res.status(200).json({
      status: 'success',
      data: {
        accessToken,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: 'failed',
      message: 'Internal server error',
    });
  }
});

router.delete('/', authMiddleware, validate(RefreshTokenPayloadSchema), async (req, res) => {
  try {
    const { refreshToken } = req.body;

    const result = await pool.query('SELECT token FROM authentications WHERE token = $1', [refreshToken]);
    if (result.rows.length === 0) {
      return res.status(400).json({
        status: 'failed',
        message: 'Refresh token not found in database',
      });
    }

    await pool.query('DELETE FROM authentications WHERE token = $1', [refreshToken]);

    return res.status(200).json({
      status: 'success',
      message: 'Successfully logged out',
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
