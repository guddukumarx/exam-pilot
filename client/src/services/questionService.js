// client/src/services/questionService.js
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const questionService = {
  /**
   * Add a single question to an exam
   * @param {Object} questionData - Question data
   * @param {string} questionData.examId - Exam ID
   * @param {string} questionData.questionText - Question text
   * @param {string} questionData.questionType - Question type (single, multiple, truefalse)
   * @param {string} questionData.difficulty - Difficulty level
   * @param {string[]} questionData.options - Answer options
   * @param {number[]} questionData.correctAnswers - Correct answer indices
   * @param {number} questionData.marks - Marks for the question
   * @param {number} questionData.negativeMarks - Negative marks (optional)
   * @param {string} questionData.topic - Topic/category
   * @param {string} questionData.explanation - Explanation (optional)
   * @param {File} questionData.image - Question image (optional)
   * @param {string} questionData.codeSnippet - Code snippet (optional)
   * @param {string[]} questionData.tags - Tags (optional)
   * @returns {Promise} - Created question
   */
  addQuestion: async (questionData) => {
    try {
      const formData = new FormData();

      // Append all question data
      Object.keys(questionData).forEach((key) => {
        if (key === "image" && questionData[key]) {
          formData.append("image", questionData[key]);
        } else if (
          key === "options" ||
          key === "correctAnswers" ||
          key === "tags"
        ) {
          formData.append(key, JSON.stringify(questionData[key]));
        } else {
          formData.append(key, questionData[key]);
        }
      });

      const response = await axios.post(`${API_URL}/questions`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Bulk upload questions from file
   * @param {string} examId - Exam ID
   * @param {File} file - CSV or JSON file
   * @returns {Promise} - Upload results
   */
  bulkUploadQuestions: async (examId, file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("examId", examId);

      const response = await axios.post(`${API_URL}/questions/bulk`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get all questions for an exam
   * @param {string} examId - Exam ID
   * @param {Object} params - Query parameters (page, limit)
   * @returns {Promise} - List of questions
   */
  getExamQuestions: async (examId, params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const url = queryParams
        ? `${API_URL}/questions/exam/${examId}?${queryParams}`
        : `${API_URL}/questions/exam/${examId}`;

      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get question by ID
   * @param {string} questionId - Question ID
   * @returns {Promise} - Question details
   */
  getQuestionById: async (questionId) => {
    try {
      const response = await axios.get(`${API_URL}/questions/${questionId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Update a question
   * @param {string} questionId - Question ID
   * @param {Object} questionData - Updated question data
   * @returns {Promise} - Updated question
   */
  updateQuestion: async (questionId, questionData) => {
    try {
      const formData = new FormData();

      Object.keys(questionData).forEach((key) => {
        if (key === "image" && questionData[key] instanceof File) {
          formData.append("image", questionData[key]);
        } else if (
          key === "options" ||
          key === "correctAnswers" ||
          key === "tags"
        ) {
          formData.append(key, JSON.stringify(questionData[key]));
        } else if (key !== "image") {
          formData.append(key, questionData[key]);
        }
      });

      const response = await axios.put(
        `${API_URL}/questions/${questionId}`,
        formData,
        {
          headers: {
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
   * Delete a question
   * @param {string} questionId - Question ID
   * @returns {Promise} - Deletion confirmation
   */
  deleteQuestion: async (questionId) => {
    try {
      const response = await axios.delete(`${API_URL}/questions/${questionId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete multiple questions
   * @param {string[]} questionIds - Array of question IDs
   * @returns {Promise} - Bulk deletion results
   */
  bulkDeleteQuestions: async (questionIds) => {
    try {
      const response = await axios.post(`${API_URL}/questions/bulk-delete`, {
        questionIds,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get question topics/categories
   * @returns {Promise} - List of topics
   */
  getTopics: async () => {
    try {
      const response = await axios.get(`${API_URL}/questions/topics`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Download question template for bulk upload
   * @param {string} format - File format (csv or json)
   * @returns {Promise} - Template file blob
   */
  downloadTemplate: async (format = "csv") => {
    try {
      const response = await axios.get(`${API_URL}/questions/template`, {
        params: { format },
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Validate questions before bulk upload
   * @param {Array} questions - Array of question objects
   * @returns {Promise} - Validation results
   */
  validateQuestions: async (questions) => {
    try {
      const response = await axios.post(`${API_URL}/questions/validate`, {
        questions,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Import questions from another exam
   * @param {string} targetExamId - Target exam ID
   * @param {string} sourceExamId - Source exam ID
   * @param {number[]} questionIndices - Question indices to import (optional)
   * @returns {Promise} - Import results
   */
  importFromExam: async (targetExamId, sourceExamId, questionIndices = []) => {
    try {
      const response = await axios.post(`${API_URL}/questions/import`, {
        targetExamId,
        sourceExamId,
        questionIndices,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Reorder questions in an exam
   * @param {string} examId - Exam ID
   * @param {Object[]} questionOrder - Array of { id, order } objects
   * @returns {Promise} - Updated order
   */
  reorderQuestions: async (examId, questionOrder) => {
    try {
      const response = await axios.put(
        `${API_URL}/questions/reorder/${examId}`,
        { questionOrder },
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default questionService;
