const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../config/database');
const authMiddleware = require('../middlewares/auth');
const { cacheMiddleware, invalidateCache } = require('../middlewares/cache');
const ProducerService = require('../services/rabbitmq/ProducerService');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { user_id, job_id, status } = req.body;
    
    // Check for duplicate application
    const existing = await pool.query('SELECT id FROM applications WHERE user_id = $1 AND job_id = $2', [user_id, job_id]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ status: 'failed', message: 'You have already applied for this job' });
    }

    const id = `application-${nanoid(16)}`;
    await pool.query(
      'INSERT INTO applications (id, user_id, job_id, status) VALUES ($1, $2, $3, $4)',
      [id, user_id, job_id, status || 'pending']
    );
    await invalidateCache(`applications:user:${user_id}`);
    await invalidateCache(`applications:job:${job_id}`);
    await ProducerService.sendMessage('application_notification', JSON.stringify({ application_id: id }));
    return res.status(201).json({ 
      status: 'success', 
      data: { 
        id,
        user_id,
        job_id,
        status: status || 'pending'
      } 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM applications ORDER BY created_at DESC');
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/user/:userId', authMiddleware, cacheMiddleware((req) => `applications:user:${req.params.userId}`), async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC', [req.params.userId]);
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/job/:jobId', authMiddleware, cacheMiddleware((req) => `applications:job:${req.params.jobId}`), async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM applications WHERE job_id = $1 ORDER BY created_at DESC', [req.params.jobId]);
    return res.status(200).json({ status: 'success', data: { applications: result.rows } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/:id', authMiddleware, cacheMiddleware((req) => `applications:${req.params.id}`), async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM applications WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE applications SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, user_id, job_id',
      [req.body.status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    await invalidateCache(`applications:${req.params.id}`);
    await invalidateCache(`applications:user:${result.rows[0].user_id}`);
    await invalidateCache(`applications:job:${result.rows[0].job_id}`);
    return res.status(200).json({ status: 'success', message: 'Application updated successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM applications WHERE id = $1 RETURNING id, user_id, job_id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Application not found' });
    }
    await invalidateCache(`applications:${req.params.id}`);
    await invalidateCache(`applications:user:${result.rows[0].user_id}`);
    await invalidateCache(`applications:job:${result.rows[0].job_id}`);
    return res.status(200).json({ status: 'success', message: 'Application deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

module.exports = router;
