// client/src/services/settingsService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const settingsService = {
  /**
   * Get all platform settings
   * @returns {Promise} - All settings grouped by section
   */
  getSettings: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update all settings
   * @param {Object} settingsData - Complete settings object
   * @returns {Promise} - Updated settings
   */
  updateSettings: async (settingsData) => {
    try {
      const response = await axios.put(
        `${API_URL}/admin/settings`,
        settingsData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get specific settings section
   * @param {string} section - Section name (general, exam, user, notification, theme, security, api)
   * @returns {Promise} - Section settings
   */
  getSectionSettings: async (section) => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings/${section}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update specific settings section
   * @param {string} section - Section name
   * @param {Object} sectionData - Updated section data
   * @returns {Promise} - Updated section settings
   */
  updateSectionSettings: async (section, sectionData) => {
    try {
      const response = await axios.put(
        `${API_URL}/admin/settings/${section}`,
        sectionData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reset settings to default values
   * @returns {Promise} - Default settings
   */
  resetSettings: async () => {
    try {
      const response = await axios.post(`${API_URL}/admin/settings/reset`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reset specific section to default
   * @param {string} section - Section name
   * @returns {Promise} - Default section settings
   */
  resetSectionSettings: async (section) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/settings/${section}/reset`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Test email configuration
   * @param {Object} emailConfig - Email configuration to test
   * @returns {Promise} - Test result
   */
  testEmailSettings: async (emailConfig) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/settings/test-email`,
        emailConfig,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get system status information
   * @returns {Promise} - System status
   */
  getSystemStatus: async () => {
    try {
      const response = await axios.get(
        `${API_URL}/admin/settings/system-status`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Clear application cache
   * @returns {Promise} - Success message
   */
  clearCache: async () => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/settings/clear-cache`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get backup list
   * @returns {Promise} - List of backups
   */
  getBackups: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings/backups`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Create new backup
   * @returns {Promise} - Backup creation status
   */
  createBackup: async () => {
    try {
      const response = await axios.post(`${API_URL}/admin/settings/backups`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Restore from backup
   * @param {string} backupId - Backup ID
   * @returns {Promise} - Restore status
   */
  restoreBackup: async (backupId) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/settings/backups/${backupId}/restore`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete backup
   * @param {string} backupId - Backup ID
   * @returns {Promise} - Deletion confirmation
   */
  deleteBackup: async (backupId) => {
    try {
      const response = await axios.delete(
        `${API_URL}/admin/settings/backups/${backupId}`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get maintenance mode status
   * @returns {Promise} - Maintenance mode status
   */
  getMaintenanceStatus: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings/maintenance`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Toggle maintenance mode
   * @param {boolean} enabled - Enable/disable maintenance mode
   * @param {string} message - Maintenance message
   * @returns {Promise} - Updated status
   */
  toggleMaintenanceMode: async (enabled, message = "") => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/settings/maintenance`,
        {
          enabled,
          message,
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get audit logs
   * @param {Object} params - Filter params (page, limit, action, user)
   * @returns {Promise} - Audit logs
   */
  getAuditLogs: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/admin/settings/audit-logs?${queryParams}`
        : `${API_URL}/admin/settings/audit-logs`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get API usage statistics
   * @param {Object} params - Filter params (period, endpoint)
   * @returns {Promise} - API usage data
   */
  getApiUsage: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/admin/settings/api-usage?${queryParams}`
        : `${API_URL}/admin/settings/api-usage`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update rate limiting settings
   * @param {Object} rateLimitData - Rate limit configuration
   * @returns {Promise} - Updated settings
   */
  updateRateLimits: async (rateLimitData) => {
    try {
      const response = await axios.put(
        `${API_URL}/admin/settings/rate-limits`,
        rateLimitData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get environment variables (sanitized)
   * @returns {Promise} - Environment info
   */
  getEnvironmentInfo: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/settings/environment`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default settingsService;
