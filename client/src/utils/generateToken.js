// client/src/utils/generateToken.js

/**
 * Generate a random alphanumeric token
 * @param {number} length - Length of the token
 * @returns {string} - Random token
 */
export const generateRandomToken = (length = 32) => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";

  for (let i = 0; i < length; i++) {
    token += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return token;
};

/**
 * Generate a secure random token for password reset
 * @returns {string} - Secure reset token
 */
export const generateResetToken = () => {
  return generateRandomToken(48);
};

/**
 * Generate a verification token for email verification
 * @returns {string} - Email verification token
 */
export const generateVerificationToken = () => {
  return generateRandomToken(32);
};

/**
 * Generate a session ID
 * @returns {string} - Unique session ID
 */
export const generateSessionId = () => {
  return `sess_${Date.now()}_${generateRandomToken(16)}`;
};

/**
 * Generate a request ID for API tracing
 * @returns {string} - Unique request ID
 */
export const generateRequestId = () => {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Generate a numeric OTP (One Time Password)
 * @param {number} length - Length of OTP (default: 6)
 * @returns {string} - Numeric OTP
 */
export const generateOTP = (length = 6) => {
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
};

/**
 * Generate a unique exam code
 * @param {string} prefix - Prefix for the exam code
 * @returns {string} - Unique exam code
 */
export const generateExamCode = (prefix = "EXAM") => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return `${prefix}_${timestamp}_${random}`;
};

/**
 * Generate a unique question ID
 * @returns {string} - Unique question ID
 */
export const generateQuestionId = () => {
  return `q_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
};

/**
 * Generate a unique result ID
 * @returns {string} - Unique result ID
 */
export const generateResultId = () => {
  return `res_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
};

/**
 * Generate a unique user ID (for demo/offline mode)
 * @returns {string} - Unique user ID
 */
export const generateUserId = () => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
};

/**
 * Generate a shareable link code for exams
 * @param {string} examId - Exam ID
 * @returns {string} - Shareable code
 */
export const generateShareCode = (examId) => {
  const encoded = Buffer.from(examId).toString("base64").substr(0, 12);
  return encoded.replace(/[+/=]/g, "");
};

/**
 * Generate a temporary password
 * @returns {string} - Temporary password
 */
export const generateTemporaryPassword = () => {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "!@#$%^&*";

  const allChars = uppercase + lowercase + numbers + special;
  let password = "";

  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // Fill the rest randomly
  for (let i = password.length; i < 12; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle the password
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
};

/**
 * Generate a tracking ID for exam attempts
 * @param {string} userId - User ID
 * @param {string} examId - Exam ID
 * @returns {string} - Tracking ID
 */
export const generateTrackingId = (userId, examId) => {
  const timestamp = Date.now().toString(36);
  const userPart = userId.substr(-4);
  const examPart = examId.substr(-4);
  return `${examPart}_${userPart}_${timestamp}`.toUpperCase();
};

/**
 * Generate a batch code for bulk operations
 * @returns {string} - Batch code
 */
export const generateBatchCode = () => {
  const date = new Date();
  const year = date.getFullYear().toString().substr(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const random = Math.random().toString(36).substr(2, 6).toUpperCase();

  return `BATCH_${year}${month}${day}_${random}`;
};

/**
 * Generate a coupon/discount code
 * @param {string} prefix - Prefix for the coupon
 * @returns {string} - Coupon code
 */
export const generateCouponCode = (prefix = "SAVE") => {
  const random = Math.random().toString(36).substr(2, 8).toUpperCase();
  return `${prefix}_${random}`;
};

export default {
  generateRandomToken,
  generateResetToken,
  generateVerificationToken,
  generateSessionId,
  generateRequestId,
  generateOTP,
  generateExamCode,
  generateQuestionId,
  generateResultId,
  generateUserId,
  generateShareCode,
  generateTemporaryPassword,
  generateTrackingId,
  generateBatchCode,
  generateCouponCode,
};
