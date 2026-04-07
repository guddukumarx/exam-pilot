// client/src/utils/formatTime.js

/**
 * Format seconds into MM:SS format
 * @param {number} seconds - Total seconds
 * @returns {string} - Formatted time string (MM:SS)
 */
export const formatMMSS = (seconds) => {
  if (seconds < 0) return "00:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

/**
 * Format seconds into HH:MM:SS format
 * @param {number} seconds - Total seconds
 * @returns {string} - Formatted time string (HH:MM:SS)
 */
export const formatHHMMSS = (seconds) => {
  if (seconds < 0) return "00:00:00";

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

/**
 * Format seconds into human readable format
 * @param {number} seconds - Total seconds
 * @returns {string} - Human readable time (e.g., "2h 30m", "45m", "30s")
 */
export const formatHumanReadable = (seconds) => {
  if (seconds < 0) return "0s";
  if (seconds === 0) return "0s";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const parts = [];

  if (hours > 0) {
    parts.push(`${hours}h`);
  }
  if (minutes > 0) {
    parts.push(`${minutes}m`);
  }
  if (secs > 0 && hours === 0) {
    parts.push(`${secs}s`);
  }

  return parts.join(" ") || "0s";
};

/**
 * Format date to relative time (e.g., "2 hours ago", "yesterday")
 * @param {string|Date} date - Date to format
 * @returns {string} - Relative time string
 */
export const formatRelativeTime = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) {
    return "just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? "minute" : "minutes"} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? "hour" : "hours"} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} ${diffInDays === 1 ? "day" : "days"} ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} ${diffInWeeks === 1 ? "week" : "weeks"} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} ${diffInMonths === 1 ? "month" : "months"} ago`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} ${diffInYears === 1 ? "year" : "years"} ago`;
};

/**
 * Format exam duration with both MM:SS and human readable
 * @param {number} seconds - Total seconds
 * @param {string} format - Format type ('mmss', 'hhmmss', 'human')
 * @returns {string} - Formatted duration
 */
export const formatExamDuration = (seconds, format = "mmss") => {
  switch (format) {
    case "mmss":
      return formatMMSS(seconds);
    case "hhmmss":
      return formatHHMMSS(seconds);
    case "human":
      return formatHumanReadable(seconds);
    default:
      return formatMMSS(seconds);
  }
};

/**
 * Get time remaining percentage for progress bar
 * @param {number} timeLeft - Time remaining in seconds
 * @param {number} totalTime - Total time in seconds
 * @returns {number} - Percentage of time remaining (0-100)
 */
export const getTimeRemainingPercentage = (timeLeft, totalTime) => {
  if (timeLeft <= 0) return 0;
  if (totalTime <= 0) return 100;

  const percentage = (timeLeft / totalTime) * 100;
  return Math.min(100, Math.max(0, percentage));
};

/**
 * Check if time is running low based on thresholds
 * @param {number} timeLeft - Time remaining in seconds
 * @param {number} warningThreshold - Warning threshold in seconds
 * @param {number} criticalThreshold - Critical threshold in seconds
 * @returns {Object} - Status object
 */
export const checkTimeStatus = (
  timeLeft,
  warningThreshold = 300,
  criticalThreshold = 60,
) => {
  if (timeLeft <= 0) {
    return { status: "expired", message: "Time expired" };
  }

  if (timeLeft <= criticalThreshold) {
    return {
      status: "critical",
      message: `Only ${formatHumanReadable(timeLeft)} remaining!`,
    };
  }

  if (timeLeft <= warningThreshold) {
    return {
      status: "warning",
      message: `About ${formatHumanReadable(timeLeft)} left`,
    };
  }

  return {
    status: "normal",
    message: formatHumanReadable(timeLeft),
  };
};

/**
 * Format timer display for exam header
 * @param {number} seconds - Time in seconds
 * @returns {Object} - Timer display object with formatted time and status
 */
export const formatTimerDisplay = (seconds) => {
  return {
    mmss: formatMMSS(seconds),
    hhmmss: formatHHMMSS(seconds),
    human: formatHumanReadable(seconds),
    percentage: getTimeRemainingPercentage(seconds, seconds),
  };
};

/**
 * Parse time string to seconds
 * @param {string} timeString - Time string (e.g., "1:30", "2h 30m")
 * @returns {number} - Total seconds
 */
export const parseTimeToSeconds = (timeString) => {
  if (!timeString) return 0;

  // Handle MM:SS format
  if (timeString.includes(":")) {
    const parts = timeString.split(":").map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
  }

  // Handle human readable format (e.g., "2h 30m")
  const hours = timeString.match(/(\d+)\s*h/);
  const minutes = timeString.match(/(\d+)\s*m/);
  const seconds = timeString.match(/(\d+)\s*s/);

  let total = 0;
  if (hours) total += parseInt(hours[1]) * 3600;
  if (minutes) total += parseInt(minutes[1]) * 60;
  if (seconds) total += parseInt(seconds[1]);

  return total;
};

export default {
  formatMMSS,
  formatHHMMSS,
  formatHumanReadable,
  formatRelativeTime,
  formatExamDuration,
  getTimeRemainingPercentage,
  checkTimeStatus,
  formatTimerDisplay,
  parseTimeToSeconds,
};
