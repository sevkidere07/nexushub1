import { Router } from 'express';
import db from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, (req, res) => {
  const friends = db.prepare(`
    SELECT u.id, u.username, u.avatar, u.bio, u.age
    FROM friendships f
    JOIN users u ON (u.id = CASE WHEN f.user1_id = ? THEN f.user2_id ELSE f.user1_id END)
    WHERE f.user1_id = ? OR f.user2_id = ?
  `).all(req.user.id, req.user.id, req.user.id);
  res.json(friends);
});

router.get('/requests', authenticate, (req, res) => {
  const incoming = db.prepare(`
    SELECT fr.id, fr.from_user_id, fr.status, u.username, u.avatar
    FROM friend_requests fr
    JOIN users u ON fr.from_user_id = u.id
    WHERE fr.to_user_id = ? AND fr.status = 'pending'
  `).all(req.user.id);

  const outgoing = db.prepare(`
    SELECT fr.id, fr.to_user_id, fr.status, u.username, u.avatar
    FROM friend_requests fr
    JOIN users u ON fr.to_user_id = u.id
    WHERE fr.from_user_id = ? AND fr.status = 'pending'
  `).all(req.user.id);

  res.json({ incoming, outgoing });
});

router.post('/requests', authenticate, (req, res) => {
  const { to_user_id } = req.body;

  if (to_user_id === req.user.id) {
    return res.status(400).json({ error: 'Kendinize istek gönderemezsiniz' });
  }

  const friendship = db.prepare(
    'SELECT id FROM friendships WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)'
  ).get(req.user.id, to_user_id, to_user_id, req.user.id);
  if (friendship) return res.status(400).json({ error: 'Zaten arkadaşsınız' });

  const existing = db.prepare(
    "SELECT id FROM friend_requests WHERE ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?)) AND status = 'pending'"
  ).get(req.user.id, to_user_id, to_user_id, req.user.id);
  if (existing) return res.status(400).json({ error: 'Zaten bir istek mevcut' });

  db.prepare('INSERT INTO friend_requests (from_user_id, to_user_id) VALUES (?, ?)').run(req.user.id, to_user_id);
  res.json({ message: 'Arkadaşlık isteği gönderildi' });
});

router.put('/requests/:id', authenticate, (req, res) => {
  const { action } = req.body;

  const request = db.prepare(
    "SELECT * FROM friend_requests WHERE id = ? AND to_user_id = ? AND status = 'pending'"
  ).get(parseInt(req.params.id), req.user.id);

  if (!request) return res.status(404).json({ error: 'İstek bulunamadı' });

  if (action === 'accept') {
    const u1 = Math.min(request.from_user_id, req.user.id);
    const u2 = Math.max(request.from_user_id, req.user.id);
    db.prepare('INSERT OR IGNORE INTO friendships (user1_id, user2_id) VALUES (?, ?)').run(u1, u2);
    db.prepare("UPDATE friend_requests SET status = 'accepted' WHERE id = ?").run(parseInt(req.params.id));
    res.json({ message: 'Arkadaşlık isteği kabul edildi' });
  } else {
    db.prepare("UPDATE friend_requests SET status = 'declined' WHERE id = ?").run(parseInt(req.params.id));
    res.json({ message: 'Arkadaşlık isteği reddedildi' });
  }
});

export default router;
