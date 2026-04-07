// client/src/hooks/useTimer.js
import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Custom hook for managing exam timers
 * @param {number} initialDuration - Initial duration in seconds
 * @param {Object} options - Timer options
 * @param {boolean} options.autoStart - Whether to start timer automatically
 * @param {Function} options.onTimeUp - Callback when timer reaches zero
 * @param {Function} options.onTick - Callback on each tick
 * @param {number} options.warningThreshold - Threshold for warning state (seconds)
 * @param {number} options.criticalThreshold - Threshold for critical state (seconds)
 * @returns {Object} Timer state and controls
 */
export const useTimer = (initialDuration, options = {}) => {
  const {
    autoStart = true,
    onTimeUp,
    onTick,
    warningThreshold = 300,
    criticalThreshold = 60,
  } = options;

  const [timeLeft, setTimeLeft] = useState(initialDuration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const [isWarning, setIsWarning] = useState(false);
  const [isCritical, setIsCritical] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const timerRef = useRef(null);
  const initialTimeRef = useRef(initialDuration);

  // Check thresholds
  useEffect(() => {
    setIsWarning(timeLeft <= warningThreshold && timeLeft > criticalThreshold);
    setIsCritical(timeLeft <= criticalThreshold && timeLeft > 0);
  }, [timeLeft, warningThreshold, criticalThreshold]);

  // Timer logic
  useEffect(() => {
    if (isRunning && !isPaused && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;

          // Call onTick callback
          if (onTick) {
            onTick(newTime);
          }

          // Check if time's up
          if (newTime <= 0) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            setEndTime(new Date());
            if (onTimeUp) {
              onTimeUp();
            }
            return 0;
          }

          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, isPaused, timeLeft, onTimeUp, onTick]);

  // Set start time when timer starts
  useEffect(() => {
    if (isRunning && !startTime && timeLeft === initialDuration) {
      setStartTime(new Date());
    }
  }, [isRunning, startTime, timeLeft, initialDuration]);

  /**
   * Start the timer
   */
  const start = useCallback(() => {
    setIsRunning(true);
    setIsPaused(false);
  }, []);

  /**
   * Pause the timer
   */
  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  /**
   * Resume the timer
   */
  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  /**
   * Reset timer to initial duration
   * @param {number} newDuration - Optional new duration
   */
  const reset = useCallback(
    (newDuration) => {
      const duration =
        newDuration !== undefined ? newDuration : initialTimeRef.current;

      setTimeLeft(duration);
      setIsRunning(autoStart);
      setIsPaused(false);
      setIsWarning(false);
      setIsCritical(false);
      setStartTime(null);
      setEndTime(null);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    },
    [autoStart],
  );

  /**
   * Add time to the timer
   * @param {number} seconds - Seconds to add
   */
  const addTime = useCallback((seconds) => {
    setTimeLeft((prev) => prev + seconds);
  }, []);

  /**
   * Set timer to specific value
   * @param {number} seconds - New time in seconds
   */
  const setTime = useCallback((seconds) => {
    setTimeLeft(Math.max(0, seconds));
  }, []);

  /**
   * Get formatted time (MM:SS)
   * @returns {string} - Formatted time
   */
  const getFormattedTime = useCallback(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, [timeLeft]);

  /**
   * Get formatted time with hours (HH:MM:SS)
   * @returns {string} - Formatted time
   */
  const getFormattedTimeWithHours = useCallback(() => {
    const hours = Math.floor(timeLeft / 3600);
    const mins = Math.floor((timeLeft % 3600) / 60);
    const secs = timeLeft % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, [timeLeft]);

  /**
   * Get human readable time
   * @returns {string} - Human readable time (e.g., "2h 30m")
   */
  const getHumanReadableTime = useCallback(() => {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0 && hours === 0) parts.push(`${seconds}s`);

    return parts.join(" ") || "0s";
  }, [timeLeft]);

  /**
   * Get progress percentage
   * @returns {number} - Progress percentage (0-100)
   */
  const getProgress = useCallback(() => {
    const total = initialTimeRef.current;
    if (total <= 0) return 0;
    const elapsed = total - timeLeft;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  }, [timeLeft]);

  /**
   * Get time elapsed in seconds
   * @returns {number} - Elapsed seconds
   */
  const getElapsed = useCallback(() => {
    return initialTimeRef.current - timeLeft;
  }, [timeLeft]);

  /**
   * Get time remaining in seconds
   * @returns {number} - Remaining seconds
   */
  const getRemaining = useCallback(() => {
    return timeLeft;
  }, [timeLeft]);

  /**
   * Check if timer is expired
   * @returns {boolean} - True if expired
   */
  const isExpired = useCallback(() => {
    return timeLeft <= 0;
  }, [timeLeft]);

  /**
   * Get timer status
   * @returns {Object} - Timer status object
   */
  const getStatus = useCallback(() => {
    if (timeLeft <= 0) return "expired";
    if (isCritical) return "critical";
    if (isWarning) return "warning";
    if (isPaused) return "paused";
    if (isRunning) return "running";
    return "stopped";
  }, [timeLeft, isCritical, isWarning, isPaused, isRunning]);

  /**
   * Get estimated end time
   * @returns {Date|null} - Estimated end time
   */
  const getEstimatedEndTime = useCallback(() => {
    if (!startTime || !isRunning) return null;
    return new Date(startTime.getTime() + initialTimeRef.current * 1000);
  }, [startTime, isRunning]);

  return {
    // State
    timeLeft,
    isRunning,
    isPaused,
    isWarning,
    isCritical,
    startTime,
    endTime,

    // Core controls
    start,
    pause,
    resume,
    reset,
    addTime,
    setTime,

    // Formatters
    formattedTime: getFormattedTime(),
    formattedTimeWithHours: getFormattedTimeWithHours(),
    humanReadableTime: getHumanReadableTime(),

    // Calculators
    progress: getProgress(),
    elapsed: getElapsed(),
    remaining: getRemaining(),
    status: getStatus(),
    isExpired: isExpired(),
    estimatedEndTime: getEstimatedEndTime(),

    // Utility functions
    getFormattedTime,
    getFormattedTimeWithHours,
    getHumanReadableTime,
    getProgress,
    getElapsed,
    getRemaining,
    getStatus,
    isExpired,
    getEstimatedEndTime,
  };
};

export default useTimer;
