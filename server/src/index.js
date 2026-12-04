// SERVER FILE - INCOME EDIT/DELETE: replace server/src/index.js only. Never paste into App.jsx.
const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();
const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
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

// Local development authentication: secrets stay on this laptop, outside the project.
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const jwt = require('jsonwebtoken');
const scrypt = promisify(crypto.scrypt);
const FRONTEND = 'http://localhost:5173';
const COOKIE_NAME = 'expenselens_session';
const SESSION_MS = 2 * 60 * 60 * 1000;
let jwtSecret;
const loginAttempts = new Map();

function initLocalSecret() {
  const folder = path.join(os.homedir(), '.expenselens-local');
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
  const filename = path.join(folder, 'session-secret');
  try { fs.writeFileSync(filename, crypto.randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  const secret = fs.readFileSync(filename, 'utf8').trim();
  if (!/^[a-f0-9]{96}$/.test(secret)) throw new Error('Local session key is invalid.');
  return secret;
}
function cookieValue(req) {
  const part = (req.headers.cookie || '').split(';').map((item) => item.trim())
    .find((item) => item.startsWith(COOKIE_NAME + '='));
  return part ? part.slice(COOKIE_NAME.length + 1) : '';
}
function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'strict', secure: false, path: '/' });
}
function publicUser(user) { return { id: String(user._id), email: user.email }; }
function validCredentials(body) {
  if (!body || typeof body.email !== 'string' || typeof body.password !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) && body.email.length <= 254 &&
    body.password.length >= 10 && Buffer.byteLength(body.password, 'utf8') <= 256;
}
function attemptLimit(kind, maximum, windowMs) {
  return (req, res, next) => {
    const now = Date.now();
    for (const [key, value] of loginAttempts) if (value.resetAt <= now) loginAttempts.delete(key);
    const key = kind + ':' + req.ip;
    const entry = loginAttempts.get(key) || { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    loginAttempts.set(key, entry);
    if (entry.count > maximum) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: 'Too many attempts. Please wait before trying again.' });
    }
    next();
  };
}
async function newSession(user, res) {
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.collection('authSessions').insertOne({ _id: sessionId, userId: String(user._id), expiresAt });
  const token = jwt.sign({ sid: sessionId }, jwtSecret, { algorithm: 'HS256',
    subject: String(user._id), issuer: 'expenselens-local', audience: 'expenselens-client', expiresIn: '2h' });
  // HTTP is allowed only for this loopback development server. Deployment needs HTTPS + Secure cookies.
  res.cookie(COOKIE_NAME, token, { httpOnly: true, sameSite: 'strict', secure: false,
    path: '/', maxAge: SESSION_MS });
  return publicUser(user);
}
async function requireUser(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(cookieValue(req), jwtSecret, { algorithms: ['HS256'],
      issuer: 'expenselens-local', audience: 'expenselens-client' });
    if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') throw new Error();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Please log in again.' });
  }
  try {
    const session = await db.collection('authSessions').findOne({ _id: payload.sid,
      userId: payload.sub, expiresAt: { $gt: new Date() } });
    const user = session && await db.collection('users').findOne({ _id: new ObjectId(payload.sub) });
    if (!user) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Please log in again.' });
    }
    req.userId = payload.sub;
    req.sessionId = payload.sid;
    req.authUser = publicUser(user);
    next();
  } catch {
    res.status(503).json({ error: 'Could not check your session. Check the backend and try again.' });
  }
}
// Browser writes must originate in this app, even on a local machine.
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin !== FRONTEND) {
    return res.status(403).json({ error: 'Open ExpenseLens at http://localhost:5173 to make changes.' });
  }
  next();
});
app.post('/api/auth/register', attemptLimit('register', 5, 60 * 60 * 1000), async (req, res) => {
  if (!validCredentials(req.body)) return res.status(400).json({ error: 'Use a valid email and a password of at least 10 characters (maximum 256 bytes).' });
  const email = req.body.email.trim().toLowerCase();
  try {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = (await scrypt(req.body.password, salt, 64)).toString('hex');
    const user = { email, passwordSalt: salt, passwordHash: hash, createdAt: new Date() };
    const result = await db.collection('users').insertOne(user);
    user._id = result.insertedId;
    res.status(201).json({ user: await newSession(user, res) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'This email is already registered. Please log in.' });
    res.status(500).json({ error: 'Could not finish registration. If the account was created, try logging in.' });
  }
});
app.post('/api/auth/login', attemptLimit('login', 15, 15 * 60 * 1000), async (req, res) => {
  if (!validCredentials(req.body)) return res.status(400).json({ error: 'Enter your registered email and password (at least 10 characters).' });
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await db.collection('users').findOne({ email });
    // Perform the same password work for unknown accounts to avoid a fast missing-account response.
    const salt = user?.passwordSalt || '00000000000000000000000000000000';
    const candidate = await scrypt(req.body.password, salt, 64);
    const expected = Buffer.from(user?.passwordHash || '00'.repeat(64), 'hex');
    if (!user || candidate.length !== expected.length || !crypto.timingSafeEqual(candidate, expected)) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    res.json({ user: await newSession(user, res) });
  } catch {
    res.status(500).json({ error: 'Could not log in. Check the backend and try again.' });
  }
});
app.get('/api/auth/me', requireUser, (req, res) => res.json({ user: req.authUser }));
app.post('/api/auth/logout', requireUser, async (req, res) => {
  try {
    await db.collection('authSessions').deleteOne({ _id: req.sessionId, userId: req.userId });
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Could not finish logout. Try again before leaving this browser.' });
  }
});
// All financial routes below this line require a verified, active session.
app.use('/api', requireUser);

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
    const expense = { userId: req.userId, amount, category: category.trim(), date: expenseDate,
      note: note.trim(), createdAt: new Date() };
    const result = await db.collection('expenses').insertOne(expense);
    res.status(201).json({ ...expense, _id: result.insertedId });
  } catch {
    res.status(500).json({ error: 'Could not save expense.' });
  }
});

app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await db.collection('expenses')
      .find({ userId: req.userId }).sort({ date: -1, createdAt: -1 }).limit(100).toArray();
    res.json(expenses);
  } catch {
    res.status(500).json({ error: 'Could not load expenses.' });
  }
});

app.get('/api/analytics', async (req, res) => {
  try {
    const [report] = await db.collection('expenses').aggregate([
      { $match: { userId: req.userId } },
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
    const income = { userId: req.userId, amount: Math.round(amount * 100) / 100,
      source: source.trim(), date: incomeDate, note: note.trim(), createdAt: new Date() };
    const result = await db.collection('incomes').insertOne(income);
    res.status(201).json({ ...income, _id: result.insertedId });
  } catch {
    res.status(500).json({ error: 'Could not save income.' });
  }
});

app.get('/api/incomes', async (req, res) => {
  try {
    const incomes = await db.collection('incomes')
      .find({ userId: req.userId }).sort({ date: -1, createdAt: -1 }).limit(100).toArray();
    res.json(incomes);
  } catch {
    res.status(500).json({ error: 'Could not load incomes.' });
  }
});

// Edit one income. Only the logged-in user's own income can be changed.
app.put('/api/incomes/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid income id.' });
  }
  const { amount, source, date, note = '' } = req.body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 ||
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
    const result = await db.collection('incomes').updateOne(
      { _id: new ObjectId(req.params.id), userId: req.userId },
      { $set: { amount: Math.round(amount * 100) / 100, source: source.trim(), date: incomeDate, note: note.trim() } }
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Income not found.' });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Could not update income.' });
  }
});

// Delete one income. Only the logged-in user's own income can be deleted.
app.delete('/api/incomes/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid income id.' });
  }
  try {
    const result = await db.collection('incomes').deleteOne(
      { _id: new ObjectId(req.params.id), userId: req.userId }
    );
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Income not found.' });
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Could not delete income.' });
  }
});

app.get('/api/finance-summary', async (req, res) => {
  try {
    const match = { userId: req.userId };
    let scope = 'all-time';
    if (typeof req.query.month === 'string' && req.query.month !== '') {
      const range = monthRange(req.query.month);
      if (!range) {
        return res.status(400).json({ error: 'Use month as YYYY-MM, for example 2026-12.' });
      }
      match.date = { $gte: range.start, $lt: range.end };
      scope = req.query.month;
    }
    const totals = [
      { $match: match },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $project: { _id: 0, total: { $round: ['$total', 2] }, count: 1 } }
    ];
    const [incomeRows, expenseRows] = await Promise.all([
      db.collection('incomes').aggregate(totals).toArray(),
      db.collection('expenses').aggregate(totals).toArray()
    ]);
    const income = incomeRows[0] || { total: 0, count: 0 };
    const expenses = expenseRows[0] || { total: 0, count: 0 };
    res.json({ scope, income: income.total, expenses: expenses.total,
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
      { _id: req.userId + ':' + month + ':' + category, userId: req.userId },
      { $set: { userId: req.userId, month, category, limit: savedLimit, updatedAt: new Date() },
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
      db.collection('budgets').find({ userId: req.userId, month }).sort({ category: 1 }).toArray(),
      db.collection('expenses').aggregate([
        { $match: { userId: req.userId, date: { $gte: range.start, $lt: range.end } } },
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

app.get('/api/export.csv', async (req, res) => {
  try {
    const [expenses, incomes] = await Promise.all([
      db.collection('expenses').find({ userId: req.userId }).toArray(),
      db.collection('incomes').find({ userId: req.userId }).toArray()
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
    jwtSecret = initLocalSecret();
    await client.connect();
    await db.command({ ping: 1 });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('authSessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await db.collection('expenses').createIndex({ userId: 1, date: -1 });
    await db.collection('incomes').createIndex({ userId: 1, date: -1 });
    await db.collection('budgets').createIndex({ userId: 1, month: 1, category: 1 });
    const port = Number(process.env.PORT) || 5000;
    app.listen(port, '127.0.0.1', () => console.log('API + MongoDB ready at http://localhost:' + port));
  } catch (e) {
    console.error('Startup failed. Check MongoDB connectivity, installed packages and the local session-key file. No financial records were changed.');
    process.exit(1);
  }
}
start();
