// server/utils/examTimer.js

/**
 * Calculate remaining time for exam
 * @param {Date} startTime - Exam start time
 * @param {number} duration - Exam duration in minutes
 * @returns {Object} - Time remaining details
 */
const calculateRemainingTime = (startTime, duration) => {
  const now = new Date();
  const endTime = new Date(startTime.getTime() + duration * 60000);
  const remainingMs = endTime - now;
  
  if (remainingMs <= 0) {
    return {
      remaining: 0,
      expired: true,
      formatted: '00:00',
      seconds: 0
    };
  }
  
  const remainingSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  
  let formatted;
  if (hours > 0) {
    formatted = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    formatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  
  return {
    remaining: remainingSeconds,
    expired: false,
    formatted,
    hours,
    minutes,
    seconds,
    endTime
  };
};

/**
 * Check if time is running low
 * @param {number} remainingSeconds - Remaining time in seconds
 * @param {number} warningThreshold - Warning threshold in seconds
 * @param {number} criticalThreshold - Critical threshold in seconds
 * @returns {Object} - Time status
 */
const checkTimeStatus = (remainingSeconds, warningThreshold = 300, criticalThreshold = 60) => {
  if (remainingSeconds <= 0) {
    return {
      status: 'expired',
      message: 'Time expired',
      color: 'red'
    };
  }
  
  if (remainingSeconds <= criticalThreshold) {
    return {
      status: 'critical',
      message: `Only ${remainingSeconds} seconds remaining!`,
      color: 'red'
    };
  }
  
  if (remainingSeconds <= warningThreshold) {
    return {
      status: 'warning',
      message: `About ${Math.floor(remainingSeconds / 60)} minutes left`,
      color: 'orange'
    };
  }
  
  return {
    status: 'normal',
    message: `${Math.floor(remainingSeconds / 60)} minutes remaining`,
    color: 'green'
  };
};

/**
 * Format time for display
 * @param {number} seconds - Time in seconds
 * @returns {string} - Formatted time
 */
const formatTime = (seconds) => {
  if (seconds < 0) return '00:00';
  
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Auto-submit check
 * @param {Date} startTime - Exam start time
 * @param {number} duration - Exam duration in minutes
 * @returns {boolean} - Whether exam should be auto-submitted
 */
const shouldAutoSubmit = (startTime, duration) => {
  const now = new Date();
  const endTime = new Date(startTime.getTime() + duration * 60000);
  return now >= endTime;
};

/**
 * Calculate time spent percentage
 * @param {Date} startTime - Exam start time
 * @param {number} duration - Exam duration in minutes
 * @returns {number} - Percentage of time spent
 */
const calculateTimeSpentPercentage = (startTime, duration) => {
  const now = new Date();
  const endTime = new Date(startTime.getTime() + duration * 60000);
  const totalTime = duration * 60 * 1000;
  const timeSpent = now - startTime;
  
  if (timeSpent >= totalTime) return 100;
  if (timeSpent <= 0) return 0;
  
  return Math.floor((timeSpent / totalTime) * 100);
};

module.exports = {
  calculateRemainingTime,
  checkTimeStatus,
  formatTime,
  shouldAutoSubmit,
  calculateTimeSpentPercentage
};