require('dotenv').config();
const express = require('express'), cors = require('cors'), jwt = require('jsonwebtoken');
const fs = require('fs'), crypto = require('crypto');
const FILE = __dirname + '/data.json';
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const load = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : { polls: [] });
const save = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));
const app = express(); app.use(cors()); app.use(express.json());

const ended = (p) => Date.now() >= new Date(p.endTime).getTime();
const withResults = (p) => {
  const total = p.votes.length;
  const options = p.options.map((o) => {
    const votes = p.votes.filter((v) => v.optionId === o.id).length;
    return { ...o, votes, percent: total ? +((votes / total) * 100).toFixed(1) : 0 };
  });
  const max = Math.max(0, ...options.map((o) => o.votes));
  const winners = max > 0 ? options.filter((o) => o.votes === max) : [];
  return { total, options, winners };
};
const base = (p) => ({ id: p.id, title: p.title, description: p.description, endTime: p.endTime, ended: ended(p) });

const auth = (req, res, next) => {
  try { jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); next(); }
  catch { res.status(401).json({ message: 'Unauthorized' }); }
};

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === (process.env.ADMIN_USER || 'admin') && password === (process.env.ADMIN_PASS || 'admin123'))
    return res.json({ token: jwt.sign({ admin: true }, SECRET, { expiresIn: '12h' }) });
  res.status(401).json({ message: 'Wrong username or password' });
});

app.post('/api/admin/polls', auth, (req, res) => {
  const { title, description, options, endTime } = req.body;
  const opts = (options || []).map((t) => String(t).trim()).filter(Boolean);
  if (!title || opts.length < 2 || !endTime) return res.status(400).json({ message: 'Title, 2+ options and result time are required' });
  if (new Date(endTime) <= new Date()) return res.status(400).json({ message: 'Result time must be in the future' });
  const db = load();
  const poll = { id: crypto.randomBytes(5).toString('hex'), title, description: description || '', endTime,
    options: opts.map((text, i) => ({ id: i + 1, text })), votes: [], createdAt: new Date().toISOString() };
  db.polls.unshift(poll); save(db); res.json(poll);
});

app.get('/api/admin/polls', auth, (req, res) =>
  res.json(load().polls.map((p) => ({ ...base(p), ...withResults(p) }))));

app.delete('/api/admin/polls/:id', auth, (req, res) => {
  const db = load(); db.polls = db.polls.filter((p) => p.id !== req.params.id); save(db); res.json({ ok: true });
});

app.get('/api/polls/:id', (req, res) => {
  const p = load().polls.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ message: 'Poll not found' });
  const out = { ...base(p), options: p.options };
  if (ended(p)) Object.assign(out, withResults(p));
  res.json(out);
});

app.post('/api/polls/:id/vote', (req, res) => {
  const db = load(), p = db.polls.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ message: 'Poll not found' });
  if (ended(p)) return res.status(400).json({ message: 'Voting has closed' });
  const { optionId, name, email } = req.body;
  if (!p.options.some((o) => o.id === optionId) || !name || !/^\S+@\S+\.\S+$/.test(email || ''))
    return res.status(400).json({ message: 'Enter a valid name, email and choice' });
  const key = email.trim().toLowerCase();
  if (p.votes.some((v) => v.email === key)) return res.status(409).json({ message: 'This email has already voted' });
  p.votes.push({ email: key, name: name.trim(), optionId, at: new Date().toISOString() });
  save(db); res.json({ ok: true });
});

const path = require('path');
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(process.env.PORT || 5000, () => console.log('API running on port ' + (process.env.PORT || 5000)));
