// client/src/services/examService.js
import axios from "axios";

// ✅ FIX: Vite ke liye import.meta.env use karo
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Helper to get auth token
const getAuthHeader = () => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const examService = {
  // ==================== PUBLIC METHODS ====================

  /**
   * Get all exams with pagination and filters
   * @param {Object} params - { page, limit, search, categories, difficulties, statuses, dateRange, sortBy }
   * @returns {Promise} - List of exams with pagination
   */
  getExams: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams();

      // Add pagination
      if (params.page) queryParams.append("page", params.page);
      if (params.limit) queryParams.append("limit", params.limit);

      // Add search
      if (params.search) queryParams.append("search", params.search);

      // Add filters
      if (params.categories)
        queryParams.append("categories", params.categories);
      if (params.difficulties)
        queryParams.append("difficulties", params.difficulties);
      if (params.statuses) queryParams.append("statuses", params.statuses);
      if (params.dateRange) queryParams.append("dateRange", params.dateRange);
      if (params.sortBy) queryParams.append("sortBy", params.sortBy);

      const response = await axios.get(`${API_URL}/exams?${queryParams}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ getExams error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get exam by ID with questions
   * @param {string} examId - Exam ID
   * @returns {Promise} - Exam details with questions
   */
  getExamById: async (examId) => {
    try {
      const response = await axios.get(`${API_URL}/exams/${examId}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ getExamById error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get exam categories
   * @returns {Promise} - List of categories
   */
  getCategories: async () => {
    try {
      const response = await axios.get(`${API_URL}/exams/categories`);
      return response.data;
    } catch (error) {
      console.error(
        "❌ getCategories error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get popular exams
   * @returns {Promise} - List of popular exams
   */
  getPopularExams: async () => {
    try {
      const response = await axios.get(`${API_URL}/exams/popular`);
      return response.data;
    } catch (error) {
      console.error(
        "❌ getPopularExams error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  // ==================== STUDENT METHODS ====================

  /**
   * Start exam (get questions for taking)
   * @param {string} examId - Exam ID
   * @returns {Promise} - Exam data for taking
   */
  startExam: async (examId) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/start`,
        {},
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ startExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Save answer for a question during exam
   * @param {string} examId - Exam ID
   * @param {string} questionId - Question ID
   * @param {Object} answerData - Answer data
   * @returns {Promise} - Saved answer confirmation
   */
  saveAnswer: async (examId, questionId, answerData) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/answers`,
        {
          questionId,
          ...answerData,
        },
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ saveAnswer error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Auto-save all answers
   * @param {string} examId - Exam ID
   * @param {Object} answers - All answers object
   * @returns {Promise} - Save confirmation
   */
  autoSaveAnswers: async (examId, answers) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/auto-save`,
        { answers },
        { headers: getAuthHeader() },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ autoSaveAnswers error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Mark question for review
   * @param {string} examId - Exam ID
   * @param {string} questionId - Question ID
   * @param {boolean} marked - Mark status
   * @returns {Promise} - Update confirmation
   */
  markForReview: async (examId, questionId, marked) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/mark-review`,
        {
          questionId,
          marked,
        },
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ markForReview error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Submit exam with answers
   * @param {string} examId - Exam ID
   * @param {Object} answers - Final answers object
   * @returns {Promise} - Exam result
   */
  submitExam: async (examId, answers) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/submit`,
        {
          answers,
        },
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ submitExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get exam status
   * @param {string} examId - Exam ID
   * @returns {Promise} - Exam status
   */
  getExamStatus: async (examId) => {
    try {
      const response = await axios.get(`${API_URL}/exams/${examId}/status`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ getExamStatus error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Log exam event (tab switch, etc.)
   * @param {string} examId - Exam ID
   * @param {string} eventType - Event type
   * @param {Object} details - Event details
   * @returns {Promise} - Log confirmation
   */
  logEvent: async (examId, eventType, details) => {
    try {
      const response = await axios.post(
        `${API_URL}/exams/${examId}/events`,
        {
          eventType,
          details,
          timestamp: new Date().toISOString(),
        },
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error("❌ Failed to log exam event:", error);
      return { success: false };
    }
  },

  // ==================== ADMIN METHODS ====================

  /**
   * Create new exam (Admin)
   * @param {Object} examData - Exam data
   * @returns {Promise} - Created exam
   */
  createExam: async (examData) => {
    try {
      const response = await axios.post(`${API_URL}/admin/exams`, examData, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ createExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Update exam (Admin)
   * @param {string} examId - Exam ID
   * @param {Object} examData - Updated exam data
   * @returns {Promise} - Updated exam
   */
  updateExam: async (examId, examData) => {
    try {
      const response = await axios.put(
        `${API_URL}/admin/exams/${examId}`,
        examData,
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ updateExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Delete exam (Admin)
   * @param {string} examId - Exam ID
   * @returns {Promise} - Deletion confirmation
   */
  deleteExam: async (examId) => {
    try {
      const response = await axios.delete(`${API_URL}/admin/exams/${examId}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ deleteExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Bulk delete exams (Admin)
   * @param {string[]} examIds - Array of exam IDs
   * @returns {Promise} - Bulk deletion results
   */
  bulkDeleteExams: async (examIds) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/exams/bulk-delete`,
        { examIds },
        { headers: getAuthHeader() },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ bulkDeleteExams error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Bulk update exam status (Admin)
   * @param {string[]} examIds - Array of exam IDs
   * @param {string} status - New status
   * @returns {Promise} - Bulk update results
   */
  bulkUpdateStatus: async (examIds, status) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/exams/bulk-status`,
        { examIds, status },
        { headers: getAuthHeader() },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ bulkUpdateStatus error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Duplicate exam (Admin)
   * @param {string} examId - Exam ID
   * @returns {Promise} - New duplicated exam
   */
  duplicateExam: async (examId) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/exams/${examId}/duplicate`,
        {},
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ duplicateExam error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Export exams (Admin)
   * @param {string} format - 'csv' or 'pdf'
   * @param {Object} filters - Filter options
   * @returns {Promise} - Exported file blob
   */
  exportExams: async (format = "csv", filters = {}) => {
    try {
      const queryParams = new URLSearchParams({ format, ...filters });
      const response = await axios.get(
        `${API_URL}/admin/exams/export?${queryParams}`,
        {
          headers: getAuthHeader(),
          responseType: "blob",
        },
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `exams-${new Date().toISOString().split("T")[0]}.${format}`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return response.data;
    } catch (error) {
      console.error(
        "❌ exportExams error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get exam statistics (Admin)
   * @returns {Promise} - Exam statistics
   */
  getExamStats: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/exams/stats`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      console.error(
        "❌ getExamStats error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  /**
   * Get recent exams (Admin)
   * @param {number} limit - Number of exams
   * @returns {Promise} - Recent exams list
   */
  getRecentExams: async (limit = 5) => {
    try {
      const response = await axios.get(
        `${API_URL}/admin/exams/recent?limit=${limit}`,
        {
          headers: getAuthHeader(),
        },
      );
      return response.data;
    } catch (error) {
      console.error(
        "❌ getRecentExams error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },
};

export default examService;
