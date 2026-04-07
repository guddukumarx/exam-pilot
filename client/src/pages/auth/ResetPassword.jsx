// client/src/pages/auth/ResetPassword.jsx
import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiLock,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiArrowLeft,
  FiShield,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";
import passwordService from "../../services/passwordService";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  // Form state
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tokenValid, setTokenValid] = useState(false);
  const [touched, setTouched] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [countdown, setCountdown] = useState(5);

  // Verify token on mount
  useEffect(() => {
    const verifyToken = async () => {
      try {
        setVerifying(true);
        // Simulate API call - Replace with actual token verification
        await new Promise((resolve) => setTimeout(resolve, 1500));

        // Mock token validation - Replace with actual API call
        if (token && token.length > 10) {
          setTokenValid(true);
          setError("");
        } else {
          setTokenValid(false);
          setError("Invalid or expired reset link. Please request a new one.");
        }
      } catch (err) {
        setTokenValid(false);
        setError("Failed to verify reset link. Please try again.");
      } finally {
        setVerifying(false);
      }
    };

    if (token) {
      verifyToken();
    } else {
      setTokenValid(false);
      setError("No reset token provided.");
      setVerifying(false);
    }
  }, [token]);

  // Password strength checker
  useEffect(() => {
    if (password) {
      let strength = 0;
      // Length check (8+ characters)
      if (password.length >= 8) strength += 25;
      // Uppercase check
      if (/[A-Z]/.test(password)) strength += 25;
      // Lowercase check
      if (/[a-z]/.test(password)) strength += 25;
      // Number/Special char check
      if (/[0-9!@#$%^&*]/.test(password)) strength += 25;

      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [password]);

  // Countdown for redirect after success
  useEffect(() => {
    if (success && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (success && countdown === 0) {
      navigate("/login");
    }
  }, [success, countdown, navigate]);

  // Validation functions
  const validatePassword = () => {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password))
      return "Must contain at least one uppercase letter";
    if (!/[a-z]/.test(password))
      return "Must contain at least one lowercase letter";
    if (!/[0-9!@#$%^&*]/.test(password))
      return "Must contain at least one number or special character";
    return "";
  };

  const validateConfirmPassword = () => {
    if (!confirmPassword) return "Please confirm your password";
    if (confirmPassword !== password) return "Passwords do not match";
    return "";
  };

  // Handle input changes
  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword() }));
    }
  };

  const handleConfirmPasswordChange = (e) => {
    setConfirmPassword(e.target.value);
    if (touched.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(),
      }));
    }
  };

  // Handle blur for validation
  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (field === "password") {
      setErrors((prev) => ({ ...prev, password: validatePassword() }));
    } else if (field === "confirmPassword") {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(),
      }));
    }
  };

  // Errors state
  const [errors, setErrors] = useState({});

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const passwordError = validatePassword();
    const confirmError = validateConfirmPassword();

    setErrors({
      password: passwordError,
      confirmPassword: confirmError,
    });

    setTouched({
      password: true,
      confirmPassword: true,
    });

    if (passwordError || confirmError) return;

    setLoading(true);
    setError("");

    try {
      // Simulate API call - Replace with actual password reset API
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Mock successful reset
      setSuccess("Password reset successful! Redirecting to login...");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Get password strength color and text
  const getPasswordStrengthInfo = () => {
    if (passwordStrength === 0) return { color: "bg-gray-200", text: "" };
    if (passwordStrength <= 25) return { color: "bg-red-500", text: "Weak" };
    if (passwordStrength <= 50) return { color: "bg-orange-500", text: "Fair" };
    if (passwordStrength <= 75) return { color: "bg-yellow-500", text: "Good" };
    return { color: "bg-green-500", text: "Strong" };
  };

  const strengthInfo = getPasswordStrengthInfo();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  };

  // Loading state
  if (verifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-200 dark:border-indigo-800 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">
            Verifying your reset link...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            Please wait while we validate your request
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        {/* Logo and Header */}
        <motion.div variants={itemVariants} className="text-center mb-6">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              ExamPilot
            </h1>
          </Link>
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mt-3">
            Reset Your Password 🔐
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
            Create a strong new password for your account
          </p>
        </motion.div>

        {/* Success Message */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4 p-4 bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 rounded-lg"
            >
              <div className="flex items-start space-x-2">
                <FiCheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-green-700 dark:text-green-400 text-sm font-medium">
                    Password Reset Successful!
                  </p>
                  <p className="text-green-600 dark:text-green-500 text-xs mt-1">
                    {success}
                  </p>
                  <div className="mt-2 flex items-center space-x-1 text-xs text-green-600 dark:text-green-500">
                    <FiClock className="w-3 h-3" />
                    <span>Redirecting in {countdown} seconds...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && !tokenValid && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg"
            >
              <div className="flex items-start space-x-2">
                <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-700 dark:text-red-400 text-sm font-medium">
                    Invalid Reset Link
                  </p>
                  <p className="text-red-600 dark:text-red-500 text-xs mt-1">
                    {error}
                  </p>
                  <Link
                    to="/forgot-password"
                    className="mt-2 inline-flex items-center space-x-1 text-xs text-red-600 dark:text-red-400 hover:underline"
                  >
                    <FiRefreshCw className="w-3 h-3" />
                    <span>Request a new reset link</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Card */}
        {tokenValid && (
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Card Header with Token Info */}
            <div className="bg-indigo-600 dark:bg-indigo-500 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <FiShield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-medium">
                    Create New Password
                  </h3>
                  <p className="text-indigo-100 text-xs mt-0.5">
                    Secure token verified • Link expires in 1 hour
                  </p>
                </div>
              </div>
            </div>

            {/* Form Section */}
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* New Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={() => handleBlur("password")}
                      disabled={loading || success}
                      placeholder="••••••••"
                      className={`
                        w-full pl-9 pr-9 py-2.5 rounded-lg border text-sm
                        focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400
                        transition-all duration-200
                        ${
                          touched.password && errors.password
                            ? "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/20"
                            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
                        }
                        ${loading || success ? "opacity-50 cursor-not-allowed" : ""}
                      `}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? (
                        <FiEyeOff className="w-4 h-4" />
                      ) : (
                        <FiEye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${passwordStrength}%` }}
                            className={`h-full ${strengthInfo.color} transition-all duration-300`}
                          />
                        </div>
                        {passwordStrength > 0 && (
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                            {strengthInfo.text}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Use 8+ characters with uppercase, lowercase, and numbers
                      </p>
                    </div>
                  )}

                  {touched.password && errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      onBlur={() => handleBlur("confirmPassword")}
                      disabled={loading || success}
                      placeholder="••••••••"
                      className={`
                        w-full pl-9 pr-9 py-2.5 rounded-lg border text-sm
                        focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400
                        transition-all duration-200
                        ${
                          touched.confirmPassword && errors.confirmPassword
                            ? "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/20"
                            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
                        }
                        ${loading || success ? "opacity-50 cursor-not-allowed" : ""}
                      `}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <FiEyeOff className="w-4 h-4" />
                      ) : (
                        <FiEye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {errors.confirmPassword}
                    </motion.p>
                  )}
                </div>

                {/* Password Requirements Summary */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Password Requirements:
                  </p>
                  <ul className="space-y-1 text-xs">
                    <li
                      className={`flex items-center space-x-1 ${
                        password.length >= 8
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      <FiCheckCircle className="w-3 h-3" />
                      <span>At least 8 characters long</span>
                    </li>
                    <li
                      className={`flex items-center space-x-1 ${
                        /[A-Z]/.test(password)
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      <FiCheckCircle className="w-3 h-3" />
                      <span>Contains uppercase letter</span>
                    </li>
                    <li
                      className={`flex items-center space-x-1 ${
                        /[a-z]/.test(password)
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      <FiCheckCircle className="w-3 h-3" />
                      <span>Contains lowercase letter</span>
                    </li>
                    <li
                      className={`flex items-center space-x-1 ${
                        /[0-9!@#$%^&*]/.test(password)
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      <FiCheckCircle className="w-3 h-3" />
                      <span>Contains number or special character</span>
                    </li>
                  </ul>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || success}
                  className={`
                    w-full py-2.5 px-4 rounded-lg text-white text-sm font-medium
                    flex items-center justify-center space-x-2
                    transition-all duration-200 transform
                    ${
                      loading || success
                        ? "bg-indigo-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]"
                    }
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                    dark:focus:ring-offset-gray-800
                  `}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Resetting Password...</span>
                    </>
                  ) : success ? (
                    <>
                      <FiCheckCircle className="w-4 h-4" />
                      <span>Password Reset Successful!</span>
                    </>
                  ) : (
                    <>
                      <FiLock className="w-4 h-4" />
                      <span>Reset Password</span>
                    </>
                  )}
                </button>
              </form>

              {/* Back to Login Link */}
              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group"
                >
                  <FiArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  <span>Back to Login</span>
                </Link>
              </div>
            </div>

            {/* Security Notice */}
            <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center space-x-4 text-xs text-gray-500 dark:text-gray-500">
                <FiShield className="w-3 h-3" />
                <span>End-to-end encrypted</span>
                <span>•</span>
                <span>Secure connection</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Help Section */}
        <motion.div variants={itemVariants} className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Need help?{" "}
            <Link
              to="/contact"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Contact Support
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
