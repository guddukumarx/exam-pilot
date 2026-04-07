// server/middleware/roleMiddleware.js

// Check if user has required role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authorized to access this route'
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    
    next();
  };
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      status: 'error',
      message: 'Not authorized to access this route'
    });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Admin access required'
    });
  }
  
  next();
};

// Check if user is student
const isStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      status: 'error',
      message: 'Not authorized to access this route'
    });
  }
  
  if (req.user.role !== 'student') {
    return res.status(403).json({
      status: 'error',
      message: 'Student access required'
    });
  }
  
  next();
};

// Check if user owns the resource or is admin
const isOwnerOrAdmin = (resourceField = 'userId') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Not authorized to access this route'
        });
      }
      
      // Admin can access any resource
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Check if user owns the resource
      const resourceId = req.params.id;
      const Model = req.model; // Set by previous middleware
      
      if (!Model) {
        return res.status(500).json({
          status: 'error',
          message: 'Model not specified for ownership check'
        });
      }
      
      const resource = await Model.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({
          status: 'error',
          message: 'Resource not found'
        });
      }
      
      if (resource[resourceField]?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this resource'
        });
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  authorize,
  isAdmin,
  isStudent,
  isOwnerOrAdmin
};