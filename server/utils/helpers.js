// server/utils/helpers.js
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Format date to readable string
 * @param {Date} date - Date to format
 * @param {string} format - Format type (short, long, full)
 */
const formatDate = (date, format = 'short') => {
  const d = new Date(date);
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } else if (format === 'long') {
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  } else if (format === 'full') {
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  return d.toISOString();
};

/**
 * Format time from seconds
 * @param {number} seconds - Time in seconds
 */
const formatTime = (seconds) => {
  if (seconds < 0) return '00:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Generate random string
 * @param {number} length - Length of string
 */
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
};

/**
 * Generate random number between min and max
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 */
const randomBetween = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1) + min);
};

/**
 * Hash data
 * @param {string} data - Data to hash
 */
const hashData = async (data) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(data, salt);
};

/**
 * Compare data with hash
 * @param {string} data - Plain data
 * @param {string} hash - Hashed data
 */
const compareHash = async (data, hash) => {
  return await bcrypt.compare(data, hash);
};

/**
 * Paginate results
 * @param {Array} data - Array of data
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 */
const paginate = (data, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const results = {
    data: data.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: data.length,
      pages: Math.ceil(data.length / limit),
      hasNext: endIndex < data.length,
      hasPrev: startIndex > 0
    }
  };
  
  return results;
};

/**
 * Remove duplicates from array
 * @param {Array} arr - Array with duplicates
 */
const removeDuplicates = (arr) => {
  return [...new Set(arr)];
};

/**
 * Group array by key
 * @param {Array} arr - Array to group
 * @param {string} key - Key to group by
 */
const groupBy = (arr, key) => {
  return arr.reduce((group, item) => {
    const groupKey = item[key];
    if (!group[groupKey]) {
      group[groupKey] = [];
    }
    group[groupKey].push(item);
    return group;
  }, {});
};

/**
 * Sort array by key
 * @param {Array} arr - Array to sort
 * @param {string} key - Key to sort by
 * @param {string} order - 'asc' or 'desc'
 */
const sortByKey = (arr, key, order = 'asc') => {
  return arr.sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1;
    } else {
      return a[key] < b[key] ? 1 : -1;
    }
  });
};

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 */
const calculatePercentage = (value, total) => {
  if (total === 0) return 0;
  return (value / total) * 100;
};

/**
 * Calculate average
 * @param {Array} numbers - Array of numbers
 */
const calculateAverage = (numbers) => {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  return sum / numbers.length;
};

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 */
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Merge objects deeply
 * @param {Object} target - Target object
 * @param {Object} source - Source object
 */
const deepMerge = (target, source) => {
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key];
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        output[key] = source[key];
      }
    });
  }
  
  return output;
};

/**
 * Check if value is object
 * @param {*} item - Item to check
 */
const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

/**
 * Mask email
 * @param {string} email - Email to mask
 */
const maskEmail = (email) => {
  const [local, domain] = email.split('@');
  const maskedLocal = local.charAt(0) + '***' + local.charAt(local.length - 1);
  return `${maskedLocal}@${domain}`;
};

/**
 * Mask phone number
 * @param {string} phone - Phone number to mask
 */
const maskPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  const last4 = cleaned.slice(-4);
  return `***-***-${last4}`;
};

/**
 * Extract error message
 * @param {Error} error - Error object
 */
const getErrorMessage = (error) => {
  if (error.response) {
    return error.response.data.message || error.response.data.error || 'Server error';
  } else if (error.request) {
    return 'Network error. Please check your connection.';
  } else {
    return error.message || 'An unexpected error occurred';
  }
};

/**
 * Log error with details
 * @param {Error} error - Error object
 * @param {string} context - Error context
 */
const logError = (error, context = '') => {
  console.error(`[${new Date().toISOString()}] Error${context ? ` in ${context}` : ''}:`, {
    message: error.message,
    stack: error.stack,
    ...(error.response && { response: error.response.data })
  });
};

/**
 * Check if string is valid JSON
 * @param {string} str - String to check
 */
const isValidJSON = (str) => {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
};

/**
 * Parse JSON safely
 * @param {string} str - String to parse
 * @param {*} defaultValue - Default value if parsing fails
 */
const safeJSONParse = (str, defaultValue = null) => {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
};

/**
 * Create slug from string
 * @param {string} str - String to slugify
 */
const slugify = (str) => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Truncate text
 * @param {string} text - Text to truncate
 * @param {number} length - Max length
 * @param {string} suffix - Suffix to add
 */
const truncateText = (text, length = 100, suffix = '...') => {
  if (text.length <= length) return text;
  return text.substring(0, length) + suffix;
};

/**
 * Capitalize first letter
 * @param {string} str - String to capitalize
 */
const capitalizeFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Capitalize each word
 * @param {string} str - String to capitalize
 */
const capitalizeWords = (str) => {
  return str.split(' ').map(word => capitalizeFirst(word)).join(' ');
};

/**
 * Get file extension
 * @param {string} filename - File name
 */
const getFileExtension = (filename) => {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
};

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Delay execution
 * @param {number} ms - Milliseconds to delay
 */
const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retry function
 * @param {Function} fn - Function to retry
 * @param {number} maxAttempts - Maximum attempts
 * @param {number} delayMs - Delay between attempts
 */
const retry = async (fn, maxAttempts = 3, delayMs = 1000) => {
  let lastError;
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxAttempts - 1) {
        await delay(delayMs * Math.pow(2, i)); // Exponential backoff
      }
    }
  }
  
  throw lastError;
};

/**
 * Chunk array
 * @param {Array} arr - Array to chunk
 * @param {number} size - Chunk size
 */
const chunkArray = (arr, size) => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

/**
 * Flatten array
 * @param {Array} arr - Array to flatten
 */
const flattenArray = (arr) => {
  return arr.reduce((flat, item) => {
    return flat.concat(Array.isArray(item) ? flattenArray(item) : item);
  }, []);
};

/**
 * Unique array
 * @param {Array} arr - Array to get unique values from
 */
const uniqueArray = (arr) => {
  return [...new Set(arr)];
};

/**
 * Intersection of arrays
 * @param {Array} a - First array
 * @param {Array} b - Second array
 */
const arrayIntersection = (a, b) => {
  return a.filter(x => b.includes(x));
};

/**
 * Difference of arrays
 * @param {Array} a - First array
 * @param {Array} b - Second array
 */
const arrayDifference = (a, b) => {
  return a.filter(x => !b.includes(x));
};

module.exports = {
  formatDate,
  formatTime,
  generateRandomString,
  randomBetween,
  hashData,
  compareHash,
  paginate,
  removeDuplicates,
  groupBy,
  sortByKey,
  calculatePercentage,
  calculateAverage,
  deepClone,
  deepMerge,
  isObject,
  maskEmail,
  maskPhone,
  getErrorMessage,
  logError,
  isValidJSON,
  safeJSONParse,
  slugify,
  truncateText,
  capitalizeFirst,
  capitalizeWords,
  getFileExtension,
  formatFileSize,
  delay,
  retry,
  chunkArray,
  flattenArray,
  uniqueArray,
  arrayIntersection,
  arrayDifference
};