// server/utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  });
};

const verifyToken = (token, secret = process.env.JWT_SECRET) => {
  try {
    const decoded = jwt.verify(token, secret);
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

const generateResetToken = () => {
  return require('crypto').randomBytes(32).toString('hex');
};

const generateVerificationToken = () => {
  return require('crypto').randomBytes(32).toString('hex');
};

const generateExamCode = (prefix = 'EXAM') => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

const generateResultId = () => {
  return `RES-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  generateResetToken,
  generateVerificationToken,
  generateExamCode,
  generateResultId
};