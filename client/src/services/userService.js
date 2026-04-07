// client/src/services/userService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const userService = {
  /**
   * Get all users with pagination and filters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {Object} filters - Filter options (role, status, search)
   * @returns {Promise} - List of users
   */
  getUsers: async (page = 1, limit = 10, filters = {}) => {
    try {
      const params = new URLSearchParams({
        page,
        limit,
        ...filters,
      });

      const response = await axios.get(`${API_URL}/admin/users?${params}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise} - User details
   */
  getUserById: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Create new user
   * @param {Object} userData - User data
   * @param {string} userData.name - Full name
   * @param {string} userData.email - Email address
   * @param {string} userData.password - Password
   * @param {string} userData.role - User role (student/admin)
   * @param {string} userData.status - Account status
   * @returns {Promise} - Created user
   */
  createUser: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/admin/users`, userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update user
   * @param {string} userId - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise} - Updated user
   */
  updateUser: async (userId, userData) => {
    try {
      const response = await axios.put(
        `${API_URL}/admin/users/${userId}`,
        userData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete user
   * @param {string} userId - User ID
   * @returns {Promise} - Deletion confirmation
   */
  deleteUser: async (userId) => {
    try {
      const response = await axios.delete(`${API_URL}/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Bulk delete users
   * @param {string[]} userIds - Array of user IDs
   * @returns {Promise} - Bulk deletion results
   */
  bulkDeleteUsers: async (userIds) => {
    try {
      const response = await axios.post(`${API_URL}/admin/users/bulk-delete`, {
        userIds,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Bulk update user status
   * @param {string[]} userIds - Array of user IDs
   * @param {string} status - New status (active/inactive/suspended)
   * @returns {Promise} - Bulk update results
   */
  bulkUpdateStatus: async (userIds, status) => {
    try {
      const response = await axios.post(`${API_URL}/admin/users/bulk-status`, {
        userIds,
        status,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Bulk update user role
   * @param {string[]} userIds - Array of user IDs
   * @param {string} role - New role (student/admin)
   * @returns {Promise} - Bulk update results
   */
  bulkUpdateRole: async (userIds, role) => {
    try {
      const response = await axios.post(`${API_URL}/admin/users/bulk-role`, {
        userIds,
        role,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update user status
   * @param {string} userId - User ID
   * @param {string} status - New status
   * @returns {Promise} - Updated user
   */
  updateUserStatus: async (userId, status) => {
    try {
      const response = await axios.patch(
        `${API_URL}/admin/users/${userId}/status`,
        { status },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update user role
   * @param {string} userId - User ID
   * @param {string} role - New role
   * @returns {Promise} - Updated user
   */
  updateUserRole: async (userId, role) => {
    try {
      const response = await axios.patch(
        `${API_URL}/admin/users/${userId}/role`,
        { role },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reset user password (admin)
   * @param {string} userId - User ID
   * @returns {Promise} - Password reset confirmation
   */
  resetUserPassword: async (userId) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/users/${userId}/reset-password`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get user statistics for admin dashboard
   * @returns {Promise} - User statistics
   */
  getUserStats: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users/stats`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Export users data
   * @param {string} format - Export format (csv/excel)
   * @param {Object} filters - Filters to apply
   * @returns {Promise} - Exported file blob
   */
  exportUsers: async (format = "csv", filters = {}) => {
    try {
      const params = new URLSearchParams({ format, ...filters });
      const response = await axios.get(
        `${API_URL}/admin/users/export?${params}`,
        {
          responseType: "blob",
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Search users
   * @param {string} query - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise} - Search results
   */
  searchUsers: async (query, filters = {}) => {
    try {
      const params = new URLSearchParams({ query, ...filters });
      const response = await axios.get(
        `${API_URL}/admin/users/search?${params}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get user activity log
   * @param {string} userId - User ID
   * @param {Object} params - Pagination params
   * @returns {Promise} - User activity log
   */
  getUserActivity: async (userId, params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/admin/users/${userId}/activity?${queryParams}`
        : `${API_URL}/admin/users/${userId}/activity`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get user exam history
   * @param {string} userId - User ID
   * @param {Object} params - Pagination params
   * @returns {Promise} - User exam history
   */
  getUserExams: async (userId, params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/admin/users/${userId}/exams?${queryParams}`
        : `${API_URL}/admin/users/${userId}/exams`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default userService;
