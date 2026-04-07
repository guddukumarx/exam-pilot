// server/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  updateProfile,
  uploadAvatar,
  getProfile,
  getPerformanceStats,
  getRecentActivity,
  updateSocialLinks,
  getProfileCompletion,
  getLearningStats,
  getAchievementBadges,
  getStudyStreak,
  updateNotificationPreferences,
  getAccountSettings,
  updateAccountSettings,
  deleteAccount,
  exportProfileData
} = require('../controllers/userController');

// Validation rules
const profileUpdateValidation = [
  body('fullName')
    .optional()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/).withMessage('Invalid phone number format'),
  body('username')
    .optional()
    .matches(/^[a-zA-Z0-9_]{3,20}$/).withMessage('Username must be 3-20 characters and can only contain letters, numbers, and underscores'),
  body('bio')
    .optional()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  body('location')
    .optional()
    .isString(),
  body('website')
    .optional()
    .isURL().withMessage('Invalid website URL')
];

const socialLinksValidation = [
  body('github')
    .optional()
    .isString(),
  body('twitter')
    .optional()
    .isString(),
  body('linkedin')
    .optional()
    .isString(),
  body('instagram')
    .optional()
    .isString()
];

const notificationPreferencesValidation = [
  body('emailNotifications')
    .optional()
    .isBoolean(),
  body('examReminders')
    .optional()
    .isBoolean(),
  body('resultAnnouncements')
    .optional()
    .isBoolean(),
  body('pushNotifications')
    .optional()
    .isBoolean()
];

const accountSettingsValidation = [
  body('language')
    .optional()
    .isIn(['en', 'es', 'fr', 'de']).withMessage('Invalid language'),
  body('theme')
    .optional()
    .isIn(['light', 'dark', 'system']).withMessage('Invalid theme'),
  body('timezone')
    .optional()
    .isString()
];

const deleteAccountValidation = [
  body('password')
    .notEmpty().withMessage('Password is required to delete account')
];

// All routes require authentication
router.use(protect);

// Profile routes
router.get('/profile', asyncHandler(getProfile));
router.put('/profile', profileUpdateValidation, validate, asyncHandler(updateProfile));
router.post('/profile/avatar', upload.single('avatar'), asyncHandler(uploadAvatar));
router.delete('/profile/avatar', asyncHandler((req, res) => {
  res.json({ success: true, message: 'Avatar removed' });
}));

// Stats and activity
router.get('/profile/stats', asyncHandler(getPerformanceStats));
router.get('/profile/activity', asyncHandler(getRecentActivity));
router.get('/profile/completion', asyncHandler(getProfileCompletion));
router.get('/profile/learning-stats', asyncHandler(getLearningStats));
router.get('/profile/badges', asyncHandler(getAchievementBadges));
router.get('/profile/streak', asyncHandler(getStudyStreak));

// Social links
router.put('/profile/social', socialLinksValidation, validate, asyncHandler(updateSocialLinks));

// Settings
router.get('/profile/settings', asyncHandler(getAccountSettings));
router.put('/profile/settings', accountSettingsValidation, validate, asyncHandler(updateAccountSettings));
router.put('/profile/notifications', notificationPreferencesValidation, validate, asyncHandler(updateNotificationPreferences));

// Account management
router.post('/profile/delete', deleteAccountValidation, validate, asyncHandler(deleteAccount));
router.get('/profile/export', asyncHandler(exportProfileData));

module.exports = router;