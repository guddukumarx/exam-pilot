// client/src/pages/student/StartExam.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiClock,
  FiBookOpen,
  FiAward,
  FiChevronLeft,
  FiChevronRight,
  FiFlag,
  FiCheckCircle,
  FiAlertCircle,
  FiMaximize2,
  FiMinimize2,
  FiSave,
  FiShield,
  FiHelpCircle,
  FiX,
} from "react-icons/fi";
import Timer from "../../components/Timer";
import QuestionCard from "../../components/QuestionCard";
import { QuestionNavigator } from "../../components/QuestionCard";
import Loader from "../../components/Loader";
import examService from "../../services/examService";

const StartExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  // Exam state
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Question navigation state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState(new Set());
  const [visitedQuestions, setVisitedQuestions] = useState(new Set([0]));

  // UI state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState("online");
  const [autoSaveStatus, setAutoSaveStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Refs
  const autoSaveTimerRef = useRef(null);
  const warningShownRef = useRef(false);

  // Fetch exam data
  useEffect(() => {
    const fetchExamData = async () => {
      try {
        setLoading(true);
        // Simulate API call - Replace with actual API
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Mock exam data
        const mockExam = {
          id: examId,
          title: "Mathematics Final Examination",
          totalQuestions: 25,
          totalMarks: 100,
          duration: 3600, // 60 minutes in seconds
          passingMarks: 40,
          instructions: [
            "Read each question carefully before answering",
            "You can mark questions for review and return to them later",
            "Ensure stable internet connection throughout the exam",
            "Do not refresh the page during the exam",
            "Answers are auto-saved every 30 seconds",
          ],
        };

        // Mock questions data
        const mockQuestions = Array.from({ length: 25 }, (_, i) => ({
          id: i + 1,
          text: `Sample question ${i + 1}? This is a practice question to test your knowledge in mathematics.`,
          options: [
            "Option A for question " + (i + 1),
            "Option B for question " + (i + 1),
            "Option C for question " + (i + 1),
            "Option D for question " + (i + 1),
          ],
          type: i % 3 === 0 ? "multiple" : i % 3 === 1 ? "truefalse" : "single",
          marks: i % 2 === 0 ? 4 : 5,
          difficulty: i % 4 === 0 ? "hard" : i % 3 === 0 ? "medium" : "easy",
        }));

        setExam(mockExam);
        setQuestions(mockQuestions);

        // Start auto-save
        startAutoSave();
      } catch (err) {
        setError("Failed to load exam. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchExamData();

    // Cleanup
    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
      }
    };
  }, [examId]);

  // Start auto-save
  const startAutoSave = useCallback(() => {
    autoSaveTimerRef.current = setInterval(() => {
      saveAnswersToBackend();
    }, 30000); // Auto-save every 30 seconds
  }, []);

  // Save answers to backend
  const saveAnswersToBackend = useCallback(async () => {
    if (Object.keys(answers).length === 0) return;

    setAutoSaveStatus("saving");
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      setAutoSaveStatus("saved");
      setTimeout(() => setAutoSaveStatus(null), 2000);
    } catch (error) {
      setAutoSaveStatus("error");
    }
  }, [answers]);

  // Handle answer selection
  const handleAnswerSelect = useCallback(
    (questionIndex, selectedIndices, selectedValues) => {
      setAnswers((prev) => ({
        ...prev,
        [questionIndex]: {
          indices: selectedIndices,
          values: selectedValues,
          timestamp: new Date().toISOString(),
        },
      }));
    },
    [],
  );

  // Handle mark for review
  const handleMarkForReview = useCallback((questionIndex) => {
    setMarkedForReview((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex);
      } else {
        newSet.add(questionIndex);
      }
      return newSet;
    });
  }, []);

  // Handle navigation
  const handleNavigate = useCallback(
    (direction) => {
      setCurrentQuestionIndex((prev) => {
        let newIndex;
        if (typeof direction === "number") {
          newIndex = direction;
        } else {
          newIndex = direction === "next" ? prev + 1 : prev - 1;
        }

        newIndex = Math.max(0, Math.min(newIndex, questions.length - 1));

        // Mark as visited
        setVisitedQuestions((prev) => new Set([...prev, newIndex]));

        return newIndex;
      });
    },
    [questions.length],
  );

  // Handle time up
  const handleTimeUp = useCallback(() => {
    handleSubmitExam(true);
  }, []);

  // Handle exam submission
  const handleSubmitExam = useCallback(
    async (isAutoSubmit = false) => {
      setSubmitting(true);

      try {
        // Calculate results
        const answeredCount = Object.keys(answers).length;
        const attemptedCount = answeredCount;
        const unattemptedCount = questions.length - answeredCount;

        // Calculate score (mock)
        const correctAnswers = Math.floor(Math.random() * answeredCount);
        const score = correctAnswers * 4; // Assuming 4 marks per question

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Navigate to results page
        navigate(`/student/result/${examId}`, {
          state: {
            examTitle: exam?.title,
            totalQuestions: questions.length,
            attempted: attemptedCount,
            unattempted: unattemptedCount,
            correct: correctAnswers,
            score: score,
            totalMarks: exam?.totalMarks,
            autoSubmitted: isAutoSubmit,
          },
        });
      } catch (error) {
        setError("Failed to submit exam. Please try again.");
        setSubmitting(false);
      }
    },
    [answers, questions, exam, navigate, examId],
  );

  // Anti-cheating measures
  useEffect(() => {
    // Fullscreen change detection
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    // Tab switch detection
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
        setShowExitWarning(true);
        setTimeout(() => setShowExitWarning(false), 3000);

        // Log violation
        console.warn("Tab switch detected");
      }
    };

    // Copy/paste prevention
    const handleCopy = (e) => {
      e.preventDefault();
      return false;
    };

    const handlePaste = (e) => {
      e.preventDefault();
      return false;
    };

    // Right-click prevention
    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    // Keyboard shortcuts prevention
    const handleKeyDown = (e) => {
      // Prevent F5, Ctrl+R, Ctrl+Shift+R, Ctrl+W, Alt+F4
      if (
        e.key === "F5" ||
        (e.ctrlKey && e.key === "r") ||
        (e.ctrlKey && e.shiftKey && e.key === "r") ||
        (e.ctrlKey && e.key === "w") ||
        (e.altKey && e.key === "F4")
      ) {
        e.preventDefault();
        return false;
      }
    };

    // Network status detection
    const handleOnline = () => setConnectionStatus("online");
    const handleOffline = () => setConnectionStatus("offline");

    // Add event listeners
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Request fullscreen
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

    // Cleanup
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Get question status for navigator
  const getQuestionStatus = useCallback(
    (index) => {
      if (markedForReview.has(index)) return "marked";
      if (answers[index]) return "answered";
      if (visitedQuestions.has(index)) return "visited";
      return "unvisited";
    },
    [answers, markedForReview, visitedQuestions],
  );

  // Calculate progress
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / questions.length) * 100;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading your exam..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Error Loading Exam
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => navigate("/student/exams")}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            Back to Exams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Exam Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Exam Info */}
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                {exam?.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                  <FiBookOpen className="w-4 h-4" />
                  <span>{questions.length} Questions</span>
                </div>
                <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                  <FiAward className="w-4 h-4" />
                  <span>{exam?.totalMarks} Marks</span>
                </div>
                <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                  <FiClock className="w-4 h-4" />
                  <span>{Math.floor(exam?.duration / 60)} Minutes</span>
                </div>
              </div>
            </div>

            {/* Timer and Controls */}
            <div className="flex items-center space-x-4">
              {/* Auto-save status */}
              {autoSaveStatus && (
                <div
                  className={`flex items-center space-x-1 text-sm ${
                    autoSaveStatus === "saving"
                      ? "text-yellow-600 dark:text-yellow-400"
                      : autoSaveStatus === "saved"
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {autoSaveStatus === "saving" && (
                    <FiSave className="w-4 h-4 animate-pulse" />
                  )}
                  {autoSaveStatus === "saved" && (
                    <FiCheckCircle className="w-4 h-4" />
                  )}
                  {autoSaveStatus === "error" && (
                    <FiAlertCircle className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {autoSaveStatus === "saving"
                      ? "Saving..."
                      : autoSaveStatus === "saved"
                        ? "Saved"
                        : "Save failed"}
                  </span>
                </div>
              )}

              {/* Fullscreen toggle */}
              <button
                onClick={toggleFullscreen}
                className="p-2 text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors"
                title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              >
                {isFullscreen ? (
                  <FiMinimize2 className="w-5 h-5" />
                ) : (
                  <FiMaximize2 className="w-5 h-5" />
                )}
              </button>

              {/* Timer */}
              <Timer
                duration={exam?.duration}
                onTimeUp={handleTimeUp}
                size="large"
                showWarning={true}
                warningThreshold={300}
                criticalThreshold={60}
              />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Progress</span>
              <span>
                {answeredCount} of {questions.length} attempted
              </span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-indigo-600 dark:bg-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Question Card */}
          <div className="flex-1">
            <QuestionCard
              question={questions[currentQuestionIndex]}
              questionIndex={currentQuestionIndex}
              totalQuestions={questions.length}
              selectedAnswers={answers[currentQuestionIndex]?.indices || []}
              onAnswerSelect={handleAnswerSelect}
              onMarkForReview={handleMarkForReview}
              onNavigate={handleNavigate}
              isMarked={markedForReview.has(currentQuestionIndex)}
              showNavigation={true}
              questionNumberPrefix="Q"
              questionNumberSuffix="of"
            />
          </div>

          {/* Question Navigator Sidebar */}
          <div className="lg:w-80 space-y-4">
            <QuestionNavigator
              totalQuestions={questions.length}
              answeredQuestions={Object.keys(answers).map(Number)}
              markedQuestions={Array.from(markedForReview)}
              currentQuestion={currentQuestionIndex}
              onQuestionSelect={handleNavigate}
              visitedQuestions={Array.from(visitedQuestions)}
            />

            {/* Exam Summary Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-3">
                Exam Summary
              </h3>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">
                    Total Questions:
                  </span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {questions.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">
                    Answered:
                  </span>
                  <span className="font-medium text-green-600 dark:text-green-400">
                    {answeredCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">
                    Marked for Review:
                  </span>
                  <span className="font-medium text-yellow-600 dark:text-yellow-400">
                    {markedForReview.size}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">
                    Unanswered:
                  </span>
                  <span className="font-medium text-gray-600 dark:text-gray-400">
                    {questions.length - answeredCount}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setShowSubmitModal(true)}
                  disabled={submitting}
                  className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Exam"}
                </button>
              </div>
            </div>

            {/* Instructions Card */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start space-x-2">
                <FiShield className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800 dark:text-blue-300 text-sm mb-2">
                    Exam Guidelines
                  </h4>
                  <ul className="space-y-1 text-xs text-blue-700 dark:text-blue-400">
                    {exam?.instructions.map((instruction, idx) => (
                      <li key={idx} className="flex items-start space-x-1">
                        <span>•</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Switch Warning */}
      <AnimatePresence>
        {showExitWarning && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg shadow-lg px-6 py-3 flex items-center space-x-3">
              <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              <span className="text-red-700 dark:text-red-400 font-medium">
                Warning: Tab switching detected! ({tabSwitchCount} times)
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connection Status */}
      <AnimatePresence>
        {connectionStatus === "offline" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg shadow-lg px-4 py-2 flex items-center space-x-2">
              <FiAlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-sm text-red-700 dark:text-red-400">
                No internet connection
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setShowSubmitModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Submit Exam
                </h3>
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <FiAlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-yellow-700 dark:text-yellow-400 text-sm font-medium mb-2">
                        Please review before submitting:
                      </p>
                      <ul className="space-y-1 text-xs text-yellow-600 dark:text-yellow-500">
                        <li>• Answered: {answeredCount} questions</li>
                        <li>
                          • Marked for review: {markedForReview.size} questions
                        </li>
                        <li>
                          • Unanswered: {questions.length - answeredCount}{" "}
                          questions
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Once submitted, you cannot change your answers. Are you sure
                  you want to submit?
                </p>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowSubmitModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setShowSubmitModal(false);
                      handleSubmitExam();
                    }}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Exam"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StartExam;
