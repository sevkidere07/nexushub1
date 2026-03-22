import express from 'express';
import cors from 'cors';
import { initDB } from './db.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import userRoutes from './routes/users.js';
import postRoutes from './routes/posts.js';
import announcementRoutes from './routes/announcements.js';
import friendRoutes from './routes/friends.js';
import messageRoutes from './routes/messages.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

async function start() {
  await initDB();

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/announcements', announcementRoutes);
  app.use('/api/friends', friendRoutes);
  app.use('/api/messages', messageRoutes);

  app.listen(PORT, () => {
    console.log(`NexusHub server running on http://localhost:${PORT}`);
  });
}

start();
