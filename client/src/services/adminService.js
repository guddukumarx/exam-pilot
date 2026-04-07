import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const adminService = {
  /**
   * Get admin profile
   */
  getProfile: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update admin profile
   */
  updateProfile: async (profileData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.put(
        `${API_URL}/admin/profile`,
        profileData,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Upload avatar
   */
  uploadAvatar: async (formData) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/profile/avatar`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get dashboard statistics
   */
  getDashboardStats: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.warn("Dashboard stats not available");
      // Return default structure
      return {
        users: { total: 0, students: 0, growth: 0 },
        exams: { total: 0, active: 0, today: 0 },
        questions: { total: 0 },
        results: { total: 0, averageScore: 0, completionRate: 0 },
        system: { storageUsed: "0 GB", apiCalls: "0", uptime: "0%" },
      };
    }
  },

  /**
   * Get recent activity
   */
  getRecentActivity: async ({ limit = 10 } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/dashboard/activity?limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Recent activity not available");
      return { data: [] };
    }
  },

  /**
   * Get recent exams
   */
  getRecentExams: async ({ limit = 5 } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/exams/recent?limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Recent exams not available");
      return { exams: [] };
    }
  },

  /**
   * Get recent users
   */
  getRecentUsers: async ({ limit = 5 } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/users/recent?limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Recent users not available");
      return { users: [] };
    }
  },

  /**
   * Get performance analytics
   */
  getPerformanceAnalytics: async ({ timeRange = "week" } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/performance?timeRange=${timeRange}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Performance analytics not available");
      return { daily: [] };
    }
  },

  /**
   * Get user growth data
   */
  getUserGrowth: async ({ period = "monthly" } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/user-growth?period=${period}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("User growth not available");
      return { growth: [] };
    }
  },

  /**
   * Get category distribution
   */
  getCategoryDistribution: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/categories`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Category distribution not available");
      return { data: [] };
    }
  },

  /**
   * Get active sessions
   */
  getActiveSessions: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/sessions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.warn("Active sessions not available");
      return { sessions: [] };
    }
  },

  /**
   * Terminate session
   */
  terminateSession: async (sessionId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.delete(
        `${API_URL}/admin/sessions/${sessionId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Terminate all other sessions
   */
  terminateAllOtherSessions: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/sessions/terminate-all`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get login history
   */
  getLoginHistory: async ({ limit = 10 } = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/login-history?limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      console.warn("Login history not available");
      return { history: [] };
    }
  },

  /**
   * Export data
   */
  exportData: async (dataType, format = "csv") => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/export/${dataType}?format=${format}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get system health
   */
  getSystemHealth: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/system/health`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.warn("System health not available");
      return { status: "unknown" };
    }
  },

  /**
   * Get system logs
   */
  getSystemLogs: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/admin/system/logs?${queryParams}`
        : `${API_URL}/admin/system/logs`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.warn("System logs not available");
      return { data: [] };
    }
  },

  /**
   * Clear cache
   */
  clearCache: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/system/clear-cache`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get notifications
   */
  getNotifications: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      console.warn("Notifications not available");
      return { data: [] };
    }
  },

  /**
   * Mark notification as read
   */
  markNotificationRead: async (notificationId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.patch(
        `${API_URL}/admin/notifications/${notificationId}/read`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Mark all notifications as read
   */
  markAllNotificationsRead: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/notifications/read-all`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default adminService;
