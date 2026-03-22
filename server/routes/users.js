import { Router } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/search', authenticate, (req, res) => {
  const { q } = req.query;
  const users = db.prepare(
    "SELECT id, username, avatar FROM users WHERE username LIKE ? AND status = 'approved' AND role = 'user' AND id != ?"
  ).all(`%${q}%`, req.user.id);
  res.json(users);
});

router.get('/me', authenticate, (req, res) => {
  const user = db.prepare(
    'SELECT id, username, email, age, bio, hobbies, avatar, role FROM users WHERE id = ?'
  ).get(req.user.id);
  res.json(user);
});

router.put('/me', authenticate, (req, res) => {
  const { username, age, bio, hobbies, avatar } = req.body;
  db.prepare(
    'UPDATE users SET username = ?, age = ?, bio = ?, hobbies = ?, avatar = ? WHERE id = ?'
  ).run(username, age, bio, hobbies, avatar || '', req.user.id);

  const user = db.prepare(
    'SELECT id, username, email, age, bio, hobbies, avatar, role FROM users WHERE id = ?'
  ).get(req.user.id);
  res.json(user);
});

router.get('/', authenticate, (req, res) => {
  const users = db.prepare(
    "SELECT id, username, email, age, bio, hobbies, avatar, created_at FROM users WHERE status = 'approved' AND role = 'user'"
  ).all();
  res.json(users);
});

export default router;
