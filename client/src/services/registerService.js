// client/src/services/registerService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const registerService = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.fullName - User's full name
   * @param {string} userData.email - User's email address
   * @param {string} userData.password - User's password
   * @param {string} userData.role - User's role (student/admin)
   * @returns {Promise} - Registration result with user data and token
   */
  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        name: userData.fullName || userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role || "student",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Check if email is already registered
   * @param {string} email - Email address to check
   * @returns {Promise} - Availability status
   */
  checkEmailAvailability: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/auth/check-email`, {
        email,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Check if username is available
   * @param {string} username - Username to check
   * @returns {Promise} - Availability status
   */
  checkUsernameAvailability: async (username) => {
    try {
      const response = await axios.post(`${API_URL}/auth/check-username`, {
        username,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Send email verification
   * @param {string} email - Email address to verify
   * @returns {Promise} - Verification email status
   */
  sendVerificationEmail: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/auth/send-verification`, {
        email,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Verify email with token
   * @param {string} token - Email verification token
   * @returns {Promise} - Verification result
   */
  verifyEmail: async (token) => {
    try {
      const response = await axios.get(`${API_URL}/auth/verify-email/${token}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Resend verification email
   * @param {string} email - Email address
   * @returns {Promise} - Resend status
   */
  resendVerification: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/auth/resend-verification`, {
        email,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Validate registration data before submission
   * @param {Object} userData - User registration data
   * @returns {Object} - Validation result
   */
  validateRegistrationData: (userData) => {
    const errors = {};

    // Full name validation
    if (!userData.fullName?.trim()) {
      errors.fullName = "Full name is required";
    } else if (userData.fullName.length < 2) {
      errors.fullName = "Name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s]*$/.test(userData.fullName)) {
      errors.fullName = "Name can only contain letters";
    }

    // Email validation
    if (!userData.email?.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Password validation
    if (!userData.password) {
      errors.password = "Password is required";
    } else if (userData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(userData.password)) {
      errors.password = "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(userData.password)) {
      errors.password = "Password must contain at least one lowercase letter";
    } else if (!/[0-9]/.test(userData.password)) {
      errors.password = "Password must contain at least one number";
    } else if (!/[!@#$%^&*]/.test(userData.password)) {
      errors.password = "Password must contain at least one special character";
    }

    // Confirm password validation
    if (userData.confirmPassword !== undefined) {
      if (!userData.confirmPassword) {
        errors.confirmPassword = "Please confirm your password";
      } else if (userData.password !== userData.confirmPassword) {
        errors.confirmPassword = "Passwords do not match";
      }
    }

    // Terms agreement validation
    if (userData.agreeToTerms !== undefined && !userData.agreeToTerms) {
      errors.agreeToTerms = "You must agree to the terms and conditions";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  /**
   * Get registration requirements
   * @returns {Object} - Registration requirements
   */
  getRegistrationRequirements: () => {
    return {
      passwordMinLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      requireTermsAgreement: true,
      allowSocialRegistration: true,
      emailVerificationRequired: true,
    };
  },

  /**
   * Social registration (Google, GitHub, etc.)
   * @param {string} provider - OAuth provider
   * @param {string} code - Authorization code
   * @returns {Promise} - Registration result
   */
  socialRegister: async (provider, code) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/social/register/${provider}`,
        { code },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Complete profile after social registration
   * @param {Object} profileData - Additional profile data
   * @returns {Promise} - Updated user data
   */
  completeSocialProfile: async (profileData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/auth/complete-profile`,
        profileData,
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
   * Get available roles for registration
   * @returns {Promise} - List of available roles
   */
  getAvailableRoles: async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/available-roles`);
      return response.data;
    } catch (error) {
      // Return default roles if API fails
      return {
        roles: [
          {
            value: "student",
            label: "Student",
            description: "Take exams and track your progress",
          },
          {
            value: "admin",
            label: "Admin",
            description: "Manage platform (requires approval)",
          },
        ],
      };
    }
  },

  /**
   * Get registration statistics
   * @returns {Promise} - Registration stats
   */
  getRegistrationStats: async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/registration-stats`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default registerService;
