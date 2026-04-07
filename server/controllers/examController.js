// server/controllers/examController.js
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const { generateExamCode } = require('../utils/generateToken');

/**
 * @desc    Get all exams with filters
 * @route   GET /api/exams
 * @access  Public
 */
const getExams = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      difficulty,
      status,
      search,
      sortBy = 'newest'
    } = req.query;

    const query = {};

    // Apply filters
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Determine status based on dates if not specified
    if (!status) {
      const now = new Date();
      query.$or = [
        { status: 'published' },
        {
          status: 'scheduled',
          startDate: { $lte: now },
          endDate: { $gte: now }
        }
      ];
    }

    // Sorting
    let sort = {};
    switch (sortBy) {
      case 'newest':
        sort = { createdAt: -1 };
        break;
      case 'oldest':
        sort = { createdAt: 1 };
        break;
      case 'title-asc':
        sort = { title: 1 };
        break;
      case 'title-desc':
        sort = { title: -1 };
        break;
      case 'marks-high':
        sort = { totalMarks: -1 };
        break;
      case 'marks-low':
        sort = { totalMarks: 1 };
        break;
      case 'duration-long':
        sort = { duration: -1 };
        break;
      case 'duration-short':
        sort = { duration: 1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    const exams = await Exam.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email avatar');

    const total = await Exam.countDocuments(query);

    res.json({
      success: true,
      data: exams,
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
 * @desc    Get single exam by ID
 * @route   GET /api/exams/:id
 * @access  Public
 */
const getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate({
        path: 'questions',
        select: '-correctAnswers'
      });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    res.json({
      success: true,
      data: exam
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new exam
 * @route   POST /api/admin/exams
 * @access  Private/Admin
 */
const createExam = async (req, res, next) => {
  try {
    const examData = {
      ...req.body,
      createdBy: req.user._id
    };

    // Generate unique exam code
    examData.code = generateExamCode();

    const exam = await Exam.create(examData);

    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      data: exam
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update exam
 * @route   PUT /api/admin/exams/:id
 * @access  Private/Admin
 */
const updateExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (key !== '_id' && key !== 'createdBy') {
        exam[key] = req.body[key];
      }
    });

    await exam.save();

    res.json({
      success: true,
      message: 'Exam updated successfully',
      data: exam
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete exam
 * @route   DELETE /api/admin/exams/:id
 * @access  Private/Admin
 */
const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Delete associated questions and results
    await Question.deleteMany({ examId: exam._id });
    await Result.deleteMany({ examId: exam._id });

    await exam.deleteOne();

    res.json({
      success: true,
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Start exam (get questions with shuffled options)
 * @route   POST /api/exams/:id/start
 * @access  Private
 */
const startExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Check if exam is available
    const now = new Date();
    if (now < exam.startDate) {
      return res.status(400).json({
        success: false,
        message: 'Exam has not started yet'
      });
    }

    if (now > exam.endDate) {
      return res.status(400).json({
        success: false,
        message: 'Exam has ended'
      });
    }

    // Check attempts
    const attempts = await Result.countDocuments({
      examId: exam._id,
      userId: req.user._id
    });

    if (attempts >= exam.attemptsAllowed) {
      return res.status(400).json({
        success: false,
        message: 'Maximum attempts reached'
      });
    }

    // Get questions
    let questions = await Question.find({ examId: exam._id })
      .select('questionText questionType difficulty options marks negativeMarks topic image codeSnippet timeLimit hints order');

    // Shuffle questions if enabled
    if (exam.shuffleQuestions) {
      questions = questions.sort(() => Math.random() - 0.5);
    }

    // Shuffle options for each question if enabled
    if (exam.shuffleOptions) {
      questions = questions.map(q => {
        const options = [...q.options];
        const shuffled = options.sort(() => Math.random() - 0.5);
        return {
          ...q.toObject(),
          options: shuffled
        };
      });
    }

    // Create exam session
    const session = {
      examId: exam._id,
      userId: req.user._id,
      startTime: new Date(),
      questions: questions.map(q => q._id)
    };

    // You might want to store this in Redis or a separate collection
    // For now, we'll just return the questions

    res.json({
      success: true,
      data: {
        exam: {
          id: exam._id,
          title: exam.title,
          duration: exam.duration,
          totalQuestions: exam.totalQuestions,
          totalMarks: exam.totalMarks,
          negativeMarking: exam.negativeMarking,
          negativeMarkingValue: exam.negativeMarkingValue
        },
        questions: questions.map(q => ({
          id: q._id,
          questionText: q.questionText,
          questionType: q.questionType,
          options: q.options,
          marks: q.marks,
          negativeMarks: q.negativeMarks,
          topic: q.topic,
          image: q.image,
          codeSnippet: q.codeSnippet,
          timeLimit: q.timeLimit,
          hints: q.hints,
          order: q.order
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit exam
 * @route   POST /api/exams/:id/submit
 * @access  Private
 */
const submitExam = async (req, res, next) => {
  try {
    const { answers, timeSpent, events } = req.body;
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    // Get all questions with correct answers
    const questions = await Question.find({ 
      examId: exam._id,
      _id: { $in: Object.keys(answers) }
    });

    // Calculate score
    let totalScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    const answerDetails = [];

    for (const question of questions) {
      const userAnswer = answers[question._id];
      let isCorrect = false;
      let marksObtained = 0;

      if (userAnswer && userAnswer.selectedIndices) {
        // Check if answer is correct
        const correctIndices = question.correctAnswers.sort().join(',');
        const userIndices = userAnswer.selectedIndices.sort().join(',');

        isCorrect = correctIndices === userIndices;

        if (isCorrect) {
          marksObtained = question.marks;
          correctCount++;
        } else {
          marksObtained = exam.negativeMarking ? -question.negativeMarks : 0;
          incorrectCount++;
        }

        totalScore += marksObtained;
      } else {
        // Unanswered question
        incorrectCount++;
      }

      answerDetails.push({
        questionId: question._id,
        selectedIndices: userAnswer?.selectedIndices || [],
        selectedValues: userAnswer?.selectedValues || [],
        isCorrect,
        marksObtained,
        timeSpent: userAnswer?.timeSpent || 0
      });
    }

    // Ensure score is not negative
    totalScore = Math.max(0, totalScore);

    // Create result
    const result = await Result.create({
      examId: exam._id,
      userId: req.user._id,
      answers: answerDetails,
      score: totalScore,
      totalMarks: exam.totalMarks,
      percentage: (totalScore / exam.totalMarks) * 100,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      unanswered: exam.totalQuestions - answerDetails.length,
      startedAt: new Date(Date.now() - timeSpent * 1000),
      completedAt: new Date(),
      timeTaken: timeSpent,
      events: events || [],
      tabSwitches: events?.filter(e => e.type === 'tab-switch').length || 0,
      fullscreenExits: events?.filter(e => e.type === 'fullscreen-exit').length || 0
    });

    // Update exam stats
    exam.stats.totalAttempts += 1;
    exam.stats.totalPassed += result.passed ? 1 : 0;
    exam.stats.averageScore = (exam.stats.averageScore * (exam.stats.totalAttempts - 1) + result.percentage) / exam.stats.totalAttempts;
    exam.stats.averageTime = (exam.stats.averageTime * (exam.stats.totalAttempts - 1) + timeSpent) / exam.stats.totalAttempts;
    await exam.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.stats.totalExams += 1;
    user.stats.averageScore = (user.stats.averageScore * (user.stats.totalExams - 1) + result.percentage) / user.stats.totalExams;
    user.stats.bestScore = Math.max(user.stats.bestScore, result.percentage);
    user.stats.totalTime += timeSpent;
    await user.save();

    // Calculate rank
    await result.updateRank();

    res.json({
      success: true,
      message: 'Exam submitted successfully',
      data: {
        resultId: result._id,
        score: result.score,
        totalMarks: result.totalMarks,
        percentage: result.percentage,
        correct: result.correctAnswers,
        incorrect: result.incorrectAnswers,
        unanswered: result.unanswered,
        rank: result.rank,
        passed: result.passed
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exam status
 * @route   GET /api/exams/:id/status
 * @access  Private
 */
const getExamStatus = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found'
      });
    }

    const attempts = await Result.countDocuments({
      examId: exam._id,
      userId: req.user._id
    });

    const lastAttempt = await Result.findOne({
      examId: exam._id,
      userId: req.user._id
    }).sort({ completedAt: -1 });

    res.json({
      success: true,
      data: {
        isAvailable: exam.isActive(),
        isUpcoming: exam.isUpcoming(),
        isCompleted: exam.isCompleted(),
        attemptsLeft: Math.max(0, exam.attemptsAllowed - attempts),
        totalAttempts: attempts,
        lastAttempt: lastAttempt ? {
          score: lastAttempt.score,
          percentage: lastAttempt.percentage,
          passed: lastAttempt.passed,
          completedAt: lastAttempt.completedAt
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get exam categories
 * @route   GET /api/exams/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await Exam.distinct('category');
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get popular exams
 * @route   GET /api/exams/popular
 * @access  Public
 */
const getPopularExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ status: 'active' })
      .sort({ 'stats.totalAttempts': -1 })
      .limit(10)
      .select('title category difficulty totalQuestions duration totalMarks stats');

    res.json({
      success: true,
      data: exams
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log exam event (tab switch, etc.)
 * @route   POST /api/exams/:id/events
 * @access  Private
 */
const logEvent = async (req, res, next) => {
  try {
    const { eventType, details } = req.body;

    // Store event in database or Redis
    console.log(`Exam ${req.params.id}: User ${req.user._id} - ${eventType}`, details);

    res.json({
      success: true
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};