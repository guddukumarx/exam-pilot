// server/services/analyticsService.js
const Result = require('../models/Result');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');

class AnalyticsService {
  /**
   * Get platform overview statistics
   */
  async getPlatformOverview(timeRange = 'month') {
    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date(0); // All time
    }

    const [
      totalUsers,
      newUsers,
      totalExams,
      newExams,
      totalResults,
      newResults,
      averageScore,
      passRate
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      Exam.countDocuments(),
      Exam.countDocuments({ createdAt: { $gte: startDate } }),
      Result.countDocuments({ status: 'published' }),
      Result.countDocuments({ completedAt: { $gte: startDate }, status: 'published' }),
      Result.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: null, avg: { $avg: '$percentage' } } }
      ]),
      Result.aggregate([
        { $match: { status: 'published' } },
        { $group: { 
          _id: null, 
          passRate: { $avg: { $cond: ['$passed', 100, 0] } }
        }}
      ])
    ]);

    return {
      users: {
        total: totalUsers,
        new: newUsers
      },
      exams: {
        total: totalExams,
        new: newExams
      },
      results: {
        total: totalResults,
        new: newResults,
        averageScore: averageScore[0]?.avg || 0,
        passRate: passRate[0]?.passRate || 0
      }
    };
  }

  /**
   * Get user growth analytics
   */
  async getUserGrowth(period = 'daily', limit = 30) {
    let groupFormat;
    
    if (period === 'daily') {
      groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    } else if (period === 'weekly') {
      groupFormat = { $dateToString: { format: '%Y-W%V', date: '$createdAt' } };
    } else {
      groupFormat = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
    }

    const growth = await User.aggregate([
      { $group: {
        _id: groupFormat,
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } },
      { $limit: limit }
    ]);

    // Role distribution
    const roles = await User.aggregate([
      { $group: {
        _id: '$role',
        count: { $sum: 1 }
      }}
    ]);

    // Status distribution
    const statuses = await User.aggregate([
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);

    return {
      growth,
      distribution: {
        roles,
        statuses
      }
    };
  }

  /**
   * Get exam performance analytics
   */
  async getExamPerformance(timeRange = 'month') {
    const now = new Date();
    let startDate = new Date();

    if (timeRange === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (timeRange === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (timeRange === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }

    // Daily performance
    const daily = await Result.aggregate([
      { $match: { completedAt: { $gte: startDate }, status: 'published' } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        exams: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passed: { $sum: { $cond: ['$passed', 1, 0] } }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Category performance
    const byCategory = await Result.aggregate([
      { $match: { completedAt: { $gte: startDate }, status: 'published' } },
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      { $group: {
        _id: '$exam.category',
        attempts: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        passed: { $sum: { $cond: ['$passed', 1, 0] } }
      }},
      { $sort: { attempts: -1 } }
    ]);

    // Difficulty performance
    const byDifficulty = await Result.aggregate([
      { $match: { completedAt: { $gte: startDate }, status: 'published' } },
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      { $group: {
        _id: '$exam.difficulty',
        attempts: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        averageTime: { $avg: '$timeTaken' }
      }}
    ]);

    return {
      daily,
      byCategory,
      byDifficulty
    };
  }

  /**
   * Get question analytics
   */
  async getQuestionAnalytics() {
    const totalQuestions = await Question.countDocuments();

    // Questions by difficulty
    const byDifficulty = await Question.aggregate([
      { $group: {
        _id: '$difficulty',
        count: { $sum: 1 }
      }}
    ]);

    // Questions by topic
    const byTopic = await Question.aggregate([
      { $group: {
        _id: '$topic',
        count: { $sum: 1 }
      }},
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    // Questions by type
    const byType = await Question.aggregate([
      { $group: {
        _id: '$questionType',
        count: { $sum: 1 }
      }}
    ]);

    return {
      total: totalQuestions,
      byDifficulty,
      byTopic,
      byType
    };
  }

  /**
   * Get user engagement metrics
   */
  async getUserEngagement() {
    const now = new Date();
    const lastWeek = new Date(now.setDate(now.getDate() - 7));
    const lastMonth = new Date(now.setMonth(now.getMonth() - 1));

    const [
      weeklyActive,
      monthlyActive,
      averageSessions,
      retentionRate
    ] = await Promise.all([
      // Weekly active users
      Result.distinct('userId', { completedAt: { $gte: lastWeek } }).then(users => users.length),
      
      // Monthly active users
      Result.distinct('userId', { completedAt: { $gte: lastMonth } }).then(users => users.length),
      
      // Average sessions per user
      Result.aggregate([
        { $group: { _id: '$userId', count: { $sum: 1 } } },
        { $group: { _id: null, avg: { $avg: '$count' } } }
      ]).then(result => result[0]?.avg || 0),
      
      // Retention rate (users who came back)
      (async () => {
        const users = await Result.aggregate([
          { $group: {
            _id: '$userId',
            firstExam: { $min: '$completedAt' },
            lastExam: { $max: '$completedAt' }
          }},
          { $project: {
            returned: {
              $gt: [
                { $dateDiff: { startDate: '$firstExam', endDate: '$lastExam', unit: 'day' } },
                1
              ]
            }
          }}
        ]);
        
        const returned = users.filter(u => u.returned).length;
        return users.length > 0 ? (returned / users.length) * 100 : 0;
      })()
    ]);

    return {
      weeklyActive,
      monthlyActive,
      averageSessions,
      retentionRate
    };
  }

  /**
   * Get performance trends
   */
  async getPerformanceTrends(metric = 'score', period = 'month') {
    let groupFormat;
    let valueField;

    if (metric === 'score') {
      valueField = '$percentage';
    } else if (metric === 'time') {
      valueField = '$timeTaken';
    } else {
      valueField = '$score';
    }

    if (period === 'day') {
      groupFormat = { $dateToString: { format: '%H:00', date: '$completedAt' } };
    } else if (period === 'week') {
      groupFormat = { $dateToString: { format: '%A', date: '$completedAt' } };
    } else if (period === 'month') {
      groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } };
    } else {
      groupFormat = { $dateToString: { format: '%Y-%m', date: '$completedAt' } };
    }

    const trends = await Result.aggregate([
      { $match: { status: 'published' } },
      { $group: {
        _id: groupFormat,
        value: { $avg: valueField },
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);

    return trends;
  }

  /**
   * Export analytics data
   */
  async exportAnalytics(timeRange = 'month', format = 'csv') {
    const overview = await this.getPlatformOverview(timeRange);
    const examPerformance = await this.getExamPerformance(timeRange);
    const userGrowth = await this.getUserGrowth('daily', 30);
    const engagement = await this.getUserEngagement();

    const data = {
      overview,
      examPerformance,
      userGrowth,
      engagement,
      generatedAt: new Date().toISOString()
    };

    if (format === 'csv') {
      // Convert to CSV format
      let csv = 'Metric,Value\n';
      
      // Flatten overview
      Object.entries(overview).forEach(([key, value]) => {
        if (typeof value === 'object') {
          Object.entries(value).forEach(([subKey, subValue]) => {
            csv += `${key}_${subKey},${subValue}\n`;
          });
        } else {
          csv += `${key},${value}\n`;
        }
      });

      return csv;
    }

    return data;
  }
}

module.exports = new AnalyticsService();