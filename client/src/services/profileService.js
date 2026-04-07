// client/src/services/profileService.js
import axios from "axios";

// 🔴 FIX: Vite ke liye import.meta.env use karo
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const profileService = {
  /**
   * Get student profile
   * @returns {Promise} - User profile data
   */
  getProfile: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      // 🔴 DEBUG: Check token and URL
      console.log("🔍 getProfile - Token:", token ? "Present" : "Missing");
      console.log("🔍 getProfile - URL:", `${API_URL}/student/profile`);

      const response = await axios.get(`${API_URL}/student/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("✅ getProfile response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ getProfile error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Update student profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} - Updated profile
   */
  updateProfile: async (profileData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      console.log("🔍 updateProfile - Data:", profileData);

      const response = await axios.put(
        `${API_URL}/student/profile`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("✅ updateProfile response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ updateProfile error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Upload profile picture
   * @param {File} imageFile - Image file to upload
   * @returns {Promise} - Updated avatar URL
   */
  uploadAvatar: async (imageFile) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const formData = new FormData();
      formData.append("avatar", imageFile);

      console.log("🔍 uploadAvatar - File:", imageFile.name);

      const response = await axios.post(
        `${API_URL}/student/profile/avatar`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      console.log("✅ uploadAvatar response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ uploadAvatar error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Remove profile picture
   * @returns {Promise} - Success message
   */
  removeAvatar: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.delete(`${API_URL}/student/profile/avatar`, {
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
   * Change password
   * @param {Object} passwordData - Password change data
   * @returns {Promise} - Success message
   */
  changePassword: async (passwordData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/student/profile/change-password`,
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
   * Get performance statistics
   * @returns {Promise} - Performance stats
   */
  getPerformanceStats: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(`${API_URL}/student/profile/stats`, {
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
   * Get recent activity
   * @param {number} limit - Number of activities to fetch
   * @returns {Promise} - Recent activity list
   */
  getRecentActivity: async (limit = 10) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/student/profile/activity?limit=${limit}`,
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
   * Update social links
   * @param {Object} socialData - Social media links
   * @returns {Promise} - Updated profile
   */
  updateSocialLinks: async (socialData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/student/profile/social`,
        socialData,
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
   * Get profile completion percentage
   * @returns {Promise} - Completion percentage
   */
  getProfileCompletion: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/student/profile/completion`,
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
   * Get learning statistics
   * @returns {Promise} - Learning stats
   */
  getLearningStats: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/student/profile/learning-stats`,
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
   * Get achievement badges
   * @returns {Promise} - List of badges
   */
  getAchievementBadges: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(`${API_URL}/student/profile/badges`, {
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
   * Get study streak information
   * @returns {Promise} - Streak data
   */
  getStudyStreak: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(`${API_URL}/student/profile/streak`, {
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
   * Update notification preferences
   * @param {Object} notificationPrefs - Notification preferences
   * @returns {Promise} - Updated preferences
   */
  updateNotificationPreferences: async (notificationPrefs) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/student/profile/notifications`,
        notificationPrefs,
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
   * Get account settings
   * @returns {Promise} - Account settings
   */
  getAccountSettings: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(`${API_URL}/student/profile/settings`, {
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
   * Update account settings
   * @param {Object} settingsData - Account settings
   * @returns {Promise} - Updated settings
   */
  updateAccountSettings: async (settingsData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.put(
        `${API_URL}/student/profile/settings`,
        settingsData,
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
   * Delete account
   * @param {string} password - Password confirmation
   * @returns {Promise} - Deletion confirmation
   */
  deleteAccount: async (password) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/student/profile/delete`,
        { password },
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
   * Export profile data
   * @returns {Promise} - Profile data blob
   */
  exportProfileData: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      const response = await axios.get(`${API_URL}/student/profile/export`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default profileService;
