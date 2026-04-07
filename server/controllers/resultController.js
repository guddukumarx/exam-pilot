// server/controllers/resultController.js
const Result = require('../models/Result');
const Exam = require('../models/Exam');
const User = require('../models/User');
const emailService = require('../services/emailService');

/**
 * @desc    Get result by ID
 * @route   GET /api/results/:id
 * @access  Private
 */
const getResult = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('examId', 'title category totalMarks passingMarks')
      .populate('userId', 'name email avatar');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Check if user has access (owner or admin)
    if (result.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this result'
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all results for a student
 * @route   GET /api/results/student
 * @access  Private
 */
const getStudentResults = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sortBy = '-completedAt' } = req.query;

    const results = await Result.find({ userId: req.user._id })
      .populate('examId', 'title category totalMarks difficulty')
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Result.countDocuments({ userId: req.user._id });

    // Calculate statistics
    const stats = await Result.aggregate([
      { $match: { userId: req.user._id } },
      { $group: {
        _id: null,
        totalExams: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' },
        totalTime: { $sum: '$timeTaken' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } }
      }}
    ]);

    res.json({
      success: true,
      data: results,
      stats: stats[0] || {
        totalExams: 0,
        averageScore: 0,
        bestScore: 0,
        totalTime: 0,
        passedCount: 0
      },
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
 * @desc    Get results for a specific exam (Admin)
 * @route   GET /api/results/exam/:examId
 * @access  Private/Admin
 */
const getExamResults = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { page = 1, limit = 10, sortBy = '-score' } = req.query;

    const results = await Result.find({ examId })
      .populate('userId', 'name email avatar')
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Result.countDocuments({ examId });

    // Calculate exam statistics
    const stats = await Result.aggregate([
      { $match: { examId: examId } },
      { $group: {
        _id: null,
        averageScore: { $avg: '$percentage' },
        highestScore: { $max: '$percentage' },
        lowestScore: { $min: '$percentage' },
        totalParticipants: { $sum: 1 },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
        averageTime: { $avg: '$timeTaken' }
      }}
    ]);

    res.json({
      success: true,
      data: results,
      stats: stats[0] || {},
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
 * @desc    Get result summary statistics
 * @route   GET /api/results/:id/summary
 * @access  Private
 */
const getResultSummary = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('examId', 'title totalMarks passingMarks')
      .populate('userId', 'name email');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Check access
    if (result.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Calculate additional metrics
    const summary = {
      examTitle: result.examId.title,
      studentName: result.userId.name,
      studentEmail: result.userId.email,
      score: result.score,
      totalMarks: result.totalMarks,
      percentage: result.percentage,
      passed: result.passed,
      rank: result.rank,
      totalParticipants: result.totalParticipants,
      percentile: result.percentile,
      correctAnswers: result.correctAnswers,
      incorrectAnswers: result.incorrectAnswers,
      unanswered: result.unanswered,
      timeTaken: result.timeTaken,
      completedAt: result.completedAt,
      tabSwitches: result.tabSwitches,
      fullscreenExits: result.fullscreenExits
    };

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get question-wise analysis
 * @route   GET /api/results/:id/questions
 * @access  Private
 */
const getQuestionAnalysis = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate({
        path: 'answers.questionId',
        select: 'questionText questionType options correctAnswers marks difficulty topic explanation'
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Check access
    if (result.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Format question analysis
    const analysis = result.answers.map(answer => ({
      questionId: answer.questionId._id,
      questionText: answer.questionId.questionText,
      questionType: answer.questionId.questionType,
      difficulty: answer.questionId.difficulty,
      topic: answer.questionId.topic,
      options: answer.questionId.options,
      correctAnswer: answer.questionId.correctAnswers,
      userAnswer: answer.selectedIndices,
      userAnswerText: answer.selectedValues,
      isCorrect: answer.isCorrect,
      marksObtained: answer.marksObtained,
      timeSpent: answer.timeSpent,
      explanation: answer.questionId.explanation
    }));

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get performance analytics over time
 * @route   GET /api/results/analytics
 * @access  Private
 */
const getPerformanceAnalytics = async (req, res, next) => {
  try {
    const { timeRange = 'month', subject } = req.query;
    const userId = req.user._id;

    let dateFilter = {};
    const now = new Date();

    // Set date range based on timeRange
    switch (timeRange) {
      case 'week':
        dateFilter = { completedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
        break;
      case 'month':
        dateFilter = { completedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
        break;
      case 'year':
        dateFilter = { completedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
        break;
      default:
        dateFilter = {};
    }

    // Get results
    const results = await Result.find({ 
      userId, 
      ...dateFilter,
      status: 'published'
    }).populate('examId', 'title category difficulty');

    // Filter by subject if specified
    const filteredResults = subject 
      ? results.filter(r => r.examId.category === subject)
      : results;

    // Calculate daily/weekly performance
    const performanceOverTime = filteredResults.reduce((acc, result) => {
      const date = result.completedAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          date,
          exams: 0,
          averageScore: 0,
          totalScore: 0,
          totalTime: 0
        };
      }
      acc[date].exams += 1;
      acc[date].totalScore += result.percentage;
      acc[date].totalTime += result.timeTaken;
      acc[date].averageScore = acc[date].totalScore / acc[date].exams;
      return acc;
    }, {});

    // Topic-wise performance
    const topicPerformance = {};
    for (const result of filteredResults) {
      for (const answer of result.answers) {
        const question = await Question.findById(answer.questionId);
        if (question && question.topic) {
          if (!topicPerformance[question.topic]) {
            topicPerformance[question.topic] = { total: 0, correct: 0 };
          }
          topicPerformance[question.topic].total++;
          if (answer.isCorrect) topicPerformance[question.topic].correct++;
        }
      }
    }

    // Difficulty-wise performance
    const difficultyPerformance = {
      easy: { total: 0, correct: 0 },
      medium: { total: 0, correct: 0 },
      hard: { total: 0, correct: 0 }
    };

    for (const result of filteredResults) {
      for (const answer of result.answers) {
        const question = await Question.findById(answer.questionId);
        if (question && question.difficulty) {
          difficultyPerformance[question.difficulty].total++;
          if (answer.isCorrect) difficultyPerformance[question.difficulty].correct++;
        }
      }
    }

    res.json({
      success: true,
      data: {
        overview: {
          totalExams: filteredResults.length,
          averageScore: filteredResults.reduce((acc, r) => acc + r.percentage, 0) / filteredResults.length || 0,
          totalTime: filteredResults.reduce((acc, r) => acc + r.timeTaken, 0),
          passedCount: filteredResults.filter(r => r.passed).length
        },
        performanceOverTime: Object.values(performanceOverTime),
        topicPerformance: Object.entries(topicPerformance).map(([topic, data]) => ({
          topic,
          total: data.total,
          correct: data.correct,
          accuracy: (data.correct / data.total) * 100 || 0
        })),
        difficultyPerformance: Object.entries(difficultyPerformance).map(([difficulty, data]) => ({
          difficulty,
          total: data.total,
          correct: data.correct,
          accuracy: (data.correct / data.total) * 100 || 0
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Compare result with peers
 * @route   GET /api/results/:id/compare
 * @access  Private
 */
const compareWithPeers = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Get all results for this exam
    const allResults = await Result.find({ 
      examId: result.examId,
      status: 'published'
    }).populate('userId', 'name avatar');

    // Calculate percentiles
    const scores = allResults.map(r => r.percentage).sort((a, b) => a - b);
    const userScore = result.percentage;
    
    const betterThan = scores.filter(s => s < userScore).length;
    const percentile = (betterThan / scores.length) * 100;

    // Get top performers
    const topPerformers = allResults
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5)
      .map(r => ({
        name: r.userId.name,
        avatar: r.userId.avatar,
        score: r.percentage,
        timeTaken: r.timeTaken
      }));

    // Calculate average performance
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const avgTime = allResults.reduce((a, b) => a + b.timeTaken, 0) / allResults.length;

    res.json({
      success: true,
      data: {
        rank: result.rank,
        totalParticipants: allResults.length,
        percentile,
        comparisonToAverage: {
          score: userScore - avgScore,
          time: avgTime - result.timeTaken
        },
        topPerformers,
        distribution: {
          excellent: scores.filter(s => s >= 80).length,
          good: scores.filter(s => s >= 60 && s < 80).length,
          average: scores.filter(s => s >= 40 && s < 60).length,
          poor: scores.filter(s => s < 40).length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get topic-wise performance
 * @route   GET /api/results/:id/topics
 * @access  Private
 */
const getTopicPerformance = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate({
        path: 'answers.questionId',
        select: 'topic'
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Group by topic
    const topicMap = new Map();

    result.answers.forEach(answer => {
      const topic = answer.questionId?.topic || 'Uncategorized';
      
      if (!topicMap.has(topic)) {
        topicMap.set(topic, { total: 0, correct: 0 });
      }
      
      const data = topicMap.get(topic);
      data.total++;
      if (answer.isCorrect) data.correct++;
    });

    const topicPerformance = Array.from(topicMap.entries()).map(([topic, data]) => ({
      topic,
      total: data.total,
      correct: data.correct,
      accuracy: (data.correct / data.total) * 100,
      status: data.correct / data.total >= 0.7 ? 'good' : data.correct / data.total >= 0.4 ? 'average' : 'needs-improvement'
    }));

    res.json({
      success: true,
      data: topicPerformance
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get difficulty-wise performance
 * @route   GET /api/results/:id/difficulty
 * @access  Private
 */
const getDifficultyPerformance = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate({
        path: 'answers.questionId',
        select: 'difficulty'
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    const difficultyMap = {
      easy: { total: 0, correct: 0 },
      medium: { total: 0, correct: 0 },
      hard: { total: 0, correct: 0 }
    };

    result.answers.forEach(answer => {
      const difficulty = answer.questionId?.difficulty || 'medium';
      
      difficultyMap[difficulty].total++;
      if (answer.isCorrect) difficultyMap[difficulty].correct++;
    });

    const difficultyPerformance = Object.entries(difficultyMap).map(([difficulty, data]) => ({
      difficulty,
      total: data.total,
      correct: data.correct,
      accuracy: data.total > 0 ? (data.correct / data.total) * 100 : 0
    }));

    res.json({
      success: true,
      data: difficultyPerformance
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get time analysis
 * @route   GET /api/results/:id/time
 * @access  Private
 */
const getTimeAnalysis = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate({
        path: 'answers.questionId',
        select: 'timeLimit'
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Calculate time metrics
    const questionTimes = result.answers.map(answer => ({
      questionId: answer.questionId._id,
      timeSpent: answer.timeSpent || 0,
      timeLimit: answer.questionId.timeLimit || null,
      isWithinLimit: answer.questionId.timeLimit ? answer.timeSpent <= answer.questionId.timeLimit : true
    }));

    const totalTime = result.timeTaken;
    const averageTimePerQuestion = totalTime / result.answers.length;

    // Find slowest and fastest questions
    const sortedByTime = [...questionTimes].sort((a, b) => b.timeSpent - a.timeSpent);
    const slowestQuestions = sortedByTime.slice(0, 3);
    const fastestQuestions = sortedByTime.slice(-3).reverse();

    res.json({
      success: true,
      data: {
        totalTime,
        averageTimePerQuestion,
        timeSpentPercentage: (totalTime / (result.examId?.duration * 60 || totalTime)) * 100,
        questionTimes,
        slowestQuestions,
        fastestQuestions,
        questionsExceedingLimit: questionTimes.filter(q => !q.isWithinLimit).length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download certificate
 * @route   GET /api/results/:id/certificate
 * @access  Private
 */
const downloadCertificate = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('examId', 'title category totalMarks')
      .populate('userId', 'name email');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    if (!result.passed) {
      return res.status(400).json({
        success: false,
        message: 'Certificate only available for passed exams'
      });
    }

    // Generate PDF certificate (simplified - you'd use a PDF library)
    const certificateData = {
      studentName: result.userId.name,
      examTitle: result.examId.title,
      category: result.examId.category,
      score: result.score,
      totalMarks: result.totalMarks,
      percentage: result.percentage,
      rank: result.rank,
      date: result.completedAt,
      certificateId: `CERT-${result._id.toString().slice(-8).toUpperCase()}`
    };

    res.json({
      success: true,
      data: certificateData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export result as PDF
 * @route   GET /api/results/:id/export/pdf
 * @access  Private
 */
const exportResultPDF = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('examId', 'title description category totalMarks passingMarks')
      .populate('userId', 'name email')
      .populate({
        path: 'answers.questionId',
        select: 'questionText options correctAnswers'
      });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Generate PDF (simplified - you'd use a PDF library)
    const exportData = {
      student: {
        name: result.userId.name,
        email: result.userId.email
      },
      exam: {
        title: result.examId.title,
        description: result.examId.description,
        totalMarks: result.totalMarks,
        passingMarks: result.examId.passingMarks
      },
      result: {
        score: result.score,
        percentage: result.percentage,
        passed: result.passed,
        rank: result.rank,
        completedAt: result.completedAt,
        correctAnswers: result.correctAnswers,
        incorrectAnswers: result.incorrectAnswers,
        unanswered: result.unanswered
      },
      questions: result.answers.map(answer => ({
        question: answer.questionId.questionText,
        userAnswer: answer.selectedValues,
        correctAnswer: answer.questionId.correctAnswers.map(i => answer.questionId.options[i]),
        isCorrect: answer.isCorrect,
        marksObtained: answer.marksObtained
      }))
    };

    res.json({
      success: true,
      data: exportData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get leaderboard for an exam
 * @route   GET /api/results/leaderboard/:examId
 * @access  Public
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const results = await Result.find({ 
      examId, 
      status: 'published',
      passed: true 
    })
      .populate('userId', 'name avatar')
      .sort({ score: -1, timeTaken: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Result.countDocuments({ examId, status: 'published' });

    res.json({
      success: true,
      data: results.map((r, index) => ({
        rank: (page - 1) * limit + index + 1,
        name: r.userId.name,
        avatar: r.userId.avatar,
        score: r.score,
        percentage: r.percentage,
        timeTaken: r.timeTaken,
        completedAt: r.completedAt
      })),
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
 * @desc    Get global leaderboard
 * @route   GET /api/results/leaderboard
 * @access  Public
 */
const getGlobalLeaderboard = async (req, res, next) => {
  try {
    const { timeRange = 'all', category, limit = 100 } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (timeRange === 'week') {
      dateFilter = { completedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
    } else if (timeRange === 'month') {
      dateFilter = { completedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
    } else if (timeRange === 'year') {
      dateFilter = { completedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
    }

    // Aggregate user performance
    const leaderboard = await Result.aggregate([
      { $match: { status: 'published', ...dateFilter } },
      { $group: {
        _id: '$userId',
        examsTaken: { $sum: 1 },
        totalScore: { $sum: '$score' },
        averageScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' },
        totalTime: { $sum: '$timeTaken' },
        lastExam: { $max: '$completedAt' }
      }},
      { $sort: { totalScore: -1, averageScore: -1 } },
      { $limit: parseInt(limit) },
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }},
      { $unwind: '$user' },
      { $project: {
        name: '$user.name',
        avatar: '$user.avatar',
        examsTaken: 1,
        totalScore: 1,
        averageScore: 1,
        bestScore: 1,
        totalTime: 1,
        lastExam: 1
      }}
    ]);

    res.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student's rank in an exam
 * @route   GET /api/results/rank/:examId
 * @access  Private
 */
const getStudentRank = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const result = await Result.findOne({
      examId,
      userId: req.user._id,
      status: 'published'
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    const rank = result.rank;
    const total = result.totalParticipants;

    res.json({
      success: true,
      data: {
        rank,
        total,
        percentile: ((total - rank) / total) * 100,
        score: result.score,
        percentage: result.percentage
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get result statistics for admin dashboard
 * @route   GET /api/results/admin/stats
 * @access  Private/Admin
 */
const getResultStats = async (req, res, next) => {
  try {
    const { timeRange = 'month' } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (timeRange === 'week') {
      dateFilter = { completedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
    } else if (timeRange === 'month') {
      dateFilter = { completedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
    } else if (timeRange === 'year') {
      dateFilter = { completedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
    }

    const stats = await Result.aggregate([
      { $match: { status: 'published', ...dateFilter } },
      { $group: {
        _id: null,
        totalResults: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
        totalTime: { $sum: '$timeTaken' }
      }}
    ]);

    // Daily trends
    const dailyTrends = await Result.aggregate([
      { $match: { status: 'published', ...dateFilter } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        count: { $sum: 1 },
        averageScore: { $avg: '$percentage' }
      }},
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalResults: 0,
          averageScore: 0,
          passedCount: 0,
          totalTime: 0
        },
        dailyTrends
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Publish results for an exam
 * @route   POST /api/results/publish/:examId
 * @access  Private/Admin
 */
const publishResults = async (req, res, next) => {
  try {
    const { examId } = req.params;

    // Update all results for this exam
    const results = await Result.find({ examId, status: 'completed' });

    for (const result of results) {
      result.status = 'published';
      result.publishedAt = new Date();
      result.publishedBy = req.user._id;
      await result.save();

      // Send email notifications
      const user = await User.findById(result.userId);
      const exam = await Exam.findById(examId);
      
      if (user && user.settings?.resultAnnouncements) {
        try {
          await emailService.sendExamResultEmail(user, exam, result);
        } catch (emailError) {
          console.error('Failed to send result email:', emailError);
        }
      }
    }

    res.json({
      success: true,
      message: `${results.length} results published successfully`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a result
 * @route   DELETE /api/results/:id
 * @access  Private/Admin
 */
const deleteResult = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    await result.deleteOne();

    res.json({
      success: true,
      message: 'Result deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};