import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : '';
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(503).json({
      message: 'Authentication is not configured. Set JWT_SECRET in server/.env.',
    });
  }
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });

  try {
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.sub };
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}
