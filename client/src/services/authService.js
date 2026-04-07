// client/src/services/authService.js
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authService = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.fullName - User's full name
   * @param {string} userData.email - User's email
   * @param {string} userData.password - User's password
   * @param {string} userData.role - User's role (student/admin)
   * @returns {Promise} - Response with user data and token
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
   * Login user
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User's email
   * @param {string} credentials.password - User's password
   * @returns {Promise} - Response with user data and token
   */
  login: async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: credentials.email,
        password: credentials.password,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Logout user
   * @returns {Promise} - Success message
   */
  logout: async () => {
    try {
      const token = authService.getToken();
      const response = await axios.post(
        `${API_URL}/auth/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Logout API error:", error);
      throw error;
    }
  },

  /**
   * Verify JWT token
   * @param {string} token - JWT token to verify
   * @returns {Promise} - Token validity status
   */
  verifyToken: async (token) => {
    try {
      const response = await axios.post(`${API_URL}/auth/verify-token`, {
        token,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise} - New access token
   */
  refreshToken: async (refreshToken) => {
    try {
      const response = await axios.post(`${API_URL}/auth/refresh-token`, {
        refreshToken,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update user profile
   * @param {Object} userData - Updated user data
   * @returns {Promise} - Updated user profile
   */
  updateProfile: async (userData) => {
    try {
      const token = authService.getToken();
      const response = await axios.put(`${API_URL}/auth/profile`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Change user password
   * @param {Object} passwordData - Password change data
   * @param {string} passwordData.currentPassword - Current password
   * @param {string} passwordData.newPassword - New password
   * @returns {Promise} - Success message
   */
  changePassword: async (passwordData) => {
    try {
      const token = authService.getToken();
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
   * Request password reset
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
   * Reset password with token
   * @param {string} token - Password reset token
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
   * Get current user from storage
   * @returns {Object|null} - User object or null
   */
  getCurrentUser: () => {
    const user = localStorage.getItem("user") || sessionStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  /**
   * Get auth token from storage
   * @returns {string|null} - Token or null
   */
  getToken: () => {
    return localStorage.getItem("token") || sessionStorage.getItem("token");
  },

  /**
   * Get refresh token from storage
   * @returns {string|null} - Refresh token or null
   */
  getRefreshToken: () => {
    return (
      localStorage.getItem("refreshToken") ||
      sessionStorage.getItem("refreshToken")
    );
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} - Authentication status
   */
  isAuthenticated: () => {
    return !!authService.getToken();
  },

  /**
   * Check if user has specific role
   * @param {string} role - Role to check
   * @returns {boolean} - Role match status
   */
  hasRole: (role) => {
    const user = authService.getCurrentUser();
    return user?.role === role;
  },

  /**
   * Store auth data after successful login/registration
   * @param {Object} authData - Auth data from server
   * @param {Object} authData.user - User object
   * @param {string} authData.token - Access token
   * @param {string} authData.refreshToken - Refresh token
   * @param {boolean} rememberMe - Whether to persist in localStorage
   */
  setAuthData: (authData, rememberMe = false) => {
    const storage = rememberMe ? localStorage : sessionStorage;

    if (authData.user) {
      storage.setItem("user", JSON.stringify(authData.user));
    }
    if (authData.token) {
      storage.setItem("token", authData.token);
    }
    if (authData.refreshToken) {
      storage.setItem("refreshToken", authData.refreshToken);
    }
  },

  /**
   * Clear all auth data from storage
   */
  clearAuthData: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("refreshToken");
  },

  /**
   * Social login (Google, GitHub, etc.)
   * @param {string} provider - OAuth provider
   * @param {string} code - Authorization code
   * @returns {Promise} - Auth response
   */
  socialLogin: async (provider, code) => {
    try {
      const response = await axios.post(`${API_URL}/auth/social/${provider}`, {
        code,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Send email verification
   * @returns {Promise} - Success message
   */
  sendVerificationEmail: async () => {
    try {
      const token = authService.getToken();
      const response = await axios.post(
        `${API_URL}/auth/send-verification`,
        {},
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
   * Verify email with token
   * @param {string} token - Email verification token
   * @returns {Promise} - Success message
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
   * Check if email is available for registration
   * @param {string} email - Email to check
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
   * Update user's last active timestamp
   */
  updateLastActive: async () => {
    try {
      const token = authService.getToken();
      if (!token) return;

      await axios.post(
        `${API_URL}/auth/last-active`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
    } catch (error) {
      console.error("Failed to update last active:", error);
    }
  },

  /**
   * Get user's active sessions
   * @returns {Promise} - List of active sessions
   */
  getActiveSessions: async () => {
    try {
      const token = authService.getToken();
      const response = await axios.get(`${API_URL}/auth/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Terminate a specific session
   * @param {string} sessionId - Session ID to terminate
   * @returns {Promise} - Success message
   */
  terminateSession: async (sessionId) => {
    try {
      const token = authService.getToken();
      const response = await axios.delete(
        `${API_URL}/auth/sessions/${sessionId}`,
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
   * Terminate all other sessions
   * @returns {Promise} - Success message
   */
  terminateAllOtherSessions: async () => {
    try {
      const token = authService.getToken();
      const response = await axios.post(
        `${API_URL}/auth/sessions/terminate-all`,
        {},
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
   * Get login history
   * @returns {Promise} - Login history list
   */
  getLoginHistory: async () => {
    try {
      const token = authService.getToken();
      const response = await axios.get(`${API_URL}/auth/login-history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default authService;
