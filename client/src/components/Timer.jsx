// client/src/components/Timer.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Timer = ({
  duration, // Total time in seconds
  onTimeUp,
  autoStart = true,
  showWarning = true,
  warningThreshold = 300, // 5 minutes in seconds (300 seconds)
  warningMessage = "Hurry up! Only a few minutes left.",
  criticalThreshold = 60, // 1 minute in seconds
  criticalMessage = "Last minute! Submit quickly.",
  onTick, // Callback for each tick
  onPause, // Callback when paused
  onResume, // Callback when resumed
  className = '',
  showControls = false, // Show pause/resume controls (admin only)
  initialPaused = false,
  format = 'MM:SS', // MM:SS or HH:MM:SS
  size = 'medium', // small, medium, large
  variant = 'default', // default, circular, minimal
}) => {
  
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(autoStart && !initialPaused);
  const [isWarning, setIsWarning] = useState(false);
  const [isCritical, setIsCritical] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  
  const timerRef = useRef(null);
  const warningShownRef = useRef(false);
  const criticalShownRef = useRef(false);

  // Size configurations
  const sizeClasses = {
    small: {
      container: 'px-3 py-1.5',
      text: 'text-lg',
      icon: 'w-4 h-4',
      message: 'text-xs',
    },
    medium: {
      container: 'px-4 py-2',
      text: 'text-2xl',
      icon: 'w-5 h-5',
      message: 'text-sm',
    },
    large: {
      container: 'px-6 py-3',
      text: 'text-4xl',
      icon: 'w-6 h-6',
      message: 'text-base',
    },
  };

  const selectedSize = sizeClasses[size];

  // Format time to MM:SS or HH:MM:SS
  const formatTime = useCallback((seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (format === 'HH:MM:SS' || hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }, [format]);

  // Calculate progress percentage
  const progress = ((duration - timeLeft) / duration) * 100;

  // Check warning and critical thresholds
  useEffect(() => {
    if (timeLeft <= criticalThreshold && timeLeft > 0) {
      setIsCritical(true);
      setIsWarning(false);
      if (!criticalShownRef.current && showWarning) {
        setShowMessage(true);
        criticalShownRef.current = true;
        // Auto hide message after 5 seconds
        setTimeout(() => setShowMessage(false), 5000);
      }
    } else if (timeLeft <= warningThreshold && timeLeft > criticalThreshold) {
      setIsWarning(true);
      setIsCritical(false);
      if (!warningShownRef.current && showWarning) {
        setShowMessage(true);
        warningShownRef.current = true;
        setTimeout(() => setShowMessage(false), 5000);
      }
    } else {
      setIsWarning(false);
      setIsCritical(false);
    }
  }, [timeLeft, warningThreshold, criticalThreshold, showWarning]);

  // Timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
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
  }, [isRunning, timeLeft, onTimeUp, onTick]);

  // Auto-start effect
  useEffect(() => {
    if (autoStart) {
      setIsRunning(true);
    }
  }, [autoStart]);

  // Pause timer
  const pause = useCallback(() => {
    if (isRunning) {
      setIsRunning(false);
      if (onPause) {
        onPause(timeLeft);
      }
    }
  }, [isRunning, timeLeft, onPause]);

  // Resume timer
  const resume = useCallback(() => {
    if (!isRunning && timeLeft > 0) {
      setIsRunning(true);
      if (onResume) {
        onResume(timeLeft);
      }
    }
  }, [isRunning, timeLeft, onResume]);

  // Reset timer
  const reset = useCallback((newDuration = duration) => {
    setTimeLeft(newDuration);
    setIsRunning(autoStart);
    warningShownRef.current = false;
    criticalShownRef.current = false;
    setShowMessage(false);
    setIsWarning(false);
    setIsCritical(false);
  }, [duration, autoStart]);

  // Get timer color based on remaining time
  const getTimerColor = () => {
    if (timeLeft <= criticalThreshold && timeLeft > 0) {
      return 'bg-red-100 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-400';
    }
    if (timeLeft <= warningThreshold) {
      return 'bg-orange-100 dark:bg-orange-900/30 border-orange-500 text-orange-700 dark:text-orange-400';
    }
    return 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-400';
  };

  // Circular progress variant
  if (variant === 'circular') {
    const circumference = 2 * Math.PI * 45;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <div className={`flex flex-col items-center ${className}`}>
        <div className="relative">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-gray-200 dark:text-gray-700"
            />
            <circle
              cx="48"
              cy="48"
              r="45"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-300 ${
                timeLeft <= criticalThreshold
                  ? 'text-red-500'
                  : timeLeft <= warningThreshold
                  ? 'text-orange-500'
                  : 'text-green-500'
              }`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-bold ${
              timeLeft <= criticalThreshold
                ? 'text-red-600 dark:text-red-400'
                : timeLeft <= warningThreshold
                ? 'text-orange-600 dark:text-orange-400'
                : 'text-green-600 dark:text-green-400'
            }`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
        {showMessage && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-2 text-center font-medium ${
              timeLeft <= criticalThreshold
                ? 'text-red-600 dark:text-red-400'
                : 'text-orange-600 dark:text-orange-400'
            }`}
          >
            {timeLeft <= criticalThreshold ? criticalMessage : warningMessage}
          </motion.p>
        )}
      </div>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className={`px-2 py-1 rounded ${
          timeLeft <= criticalThreshold
            ? 'bg-red-100 dark:bg-red-900/30'
            : timeLeft <= warningThreshold
            ? 'bg-orange-100 dark:bg-orange-900/30'
            : 'bg-gray-100 dark:bg-gray-800'
        }`}>
          <span className={`font-mono font-bold ${
            timeLeft <= criticalThreshold
              ? 'text-red-600 dark:text-red-400'
              : timeLeft <= warningThreshold
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-gray-700 dark:text-gray-300'
          }`}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={`relative ${className}`}>
      <div
        className={`rounded-lg border-2 ${getTimerColor()} ${selectedSize.container} transition-all duration-300`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Timer Icon */}
            <svg
              className={`${selectedSize.icon} ${
                timeLeft <= criticalThreshold
                  ? 'text-red-500'
                  : timeLeft <= warningThreshold
                  ? 'text-orange-500'
                  : 'text-green-500'
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            
            {/* Time Display */}
            <div>
              <span className={`font-mono font-bold ${selectedSize.text}`}>
                {formatTime(timeLeft)}
              </span>
              {!isRunning && timeLeft > 0 && (
                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                  (Paused)
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${
                timeLeft <= criticalThreshold
                  ? 'bg-red-500'
                  : timeLeft <= warningThreshold
                  ? 'bg-orange-500'
                  : 'bg-green-500'
              }`}
            />
          </div>

          {/* Admin Controls */}
          {showControls && (
            <div className="flex items-center space-x-1">
              {isRunning ? (
                <button
                  onClick={pause}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  title="Pause Timer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={resume}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                  title="Resume Timer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
              )}
              <button
                onClick={() => reset()}
                className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                title="Reset Timer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Warning Message */}
      <AnimatePresence>
        {showMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`absolute top-full left-0 right-0 mt-2 text-center ${selectedSize.message} font-medium ${
              timeLeft <= criticalThreshold
                ? 'text-red-600 dark:text-red-400'
                : 'text-orange-600 dark:text-orange-400'
            }`}
          >
            {timeLeft <= criticalThreshold ? criticalMessage : warningMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Exam Timer with additional features for exam environment
export const ExamTimer = ({ duration, onTimeUp, examId, ...props }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);

  // Detect tab switches (for exam integrity)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount(prev => prev + 1);
        setShowWarning(true);
        setTimeout(() => setShowWarning(false), 3000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Fullscreen handling
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="space-y-2">
      <Timer duration={duration} onTimeUp={onTimeUp} {...props} />
      
      {/* Tab Switch Warning */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-400 text-yellow-700 dark:text-yellow-400 px-4 py-2 rounded-lg text-sm"
          >
            ⚠️ Warning: Tab switching detected ({tabSwitchCount} times)
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Toggle (optional) */}
      <button
        onClick={toggleFullscreen}
        className="text-xs text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
      >
        {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
      </button>
    </div>
  );
};

// Countdown Timer for starting exams
export const CountdownTimer = ({ seconds, onComplete, message = "Exam starts in" }) => {
  const [count, setCount] = useState(seconds);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [count, onComplete]);

  return (
    <div className="text-center space-y-4">
      <p className="text-gray-600 dark:text-gray-400">{message}</p>
      <div className="flex items-center justify-center space-x-2">
        <motion.div
          key={count}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 bg-indigo-600 dark:bg-indigo-500 rounded-lg flex items-center justify-center"
        >
          <span className="text-3xl font-bold text-white">{count}</span>
        </motion.div>
      </div>
    </div>
  );
};

// Timer Display for results page
export const ResultTimer = ({ timeTaken }) => {
  const hours = Math.floor(timeTaken / 3600);
  const minutes = Math.floor((timeTaken % 3600) / 60);
  const seconds = timeTaken % 60;

  return (
    <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="font-mono">
        {hours > 0 && `${hours}h `}
        {minutes > 0 && `${minutes}m `}
        {seconds}s
      </span>
    </div>
  );
};

export default Timer;