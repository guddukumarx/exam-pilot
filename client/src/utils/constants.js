// client/src/utils/constants.js

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// User Roles
export const USER_ROLES = {
  STUDENT: "student",
  ADMIN: "admin",
};

// Exam Status
export const EXAM_STATUS = {
  DRAFT: "draft",
  SCHEDULED: "scheduled",
  ACTIVE: "active",
  COMPLETED: "completed",
  ARCHIVED: "archived",
};

// Question Types
export const QUESTION_TYPES = {
  SINGLE: "single",
  MULTIPLE: "multiple",
  TRUE_FALSE: "truefalse",
};

// Difficulty Levels
export const DIFFICULTY_LEVELS = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
};

// Account Status
export const ACCOUNT_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
  PENDING: "pending",
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  LIMIT_OPTIONS: [10, 20, 50, 100],
};

// Time Constants (in seconds)
export const TIME = {
  MINUTE: 60,
  HOUR: 3600,
  DAY: 86400,
  WEEK: 604800,
  MONTH: 2592000,
};

// Timer Thresholds (in seconds)
export const TIMER_THRESHOLDS = {
  WARNING: 300, // 5 minutes
  CRITICAL: 60, // 1 minute
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: "token",
  REFRESH_TOKEN: "refreshToken",
  USER: "user",
  THEME: "theme",
  LANGUAGE: "language",
};

// Route Paths
export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  UNAUTHORIZED: "/unauthorized",

  STUDENT: {
    DASHBOARD: "/student/dashboard",
    EXAMS: "/student/exams",
    EXAM_DETAILS: "/student/exam-details",
    START_EXAM: "/student/exam",
    RESULTS: "/student/results",
    RESULT_DETAIL: "/student/result",
    LEADERBOARD: "/student/leaderboard",
    PROFILE: "/student/profile",
    SETTINGS: "/student/settings",
  },

  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    CREATE_EXAM: "/admin/create-exam",
    MANAGE_EXAMS: "/admin/manage-exams",
    EDIT_EXAM: "/admin/edit-exam",
    ADD_QUESTION: "/admin/add-question",
    MANAGE_QUESTIONS: "/admin/exam",
    MANAGE_USERS: "/admin/manage-users",
    USER_DETAILS: "/admin/user",
    EDIT_USER: "/admin/edit-user",
    ANALYTICS: "/admin/analytics",
    RESULTS: "/admin/results",
    PROFILE: "/admin/profile",
    SETTINGS: "/admin/settings",
  },
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: "Network error. Please check your internet connection.",
  SERVER: "Server error. Please try again later.",
  UNAUTHORIZED: "You are not authorized to perform this action.",
  FORBIDDEN: "You do not have permission to access this resource.",
  NOT_FOUND: "The requested resource was not found.",
  VALIDATION: "Please check your input and try again.",
  SESSION_EXPIRED: "Your session has expired. Please login again.",
  LOGIN_FAILED: "Invalid email or password.",
  REGISTRATION_FAILED: "Registration failed. Please try again.",
  PASSWORD_MISMATCH: "Passwords do not match.",
  EMAIL_EXISTS: "Email already registered.",
  USERNAME_EXISTS: "Username already taken.",
  WEAK_PASSWORD: "Password does not meet security requirements.",
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN: "Login successful!",
  REGISTER: "Registration successful!",
  LOGOUT: "Logout successful!",
  PROFILE_UPDATE: "Profile updated successfully!",
  PASSWORD_CHANGE: "Password changed successfully!",
  EXAM_CREATED: "Exam created successfully!",
  EXAM_UPDATED: "Exam updated successfully!",
  EXAM_DELETED: "Exam deleted successfully!",
  QUESTION_ADDED: "Question added successfully!",
  QUESTION_UPDATED: "Question updated successfully!",
  QUESTION_DELETED: "Question deleted successfully!",
  EXAM_SUBMITTED: "Exam submitted successfully!",
  PASSWORD_RESET_EMAIL: "Password reset link sent to your email!",
  PASSWORD_RESET: "Password reset successful!",
  EMAIL_VERIFIED: "Email verified successfully!",
  SETTINGS_SAVED: "Settings saved successfully!",
};

// Validation Rules
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  EMAIL_MAX_LENGTH: 100,
  BIO_MAX_LENGTH: 500,
  QUESTION_MIN_LENGTH: 10,
  QUESTION_MAX_LENGTH: 1000,
  OPTION_MAX_LENGTH: 200,
  EXAM_TITLE_MIN_LENGTH: 5,
  EXAM_TITLE_MAX_LENGTH: 100,
  EXAM_DESC_MIN_LENGTH: 20,
  EXAM_DESC_MAX_LENGTH: 1000,
};

// Theme Options
export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: "MMM dd, yyyy",
  DISPLAY_WITH_TIME: "MMM dd, yyyy HH:mm",
  ISO: "yyyy-MM-dd",
  ISO_WITH_TIME: "yyyy-MM-ddTHH:mm",
  TIME: "HH:mm",
  SHORT: "MM/dd/yyyy",
  API: "yyyy-MM-dd",
};

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: "#6366f1",
  SECONDARY: "#8b5cf6",
  SUCCESS: "#22c55e",
  WARNING: "#f59e0b",
  ERROR: "#ef4444",
  INFO: "#3b82f6",
  PURPLE: "#a855f7",
  PINK: "#ec4899",
  GRAY: "#6b7280",
  CHART: ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#10b981"],
};

// Notification Types
export const NOTIFICATION_TYPES = {
  EXAM: "exam",
  RESULT: "result",
  ANNOUNCEMENT: "announcement",
  ACHIEVEMENT: "achievement",
  SYSTEM: "system",
  ALERT: "alert",
};

// Activity Types
export const ACTIVITY_TYPES = {
  EXAM_STARTED: "exam_started",
  EXAM_COMPLETED: "exam_completed",
  QUESTION_ANSWERED: "question_answered",
  ACHIEVEMENT_EARNED: "achievement_earned",
  PROFILE_UPDATED: "profile_updated",
  PASSWORD_CHANGED: "password_changed",
};

// Sort Options
export const SORT_OPTIONS = {
  NEWEST: "newest",
  OLDEST: "oldest",
  NAME_ASC: "name-asc",
  NAME_DESC: "name-desc",
  MARKS_HIGH: "marks-high",
  MARKS_LOW: "marks-low",
  DURATION_LONG: "duration-long",
  DURATION_SHORT: "duration-short",
  QUESTIONS_HIGH: "questions-high",
  QUESTIONS_LOW: "questions-low",
  SCORE_HIGH: "score-high",
  SCORE_LOW: "score-low",
  EXAMS_HIGH: "exams-high",
  EXAMS_LOW: "exams-low",
};

// Filter Options
export const FILTER_OPTIONS = {
  CATEGORIES: [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "History",
    "Geography",
    "Literature",
    "English",
    "General Knowledge",
  ],
  DIFFICULTIES: ["Easy", "Medium", "Hard"],
  STATUSES: ["draft", "scheduled", "active", "completed", "archived"],
};

// Exam Statistics
export const EXAM_STATS = {
  TOTAL_EXAMS: 0,
  TOTAL_QUESTIONS: 0,
  TOTAL_STUDENTS: 0,
  EXAMS_COMPLETED: 0,
  AVERAGE_SCORE: 0,
  PASSING_RATE: 0,
};

// Default Values
export const DEFAULTS = {
  EXAM_DURATION: 60,
  EXAM_QUESTIONS: 25,
  EXAM_MARKS: 100,
  PASSING_PERCENTAGE: 40,
  NEGATIVE_MARKING: 0,
  ATTEMPTS_ALLOWED: 1,
  PAGE_SIZE: 10,
  NOTIFICATION_LIMIT: 5,
  RECENT_ACTIVITY_LIMIT: 10,
};

// File Upload Limits
export const FILE_LIMITS = {
  AVATAR_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  EXAM_BANNER_MAX_SIZE: 2 * 1024 * 1024, // 2MB
  QUESTION_IMAGE_MAX_SIZE: 2 * 1024 * 1024, // 2MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  ALLOWED_DOC_TYPES: [".csv", ".json", ".pdf"],
};

// Animation Durations
export const ANIMATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  PAGE_TRANSITION: 300,
  MODAL_TRANSITION: 200,
  TOAST_DURATION: 3000,
};

// Breakpoints (in pixels)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  "2XL": 1536,
};

// Social Media Links
export const SOCIAL_LINKS = {
  GITHUB: "https://github.com/exampilot",
  LINKEDIN: "https://linkedin.com/company/exampilot",
  TWITTER: "https://twitter.com/exampilot",
  INSTAGRAM: "https://instagram.com/exampilot",
  DISCORD: "https://discord.gg/exampilot",
};

// Contact Information
export const CONTACT = {
  SUPPORT_EMAIL: "support@exampilot.com",
  SUPPORT_PHONE: "+1 (555) 123-4567",
  ADDRESS: "San Francisco, CA 94105",
  WEBSITE: "https://exampilot.com",
};

// Feature Flags
export const FEATURES = {
  ENABLE_SOCIAL_LOGIN: true,
  ENABLE_EMAIL_VERIFICATION: true,
  ENABLE_NEGATIVE_MARKING: true,
  ENABLE_LEADERBOARD: true,
  ENABLE_CERTIFICATES: true,
  ENABLE_BULK_UPLOAD: true,
  ENABLE_DARK_MODE: true,
};

export default {
  API_CONFIG,
  USER_ROLES,
  EXAM_STATUS,
  QUESTION_TYPES,
  DIFFICULTY_LEVELS,
  ACCOUNT_STATUS,
  PAGINATION,
  TIME,
  TIMER_THRESHOLDS,
  STORAGE_KEYS,
  ROUTES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION,
  THEMES,
  DATE_FORMATS,
  CHART_COLORS,
  NOTIFICATION_TYPES,
  ACTIVITY_TYPES,
  SORT_OPTIONS,
  FILTER_OPTIONS,
  EXAM_STATS,
  DEFAULTS,
  FILE_LIMITS,
  ANIMATION,
  BREAKPOINTS,
  SOCIAL_LINKS,
  CONTACT,
  FEATURES,
};
