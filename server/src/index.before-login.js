// SERVER FILE - CSV EXPORT: replace server/src/index.js only. Never paste into App.jsx.
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
require('dotenv').config();
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
const db = client.db('expense_tracker');

app.get('/api/health', async (_req, res) => {
  try {
    await db.command({ ping: 1 });
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.post('/api/expenses', async (req, res) => {
  const { amount, category, date, note = '' } = req.body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 ||
      typeof category !== 'string' || !category.trim() || category.length > 50 ||
      typeof note !== 'string' || note.length > 500 ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Enter a positive amount, category and date (YYYY-MM-DD).' });
  }
  const expenseDate = new Date(date + 'T00:00:00.000Z');
  if (Number.isNaN(expenseDate.getTime()) || expenseDate.toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ error: 'Enter a valid date.' });
  }
  try {
    const expense = { amount, category: category.trim(), date: expenseDate,
      note: note.trim(), createdAt: new Date() };
    const result = await db.collection('expenses').insertOne(expense);
    res.status(201).json({ ...expense, _id: result.insertedId });
  } catch {
    res.status(500).json({ error: 'Could not save expense.' });
  }
});

app.get('/api/expenses', async (_req, res) => {
  try {
    const expenses = await db.collection('expenses')
      .find({}).sort({ date: -1, createdAt: -1 }).limit(100).toArray();
    res.json(expenses);
  } catch {
    res.status(500).json({ error: 'Could not load expenses.' });
  }
});

app.get('/api/analytics', async (_req, res) => {
  try {
    const [report] = await db.collection('expenses').aggregate([
      { $facet: {
        summary: [
          { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $project: { _id: 0, total: { $round: ['$total', 2] }, count: 1 } }
        ],
        categories: [
          { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $sort: { total: -1, _id: 1 } },
          { $project: { _id: 0, category: '$_id', total: { $round: ['$total', 2] }, count: 1 } }
        ],
        monthly: [
          { $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$date', timezone: 'UTC' } },
            total: { $sum: '$amount' }, count: { $sum: 1 }
          } },
          { $sort: { _id: -1 } },
          { $limit: 12 },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, month: '$_id', total: { $round: ['$total', 2] }, count: 1 } }
        ]
      } }
    ]).toArray();
    res.json({ summary: report.summary[0] || { total: 0, count: 0 },
      categories: report.categories, monthly: report.monthly });
  } catch {
    res.status(500).json({ error: 'Could not load analytics.' });
  }
});

// Income records are separate: existing expense records are unchanged.
app.post('/api/incomes', async (req, res) => {
  const { amount, source, date, note = '' } = req.body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 ||
      !Number.isSafeInteger(Math.round(amount * 100)) ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001 ||
      typeof source !== 'string' || !source.trim() || source.length > 50 ||
      typeof note !== 'string' || note.length > 500 ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Enter a positive amount (maximum 2 decimal places), source and date (YYYY-MM-DD).' });
  }
  const incomeDate = new Date(date + 'T00:00:00.000Z');
  if (Number.isNaN(incomeDate.getTime()) || incomeDate.toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ error: 'Enter a valid date.' });
  }
  try {
    const income = { amount: Math.round(amount * 100) / 100,
      source: source.trim(), date: incomeDate, note: note.trim(), createdAt: new Date() };
    const result = await db.collection('incomes').insertOne(income);
    res.status(201).json({ ...income, _id: result.insertedId });
  } catch {
    res.status(500).json({ error: 'Could not save income.' });
  }
});

app.get('/api/incomes', async (_req, res) => {
  try {
    const incomes = await db.collection('incomes')
      .find({}).sort({ date: -1, createdAt: -1 }).limit(100).toArray();
    res.json(incomes);
  } catch {
    res.status(500).json({ error: 'Could not load incomes.' });
  }
});

app.get('/api/finance-summary', async (_req, res) => {
  try {
    const totals = [
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $project: { _id: 0, total: { $round: ['$total', 2] }, count: 1 } }
    ];
    const [incomeRows, expenseRows] = await Promise.all([
      db.collection('incomes').aggregate(totals).toArray(),
      db.collection('expenses').aggregate(totals).toArray()
    ]);
    const income = incomeRows[0] || { total: 0, count: 0 };
    const expenses = expenseRows[0] || { total: 0, count: 0 };
    res.json({ scope: 'all-time', income: income.total, expenses: expenses.total,
      balance: Math.round((income.total - expenses.total) * 100) / 100,
      incomeCount: income.count, expenseCount: expenses.count });
  } catch {
    res.status(500).json({ error: 'Could not load finance summary.' });
  }
});

// One saved budget per calendar month and expense category.
const budgetCategories = ['Food', 'Travel', 'Bills', 'Shopping', 'Education', 'Health', 'Other'];
function monthRange(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return null;
  const year = Number(month.slice(0, 4));
  if (year < 1900 || year > 9998) return null;
  const start = new Date(month + '-01T00:00:00.000Z');
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end };
}

app.put('/api/budgets', async (req, res) => {
  const { month, category, limit } = req.body || {};
  if (!monthRange(month) || !budgetCategories.includes(category) ||
      typeof limit !== 'number' || !Number.isFinite(limit) || limit <= 0 ||
      !Number.isSafeInteger(Math.round(limit * 100)) ||
      Math.abs(limit * 100 - Math.round(limit * 100)) > 0.000001) {
    return res.status(400).json({ error: 'Choose a valid month, expense category and positive limit (maximum 2 decimal places).' });
  }
  try {
    const savedLimit = Math.round(limit * 100) / 100;
    await db.collection('budgets').updateOne(
      { _id: month + ':' + category },
      { $set: { month, category, limit: savedLimit, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    res.json({ month, category, limit: savedLimit });
  } catch {
    res.status(500).json({ error: 'Could not save budget.' });
  }
});

app.get('/api/budgets', async (req, res) => {
  const month = req.query.month;
  const range = monthRange(month);
  if (!range) return res.status(400).json({ error: 'Choose a valid month (YYYY-MM).' });
  try {
    const [saved, spending] = await Promise.all([
      db.collection('budgets').find({ month }).sort({ category: 1 }).toArray(),
      db.collection('expenses').aggregate([
        { $match: { date: { $gte: range.start, $lt: range.end } } },
        { $group: { _id: '$category', spent: { $sum: '$amount' } } },
        { $project: { _id: 1, spent: { $round: ['$spent', 2] } } }
      ]).toArray()
    ]);
    const byCategory = new Map(spending.map((item) => [item._id, item.spent]));
    const budgets = saved.map((budget) => {
      const spent = byCategory.get(budget.category) || 0;
      const percentage = Math.round(spent / budget.limit * 1000) / 10;
      return { category: budget.category, limit: budget.limit, spent,
        remaining: Math.round((budget.limit - spent) * 100) / 100, percentage,
        status: spent > budget.limit ? 'over' : spent === budget.limit ? 'reached'
          : spent >= budget.limit * 0.8 ? 'warning' : 'within' };
    });
    res.json({ month, budgets });
  } catch {
    res.status(500).json({ error: 'Could not load budgets.' });
  }
});

// CSV exports all saved income and expense rows, not the latest-100 screen lists.
function csvText(value) {
  let text = String(value ?? '');
  // Quote every cell and neutralize formula prefixes, even after whitespace.
  if (/^[\s\u0000-\u001f\u007f-\u009f]*[=+@-]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

app.get('/api/export.csv', async (_req, res) => {
  try {
    const [expenses, incomes] = await Promise.all([
      db.collection('expenses').find({}).toArray(),
      db.collection('incomes').find({}).toArray()
    ]);
    const rows = [
      ...expenses.map((item) => ({ ...item, type: 'Expense', label: item.category })),
      ...incomes.map((item) => ({ ...item, type: 'Income', label: item.source }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date) ||
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0) ||
      a.type.localeCompare(b.type) || String(a._id).localeCompare(String(b._id)));
    const lines = [['Date', 'Type', 'Category or source', 'Amount (INR)', 'Note'].map(csvText).join(',')];
    for (const item of rows) {
      const date = new Date(item.date);
      const amount = Number(item.amount);
      if (Number.isNaN(date.getTime()) || !Number.isFinite(amount) || amount <= 0) {
        throw new Error('Invalid transaction in export');
      }
      lines.push([date.toISOString().slice(0, 10), item.type, item.label,
        amount.toFixed(2), item.note || ''].map(csvText).join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="ExpenseLens-all-transactions.csv"');
    res.setHeader('Cache-Control', 'no-store');
    // UTF-8 BOM helps Excel display Hindi text and currency correctly.
    res.send('\uFEFF' + lines.join('\r\n') + '\r\n');
  } catch {
    res.status(500).json({ error: 'Could not export transactions. No file was created. Check the backend and try again.' });
  }
});

async function start() {
  try {
    await client.connect();
    await db.command({ ping: 1 });
    const port = Number(process.env.PORT) || 5000;
    app.listen(port, '127.0.0.1', () => console.log('API + MongoDB ready at http://localhost:' + port));
  } catch (e) {
    console.error('MongoDB connection failed:', e.message);
    process.exit(1);
  }
}
start();
