// client/src/components/QuestionCard.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCheckCircle, 
  FiCircle, 
  FiFlag, 
  FiChevronLeft, 
  FiChevronRight,
  FiHelpCircle,
  FiImage,
  FiCode,
  FiAlertCircle,
  FiBookmark,
  FiCheckSquare,
  FiSquare
} from 'react-icons/fi';

const QuestionCard = ({
  question,
  questionIndex,
  totalQuestions,
  selectedAnswers = [],
  onAnswerSelect,
  onMarkForReview,
  onNavigate,
  isMarked = false,
  isDisabled = false,
  showNavigation = true,
  showMarkForReview = true,
  className = '',
  questionNumberPrefix = 'Question',
  questionNumberSuffix = 'of',
}) => {
  
  const [localSelectedAnswers, setLocalSelectedAnswers] = useState(selectedAnswers);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Update local state when props change
  useEffect(() => {
    setLocalSelectedAnswers(selectedAnswers);
  }, [selectedAnswers]);

  // Determine question type
  const questionType = useMemo(() => {
    if (question?.type) return question.type;
    
    // Auto-detect based on correctAnswers if type not specified
    if (question?.correctAnswers) {
      if (Array.isArray(question.correctAnswers)) {
        return question.correctAnswers.length > 1 ? 'multiple' : 'single';
      }
    }
    
    // Check options to determine
    if (question?.options) {
      if (question.options.length === 2 && 
          question.options.some(opt => opt.toLowerCase() === 'true' || opt.toLowerCase() === 'false')) {
        return 'truefalse';
      }
    }
    
    return 'single'; // Default to single choice
  }, [question]);

  // Handle answer selection
  const handleAnswerSelect = useCallback((optionIndex, optionValue) => {
    if (isDisabled) return;

    let newSelectedAnswers;
    
    switch (questionType) {
      case 'multiple':
        // Toggle selection for multiple choice
        newSelectedAnswers = localSelectedAnswers.includes(optionIndex)
          ? localSelectedAnswers.filter(idx => idx !== optionIndex)
          : [...localSelectedAnswers, optionIndex].sort();
        break;
        
      case 'single':
      case 'truefalse':
        // Single selection
        newSelectedAnswers = [optionIndex];
        break;
        
      default:
        newSelectedAnswers = [optionIndex];
    }

    setLocalSelectedAnswers(newSelectedAnswers);
    
    // Call parent callback with selected answer indices and values
    if (onAnswerSelect) {
      const selectedValues = newSelectedAnswers.map(idx => question.options[idx]);
      onAnswerSelect(questionIndex, newSelectedAnswers, selectedValues);
    }
  }, [questionIndex, question?.options, questionType, localSelectedAnswers, onAnswerSelect, isDisabled]);

  // Handle navigation
  const handleNavigation = useCallback((direction) => {
    if (onNavigate) {
      onNavigate(direction);
    }
  }, [onNavigate]);

  // Handle mark for review
  const handleMarkForReview = useCallback(() => {
    if (onMarkForReview && !isDisabled) {
      onMarkForReview(questionIndex);
    }
  }, [questionIndex, onMarkForReview, isDisabled]);

  // Render question image if present
  const renderQuestionImage = () => {
    if (!question?.image) return null;

    return (
      <div className="mt-4 relative">
        <div 
          className="relative rounded-lg overflow-hidden cursor-pointer group"
          onClick={() => setShowImageModal(true)}
        >
          <img
            src={question.image}
            alt="Question illustration"
            className="max-h-48 w-auto rounded-lg border border-gray-200 dark:border-gray-700 group-hover:opacity-90 transition-opacity"
            onError={() => setImageError(true)}
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
            <FiImage className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Image Modal */}
        <AnimatePresence>
          {showImageModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
              onClick={() => setShowImageModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative max-w-4xl max-h-[90vh]"
              >
                <img
                  src={question.image}
                  alt="Question illustration enlarged"
                  className="max-w-full max-h-[90vh] object-contain rounded-lg"
                />
                <button
                  onClick={() => setShowImageModal(false)}
                  className="absolute top-2 right-2 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {imageError && (
          <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400 flex items-center space-x-1">
            <FiAlertCircle className="w-4 h-4" />
            <span>Image failed to load</span>
          </div>
        )}
      </div>
    );
  };

  // Render code snippet if present
  const renderCodeSnippet = () => {
    if (!question?.code) return null;

    return (
      <div className="mt-4 bg-gray-900 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-gray-800">
          <div className="flex items-center space-x-2">
            <FiCode className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">Code Snippet</span>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(question.code)}
            className="text-xs text-gray-400 hover:text-white transition-colors"
          >
            Copy
          </button>
        </div>
        <pre className="p-4 text-sm text-gray-300 overflow-x-auto">
          <code>{question.code}</code>
        </pre>
      </div>
    );
  };

  // Render answer options based on question type
  const renderOptions = () => {
    if (!question?.options || question.options.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No options available for this question.
        </div>
      );
    }

    return (
      <div className="space-y-3 mt-6">
        {question.options.map((option, idx) => {
          const isSelected = localSelectedAnswers.includes(idx);
          const optionLetter = String.fromCharCode(65 + idx); // A, B, C, D...

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => handleAnswerSelect(idx, option)}
              className={`
                relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
                ${isDisabled ? 'cursor-not-allowed opacity-60' : 'hover:shadow-md hover:scale-[1.01]'}
                ${isSelected 
                  ? questionType === 'multiple'
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }
              `}
            >
              <div className="flex items-start space-x-3">
                {/* Option selector (radio/checkbox) */}
                <div className="flex-shrink-0 mt-0.5">
                  {questionType === 'multiple' ? (
                    isSelected ? (
                      <FiCheckSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    ) : (
                      <FiSquare className="w-5 h-5 text-gray-400" />
                    )
                  ) : (
                    isSelected ? (
                      <FiCheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <FiCircle className="w-5 h-5 text-gray-400" />
                    )
                  )}
                </div>

                {/* Option content */}
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {optionLetter}.
                    </span>
                    <span className="text-gray-800 dark:text-gray-200">
                      {option}
                    </span>
                  </div>

                  {/* Option metadata (if any) */}
                  {question.optionMetadata && question.optionMetadata[idx] && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {question.optionMetadata[idx]}
                    </p>
                  )}
                </div>

                {/* Selected indicator for multiple choice */}
                {questionType === 'multiple' && isSelected && (
                  <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                    Selected
                  </span>
                )}
              </div>

              {/* Selection highlight animation */}
              {isSelected && (
                <motion.div
                  layoutId="selectionHighlight"
                  className={`absolute inset-0 rounded-lg pointer-events-none ${
                    questionType === 'multiple'
                      ? 'bg-purple-500 opacity-5'
                      : 'bg-indigo-500 opacity-5'
                  }`}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    );
  };

  // Render question metadata (difficulty, topic, etc.)
  const renderMetadata = () => {
    if (!question?.difficulty && !question?.topic && !question?.marks) return null;

    return (
      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        {question.difficulty && (
          <span className={`
            px-2 py-1 text-xs rounded-full
            ${question.difficulty === 'easy' && 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}
            ${question.difficulty === 'medium' && 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'}
            ${question.difficulty === 'hard' && 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}
          `}>
            {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
          </span>
        )}
        {question.topic && (
          <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full">
            {question.topic}
          </span>
        )}
        {question.marks && (
          <span className="px-2 py-1 text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full">
            {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
          </span>
        )}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`
        bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden
        border border-gray-200 dark:border-gray-700
        ${className}
      `}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Question number */}
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {questionNumberPrefix} {questionIndex + 1} {questionNumberSuffix} {totalQuestions}
            </span>
            
            {/* Question type indicator */}
            <span className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
              {questionType === 'single' && 'Single Choice'}
              {questionType === 'multiple' && 'Multiple Choice'}
              {questionType === 'truefalse' && 'True/False'}
            </span>

            {/* Mark for review indicator */}
            {isMarked && (
              <span className="flex items-center space-x-1 text-xs text-yellow-600 dark:text-yellow-400">
                <FiFlag className="w-3 h-3" />
                <span>Marked for review</span>
              </span>
            )}
          </div>

          {/* Mark for review button */}
          {showMarkForReview && !isDisabled && (
            <button
              onClick={handleMarkForReview}
              className={`
                flex items-center space-x-1 px-3 py-1 rounded-lg text-sm transition-all
                ${isMarked 
                  ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }
              `}
            >
              <FiFlag className={`w-4 h-4 ${isMarked ? 'fill-current' : ''}`} />
              <span>{isMarked ? 'Marked' : 'Mark for Review'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Content */}
      <div className="p-6">
        {/* Question text */}
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <p className="text-gray-900 dark:text-white font-medium text-lg">
            {question?.text || 'Question text not available'}
          </p>
        </div>

        {/* Question image */}
        {renderQuestionImage()}

        {/* Code snippet */}
        {renderCodeSnippet()}

        {/* Answer options */}
        {renderOptions()}

        {/* Question metadata */}
        {renderMetadata()}

        {/* Hint (if available) */}
        {question?.hint && !isDisabled && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-start space-x-2">
              <FiHelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase">Hint</span>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">{question.hint}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      {showNavigation && !isDisabled && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="flex justify-between items-center">
            <button
              onClick={() => handleNavigation('prev')}
              disabled={questionIndex === 0}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-lg transition-all
                ${questionIndex === 0
                  ? 'opacity-50 cursor-not-allowed bg-gray-200 dark:bg-gray-700'
                  : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600'
                }
              `}
            >
              <FiChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {/* Question status indicators */}
            <div className="flex items-center space-x-2">
              {Array.from({ length: Math.min(5, totalQuestions) }).map((_, idx) => {
                const questionNum = questionIndex - 2 + idx;
                if (questionNum < 0 || questionNum >= totalQuestions) return null;
                
                return (
                  <button
                    key={questionNum}
                    onClick={() => onNavigate && onNavigate(questionNum - questionIndex)}
                    className={`
                      w-8 h-8 rounded-lg text-sm font-medium transition-all
                      ${questionNum === questionIndex
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }
                    `}
                  >
                    {questionNum + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handleNavigation('next')}
              disabled={questionIndex === totalQuestions - 1}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-lg transition-all
                ${questionIndex === totalQuestions - 1
                  ? 'opacity-50 cursor-not-allowed bg-gray-200 dark:bg-gray-700'
                  : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600'
                }
              `}
            >
              <span>Next</span>
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// Question Navigator Sidebar Component
export const QuestionNavigator = ({
  totalQuestions,
  answeredQuestions,
  markedQuestions,
  currentQuestion,
  onQuestionSelect,
  visitedQuestions = [],
  className = '',
}) => {
  
  const getQuestionStatus = (index) => {
    if (markedQuestions?.includes(index)) return 'marked';
    if (answeredQuestions?.includes(index)) return 'answered';
    if (visitedQuestions?.includes(index)) return 'visited';
    return 'unvisited';
  };

  const statusColors = {
    answered: 'bg-green-500 hover:bg-green-600 text-white',
    marked: 'bg-yellow-500 hover:bg-yellow-600 text-white',
    visited: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700',
    unvisited: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700',
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Question Navigator
      </h3>
      
      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Answered</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-yellow-500 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Marked</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-indigo-200 dark:bg-indigo-900/50 border border-indigo-300 dark:border-indigo-700 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Visited</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Unvisited</span>
        </div>
      </div>

      {/* Question Grid */}
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: totalQuestions }).map((_, idx) => {
          const status = getQuestionStatus(idx);
          return (
            <button
              key={idx}
              onClick={() => onQuestionSelect(idx)}
              className={`
                aspect-square rounded-lg text-sm font-medium transition-all
                ${statusColors[status]}
                ${idx === currentQuestion ? 'ring-2 ring-indigo-600 dark:ring-indigo-400' : ''}
              `}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Answered:</span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {answeredQuestions?.length || 0}/{totalQuestions}
          </span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span className="text-gray-600 dark:text-gray-400">Marked:</span>
          <span className="font-semibold text-gray-900 dark:text-white">
            {markedQuestions?.length || 0}
          </span>
        </div>
      </div>
    </div>
  );
};

// Question Review Card (for results page)
export const QuestionReviewCard = ({
  question,
  userAnswer,
  correctAnswer,
  isCorrect,
  explanation,
}) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 ${
      isCorrect 
        ? 'border-green-500' 
        : 'border-red-500'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {question.text}
        </h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          isCorrect
            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
        }`}>
          {isCorrect ? 'Correct' : 'Incorrect'}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Your Answer:</span>
          <p className={`mt-1 ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {userAnswer}
          </p>
        </div>

        {!isCorrect && (
          <div>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Correct Answer:</span>
            <p className="mt-1 text-green-600 dark:text-green-400">{correctAnswer}</p>
          </div>
        )}

        {explanation && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Explanation:</span>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionCard;