import { createHash, randomBytes, randomInt, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import EmailVerification from '../models/EmailVerification.js';
import { getEmailTransport } from '../config/email.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const scrypt = promisify(scryptCallback);

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function issueToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error('Authentication is not configured. Set JWT_SECRET in server/.env.');
    error.statusCode = 503;
    throw error;
  }
  return jwt.sign({ sub: user.id }, secret, { expiresIn: '7d' });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function hashCode(code) {
  return createHash('sha256').update(code).digest('hex');
}

router.post('/register', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!name || name.length > 80) return res.status(400).json({ message: 'Enter your name (80 characters or fewer).' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    }
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' });

    const { transport, from } = await getEmailTransport();
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const verification = await EmailVerification.findOneAndUpdate(
      { email },
      {
        name,
        passwordHash: await hashPassword(password),
        codeHash: hashCode(code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        attempts: 0,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    try {
      await transport.sendMail({
        from,
        to: email,
        subject: 'Your JobTrack verification code',
        text: `Your JobTrack verification code is ${code}. It expires in 10 minutes.`,
        html: `<p>Your JobTrack verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>It expires in 10 minutes. If you did not request this, you can ignore this email.</p>`,
      });
    } catch (mailError) {
      await EmailVerification.deleteOne({ _id: verification._id });
      throw mailError;
    }
    return res.status(202).json({ message: 'Verification code sent. Check your email to finish creating your account.' });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    next(error);
  }
});

router.post('/verify-email', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body.code === 'string' ? req.body.code.trim() : '';
    if (!/^\d{6}$/.test(code)) return res.status(400).json({ message: 'Enter the 6-digit code from your email.' });
    const pending = await EmailVerification.findOne({ email });
    if (!pending || pending.expiresAt <= new Date()) {
      if (pending) await pending.deleteOne();
      return res.status(400).json({ message: 'That code has expired. Start registration again to get a new one.' });
    }
    if (pending.attempts >= 5) {
      await pending.deleteOne();
      return res.status(429).json({ message: 'Too many incorrect codes. Start registration again.' });
    }
    if (pending.codeHash !== hashCode(code)) {
      pending.attempts += 1;
      await pending.save();
      return res.status(400).json({ message: 'That verification code is incorrect.' });
    }
    const user = await User.create({
      name: pending.name,
      email: pending.email,
      passwordHash: pending.passwordHash,
      emailVerified: true,
    });
    await pending.deleteOne();
    return res.status(201).json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.emailVerified || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Please sign in again.' });
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

export default router;
