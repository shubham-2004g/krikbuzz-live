import bcrypt from 'bcryptjs';
import { User } from './models/User.js';

export async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    { $set: { name: 'Admin', passwordHash, role: 'admin' } },
    { upsert: true }
  );
}