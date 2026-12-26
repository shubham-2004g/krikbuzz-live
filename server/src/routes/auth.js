import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const router = Router();

function sendSession(res, status, user) {
  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.status(status).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const valid = [name, email, password].every((v) => typeof v === 'string' && v.trim());
  if (!valid || password.length < 6) {
    return res.status(400).json({ error: 'name, email and password (6+ chars) required' });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    sendSession(res, 201, user);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'email and password required' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }
  sendSession(res, 200, user);
});

export default router;