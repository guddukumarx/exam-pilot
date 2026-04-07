// client/src/services/dashboardService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const dashboardService = {
  /**
   * Get student dashboard statistics
   * @returns {Promise} - Dashboard statistics
   */
  getStats: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/student/dashboard/stats`, {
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
   * Get upcoming exams for student
   * @param {number} limit - Number of exams to fetch
   * @returns {Promise} - List of upcoming exams
   */
  getUpcomingExams: async (limit = 5) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/upcoming-exams?limit=${limit}`,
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
   * Get recent exam results
   * @param {number} limit - Number of results to fetch
   * @returns {Promise} - List of recent results
   */
  getRecentResults: async (limit = 5) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/recent-results?limit=${limit}`,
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
   * Get student notifications
   * @returns {Promise} - List of notifications
   */
  getNotifications: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/notifications`,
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
   * Get leaderboard preview
   * @param {number} limit - Number of top performers to fetch
   * @returns {Promise} - Leaderboard data
   */
  getLeaderboardPreview: async (limit = 5) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/leaderboard?limit=${limit}`,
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
   * Get performance analytics data
   * @param {string} timeRange - Time range (week/month/year)
   * @returns {Promise} - Performance data for charts
   */
  getPerformanceAnalytics: async (timeRange = "month") => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/performance?timeRange=${timeRange}`,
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
   * Get weak topics for improvement
   * @param {number} limit - Number of topics to fetch
   * @returns {Promise} - List of weak topics
   */
  getWeakTopics: async (limit = 5) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/weak-topics?limit=${limit}`,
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
   * Get daily study tip
   * @returns {Promise} - Daily tip
   */
  getDailyTip: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/daily-tip`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      // Return default tip if API fails
      return {
        tip: "Take short breaks every 25 minutes to maintain focus and retention during your exam preparation.",
      };
    }
  },

  /**
   * Get subject-wise performance breakdown
   * @returns {Promise} - Subject performance data
   */
  getSubjectPerformance: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/subject-performance`,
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
   * Get study streak information
   * @returns {Promise} - Streak data
   */
  getStudyStreak: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/student/dashboard/streak`, {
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
   * Get recommended exams based on performance
   * @param {number} limit - Number of recommendations
   * @returns {Promise} - Recommended exams
   */
  getRecommendedExams: async (limit = 3) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/recommendations?limit=${limit}`,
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
   * Get achievement progress
   * @returns {Promise} - Achievement data
   */
  getAchievementProgress: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/achievements`,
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
   * Get time spent analysis
   * @param {string} period - Period (daily/weekly/monthly)
   * @returns {Promise} - Time analysis data
   */
  getTimeAnalysis: async (period = "weekly") => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/time-analysis?period=${period}`,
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
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @returns {Promise} - Update confirmation
   */
  markNotificationRead: async (notificationId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.patch(
        `${API_URL}/student/dashboard/notifications/${notificationId}/read`,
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
   * Mark all notifications as read
   * @returns {Promise} - Update confirmation
   */
  markAllNotificationsRead: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/student/dashboard/notifications/read-all`,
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
   * Get upcoming deadlines
   * @param {number} days - Number of days ahead
   * @returns {Promise} - Upcoming deadlines
   */
  getUpcomingDeadlines: async (days = 7) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/deadlines?days=${days}`,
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
   * Get progress summary
   * @returns {Promise} - Progress summary data
   */
  getProgressSummary: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/student/dashboard/progress-summary`,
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
};

export default dashboardService;
