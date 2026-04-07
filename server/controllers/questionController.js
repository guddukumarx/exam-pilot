// server/controllers/questionController.js
const Question = require('../models/Question');
const Exam = require('../models/Exam');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

/**
 * @desc    Add question to exam
 * @route   POST /api/questions
 * @access  Private/Admin
 */
const addQuestion = async (req, res, next) => {
  try {
    const { examId } = req.body;

    // Check if exam exists
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Handle image upload if present
    let imageData = {};
    if (req.file) {
      const result = await uploadToCloudinary(req.file.path, 'exampilot/questions');
      imageData = {
        url: result.url,
        publicId: result.publicId
      };
    }

    // Parse JSON fields
    const options = typeof req.body.options === 'string' 
      ? JSON.parse(req.body.options) 
      : req.body.options;
    
    const correctAnswers = typeof req.body.correctAnswers === 'string'
      ? JSON.parse(req.body.correctAnswers)
      : req.body.correctAnswers;
    
    const tags = typeof req.body.tags === 'string'
      ? JSON.parse(req.body.tags)
      : req.body.tags;

    // Create question
    const question = await Question.create({
      ...req.body,
      options,
      correctAnswers,
      tags,
      image: imageData
    });

    // Update exam total questions count
    const questionCount = await Question.countDocuments({ examId });
    exam.totalQuestions = questionCount;
    await exam.save();

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      data: question
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk upload questions
 * @route   POST /api/questions/bulk
 * @access  Private/Admin
 */
const bulkUploadQuestions = async (req, res, next) => {
  try {
    const { examId, questions } = req.body;

    // Check if exam exists
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Validate questions
    const validQuestions = [];
    const errors = [];

    for (const [index, q] of questions.entries()) {
      try {
        // Basic validation
        if (!q.questionText) throw new Error('Question text is required');
        if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
          throw new Error('At least 2 options are required');
        }
        if (!q.correctAnswers || !Array.isArray(q.correctAnswers) || q.correctAnswers.length === 0) {
          throw new Error('Correct answers are required');
        }
        if (!q.marks || q.marks <= 0) throw new Error('Valid marks are required');

        validQuestions.push({
          ...q,
          examId,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (error) {
        errors.push({
          index: index + 1,
          error: error.message
        });
      }
    }

    if (validQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid questions to upload',
        errors
      });
    }

    // Insert questions
    const inserted = await Question.insertMany(validQuestions);

    // Update exam total questions count
    const questionCount = await Question.countDocuments({ examId });
    exam.totalQuestions = questionCount;
    await exam.save();

    res.status(201).json({
      success: true,
      message: `${inserted.length} questions uploaded successfully`,
      data: {
        inserted: inserted.length,
        failed: errors.length,
        errors
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get questions for an exam
 * @route   GET /api/questions/exam/:examId
 * @access  Private/Admin
 */
const getExamQuestions = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { page = 1, limit = 20, sortBy = 'order' } = req.query;

    const questions = await Question.find({ examId })
      .sort({ [sortBy]: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Question.countDocuments({ examId });

    res.json({
      success: true,
      data: questions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single question
 * @route   GET /api/questions/:id
 * @access  Private/Admin
 */
const getQuestionById = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update question
 * @route   PUT /api/questions/:id
 * @access  Private/Admin
 */
const updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Handle image upload
    if (req.file) {
      // Delete old image if exists
      if (question.image?.publicId) {
        await deleteFromCloudinary(question.image.publicId);
      }

      const result = await uploadToCloudinary(req.file.path, 'exampilot/questions');
      req.body.image = {
        url: result.url,
        publicId: result.publicId
      };
    }

    // Parse JSON fields if they're strings
    if (typeof req.body.options === 'string') {
      req.body.options = JSON.parse(req.body.options);
    }
    if (typeof req.body.correctAnswers === 'string') {
      req.body.correctAnswers = JSON.parse(req.body.correctAnswers);
    }
    if (typeof req.body.tags === 'string') {
      req.body.tags = JSON.parse(req.body.tags);
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (key !== '_id' && key !== 'examId') {
        question[key] = req.body[key];
      }
    });

    await question.save();

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: question
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete question
 * @route   DELETE /api/questions/:id
 * @access  Private/Admin
 */
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    // Delete image from cloudinary if exists
    if (question.image?.publicId) {
      await deleteFromCloudinary(question.image.publicId);
    }

    const examId = question.examId;
    await question.deleteOne();

    // Update exam total questions count
    const questionCount = await Question.countDocuments({ examId });
    await Exam.findByIdAndUpdate(examId, { totalQuestions: questionCount });

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk delete questions
 * @route   POST /api/questions/bulk-delete
 * @access  Private/Admin
 */
const bulkDeleteQuestions = async (req, res, next) => {
  try {
    const { questionIds } = req.body;

    // Get questions to delete images
    const questions = await Question.find({ _id: { $in: questionIds } });

    // Delete images from cloudinary
    for (const question of questions) {
      if (question.image?.publicId) {
        await deleteFromCloudinary(question.image.publicId);
      }
    }

    // Delete questions
    await Question.deleteMany({ _id: { $in: questionIds } });

    // Update exam question counts
    if (questions.length > 0) {
      const examId = questions[0].examId;
      const questionCount = await Question.countDocuments({ examId });
      await Exam.findByIdAndUpdate(examId, { totalQuestions: questionCount });
    }

    res.json({
      success: true,
      message: `${questionIds.length} questions deleted successfully`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get topics list
 * @route   GET /api/questions/topics
 * @access  Public
 */
const getTopics = async (req, res, next) => {
  try {
    const topics = await Question.distinct('topic');
    
    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download question template
 * @route   GET /api/questions/template
 * @access  Public
 */
const downloadTemplate = async (req, res, next) => {
  try {
    const { format = 'csv' } = req.query;

    if (format === 'csv') {
      const csvData = 'questionText,questionType,difficulty,options,correctAnswers,marks,negativeMarks,topic,explanation,tags\n' +
        'Sample Question,single,medium,"Option A,Option B,Option C,OptionD","0",4,0,Mathematics,Explanation text here,"tag1,tag2"';

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=question-template.csv');
      res.send(csvData);
    } else {
      const jsonData = [{
        questionText: "Sample Question",
        questionType: "single",
        difficulty: "medium",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswers: [0],
        marks: 4,
        negativeMarks: 0,
        topic: "Mathematics",
        explanation: "Explanation text here",
        tags: ["tag1", "tag2"]
      }];

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=question-template.json');
      res.send(JSON.stringify(jsonData, null, 2));
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Validate questions before import
 * @route   POST /api/questions/validate
 * @access  Private/Admin
 */
const validateQuestions = async (req, res, next) => {
  try {
    const { questions } = req.body;
    const results = [];

    for (const [index, q] of questions.entries()) {
      const errors = [];

      // Validation checks
      if (!q.questionText) errors.push('Question text is required');
      if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
        errors.push('At least 2 options are required');
      }
      if (!q.correctAnswers || !Array.isArray(q.correctAnswers) || q.correctAnswers.length === 0) {
        errors.push('Correct answers are required');
      }
      if (!q.marks || q.marks <= 0) errors.push('Valid marks are required');
      if (q.marks > 100) errors.push('Marks cannot exceed 100');
      if (q.negativeMarks && q.negativeMarks > q.marks) {
        errors.push('Negative marks cannot exceed total marks');
      }

      results.push({
        index: index + 1,
        valid: errors.length === 0,
        errors
      });
    }

    res.json({
      success: true,
      data: {
        total: questions.length,
        valid: results.filter(r => r.valid).length,
        invalid: results.filter(r => !r.valid).length,
        details: results
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Import questions from another exam
 * @route   POST /api/questions/import
 * @access  Private/Admin
 */
const importFromExam = async (req, res, next) => {
  try {
    const { targetExamId, sourceExamId, questionIndices } = req.body;

    // Get source questions
    let sourceQuestions = await Question.find({ examId: sourceExamId });

    // Filter by indices if provided
    if (questionIndices && questionIndices.length > 0) {
      sourceQuestions = sourceQuestions.filter((_, i) => questionIndices.includes(i));
    }

    if (sourceQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No questions to import'
      });
    }

    // Prepare new questions
    const newQuestions = sourceQuestions.map(q => ({
      ...q.toObject(),
      _id: undefined,
      examId: targetExamId,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // Insert questions
    const inserted = await Question.insertMany(newQuestions);

    // Update target exam question count
    const questionCount = await Question.countDocuments({ examId: targetExamId });
    await Exam.findByIdAndUpdate(targetExamId, { totalQuestions: questionCount });

    res.json({
      success: true,
      message: `${inserted.length} questions imported successfully`,
      data: {
        imported: inserted.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reorder questions
 * @route   PUT /api/questions/reorder/:examId
 * @access  Private/Admin
 */
const reorderQuestions = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { questionOrder } = req.body;

    // Update order for each question
    const operations = questionOrder.map(({ id, order }) => ({
      updateOne: {
        filter: { _id: id, examId },
        update: { order }
      }
    }));

    await Question.bulkWrite(operations);

    res.json({
      success: true,
      message: 'Questions reordered successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};