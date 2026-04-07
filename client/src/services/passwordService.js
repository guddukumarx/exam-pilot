// client/src/services/passwordService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const passwordService = {
  /**
   * Request password reset email
   * @param {string} email - User's email address
   * @returns {Promise} - Success message
   */
  forgotPassword: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/auth/forgot-password`, {
        email,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Verify password reset token
   * @param {string} token - Reset token from email
   * @returns {Promise} - Token validity status
   */
  verifyResetToken: async (token) => {
    try {
      const response = await axios.get(
        `${API_URL}/auth/verify-reset-token/${token}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reset password with token
   * @param {string} token - Reset token from email
   * @param {string} newPassword - New password
   * @returns {Promise} - Success message
   */
  resetPassword: async (token, newPassword) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/reset-password/${token}`,
        {
          password: newPassword,
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Change password for authenticated user
   * @param {Object} passwordData - Password change data
   * @param {string} passwordData.currentPassword - Current password
   * @param {string} passwordData.newPassword - New password
   * @returns {Promise} - Success message
   */
  changePassword: async (passwordData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/auth/change-password`,
        passwordData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Check password strength
   * @param {string} password - Password to check
   * @returns {Object} - Password strength analysis
   */
  checkPasswordStrength: (password) => {
    if (!password) {
      return {
        score: 0,
        strength: "none",
        requirements: {
          length: false,
          uppercase: false,
          lowercase: false,
          number: false,
          special: false,
        },
        message: "No password provided",
      };
    }

    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    };

    // Calculate score (0-100)
    const criteriaCount = Object.values(requirements).filter(Boolean).length;
    const score = (criteriaCount / 5) * 100;

    // Determine strength level
    let strength = "weak";
    let message = "Password is too weak";

    if (score >= 80) {
      strength = "strong";
      message = "Strong password";
    } else if (score >= 60) {
      strength = "good";
      message = "Good password";
    } else if (score >= 40) {
      strength = "fair";
      message = "Fair password, could be stronger";
    } else {
      strength = "weak";
      message = "Weak password - add more variety";
    }

    return {
      score,
      strength,
      requirements,
      message,
    };
  },

  /**
   * Validate password format
   * @param {string} password - Password to validate
   * @returns {Object} - Validation result
   */
  validatePassword: (password) => {
    const errors = [];

    if (!password) {
      errors.push("Password is required");
    } else {
      if (password.length < 8) {
        errors.push("Password must be at least 8 characters long");
      }
      if (!/[A-Z]/.test(password)) {
        errors.push("Password must contain at least one uppercase letter");
      }
      if (!/[a-z]/.test(password)) {
        errors.push("Password must contain at least one lowercase letter");
      }
      if (!/[0-9]/.test(password)) {
        errors.push("Password must contain at least one number");
      }
      if (!/[!@#$%^&*]/.test(password)) {
        errors.push(
          "Password must contain at least one special character (!@#$%^&*)",
        );
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Generate a secure random password
   * @param {number} length - Password length
   * @returns {string} - Generated password
   */
  generateSecurePassword: (length = 12) => {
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
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle the password
    return password
      .split("")
      .sort(() => Math.random() - 0.5)
      .join("");
  },

  /**
   * Check if passwords match
   * @param {string} password - Password
   * @param {string} confirmPassword - Confirm password
   * @returns {Object} - Match result
   */
  passwordsMatch: (password, confirmPassword) => {
    return {
      matches: password === confirmPassword,
      error: password !== confirmPassword ? "Passwords do not match" : null,
    };
  },

  /**
   * Get password requirements
   * @returns {Object} - Password requirements
   */
  getPasswordRequirements: () => {
    return {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      description:
        "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)",
    };
  },

  /**
   * Estimate password entropy
   * @param {string} password - Password to analyze
   * @returns {Object} - Entropy information
   */
  estimateEntropy: (password) => {
    if (!password) return { entropy: 0, crackTime: "instant" };

    let charsetSize = 0;
    if (/[a-z]/.test(password)) charsetSize += 26;
    if (/[A-Z]/.test(password)) charsetSize += 26;
    if (/[0-9]/.test(password)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

    const entropy = Math.log2(Math.pow(charsetSize, password.length));

    // Estimate crack time (simplified)
    let crackTime = "instant";
    if (entropy > 60) crackTime = "centuries";
    else if (entropy > 50) crackTime = "years";
    else if (entropy > 40) crackTime = "months";
    else if (entropy > 30) crackTime = "days";
    else if (entropy > 20) crackTime = "hours";

    return {
      entropy: Math.round(entropy * 100) / 100,
      crackTime,
      strength:
        entropy > 60
          ? "strong"
          : entropy > 40
            ? "good"
            : entropy > 20
              ? "fair"
              : "weak",
    };
  },

  /**
   * Check if password has been compromised (mock - would call HaveIBeenPwned API)
   * @param {string} password - Password to check
   * @returns {Promise} - Compromise status
   */
  checkCompromised: async (password) => {
    // This is a mock implementation
    // In production, you would call an API like HaveIBeenPwned
    const commonPasswords = [
      "password123",
      "admin123",
      "12345678",
      "qwerty123",
    ];

    return {
      compromised: commonPasswords.includes(password.toLowerCase()),
      message: commonPasswords.includes(password.toLowerCase())
        ? "This password has been compromised in data breaches"
        : "Password appears safe",
    };
  },
};

export default passwordService;
