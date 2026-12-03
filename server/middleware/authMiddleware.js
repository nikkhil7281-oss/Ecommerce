import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect routes by requiring a valid Bearer JWT.
 */
export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized: missing authentication token.'));
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401);
      return next(new Error('Not authorized: user no longer exists.'));
    }
    req.user = user;
    next();
  } catch {
    res.status(401);
    return next(new Error('Not authorized: invalid or expired token.'));
  }
}

/**
 * Restrict route access to admin accounts.
 */
export function admin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403);
  return next(new Error('Forbidden: admin privileges required.'));
}
