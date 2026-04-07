// server/routes/examRoutes.js
const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  startExam,
  submitExam,
  getExamStatus,
  getCategories,
  getPopularExams,
  logEvent
} = require('../controllers/examController');

// Validation rules
const examValidation = [
  body('title')
    .notEmpty().withMessage('Exam title is required')
    .isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 20, max: 1000 }).withMessage('Description must be between 20 and 1000 characters'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Geography', 'Literature', 'English', 'General Knowledge'])
    .withMessage('Invalid category'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
  body('totalQuestions')
    .notEmpty().withMessage('Total questions is required')
    .isInt({ min: 1, max: 200 }).withMessage('Total questions must be between 1 and 200'),
  body('totalMarks')
    .notEmpty().withMessage('Total marks is required')
    .isInt({ min: 1, max: 1000 }).withMessage('Total marks must be between 1 and 1000'),
  body('duration')
    .notEmpty().withMessage('Duration is required')
    .isInt({ min: 1, max: 300 }).withMessage('Duration must be between 1 and 300 minutes'),
  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .isISO8601().withMessage('Invalid start date format'),
  body('endDate')
    .notEmpty().withMessage('End date is required')
    .isISO8601().withMessage('Invalid end date format')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  body('passingMarks')
    .optional()
    .isInt({ min: 0 }).withMessage('Passing marks must be a positive number'),
  body('negativeMarking')
    .optional()
    .isBoolean().withMessage('Negative marking must be a boolean'),
  body('negativeMarkingValue')
    .optional()
    .isFloat({ min: 0, max: 1 }).withMessage('Negative marking value must be between 0 and 1')
];

const submitExamValidation = [
  body('answers')
    .isObject().withMessage('Answers must be an object'),
  body('timeSpent')
    .isInt({ min: 0 }).withMessage('Time spent must be a positive number'),
  body('events')
    .optional()
    .isArray().withMessage('Events must be an array')
];

// Public routes
router.get('/', optionalAuth, asyncHandler(getExams));
router.get('/categories', asyncHandler(getCategories));
router.get('/popular', asyncHandler(getPopularExams));
router.get('/:id', param('id').isMongoId().withMessage('Invalid exam ID'), validate, asyncHandler(getExamById));
router.get('/:id/status', protect, param('id').isMongoId().withMessage('Invalid exam ID'), validate, asyncHandler(getExamStatus));

// Protected student routes
router.post('/:id/start', protect, param('id').isMongoId().withMessage('Invalid exam ID'), validate, asyncHandler(startExam));
router.post('/:id/submit', protect, param('id').isMongoId().withMessage('Invalid exam ID'), submitExamValidation, validate, asyncHandler(submitExam));
router.post('/:id/events', protect, param('id').isMongoId().withMessage('Invalid exam ID'), asyncHandler(logEvent));

// Admin routes
router.post('/', protect, authorize('admin'), examValidation, validate, asyncHandler(createExam));
router.put('/:id', protect, authorize('admin'), param('id').isMongoId().withMessage('Invalid exam ID'), examValidation, validate, asyncHandler(updateExam));
router.delete('/:id', protect, authorize('admin'), param('id').isMongoId().withMessage('Invalid exam ID'), validate, asyncHandler(deleteExam));

module.exports = router;