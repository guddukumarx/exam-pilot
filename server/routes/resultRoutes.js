// server/routes/resultRoutes.js
const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/authMiddleware');
const { authorize, isOwnerOrAdmin } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const Result = require('../models/Result');
const {
  getResult,
  getStudentResults,
  getExamResults,
  getResultSummary,
  getQuestionAnalysis,
  getPerformanceAnalytics,
  compareWithPeers,
  getTopicPerformance,
  getDifficultyPerformance,
  getTimeAnalysis,
  downloadCertificate,
  exportResultPDF,
  getLeaderboard,
  getGlobalLeaderboard,
  getStudentRank,
  getResultStats,
  publishResults,
  deleteResult
} = require('../controllers/resultController');

// Validation rules
const resultIdValidation = [
  param('id').isMongoId().withMessage('Invalid result ID')
];

const examIdValidation = [
  param('examId').isMongoId().withMessage('Invalid exam ID')
];

// ==================== PUBLIC ROUTES ====================
// Global leaderboard - public
router.get('/leaderboard', asyncHandler(getGlobalLeaderboard));

// Exam specific leaderboard - public
router.get(
  '/leaderboard/:examId',
  examIdValidation,
  validate,
  asyncHandler(getLeaderboard)
);

// ==================== PROTECTED ROUTES (All require authentication) ====================
router.use(protect);

// Student's own results
router.get('/student', asyncHandler(getStudentResults));

// Student's rank in an exam
router.get(
  '/rank/:examId',
  examIdValidation,
  validate,
  asyncHandler(getStudentRank)
);

// Performance analytics
router.get('/analytics', asyncHandler(getPerformanceAnalytics));

// ==================== RESULT DETAIL ROUTES (with ownership check) ====================
// Get single result
router.get(
  '/:id',
  resultIdValidation,
  validate,
  asyncHandler(getResult)
);

// Result summary
router.get(
  '/:id/summary',
  resultIdValidation,
  validate,
  asyncHandler(getResultSummary)
);

// Question analysis
router.get(
  '/:id/questions',
  resultIdValidation,
  validate,
  asyncHandler(getQuestionAnalysis)
);

// Compare with peers
router.get(
  '/:id/compare',
  resultIdValidation,
  validate,
  asyncHandler(compareWithPeers)
);

// Topic performance
router.get(
  '/:id/topics',
  resultIdValidation,
  validate,
  asyncHandler(getTopicPerformance)
);

// Difficulty performance
router.get(
  '/:id/difficulty',
  resultIdValidation,
  validate,
  asyncHandler(getDifficultyPerformance)
);

// Time analysis
router.get(
  '/:id/time',
  resultIdValidation,
  validate,
  asyncHandler(getTimeAnalysis)
);

// Download certificate
router.get(
  '/:id/certificate',
  resultIdValidation,
  validate,
  asyncHandler(downloadCertificate)
);

// Export as PDF
router.get(
  '/:id/export/pdf',
  resultIdValidation,
  validate,
  asyncHandler(exportResultPDF)
);

// ==================== ADMIN ROUTES ====================
// Get all results for an exam (admin only)
router.get(
  '/exam/:examId',
  authorize('admin'),
  examIdValidation,
  validate,
  asyncHandler(getExamResults)
);

// Get result statistics (admin only)
router.get(
  '/admin/stats',
  authorize('admin'),
  asyncHandler(getResultStats)
);

// Publish results (admin only)
router.post(
  '/publish/:examId',
  authorize('admin'),
  examIdValidation,
  validate,
  asyncHandler(publishResults)
);

// Delete result (admin only)
router.delete(
  '/:id',
  authorize('admin'),
  resultIdValidation,
  validate,
  asyncHandler(deleteResult)
);

module.exports = router;