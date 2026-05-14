const express = require('express');
const ProducerService = require('../services/rabbitmq/ProducerService');
const authMiddleware = require('../middlewares/auth');
const pool = require('../config/database');

const router = express.Router();

router.post('/jobs/:jobId/applications', authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { targetEmail } = req.body;

    if (!targetEmail) {
      return res.status(400).json({ status: 'failed', message: 'targetEmail is required' });
    }

    // Verify job exists and belongs to the user
    const jobResult = await pool.query('SELECT user_id FROM jobs WHERE id = $1', [jobId]);
    if (jobResult.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }
    
    // Authorization: ensure the user requesting the export is the job owner
    if (jobResult.rows[0].user_id !== req.userId) {
      return res.status(403).json({ status: 'failed', message: 'You are not authorized to export applications for this job' });
    }

    const message = {
      jobId,
      targetEmail
    };

    await ProducerService.sendMessage('export:applications', JSON.stringify(message));

    return res.status(201).json({
      status: 'success',
      message: 'Permintaan Anda sedang kami proses',
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

module.exports = router;
