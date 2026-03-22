import { Router } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, (req, res) => {
  const announcements = db.prepare(`
    SELECT a.*, u.username, u.avatar
    FROM announcements a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `).all();

  const likes = db.prepare(`
    SELECT al.announcement_id, al.emoji, COUNT(*) as count,
           GROUP_CONCAT(u.username) as users
    FROM announcement_likes al
    JOIN users u ON al.user_id = u.id
    GROUP BY al.announcement_id, al.emoji
  `).all();

  const userLikes = db.prepare(
    'SELECT announcement_id, emoji FROM announcement_likes WHERE user_id = ?'
  ).all(req.user.id);

  const likesMap = {};
  for (const like of likes) {
    if (!likesMap[like.announcement_id]) likesMap[like.announcement_id] = [];
    likesMap[like.announcement_id].push({ emoji: like.emoji, count: like.count, users: like.users });
  }

  const userLikesSet = new Set(userLikes.map(l => `${l.announcement_id}_${l.emoji}`));

  const result = announcements.map(a => ({
    ...a,
    likes: (likesMap[a.id] || []).map(l => ({
      ...l,
      userLiked: userLikesSet.has(`${a.id}_${l.emoji}`),
    })),
  }));

  res.json(result);
});

router.post('/', authenticate, (req, res) => {
  const { title, description, event_date } = req.body;
  if (!title || !description) return res.status(400).json({ error: 'Başlık ve açıklama gerekli' });

  const result = db.prepare(
    'INSERT INTO announcements (user_id, title, description, event_date) VALUES (?, ?, ?, ?)'
  ).run(req.user.id, title, description, event_date || null);

  const announcement = db.prepare(`
    SELECT a.*, u.username, u.avatar
    FROM announcements a
    JOIN users u ON a.user_id = u.id
    WHERE a.id = ?
  `).get(result.lastInsertRowid);

  res.json({ ...announcement, likes: [] });
});

router.post('/:id/like', authenticate, (req, res) => {
  const { emoji } = req.body;
  const announcementId = parseInt(req.params.id);
  const emojiVal = emoji || '👍';

  const existing = db.prepare(
    'SELECT id FROM announcement_likes WHERE announcement_id = ? AND user_id = ? AND emoji = ?'
  ).get(announcementId, req.user.id, emojiVal);

  if (existing) {
    db.prepare('DELETE FROM announcement_likes WHERE id = ?').run(existing.id);
  } else {
    db.prepare(
      'INSERT INTO announcement_likes (announcement_id, user_id, emoji) VALUES (?, ?, ?)'
    ).run(announcementId, req.user.id, emojiVal);
  }

  res.json({ success: true });
});

export default router;
