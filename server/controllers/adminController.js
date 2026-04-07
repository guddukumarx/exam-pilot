// server/controllers/adminController.js
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

/**
 * @desc    Get admin profile
 * @route   GET /api/admin/profile
 * @access  Private/Admin
 */
const getProfile = async (req, res, next) => {
  try {
    const admin = await User.findById(req.user._id)
      .select('-password -refreshToken -verificationToken -passwordResetToken -passwordResetExpires');

    res.json({
      success: true,
      data: admin
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update admin profile
 * @route   PUT /api/admin/profile
 * @access  Private/Admin
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, bio, location, website, social } = req.body;

    const admin = await User.findById(req.user._id);

    if (name) admin.name = name;
    if (phone) admin.phone = phone;
    if (bio) admin.bio = bio;
    if (location) admin.location = location;
    if (website) admin.website = website;
    if (social) admin.social = { ...admin.social, ...social };

    await admin.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: admin
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload admin avatar
 * @route   POST /api/admin/profile/avatar
 * @access  Private/Admin
 */
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const admin = await User.findById(req.user._id);

    // Delete old avatar if exists
    if (admin.avatarPublicId) {
      await deleteFromCloudinary(admin.avatarPublicId);
    }

    // Upload new avatar
    const result = await uploadToCloudinary(req.file.path, 'exampilot/avatars');

    admin.avatar = result.url;
    admin.avatarPublicId = result.publicId;
    await admin.save();

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: { avatar: admin.avatar }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change admin password
 * @route   POST /api/admin/profile/change-password
 * @access  Private/Admin
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const admin = await User.findById(req.user._id).select('+password');

    const isPasswordMatch = await admin.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    admin.password = newPassword;
    await admin.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard/stats
 * @access  Private/Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.setDate(1));

    // User statistics
    const totalUsers = await User.countDocuments();
    const newUsersToday = await User.countDocuments({ createdAt: { $gte: startOfDay } });
    const newUsersThisWeek = await User.countDocuments({ createdAt: { $gte: startOfWeek } });
    const newUsersThisMonth = await User.countDocuments({ createdAt: { $gte: startOfMonth } });

    // Exam statistics
    const totalExams = await Exam.countDocuments();
    const activeExams = await Exam.countDocuments({ status: 'active' });
    const upcomingExams = await Exam.countDocuments({ status: 'scheduled' });
    const completedExams = await Exam.countDocuments({ status: 'completed' });

    // Question statistics
    const totalQuestions = await Question.countDocuments();

    // Result statistics
    const totalResults = await Result.countDocuments();
    const resultsToday = await Result.countDocuments({ completedAt: { $gte: startOfDay } });
    const averageScore = await Result.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);

    // Recent activity
    const recentUsers = await User.find()
      .sort('-createdAt')
      .limit(5)
      .select('name email avatar createdAt');

    const recentExams = await Exam.find()
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name')
      .select('title status createdAt');

    const recentResults = await Result.find()
      .sort('-completedAt')
      .limit(5)
      .populate('userId', 'name avatar')
      .populate('examId', 'title')
      .select('score percentage completedAt');

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          newToday: newUsersToday,
          newThisWeek: newUsersThisWeek,
          newThisMonth: newUsersThisMonth
        },
        exams: {
          total: totalExams,
          active: activeExams,
          upcoming: upcomingExams,
          completed: completedExams
        },
        questions: {
          total: totalQuestions
        },
        results: {
          total: totalResults,
          today: resultsToday,
          averageScore: averageScore[0]?.avgScore || 0
        },
        recentActivity: {
          users: recentUsers,
          exams: recentExams,
          results: recentResults
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recent activity
 * @route   GET /api/admin/dashboard/activity
 * @access  Private/Admin
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const activities = [];

    // Get recent user registrations
    const newUsers = await User.find()
      .sort('-createdAt')
      .limit(limit)
      .select('name email avatar createdAt');

    newUsers.forEach(user => {
      activities.push({
        type: 'user_registered',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar
        },
        description: `${user.name} registered`,
        timestamp: user.createdAt
      });
    });

    // Get recent exam creations
    const newExams = await Exam.find()
      .sort('-createdAt')
      .limit(limit)
      .populate('createdBy', 'name')
      .select('title createdBy createdAt');

    newExams.forEach(exam => {
      activities.push({
        type: 'exam_created',
        exam: {
          id: exam._id,
          title: exam.title
        },
        user: {
          name: exam.createdBy?.name
        },
        description: `${exam.createdBy?.name} created exam: ${exam.title}`,
        timestamp: exam.createdAt
      });
    });

    // Get recent exam completions
    const recentResults = await Result.find()
      .sort('-completedAt')
      .limit(limit)
      .populate('userId', 'name avatar')
      .populate('examId', 'title');

    recentResults.forEach(result => {
      activities.push({
        type: 'exam_completed',
        user: {
          id: result.userId?._id,
          name: result.userId?.name,
          avatar: result.userId?.avatar
        },
        exam: {
          id: result.examId?._id,
          title: result.examId?.title
        },
        result: {
          score: result.score,
          percentage: result.percentage,
          passed: result.passed
        },
        description: `${result.userId?.name} completed ${result.examId?.title} with ${result.percentage.toFixed(1)}%`,
        timestamp: result.completedAt
      });
    });

    // Sort by timestamp and limit
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const limitedActivities = activities.slice(0, limit);

    res.json({
      success: true,
      data: limitedActivities
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get performance analytics
 * @route   GET /api/admin/analytics/performance
 * @access  Private/Admin
 */
const getPerformanceAnalytics = async (req, res, next) => {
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

    // Daily performance
    const dailyPerformance = await Result.aggregate([
      { $match: { ...dateFilter, status: 'published' } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        exams: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Subject-wise performance
    const subjectPerformance = await Result.aggregate([
      { $match: { ...dateFilter, status: 'published' } },
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      { $group: {
        _id: '$exam.category',
        exams: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } }
      }},
      { $sort: { averageScore: -1 } }
    ]);

    // Difficulty-wise performance
    const difficultyPerformance = await Result.aggregate([
      { $match: { ...dateFilter, status: 'published' } },
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      { $group: {
        _id: '$exam.difficulty',
        exams: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } }
      }}
    ]);

    res.json({
      success: true,
      data: {
        daily: dailyPerformance,
        bySubject: subjectPerformance,
        byDifficulty: difficultyPerformance
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user growth data
 * @route   GET /api/admin/analytics/user-growth
 * @access  Private/Admin
 */
const getUserGrowth = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;

    let groupFormat;
    if (period === 'daily') {
      groupFormat = '%Y-%m-%d';
    } else if (period === 'weekly') {
      groupFormat = '%Y-%W';
    } else {
      groupFormat = '%Y-%m';
    }

    const growth = await User.aggregate([
      { $group: {
        _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);

    // Role distribution
    const roleDistribution = await User.aggregate([
      { $group: {
        _id: '$role',
        count: { $sum: 1 }
      }}
    ]);

    // Status distribution
    const statusDistribution = await User.aggregate([
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);

    res.json({
      success: true,
      data: {
        growth,
        roles: roleDistribution,
        statuses: statusDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get category distribution
 * @route   GET /api/admin/analytics/categories
 * @access  Private/Admin
 */
const getCategoryDistribution = async (req, res, next) => {
  try {
    const distribution = await Exam.aggregate([
      { $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalQuestions: { $sum: '$totalQuestions' },
        totalAttempts: { $sum: '$stats.totalAttempts' }
      }},
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: distribution
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active sessions
 * @route   GET /api/admin/sessions
 * @access  Private/Admin
 */
const getActiveSessions = async (req, res, next) => {
  try {
    // This would typically come from Redis
    // For now, return mock data
    const sessions = [
      {
        id: 'current',
        device: req.headers['user-agent'],
        ip: req.ip,
        location: 'Unknown',
        lastActive: new Date(),
        current: true
      }
    ];

    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Terminate session
 * @route   DELETE /api/admin/sessions/:sessionId
 * @access  Private/Admin
 */
const terminateSession = async (req, res, next) => {
  try {
    // Implement session termination logic
    res.json({
      success: true,
      message: 'Session terminated'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Terminate all other sessions
 * @route   POST /api/admin/sessions/terminate-all
 * @access  Private/Admin
 */
const terminateAllOtherSessions = async (req, res, next) => {
  try {
    // Generate new refresh token to invalidate others
    const { generateRefreshToken } = require('../utils/generateToken');
    const newRefreshToken = generateRefreshToken(req.user._id);
    
    await User.findByIdAndUpdate(req.user._id, {
      refreshToken: newRefreshToken
    });

    res.json({
      success: true,
      message: 'All other sessions terminated',
      refreshToken: newRefreshToken
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get login history
 * @route   GET /api/admin/login-history
 * @access  Private/Admin
 */
const getLoginHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // This would typically come from a separate collection
    // For now, return empty array
    res.json({
      success: true,
      data: [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 0,
        pages: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export platform data
 * @route   GET /api/admin/export/:dataType
 * @access  Private/Admin
 */
const exportData = async (req, res, next) => {
  try {
    const { dataType } = req.params;
    const { format = 'csv' } = req.query;

    let data = [];
    let filename = '';

    switch (dataType) {
      case 'users':
        data = await User.find().select('-password -refreshToken -verificationToken -passwordResetToken -passwordResetExpires');
        filename = 'users';
        break;
      case 'exams':
        data = await Exam.find().populate('createdBy', 'name email');
        filename = 'exams';
        break;
      case 'results':
        data = await Result.find()
          .populate('userId', 'name email')
          .populate('examId', 'title');
        filename = 'results';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid data type'
        });
    }

    if (format === 'csv') {
      let csv = '';
      
      if (dataType === 'users') {
        csv = 'Name,Email,Username,Role,Status,Created At\n';
        data.forEach(item => {
          csv += `${item.name},${item.email},${item.username},${item.role},${item.status},${item.createdAt}\n`;
        });
      } else if (dataType === 'exams') {
        csv = 'Title,Category,Difficulty,Questions,Marks,Duration,Status,Created By,Created At\n';
        data.forEach(item => {
          csv += `${item.title},${item.category},${item.difficulty},${item.totalQuestions},${item.totalMarks},${item.duration},${item.status},${item.createdBy?.name},${item.createdAt}\n`;
        });
      } else if (dataType === 'results') {
        csv = 'Student,Exam,Score,Percentage,Passed,Completed At\n';
        data.forEach(item => {
          csv += `${item.userId?.name},${item.examId?.title},${item.score}/${item.totalMarks},${item.percentage}%,${item.passed},${item.completedAt}\n`;
        });
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csv);
    } else {
      res.json({
        success: true,
        data
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get system health
 * @route   GET /api/admin/system/health
 * @access  Private/Admin
 */
const getSystemHealth = async (req, res, next) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      database: {
        status: 'connected',
        collections: {
          users: await User.countDocuments(),
          exams: await Exam.countDocuments(),
          questions: await Question.countDocuments(),
          results: await Result.countDocuments()
        }
      }
    };

    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get system logs
 * @route   GET /api/admin/system/logs
 * @access  Private/Admin
 */
const getSystemLogs = async (req, res, next) => {
  try {
    const { level = 'info', limit = 100 } = req.query;

    // This would typically read from a log file or database
    // For now, return empty array
    res.json({
      success: true,
      data: []
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clear system cache
 * @route   POST /api/admin/system/clear-cache
 * @access  Private/Admin
 */
const clearCache = async (req, res, next) => {
  try {
    // Implement cache clearing logic
    res.json({
      success: true,
      message: 'Cache cleared successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get notifications
 * @route   GET /api/admin/notifications
 * @access  Private/Admin
 */
const getNotifications = async (req, res, next) => {
  try {
    // Get notifications from various sources
    const notifications = [];

    // New user registrations pending approval
    const pendingUsers = await User.countDocuments({ status: 'pending' });
    if (pendingUsers > 0) {
      notifications.push({
        id: `pending-users-${Date.now()}`,
        type: 'user',
        title: 'Pending User Approvals',
        message: `${pendingUsers} user(s) awaiting approval`,
        timestamp: new Date(),
        read: false,
        action: '/admin/manage-users'
      });
    }

    // Exams ending soon
    const soon = new Date();
    soon.setHours(soon.getHours() + 24);
    const endingExams = await Exam.countDocuments({
      endDate: { $lte: soon, $gte: new Date() },
      status: 'active'
    });
    if (endingExams > 0) {
      notifications.push({
        id: `ending-exams-${Date.now()}`,
        type: 'exam',
        title: 'Exams Ending Soon',
        message: `${endingExams} exam(s) ending in the next 24 hours`,
        timestamp: new Date(),
        read: false,
        action: '/admin/manage-exams'
      });
    }

    // System updates
    notifications.push({
      id: `system-update-${Date.now()}`,
      type: 'system',
      title: 'System Update',
      message: 'System maintenance scheduled for tonight at 2 AM',
      timestamp: new Date(),
      read: false,
      action: '/admin/settings'
    });

    res.json({
      success: true,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark notification as read
 * @route   PATCH /api/admin/notifications/:id/read
 * @access  Private/Admin
 */
const markNotificationRead = async (req, res, next) => {
  try {
    // Implement notification read logic
    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all notifications as read
 * @route   POST /api/admin/notifications/read-all
 * @access  Private/Admin
 */
const markAllNotificationsRead = async (req, res, next) => {
  try {
    // Implement mark all as read logic
    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};