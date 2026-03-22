import { Router } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, (req, res) => {
  const posts = db.prepare(`
    SELECT p.*, u.username, u.avatar, u.age, u.bio, u.hobbies
    FROM posts p
    JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC
  `).all();
  res.json(posts);
});

router.post('/', authenticate, (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'İçerik gerekli' });

  const result = db.prepare('INSERT INTO posts (user_id, content) VALUES (?, ?)').run(req.user.id, content);
  const post = db.prepare(`
    SELECT p.*, u.username, u.avatar, u.age, u.bio, u.hobbies
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.id = ?
  `).get(result.lastInsertRowid);
  res.json(post);
});

export default router;
