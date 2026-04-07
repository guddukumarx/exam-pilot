// server/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
  getDashboardStats,
  getRecentActivity,
  getPerformanceAnalytics,
  getUserGrowth,
  getCategoryDistribution,
  getActiveSessions,
  terminateSession,
  terminateAllOtherSessions,
  getLoginHistory,
  exportData,
  getSystemHealth,
  getSystemLogs,
  clearCache,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require('../controllers/adminController');

// Validation rules
const profileUpdateValidation = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/).withMessage('Invalid phone number format'),
  body('bio')
    .optional()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  body('location')
    .optional()
    .isString(),
  body('website')
    .optional()
    .isURL().withMessage('Invalid website URL'),
  body('social.github')
    .optional()
    .isString(),
  body('social.twitter')
    .optional()
    .isString(),
  body('social.linkedin')
    .optional()
    .isString()
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*]/).withMessage('Password must contain at least one special character')
];

const sessionValidation = [
  param('sessionId').notEmpty().withMessage('Session ID is required')
];

const exportValidation = [
  param('dataType')
    .isIn(['users', 'exams', 'results']).withMessage('Invalid data type'),
  query('format')
    .optional()
    .isIn(['csv', 'json']).withMessage('Invalid format')
];

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Profile routes
router.get('/profile', asyncHandler(getProfile));
router.put('/profile', profileUpdateValidation, validate, asyncHandler(updateProfile));
router.post('/profile/avatar', upload.single('avatar'), asyncHandler(uploadAvatar));
router.post('/profile/change-password', changePasswordValidation, validate, asyncHandler(changePassword));

// Dashboard routes
router.get('/dashboard/stats', asyncHandler(getDashboardStats));
router.get('/dashboard/activity', asyncHandler(getRecentActivity));

// Analytics routes
router.get('/analytics/performance', asyncHandler(getPerformanceAnalytics));
router.get('/analytics/user-growth', asyncHandler(getUserGrowth));
router.get('/analytics/categories', asyncHandler(getCategoryDistribution));

// Session management
router.get('/sessions', asyncHandler(getActiveSessions));
router.delete('/sessions/:sessionId', sessionValidation, validate, asyncHandler(terminateSession));
router.post('/sessions/terminate-all', asyncHandler(terminateAllOtherSessions));
router.get('/login-history', asyncHandler(getLoginHistory));

// Data export
router.get('/export/:dataType', exportValidation, validate, asyncHandler(exportData));

// System management
router.get('/system/health', asyncHandler(getSystemHealth));
router.get('/system/logs', asyncHandler(getSystemLogs));
router.post('/system/clear-cache', asyncHandler(clearCache));

// Notifications
router.get('/notifications', asyncHandler(getNotifications));
router.patch('/notifications/:id/read', asyncHandler(markNotificationRead));
router.post('/notifications/read-all', asyncHandler(markAllNotificationsRead));

module.exports = router;