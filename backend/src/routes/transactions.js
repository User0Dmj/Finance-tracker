const express = require('express');
const pool = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const allowedTypes = new Set(['income', 'expense']);

function validateTransaction(body) {
  const { type, amount, category, date } = body;
  const numericAmount = Number(amount);

  if (!allowedTypes.has(type)) return 'Type must be income or expense.';
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) return 'Amount must be greater than zero.';
  if (typeof category !== 'string' || !category.trim()) return 'Category is required.';
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'A valid date is required.';

  return null;
}

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, type, amount, category, description, date, created_at FROM transactions WHERE user_id = $1 ORDER BY date DESC, created_at DESC',
      [req.user.id]
    );
    return res.json(result.rows);
  } catch (error) {
    console.error('Could not load transactions:', error.message);
    return res.status(500).json({ message: 'Unable to load transactions.' });
  }
});

// GET /api/transactions/summary
router.get('/summary', async (req, res) => {
  try {
    const [monthly, categories, totals] = await Promise.all([
      pool.query(
        `SELECT TO_CHAR(DATE_TRUNC('month', date), 'Mon YYYY') AS month,
                DATE_TRUNC('month', date) AS month_start,
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
         FROM transactions
         WHERE user_id = $1 AND date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months'
         GROUP BY DATE_TRUNC('month', date)
         ORDER BY month_start ASC`,
        [req.user.id]
      ),
      pool.query(
        `SELECT category, COALESCE(SUM(amount), 0) AS total
         FROM transactions
         WHERE user_id = $1 AND type = 'expense'
         GROUP BY category
         ORDER BY total DESC`,
        [req.user.id]
      ),
      pool.query(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
           COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
         FROM transactions WHERE user_id = $1`,
        [req.user.id]
      )
    ]);

    return res.json({
      monthly: monthly.rows,
      categories: categories.rows,
      totals: totals.rows[0]
    });
  } catch (error) {
    console.error('Could not calculate summary:', error.message);
    return res.status(500).json({ message: 'Unable to calculate summary.' });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  const validationError = validateTransaction(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const { type, amount, category, description = '', date } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, type, amount, category, description, date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, type, amount, category, description, date, created_at`,
      [req.user.id, type, Number(amount), category.trim(), String(description).trim(), date]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Could not create transaction:', error.message);
    return res.status(500).json({ message: 'Unable to create transaction.' });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  const validationError = validateTransaction(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const { type, amount, category, description = '', date } = req.body;

  try {
    const result = await pool.query(
      `UPDATE transactions
       SET type = $1, amount = $2, category = $3, description = $4, date = $5
       WHERE id = $6 AND user_id = $7
       RETURNING id, type, amount, category, description, date, created_at`,
      [type, Number(amount), category.trim(), String(description).trim(), date, req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Could not update transaction:', error.message);
    return res.status(500).json({ message: 'Unable to update transaction.' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    return res.json({ message: 'Transaction deleted.' });
  } catch (error) {
    console.error('Could not delete transaction:', error.message);
    return res.status(500).json({ message: 'Unable to delete transaction.' });
  }
});

module.exports = router;
