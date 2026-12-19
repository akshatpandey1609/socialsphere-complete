import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const issueToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email, bio: user.bio, avatarUrl: user.avatarUrl });

export const signup = asyncHandler(async (req, res) => {
  let { username, email, password } = req.body;
  username = String(username || '').trim(); email = String(email || '').trim().toLowerCase();
  if (!/^[a-zA-Z0-9_.]{3,24}$/.test(username)) return res.status(400).json({ message: 'Username must be 3–24 characters (letters, numbers, _ or .).' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  if (await User.exists({ $or: [{ email }, { username }] })) return res.status(409).json({ message: 'That email or username is already in use.' });
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: issueToken(user._id), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: issueToken(user._id), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));
