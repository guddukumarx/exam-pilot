// client/src/hooks/useExamQuestions.js
import { useState, useCallback, useMemo, useEffect } from "react";

/**
 * Custom hook for managing exam questions state
 * @param {Array} initialQuestions - Initial questions array
 * @param {Object} options - Configuration options
 * @param {boolean} options.saveProgress - Whether to save progress to localStorage
 * @param {string} options.examId - Exam ID for localStorage key
 * @returns {Object} Exam questions state and controls
 */
export const useExamQuestions = (initialQuestions = [], options = {}) => {
  const { saveProgress = false, examId = null } = options;

  // State
  const [questions, setQuestions] = useState(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState(new Set());
  const [visitedQuestions, setVisitedQuestions] = useState(new Set([0]));
  const [questionTimes, setQuestionTimes] = useState({});
  const [startTime, setStartTime] = useState(Date.now());

  // Load saved progress from localStorage
  useEffect(() => {
    if (saveProgress && examId) {
      const saved = localStorage.getItem(`exam_progress_${examId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setAnswers(parsed.answers || {});
          setMarkedForReview(new Set(parsed.markedForReview || []));
          setVisitedQuestions(new Set(parsed.visitedQuestions || [0]));
          setCurrentIndex(parsed.currentIndex || 0);
        } catch (error) {
          console.error("Failed to load saved progress:", error);
        }
      }
    }
  }, [saveProgress, examId]);

  // Save progress to localStorage
  useEffect(() => {
    if (saveProgress && examId && Object.keys(answers).length > 0) {
      const progress = {
        answers,
        markedForReview: Array.from(markedForReview),
        visitedQuestions: Array.from(visitedQuestions),
        currentIndex,
        timestamp: Date.now(),
      };
      localStorage.setItem(`exam_progress_${examId}`, JSON.stringify(progress));
    }
  }, [
    answers,
    markedForReview,
    visitedQuestions,
    currentIndex,
    saveProgress,
    examId,
  ]);

  // Track time spent on each question
  useEffect(() => {
    if (!startTime) return;

    const interval = setInterval(() => {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      setQuestionTimes((prev) => ({
        ...prev,
        [currentIndex]: (prev[currentIndex] || 0) + 1,
      }));
      setStartTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, startTime]);

  // Current question
  const currentQuestion = useMemo(() => {
    return questions[currentIndex] || null;
  }, [questions, currentIndex]);

  // Statistics
  const answeredCount = useMemo(() => {
    return Object.keys(answers).length;
  }, [answers]);

  const markedCount = useMemo(() => {
    return markedForReview.size;
  }, [markedForReview]);

  const visitedCount = useMemo(() => {
    return visitedQuestions.size;
  }, [visitedQuestions]);

  const totalQuestions = useMemo(() => {
    return questions.length;
  }, [questions]);

  const unansweredCount = useMemo(() => {
    return totalQuestions - answeredCount;
  }, [totalQuestions, answeredCount]);

  const completionPercentage = useMemo(() => {
    return totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;
  }, [answeredCount, totalQuestions]);

  /**
   * Handle answer selection
   * @param {number} questionIndex - Question index
   * @param {Array} selectedIndices - Selected option indices
   * @param {Array} selectedValues - Selected option values
   */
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

  /**
   * Handle mark for review toggle
   * @param {number} questionIndex - Question index
   */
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

  /**
   * Handle navigation between questions
   * @param {number|string} direction - Next index or 'next'/'prev'
   */
  const handleNavigate = useCallback(
    (direction) => {
      setCurrentIndex((prev) => {
        let newIndex;

        if (typeof direction === "number") {
          newIndex = direction;
        } else {
          newIndex = direction === "next" ? prev + 1 : prev - 1;
        }

        // Ensure index is within bounds
        newIndex = Math.max(0, Math.min(newIndex, questions.length - 1));

        // Mark as visited
        setVisitedQuestions(
          (prevVisited) => new Set([...prevVisited, newIndex]),
        );

        return newIndex;
      });
    },
    [questions.length],
  );

  /**
   * Navigate to next question
   */
  const goToNext = useCallback(() => {
    handleNavigate("next");
  }, [handleNavigate]);

  /**
   * Navigate to previous question
   */
  const goToPrevious = useCallback(() => {
    handleNavigate("prev");
  }, [handleNavigate]);

  /**
   * Navigate to first question
   */
  const goToFirst = useCallback(() => {
    handleNavigate(0);
  }, [handleNavigate]);

  /**
   * Navigate to last question
   */
  const goToLast = useCallback(() => {
    handleNavigate(questions.length - 1);
  }, [handleNavigate, questions.length]);

  /**
   * Get question status
   * @param {number} index - Question index
   * @returns {string} - Status: 'answered', 'marked', 'visited', 'unvisited'
   */
  const getQuestionStatus = useCallback(
    (index) => {
      if (markedForReview.has(index)) return "marked";
      if (answers[index]) return "answered";
      if (visitedQuestions.has(index)) return "visited";
      return "unvisited";
    },
    [answers, markedForReview, visitedQuestions],
  );

  /**
   * Check if question is answered
   * @param {number} index - Question index
   * @returns {boolean} - True if answered
   */
  const isAnswered = useCallback(
    (index) => {
      return !!answers[index];
    },
    [answers],
  );

  /**
   * Check if question is marked for review
   * @param {number} index - Question index
   * @returns {boolean} - True if marked
   */
  const isMarked = useCallback(
    (index) => {
      return markedForReview.has(index);
    },
    [markedForReview],
  );

  /**
   * Check if question is visited
   * @param {number} index - Question index
   * @returns {boolean} - True if visited
   */
  const isVisited = useCallback(
    (index) => {
      return visitedQuestions.has(index);
    },
    [visitedQuestions],
  );

  /**
   * Clear answer for a question
   * @param {number} index - Question index
   */
  const clearAnswer = useCallback((index) => {
    setAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[index];
      return newAnswers;
    });
  }, []);

  /**
   * Clear all answers
   */
  const clearAllAnswers = useCallback(() => {
    setAnswers({});
  }, []);

  /**
   * Reset all progress
   */
  const resetProgress = useCallback(() => {
    setAnswers({});
    setMarkedForReview(new Set());
    setVisitedQuestions(new Set([0]));
    setCurrentIndex(0);
    setQuestionTimes({});
    setStartTime(Date.now());

    if (saveProgress && examId) {
      localStorage.removeItem(`exam_progress_${examId}`);
    }
  }, [saveProgress, examId]);

  /**
   * Get all answers formatted for submission
   * @returns {Object} - Formatted answers
   */
  const getFormattedAnswers = useCallback(() => {
    return Object.entries(answers).map(([index, answer]) => ({
      questionIndex: parseInt(index),
      questionId: questions[parseInt(index)]?.id,
      selectedIndices: answer.indices,
      selectedValues: answer.values,
      timeSpent: questionTimes[parseInt(index)] || 0,
    }));
  }, [answers, questions, questionTimes]);

  /**
   * Get summary statistics
   * @returns {Object} - Summary object
   */
  const getSummary = useCallback(() => {
    return {
      total: totalQuestions,
      answered: answeredCount,
      unanswered: unansweredCount,
      marked: markedCount,
      visited: visitedCount,
      completionPercentage,
      currentIndex,
      timeSpent: Object.values(questionTimes).reduce((a, b) => a + b, 0),
    };
  }, [
    totalQuestions,
    answeredCount,
    unansweredCount,
    markedCount,
    visitedCount,
    completionPercentage,
    currentIndex,
    questionTimes,
  ]);

  return {
    // State
    questions,
    currentQuestion,
    currentIndex,
    answers,
    markedForReview: Array.from(markedForReview),
    visitedQuestions: Array.from(visitedQuestions),
    questionTimes,

    // Statistics
    totalQuestions,
    answeredCount,
    unansweredCount,
    markedCount,
    visitedCount,
    completionPercentage,

    // Navigation
    handleNavigate,
    goToNext,
    goToPrevious,
    goToFirst,
    goToLast,
    hasNext: currentIndex < totalQuestions - 1,
    hasPrevious: currentIndex > 0,

    // Answer management
    handleAnswerSelect,
    clearAnswer,
    clearAllAnswers,
    getFormattedAnswers,

    // Mark for review
    handleMarkForReview,
    isMarked,

    // Status checks
    getQuestionStatus,
    isAnswered,
    isVisited,

    // Progress management
    resetProgress,
    getSummary,

    // Bulk operations
    setQuestions,
  };
};

export default useExamQuestions;
