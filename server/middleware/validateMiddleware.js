// server/middleware/validateMiddleware.js
const { validationResult } = require('express-validator');

/**
 * Validation middleware
 * Checks for validation errors from express-validator
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = {};
    
    errors.array().forEach(error => {
      if (!formattedErrors[error.path]) {
        formattedErrors[error.path] = [];
      }
      formattedErrors[error.path].push(error.msg);
    });

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }
  
  next();
};

/**
 * Validate MongoDB ObjectId
 */
const validateObjectId = (id) => {
  const mongoose = require('mongoose');
  return mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validate email format
 */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate phone number
 */
const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate URL
 */
const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate date range
 */
const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return {
      isValid: false,
      error: 'Invalid date format'
    };
  }
  
  if (end <= start) {
    return {
      isValid: false,
      error: 'End date must be after start date'
    };
  }
  
  return {
    isValid: true
  };
};

/**
 * Validate exam duration
 */
const validateExamDuration = (duration) => {
  const minDuration = 1;
  const maxDuration = 300; // 5 hours
  
  if (duration < minDuration || duration > maxDuration) {
    return {
      isValid: false,
      error: `Duration must be between ${minDuration} and ${maxDuration} minutes`
    };
  }
  
  return {
    isValid: true
  };
};

/**
 * Validate question options
 */
const validateQuestionOptions = (options, correctAnswers, type) => {
  const errors = [];
  
  if (!Array.isArray(options) || options.length < 2) {
    errors.push('At least 2 options are required');
  }
  
  if (type === 'truefalse' && options.length !== 2) {
    errors.push('True/False questions must have exactly 2 options');
  }
  
  if (!Array.isArray(correctAnswers) || correctAnswers.length === 0) {
    errors.push('Correct answers are required');
  }
  
  if (type === 'single' && correctAnswers.length > 1) {
    errors.push('Single choice questions can only have one correct answer');
  }
  
  for (const index of correctAnswers) {
    if (index < 0 || index >= options.length) {
      errors.push('Invalid correct answer index');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Sanitize input
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove HTML tags
  input = input.replace(/<[^>]*>/g, '');
  
  // Trim whitespace
  input = input.trim();
  
  // Escape special characters
  input = input.replace(/[&<>"]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    if (m === '"') return '&quot;';
    return m;
  });
  
  return input;
};

module.exports = {
  validate,
  validateObjectId,
  validateEmail,
  validatePassword,
  validatePhone,
  validateUrl,
  validateDateRange,
  validateExamDuration,
  validateQuestionOptions,
  sanitizeInput
};