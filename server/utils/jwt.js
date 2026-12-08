const jwt = require('jsonwebtoken');

const assertJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured.');
    error.code = 'JWT_SECRET_MISSING';
    throw error;
  }
};

const getJwtSecret = () => {
  assertJwtSecret();
  return process.env.JWT_SECRET;
};

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

module.exports = { assertJwtSecret, generateToken, verifyToken };
