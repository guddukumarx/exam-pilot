// server/services/leaderboardService.js
const Result = require('../models/Result');
const User = require('../models/User');
const Exam = require('../models/Exam');

class LeaderboardService {
  /**
   * Get global leaderboard
   */
  async getGlobalLeaderboard(timeRange = 'all', category = null, limit = 100) {
    let dateFilter = {};
    const now = new Date();

    if (timeRange === 'week') {
      dateFilter = { completedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
    } else if (timeRange === 'month') {
      dateFilter = { completedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
    } else if (timeRange === 'year') {
      dateFilter = { completedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) } };
    }

    // Match stage
    const matchStage = { status: 'published', ...dateFilter };
    
    // If category is specified, join with exams and filter
    if (category) {
      matchStage['exam.category'] = category;
    }

    const leaderboard = await Result.aggregate([
      { $match: { status: 'published', ...dateFilter } },
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      ...(category ? [{ $match: { 'exam.category': category } }] : []),
      { $group: {
        _id: '$userId',
        examsTaken: { $sum: 1 },
        totalScore: { $sum: '$score' },
        averageScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' },
        totalTime: { $sum: '$timeTaken' },
        lastExam: { $max: '$completedAt' },
        categories: { $addToSet: '$exam.category' }
      }},
      { $sort: { totalScore: -1, averageScore: -1 } },
      { $limit: limit },
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }},
      { $unwind: '$user' },
      { $project: {
        _id: 1,
        name: '$user.name',
        email: '$user.email',
        avatar: '$user.avatar',
        examsTaken: 1,
        totalScore: 1,
        averageScore: 1,
        bestScore: 1,
        totalTime: 1,
        lastExam: 1,
        categories: 1
      }}
    ]);

    return leaderboard;
  }

  /**
   * Get exam-specific leaderboard
   */
  async getExamLeaderboard(examId, page = 1, limit = 20) {
    const results = await Result.find({ 
      examId, 
      status: 'published',
      passed: true 
    })
      .populate('userId', 'name email avatar')
      .sort({ score: -1, timeTaken: 1, completedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Result.countDocuments({ examId, status: 'published' });

    const leaderboard = results.map((result, index) => ({
      rank: (page - 1) * limit + index + 1,
      user: {
        id: result.userId._id,
        name: result.userId.name,
        email: result.userId.email,
        avatar: result.userId.avatar
      },
      score: result.score,
      percentage: result.percentage,
      timeTaken: result.timeTaken,
      completedAt: result.completedAt,
      passed: result.passed
    }));

    return {
      leaderboard,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get user rank
   */
  async getUserRank(userId, examId = null) {
    if (examId) {
      // Rank in specific exam
      const result = await Result.findOne({ examId, userId, status: 'published' });
      if (!result) return null;

      return {
        rank: result.rank,
        total: result.totalParticipants,
        percentile: result.percentile,
        score: result.score,
        percentage: result.percentage
      };
    } else {
      // Global rank
      const allUsers = await Result.aggregate([
        { $match: { status: 'published' } },
        { $group: {
          _id: '$userId',
          totalScore: { $sum: '$score' },
          averageScore: { $avg: '$percentage' }
        }},
        { $sort: { totalScore: -1, averageScore: -1 } }
      ]);

      const userIndex = allUsers.findIndex(u => u._id.toString() === userId.toString());
      
      if (userIndex === -1) return null;

      const userStats = allUsers[userIndex];
      
      return {
        rank: userIndex + 1,
        total: allUsers.length,
        percentile: ((allUsers.length - (userIndex + 1)) / allUsers.length) * 100,
        totalScore: userStats.totalScore,
        averageScore: userStats.averageScore
      };
    }
  }

  /**
   * Get top performers by category
   */
  async getTopByCategory(category, limit = 10) {
    const topPerformers = await Result.aggregate([
      { $lookup: {
        from: 'exams',
        localField: 'examId',
        foreignField: '_id',
        as: 'exam'
      }},
      { $unwind: '$exam' },
      { $match: { 'exam.category': category, status: 'published' } },
      { $group: {
        _id: '$userId',
        examsTaken: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' }
      }},
      { $sort: { averageScore: -1, bestScore: -1 } },
      { $limit: limit },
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
        averageScore: 1,
        bestScore: 1
      }}
    ]);

    return topPerformers;
  }

  /**
   * Get monthly leaderboard
   */
  async getMonthlyLeaderboard(year, month, limit = 100) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const leaderboard = await Result.aggregate([
      { $match: {
        status: 'published',
        completedAt: { $gte: startDate, $lte: endDate }
      }},
      { $group: {
        _id: '$userId',
        examsTaken: { $sum: 1 },
        totalScore: { $sum: '$score' },
        averageScore: { $avg: '$percentage' }
      }},
      { $sort: { totalScore: -1, averageScore: -1 } },
      { $limit: limit },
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
        averageScore: 1
      }}
    ]);

    return leaderboard;
  }

  /**
   * Update all ranks for an exam
   */
  async updateExamRanks(examId) {
    const results = await Result.find({ examId, status: 'published' })
      .sort({ score: -1, timeTaken: 1, completedAt: -1 });

    const total = results.length;

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      result.rank = i + 1;
      result.totalParticipants = total;
      result.percentile = ((total - (i + 1)) / total) * 100;
      await result.save();
    }

    return { updated: results.length };
  }

  /**
   * Get user's position history
   */
  async getUserRankHistory(userId, limit = 30) {
    const results = await Result.find({ userId, status: 'published' })
      .populate('examId', 'title category')
      .sort('-completedAt')
      .limit(limit)
      .select('examId rank totalParticipants percentage completedAt');

    return results.map(r => ({
      examId: r.examId._id,
      examTitle: r.examId.title,
      category: r.examId.category,
      rank: r.rank,
      total: r.totalParticipants,
      percentage: r.percentage,
      date: r.completedAt
    }));
  }
}

module.exports = new LeaderboardService();