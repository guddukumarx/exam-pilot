// server/routes/authRoutes.js
const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const asyncHandler = require("express-async-handler");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  checkEmailAvailability,
  checkUsernameAvailability,
  updateLastActive,
  getActiveSessions,
  terminateSession,
  terminateAllOtherSessions,
  getLoginHistory,
} = require("../controllers/authController");

// Validation rules
const registerValidation = [
  body("name")
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain at least one special character"),
  body("role")
    .optional()
    .isIn(["student", "admin"])
    .withMessage("Invalid role"),
];

const loginValidation = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
];

const resetPasswordValidation = [
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain at least one special character"),
];

const changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password must contain at least one special character"),
];

const updateProfileValidation = [
  body("name")
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("phone")
    .optional()
    .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
    .withMessage("Invalid phone number format"),
  body("bio")
    .optional()
    .isLength({ max: 500 })
    .withMessage("Bio cannot exceed 500 characters"),
  body("website").optional().isURL().withMessage("Invalid website URL"),
  body("social.github").optional().isString(),
  body("social.twitter").optional().isString(),
  body("social.linkedin").optional().isString(),
];

// Public routes
router.post("/register", registerValidation, validate, asyncHandler(register));
router.post("/login", loginValidation, validate, asyncHandler(login));
router.post("/refresh-token", asyncHandler(refreshToken));
router.get("/verify-email/:token", asyncHandler(verifyEmail));
router.post("/resend-verification", asyncHandler(resendVerification));
router.post(
  "/forgot-password",
  forgotPasswordValidation,
  validate,
  asyncHandler(forgotPassword),
);
router.post(
  "/reset-password/:token",
  resetPasswordValidation,
  validate,
  asyncHandler(resetPassword),
);
router.post("/check-email", asyncHandler(checkEmailAvailability));
router.post("/check-username", asyncHandler(checkUsernameAvailability));

// Protected routes
router.use(protect);

router.post("/logout", asyncHandler(logout));
router.post(
  "/change-password",
  changePasswordValidation,
  validate,
  asyncHandler(changePassword),
);
router.get("/profile", asyncHandler(getProfile));
router.put(
  "/profile",
  updateProfileValidation,
  validate,
  asyncHandler(updateProfile),
);
router.post("/last-active", asyncHandler(updateLastActive));
router.get("/sessions", asyncHandler(getActiveSessions));
router.delete("/sessions/:sessionId", asyncHandler(terminateSession));
router.post("/sessions/terminate-all", asyncHandler(terminateAllOtherSessions));
router.get("/login-history", asyncHandler(getLoginHistory));

module.exports = router;
