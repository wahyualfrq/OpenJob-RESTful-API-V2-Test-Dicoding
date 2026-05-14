const express = require('express');
const { nanoid } = require('nanoid');
const pool = require('../config/database');
const authMiddleware = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { JobPayloadSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { title } = req.query;
    const companyName = req.query['company-name'];

    let query = `
      SELECT j.*, c.name AS company_name
      FROM jobs j
      LEFT JOIN companies c ON j.company_id = c.id
      WHERE 1=1
    `;
    const values = [];
    let idx = 1;

    if (title && title.trim() !== '') {
      query += ` AND LOWER(j.title) LIKE LOWER($${idx++})`;
      values.push(`%${title}%`);
    }
    if (companyName && companyName.trim() !== '') {
      query += ` AND LOWER(c.name) LIKE LOWER($${idx++})`;
      values.push(`%${companyName}%`);
    }

    query += ' ORDER BY j.created_at DESC';

    const result = await pool.query(query, values);
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/company/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.company_id = $1
       ORDER BY j.created_at DESC`,
      [companyId]
    );
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/category/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.category_id = $1
       ORDER BY j.created_at DESC`,
      [categoryId]
    );
    return res.status(200).json({
      status: 'success',
      data: { jobs: result.rows },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name
       FROM jobs j
       LEFT JOIN companies c ON j.company_id = c.id
       WHERE j.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }
    return res.status(200).json({ status: 'success', data: result.rows[0] });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.post('/', authMiddleware, validate(JobPayloadSchema), async (req, res) => {
  try {
    const {
      company_id, category_id, title, description,
      job_type, experience_level, location_type, location_city,
      salary_min, salary_max, is_salary_visible, status,
    } = req.body;

    const companyCheck = await pool.query('SELECT id FROM companies WHERE id = $1', [company_id]);
    if (companyCheck.rows.length === 0) {
      return res.status(400).json({ status: 'failed', message: 'Company not found' });
    }

    const id = `job-${nanoid(16)}`;
    const userId = req.userId;
    await pool.query(
      `INSERT INTO jobs (id, company_id, category_id, title, description, job_type, experience_level, location_type, location_city, salary_min, salary_max, is_salary_visible, status, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [id, company_id, category_id || null, title, description || null,
       job_type || null, experience_level || null, location_type || null,
       location_city || null, salary_min || null, salary_max || null,
       is_salary_visible || false, status || 'open', userId]
    );

    return res.status(201).json({ status: 'success', data: { id } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT id FROM jobs WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }

    const allowedFields = ['title', 'description', 'job_type', 'experience_level',
      'location_type', 'location_city', 'salary_min', 'salary_max',
      'is_salary_visible', 'status', 'company_id', 'category_id'];

    const fields = [];
    const values = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        fields.push(`${field} = $${idx++}`);
        values.push(req.body[field]);
      }
    }
    fields.push('updated_at = CURRENT_TIMESTAMP');

    if (values.length > 0) {
      values.push(id);
      await pool.query(`UPDATE jobs SET ${fields.join(', ')} WHERE id = $${idx}`, values);
    }

    return res.status(200).json({ status: 'success', message: 'Job updated successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM jobs WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'Job not found' });
    }
    return res.status(200).json({ status: 'success', message: 'Job deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'failed', message: 'Internal server error' });
  }
});

module.exports = router;
