// client/src/pages/auth/ForgotPassword.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiMail, 
  FiArrowLeft, 
  FiCheckCircle, 
  FiAlertCircle,
  FiSend,
  FiLock,
  FiHelpCircle
} from 'react-icons/fi';

const ForgotPassword = () => {
  // Form state
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [touched, setTouched] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [emailError, setEmailError] = useState('');

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Validate email format
  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) 
      return 'Please enter a valid email address';
    return '';
  };

  // Handle email change
  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    
    if (touched) {
      setEmailError(validateEmail(newEmail));
    }
    
    // Clear general error when user types
    if (error) setError('');
  };

  // Handle blur for validation
  const handleBlur = () => {
    setTouched(true);
    setEmailError(validateEmail(email));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate email
    const validationError = validateEmail(email);
    if (validationError) {
      setEmailError(validationError);
      setTouched(true);
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Simulate API call - Replace with actual API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock successful response
      setSuccess('Password reset link has been sent to your email address. Please check your inbox.');
      setIsSubmitted(true);
      setCountdown(60); // Enable resend after 60 seconds
      
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Failed to send reset link. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle resend email
  const handleResend = async () => {
    if (countdown > 0 || loading) return;
    
    setLoading(true);
    setError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSuccess('A new reset link has been sent to your email.');
      setCountdown(60);
    } catch (err) {
      setError('Failed to resend. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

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
            Forgot Your Password? 🔐
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
            Enter your registered email address and we'll send you a password reset link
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
                    Reset Link Sent!
                  </p>
                  <p className="text-green-600 dark:text-green-500 text-xs mt-1">
                    {success}
                  </p>
                  
                  {/* Email Preview (Demo only) */}
                  <div className="mt-3 p-2 bg-white dark:bg-gray-800 rounded border border-green-300 dark:border-green-700">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Demo:</span> For testing, check 
                      <span className="text-indigo-600 dark:text-indigo-400"> {email}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      Link will expire in 1 hour
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg flex items-center space-x-2"
            >
              <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              <span className="text-red-700 dark:text-red-400 text-sm">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Card Header with Icon */}
          <div className="bg-indigo-600 dark:bg-indigo-500 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <FiLock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-medium">Password Reset</h3>
                <p className="text-indigo-100 text-xs mt-0.5">
                  We'll send instructions to reset your password
                </p>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="p-6">
            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="email"
                      value={email}
                      onChange={handleEmailChange}
                      onBlur={handleBlur}
                      placeholder="you@example.com"
                      disabled={loading}
                      className={`
                        w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm
                        focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400
                        transition-all duration-200
                        ${touched && emailError
                          ? 'border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/20'
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                        }
                        ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                    />
                  </div>
                  {touched && emailError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1 text-xs text-red-600 dark:text-red-400"
                    >
                      {emailError}
                    </motion.p>
                  )}
                </div>

                {/* Help Text */}
                <div className="flex items-start space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <FiHelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    We'll send a password reset link to this email address. 
                    The link will expire in 1 hour for security reasons.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`
                    w-full py-2.5 px-4 rounded-lg text-white text-sm font-medium
                    flex items-center justify-center space-x-2
                    transition-all duration-200 transform
                    ${loading
                      ? 'bg-indigo-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]'
                    }
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                    dark:focus:ring-offset-gray-800
                  `}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <FiSend className="w-4 h-4" />
                      <span>Send Reset Link</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* Success State */
              <div className="text-center py-2">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <FiCheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </motion.div>
                
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Check Your Email
                </h4>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  We've sent a password reset link to
                </p>
                
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 mb-4">
                  <p className="text-indigo-600 dark:text-indigo-400 font-medium text-sm">
                    {email}
                  </p>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-500 mb-4">
                  Didn't receive the email? Check your spam folder or
                </p>

                {/* Resend Button */}
                <button
                  onClick={handleResend}
                  disabled={countdown > 0 || loading}
                  className={`
                    text-sm font-medium transition-all duration-200
                    ${countdown > 0 || loading
                      ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
                      : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300'
                    }
                  `}
                >
                  {loading ? (
                    <span className="flex items-center justify-center space-x-1">
                      <div className="w-3 h-3 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      <span>Sending...</span>
                    </span>
                  ) : countdown > 0 ? (
                    `Resend available in ${countdown}s`
                  ) : (
                    'Click here to resend'
                  )}
                </button>
              </div>
            )}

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
              <span>🔒 Secure</span>
              <span>•</span>
              <span>⚡ Fast</span>
              <span>•</span>
              <span>🛡️ Private</span>
            </div>
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div
          variants={itemVariants}
          className="mt-6 text-center"
        >
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Having trouble? {' '}
            <Link 
              to="/contact" 
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Contact Support
            </Link>
          </p>
        </motion.div>

        {/* Footer Links */}
        <motion.div
          variants={itemVariants}
          className="mt-4 text-center text-xs text-gray-500 dark:text-gray-500"
        >
          <Link to="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400 mx-1">
            Privacy
          </Link>
          <span>•</span>
          <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400 mx-1">
            Terms
          </Link>
          <span>•</span>
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 mx-1">
            Home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;