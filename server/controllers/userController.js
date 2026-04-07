// server/controllers/userController.js
const User = require('../models/User');
const Result = require('../models/Result');

/**
 * @desc    Get all users (Admin)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      role, 
      status, 
      search,
      sortBy = '-createdAt' 
    } = req.query;

    const query = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password -refreshToken -verificationToken -passwordResetToken -passwordResetExpires')
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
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
 * @desc    Get user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshToken -verificationToken -passwordResetToken -passwordResetExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new user (Admin)
 * @route   POST /api/admin/users
 * @access  Private/Admin
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, status } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      status: status || 'active',
      emailVerified: true, // Admin created users are pre-verified
      username: email.split('@')[0] + Math.floor(Math.random() * 1000)
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user
 * @route   PUT /api/admin/users/:id
 * @access  Private/Admin
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields
    const updatableFields = ['name', 'email', 'phone', 'bio', 'location', 'website', 'social', 'role', 'status'];
    
    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete user's results
    await Result.deleteMany({ userId: user._id });

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk delete users
 * @route   POST /api/admin/users/bulk-delete
 * @access  Private/Admin
 */
const bulkDeleteUsers = async (req, res, next) => {
  try {
    const { userIds } = req.body;

    // Delete users' results
    await Result.deleteMany({ userId: { $in: userIds } });

    // Delete users
    await User.deleteMany({ _id: { $in: userIds } });

    res.json({
      success: true,
      message: `${userIds.length} users deleted successfully`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk update user status
 * @route   POST /api/admin/users/bulk-status
 * @access  Private/Admin
 */
const bulkUpdateStatus = async (req, res, next) => {
  try {
    const { userIds, status } = req.body;

    await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { status } }
    );

    res.json({
      success: true,
      message: `${userIds.length} users updated successfully`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk update user role
 * @route   POST /api/admin/users/bulk-role
 * @access  Private/Admin
 */
const bulkUpdateRole = async (req, res, next) => {
  try {
    const { userIds, role } = req.body;

    await User.updateMany(
      { _id: { $in: userIds } },
      { $set: { role } }
    );

    res.json({
      success: true,
      message: `${userIds.length} users updated successfully`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user status
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private/Admin
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.status = status;
    await user.save();

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      data: { status: user.status }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user role
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: { role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset user password (Admin)
 * @route   POST /api/admin/users/:id/reset-password
 * @access  Private/Admin
 */
const resetUserPassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8) + 
                        Math.random().toString(36).toUpperCase().slice(-2) + 
                        '!1';

    user.password = tempPassword;
    await user.save();

    // In production, send email with temporary password
    res.json({
      success: true,
      message: 'Password reset successfully',
      data: { temporaryPassword: tempPassword } // Remove in production
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user statistics
 * @route   GET /api/admin/users/stats
 * @access  Private/Admin
 */
const getUserStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const inactiveUsers = await User.countDocuments({ status: 'inactive' });
    const suspendedUsers = await User.countDocuments({ status: 'suspended' });
    
    const students = await User.countDocuments({ role: 'student' });
    const admins = await User.countDocuments({ role: 'admin' });

    // Recent registrations
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const recentRegistrations = await User.countDocuments({
      createdAt: { $gte: lastWeek }
    });

    res.json({
      success: true,
      data: {
        total: totalUsers,
        active: activeUsers,
        inactive: inactiveUsers,
        suspended: suspendedUsers,
        students,
        admins,
        recentRegistrations
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export users
 * @route   GET /api/admin/users/export
 * @access  Private/Admin
 */
const exportUsers = async (req, res, next) => {
  try {
    const { format = 'csv', role, status } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;

    const users = await User.find(query)
      .select('name email username role status createdAt lastLogin loginCount');

    if (format === 'csv') {
      let csv = 'Name,Email,Username,Role,Status,Created At,Last Login,Login Count\n';
      
      users.forEach(user => {
        csv += `${user.name},${user.email},${user.username},${user.role},${user.status},${user.createdAt},${user.lastLogin || ''},${user.loginCount}\n`;
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=users.csv');
      res.send(csv);
    } else {
      res.json({
        success: true,
        data: users
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search users
 * @route   GET /api/admin/users/search
 * @access  Private/Admin
 */
const searchUsers = async (req, res, next) => {
  try {
    const { query, limit = 10 } = req.query;

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { username: { $regex: query, $options: 'i' } }
      ]
    })
      .select('name email username avatar role status')
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user activity log
 * @route   GET /api/admin/users/:id/activity
 * @access  Private/Admin
 */
const getUserActivity = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    // Get user's results
    const results = await Result.find({ userId: req.params.id })
      .populate('examId', 'title category')
      .sort('-completedAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Result.countDocuments({ userId: req.params.id });

    const activity = results.map(result => ({
      type: 'exam_completed',
      exam: result.examId?.title,
      category: result.examId?.category,
      score: result.score,
      percentage: result.percentage,
      passed: result.passed,
      timestamp: result.completedAt
    }));

    res.json({
      success: true,
      data: activity,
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
 * @desc    Get user exam history
 * @route   GET /api/admin/users/:id/exams
 * @access  Private/Admin
 */
const getUserExams = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const results = await Result.find({ userId: req.params.id })
      .populate('examId', 'title category difficulty totalMarks duration')
      .sort('-completedAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Result.countDocuments({ userId: req.params.id });

    res.json({
      success: true,
      data: results,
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

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  bulkDeleteUsers,
  bulkUpdateStatus,
  bulkUpdateRole,
  updateUserStatus,
  updateUserRole,
  resetUserPassword,
  getUserStats,
  exportUsers,
  searchUsers,
  getUserActivity,
  getUserExams
};