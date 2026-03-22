import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { generateToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', (req, res) => {
  const { username, email, password, age, bio, hobbies } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Kullanıcı adı, email ve şifre gerekli' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
  if (existing) {
    return res.status(400).json({ error: 'Bu email veya kullanıcı adı zaten kullanılıyor' });
  }

  const hash = bcrypt.hashSync(password, 10);
  db.prepare(
    'INSERT INTO users (username, email, password, age, bio, hobbies) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(username, email, hash, age || 0, bio || '', hobbies || '');

  res.json({ message: 'Üyeliğiniz admin onayı bekliyor' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Geçersiz email veya şifre' });
  }

  if (user.status === 'pending') {
    return res.status(403).json({ error: 'Hesabınız henüz onaylanmadı' });
  }

  if (user.status === 'rejected') {
    return res.status(403).json({ error: 'Hesabınız reddedildi' });
  }

  const token = generateToken(user);
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      age: user.age,
      bio: user.bio,
      hobbies: user.hobbies,
      avatar: user.avatar,
      role: user.role,
    },
  });
});

export default router;
