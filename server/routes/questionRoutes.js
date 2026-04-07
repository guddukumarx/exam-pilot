// server/routes/questionRoutes.js
const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  addQuestion,
  bulkUploadQuestions,
  getExamQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  bulkDeleteQuestions,
  getTopics,
  downloadTemplate,
  validateQuestions,
  importFromExam,
  reorderQuestions
} = require('../controllers/questionController');

// Validation rules
const questionValidation = [
  body('examId')
    .notEmpty().withMessage('Exam ID is required')
    .isMongoId().withMessage('Invalid exam ID'),
  body('questionText')
    .notEmpty().withMessage('Question text is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Question must be between 10 and 1000 characters'),
  body('questionType')
    .notEmpty().withMessage('Question type is required')
    .isIn(['single', 'multiple', 'truefalse']).withMessage('Invalid question type'),
  body('difficulty')
    .notEmpty().withMessage('Difficulty is required')
    .isIn(['easy', 'medium', 'hard']).withMessage('Invalid difficulty level'),
  body('options')
    .isArray({ min: 2 }).withMessage('At least 2 options are required')
    .custom((options) => {
      for (const opt of options) {
        if (!opt || opt.trim().length === 0) {
          throw new Error('Options cannot be empty');
        }
        if (opt.length > 200) {
          throw new Error('Option too long (max 200 characters)');
        }
      }
      return true;
    }),
  body('correctAnswers')
    .isArray({ min: 1 }).withMessage('Correct answers are required')
    .custom((answers, { req }) => {
      const maxIndex = req.body.options?.length - 1 || 3;
      for (const ans of answers) {
        if (ans < 0 || ans > maxIndex) {
          throw new Error('Invalid correct answer index');
        }
      }
      return true;
    }),
  body('marks')
    .notEmpty().withMessage('Marks are required')
    .isInt({ min: 1, max: 100 }).withMessage('Marks must be between 1 and 100'),
  body('negativeMarks')
    .optional()
    .isFloat({ min: 0 }).withMessage('Negative marks must be a positive number'),
  body('topic')
    .notEmpty().withMessage('Topic is required')
    .isLength({ max: 100 }).withMessage('Topic too long'),
  body('explanation')
    .optional()
    .isLength({ max: 500 }).withMessage('Explanation too long'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
];

const bulkUploadValidation = [
  body('examId')
    .notEmpty().withMessage('Exam ID is required')
    .isMongoId().withMessage('Invalid exam ID'),
  body('questions')
    .isArray({ min: 1 }).withMessage('Questions array is required')
];

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Question management
router.post('/', upload.single('image'), questionValidation, validate, asyncHandler(addQuestion));
router.post('/bulk', bulkUploadValidation, validate, asyncHandler(bulkUploadQuestions));
router.get('/exam/:examId', param('examId').isMongoId().withMessage('Invalid exam ID'), validate, asyncHandler(getExamQuestions));
router.get('/topics', asyncHandler(getTopics));
router.get('/template', asyncHandler(downloadTemplate));
router.post('/validate', asyncHandler(validateQuestions));
router.post('/import', asyncHandler(importFromExam));
router.put('/reorder/:examId', param('examId').isMongoId().withMessage('Invalid exam ID'), asyncHandler(reorderQuestions));

// Single question routes
router.get('/:id', param('id').isMongoId().withMessage('Invalid question ID'), validate, asyncHandler(getQuestionById));
router.put('/:id', upload.single('image'), param('id').isMongoId().withMessage('Invalid question ID'), questionValidation, validate, asyncHandler(updateQuestion));
router.delete('/:id', param('id').isMongoId().withMessage('Invalid question ID'), validate, asyncHandler(deleteQuestion));
router.post('/bulk-delete', asyncHandler(bulkDeleteQuestions));

module.exports = router;