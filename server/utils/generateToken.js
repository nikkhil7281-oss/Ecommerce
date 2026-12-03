import jwt from 'jsonwebtoken';

/**
 * Sign a JWT token for the authenticated user.
 * @param {string} userId
 * @returns {string}
 */
export function generateToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}
