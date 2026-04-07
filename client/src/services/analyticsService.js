// client/src/services/analyticsService.js
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const analyticsService = {
  /**
   * Get analytics data based on time range
   * @param {string} timeRange - week/month/quarter/year
   * @returns {Promise} - Analytics data
   */
  getAnalytics: async (timeRange = "month") => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/analytics`, {
        params: { timeRange },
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
   * Export analytics data
   * @param {string} format - csv/pdf
   * @param {string} timeRange - Time range
   * @returns {Promise} - Exported file blob
   */
  exportAnalytics: async (format, timeRange) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/analytics/export`, {
        params: { format, timeRange },
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `analytics-${timeRange}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get exam performance metrics
   * @param {string} examId - Optional exam ID
   * @returns {Promise} - Exam metrics
   */
  getExamMetrics: async (examId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const url = examId
        ? `${API_URL}/admin/analytics/exams/${examId}`
        : `${API_URL}/admin/analytics/exams`;
      const response = await axios.get(url, {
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
   * Get user engagement metrics
   * @returns {Promise} - Engagement metrics
   */
  getUserEngagement: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/engagement`,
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
   * Get performance trends
   * @param {string} metric - Metric to analyze
   * @param {string} period - Period for trend
   * @returns {Promise} - Trend data
   */
  getPerformanceTrends: async (metric, period) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/analytics/trends`, {
        params: { metric, period },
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
   * Get category distribution
   * @returns {Promise} - Category distribution data
   */
  getCategoryDistribution: async () => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/categories`,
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
   * Get top performing exams
   * @param {number} limit - Number of exams to fetch
   * @returns {Promise} - Top exams data
   */
  getTopExams: async (limit = 10) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/analytics/top-exams`, {
        params: { limit },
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
   * Get recent platform activity
   * @param {number} limit - Number of activities to fetch
   * @returns {Promise} - Recent activity data
   */
  getRecentActivity: async (limit = 20) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/admin/analytics/recent-activity`,
        {
          params: { limit },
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

export default analyticsService;
