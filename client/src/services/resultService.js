// client/src/services/resultService.js
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const resultService = {
  /**
   * Get result by ID
   * @param {string} resultId - Result ID
   * @returns {Promise} - Result details with questions and answers
   */
  getResult: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/results/${resultId}`, {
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
   * Get all results for a student
   * @param {Object} params - Query parameters (page, limit, filters)
   * @returns {Promise} - List of student results
   */
  getStudentResults: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/results/student?${queryParams}`
        : `${API_URL}/results/student`;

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
   * Get results for a specific exam
   * @param {string} examId - Exam ID
   * @param {Object} params - Query parameters (page, limit)
   * @returns {Promise} - List of exam results
   */
  getExamResults: async (examId, params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/results/exam/${examId}?${queryParams}`
        : `${API_URL}/results/exam/${examId}`;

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
   * Get all results with pagination and filters (Admin)
   * @param {Object} params - Query parameters
   * @returns {Promise} - Results data with pagination
   */
  getAllResults: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams({
        page: params.page || 1,
        limit: params.limit || 10,
        ...params,
      });

      const response = await axios.get(
        `${API_URL}/admin/results?${queryParams}`,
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
   * Get result by ID with detailed breakdown (Admin)
   * @param {string} resultId - Result ID
   * @returns {Promise} - Detailed result data
   */
  getResultById: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/admin/results/${resultId}`, {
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
   * Get result summary statistics
   * @param {string} resultId - Result ID
   * @returns {Promise} - Summary statistics
   */
  getResultSummary: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/summary`,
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
   * Get question-wise analysis for a result
   * @param {string} resultId - Result ID
   * @returns {Promise} - Question-wise breakdown
   */
  getQuestionAnalysis: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/questions`,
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
   * Get performance analytics over time
   * @param {Object} params - Query parameters (timeRange, subjects)
   * @returns {Promise} - Performance trend data
   */
  getPerformanceAnalytics: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/results/analytics?${queryParams}`
        : `${API_URL}/results/analytics`;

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
   * Compare result with peers
   * @param {string} resultId - Result ID
   * @returns {Promise} - Comparison data
   */
  compareWithPeers: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/compare`,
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
   * Get topic-wise performance breakdown
   * @param {string} resultId - Result ID
   * @returns {Promise} - Topic-wise performance
   */
  getTopicPerformance: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/topics`,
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
   * Get difficulty-wise performance breakdown
   * @param {string} resultId - Result ID
   * @returns {Promise} - Difficulty-wise performance
   */
  getDifficultyPerformance: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/difficulty`,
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
   * Get time analysis (time spent per question)
   * @param {string} resultId - Result ID
   * @returns {Promise} - Time analysis data
   */
  getTimeAnalysis: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/results/${resultId}/time`, {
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
   * Download result certificate
   * @param {string} resultId - Result ID
   * @returns {Promise} - Certificate PDF blob
   */
  downloadCertificate: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/certificate`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `certificate-${resultId}.pdf`);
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
   * Export result as PDF
   * @param {string} resultId - Result ID
   * @returns {Promise} - PDF blob
   */
  exportResultPDF: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/results/${resultId}/export/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `result-${resultId}.pdf`);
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
   * Export results with filters (Admin)
   * @param {Object} params - Export parameters
   * @returns {Promise} - Exported file blob
   */
  exportResults: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams({
        format: params.format || "csv",
        ...params.filters,
        search: params.search || "",
      });

      const response = await axios.get(
        `${API_URL}/admin/results/export?${queryParams}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `results-${new Date().toISOString().split("T")[0]}.${params.format || "csv"}`,
      );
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
   * Get leaderboard for an exam
   * @param {string} examId - Exam ID
   * @param {Object} params - Query parameters (page, limit)
   * @returns {Promise} - Leaderboard data
   */
  getLeaderboard: async (examId, params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/results/leaderboard/${examId}?${queryParams}`
        : `${API_URL}/results/leaderboard/${examId}`;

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
   * Get global leaderboard
   * @param {Object} params - Query parameters (timeRange, subject)
   * @returns {Promise} - Global leaderboard data
   */
  getGlobalLeaderboard: async (params = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/results/leaderboard?${queryParams}`
        : `${API_URL}/results/leaderboard`;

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
   * Get student's rank in an exam
   * @param {string} examId - Exam ID
   * @returns {Promise} - Rank data
   */
  getStudentRank: async (examId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.get(`${API_URL}/results/rank/${examId}`, {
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
   * Get result statistics for admin dashboard
   * @param {Object} filters - Filter criteria
   * @returns {Promise} - Result statistics
   */
  getResultStats: async (filters = {}) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const queryParams = new URLSearchParams(filters).toString();
      const url = queryParams
        ? `${API_URL}/results/admin/stats?${queryParams}`
        : `${API_URL}/results/admin/stats`;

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
   * Publish results for an exam
   * @param {string} examId - Exam ID
   * @returns {Promise} - Publication confirmation
   */
  publishResults: async (examId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/results/publish/${examId}`,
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
   * Delete a result (Admin only)
   * @param {string} resultId - Result ID
   * @returns {Promise} - Deletion confirmation
   */
  deleteResult: async (resultId) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.delete(
        `${API_URL}/admin/results/${resultId}`,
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
   * Bulk delete results (Admin only)
   * @param {string[]} resultIds - Array of result IDs
   * @returns {Promise} - Bulk deletion results
   */
  bulkDeleteResults: async (resultIds) => {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/admin/results/bulk-delete`,
        { resultIds },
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

export default resultService;
