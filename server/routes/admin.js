import { Router } from 'express';
import db from '../db.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/pending-users', authenticate, adminOnly, (req, res) => {
  const users = db.prepare(
    "SELECT id, username, email, age, bio, hobbies, created_at FROM users WHERE status = 'pending' AND role = 'user'"
  ).all();
  res.json(users);
});

router.get('/all-users', authenticate, adminOnly, (req, res) => {
  const users = db.prepare(
    "SELECT id, username, email, age, bio, hobbies, status, created_at FROM users WHERE role = 'user'"
  ).all();
  res.json(users);
});

router.put('/approve/:userId', authenticate, adminOnly, (req, res) => {
  db.prepare("UPDATE users SET status = 'approved' WHERE id = ?").run(req.params.userId);
  res.json({ message: 'Kullanıcı onaylandı' });
});

router.put('/reject/:userId', authenticate, adminOnly, (req, res) => {
  db.prepare("UPDATE users SET status = 'rejected' WHERE id = ?").run(req.params.userId);
  res.json({ message: 'Kullanıcı reddedildi' });
});

export default router;
