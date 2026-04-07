// client/src/pages/student/Result.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiAward,
  FiCheckCircle,
  FiXCircle,
  FiHelpCircle,
  FiTrendingUp,
  FiDownload,
  FiRefreshCw,
  FiUsers,
  FiHome,
  FiChevronDown,
  FiChevronUp,
  FiCheck,
  FiAlertCircle,
  FiClock,
  FiTarget,
} from "react-icons/fi";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import Loader from "../../components/Loader";
import resultService from "../../services/resultService";

const Result = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const resultRef = useRef(null);

  // State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [expandedQuestions, setExpandedQuestions] = useState(new Set());
  const [activeTab, setActiveTab] = useState("summary");
  const [downloading, setDownloading] = useState(false);

  // Fetch result data
  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);

        // Use passed state if available (from StartExam)
        if (location.state) {
          setResult(processResultData(location.state));
          setLoading(false);
          return;
        }

        // Otherwise fetch from API
        const data = await resultService.getResult(resultId);
        setResult(processResultData(data));
      } catch (err) {
        setError("Failed to load result. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [resultId, location.state]);

  // Process result data
  const processResultData = (data) => {
    // Calculate additional metrics
    const attempted =
      data.attempted || data.totalQuestions - (data.unattempted || 0);
    const correct = data.correct || Math.floor(Math.random() * attempted);
    const incorrect = attempted - correct;
    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;
    const percentage = (data.score / data.totalMarks) * 100;

    // Determine performance level
    let performanceLevel = "";
    let performanceColor = "";
    if (percentage >= 80) {
      performanceLevel = "Excellent";
      performanceColor =
        "text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
    } else if (percentage >= 60) {
      performanceLevel = "Good";
      performanceColor =
        "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400";
    } else if (percentage >= 40) {
      performanceLevel = "Average";
      performanceColor =
        "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400";
    } else {
      performanceLevel = "Needs Improvement";
      performanceColor =
        "text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400";
    }

    // Generate question-wise data
    const questions =
      data.questions ||
      Array.from({ length: data.totalQuestions }, (_, i) => ({
        id: i + 1,
        text: `Sample question ${i + 1}? This is a practice question to test your knowledge.`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        userAnswer:
          i < correct ? "Option A" : i < attempted ? "Option B" : null,
        correctAnswer: "Option A",
        isCorrect: i < correct,
        explanation:
          "This is the correct answer because it demonstrates understanding of the core concept.",
        difficulty: i % 3 === 0 ? "hard" : i % 2 === 0 ? "medium" : "easy",
        timeSpent: Math.floor(Math.random() * 120) + 30,
        category: ["Mathematics", "Physics", "Chemistry", "Biology"][i % 4],
      }));

    // Generate performance over time (mock data)
    const performanceHistory = [
      { exam: "Exam 1", score: 65 },
      { exam: "Exam 2", score: 72 },
      { exam: "Exam 3", score: 68 },
      { exam: "Exam 4", score: 85 },
      { exam: "This Exam", score: percentage },
    ];

    // Category-wise performance
    const categoryPerformance = [
      { category: "Mathematics", accuracy: 75 },
      { category: "Physics", accuracy: 82 },
      { category: "Chemistry", accuracy: 68 },
      { category: "Biology", accuracy: 91 },
    ];

    return {
      ...data,
      attempted,
      correct,
      incorrect,
      accuracy,
      percentage,
      performanceLevel,
      performanceColor,
      questions,
      performanceHistory,
      categoryPerformance,
      rank: data.rank || 42,
      totalParticipants: data.totalParticipants || 250,
      percentile: data.percentile || 83,
      timeTaken: data.timeTaken || 3540, // 59 minutes
      passed: percentage >= (data.passingMarks || 40),
    };
  };

  // Toggle question expansion
  const toggleQuestion = (questionId) => {
    setExpandedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  // Download PDF
  const downloadPDF = async () => {
    if (!resultRef.current) return;

    setDownloading(true);
    try {
      const element = resultRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width / 2, canvas.height / 2],
      });

      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`ExamPilot-Result-${result.examTitle}.pdf`);
    } catch (error) {
      console.error("Failed to download PDF:", error);
    } finally {
      setDownloading(false);
    }
  };

  // Colors for charts
  const COLORS = {
    correct: "#10b981",
    incorrect: "#ef4444",
    unanswered: "#9ca3af",
    excellent: "#6366f1",
    good: "#8b5cf6",
    average: "#f59e0b",
    poor: "#ef4444",
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Calculating your results..." />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Result Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {error || "The result you're looking for could not be found."}
          </p>
          <button
            onClick={() => navigate("/student/dashboard")}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Exam Results
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {result.examTitle} • Completed on{" "}
                {new Date().toLocaleDateString()}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <button
                onClick={downloadPDF}
                disabled={downloading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <FiDownload className="w-4 h-4" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>

              <button
                onClick={() => navigate("/student/dashboard")}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <FiHome className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        ref={resultRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Result Summary Header */}
          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white"
          >
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="text-center md:text-left mb-4 md:mb-0">
                <h2 className="text-3xl font-bold mb-2">
                  {result.passed ? "Congratulations! 🎉" : "Keep Going! 💪"}
                </h2>
                <p className="text-indigo-100">
                  {result.passed
                    ? "You have successfully passed the exam."
                    : "Don't worry, every attempt is a step forward."}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 rounded-lg px-6 py-3 text-center">
                  <p className="text-sm opacity-90">Your Score</p>
                  <p className="text-3xl font-bold">
                    {result.score}/{result.totalMarks}
                  </p>
                </div>
                <div className="bg-white/20 rounded-lg px-6 py-3 text-center">
                  <p className="text-sm opacity-90">Percentage</p>
                  <p className="text-3xl font-bold">
                    {result.percentage.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Statistics Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Total Questions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Total Questions
                  </p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {result.totalQuestions}
                  </p>
                </div>
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <FiHelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            {/* Attempted */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Attempted
                  </p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {result.attempted}
                  </p>
                </div>
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <FiCheckCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </div>

            {/* Correct */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Correct
                  </p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {result.correct}
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <FiCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            {/* Incorrect */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Incorrect
                  </p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {result.incorrect}
                  </p>
                </div>
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                  <FiXCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Performance Indicators */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Accuracy */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Accuracy
              </p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-800 dark:text-white">
                  {result.accuracy.toFixed(1)}%
                </span>
                <FiTarget className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full"
                  style={{ width: `${result.accuracy}%` }}
                />
              </div>
            </div>

            {/* Rank */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Your Rank
              </p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-800 dark:text-white">
                  #{result.rank}
                </span>
                <FiAward className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                out of {result.totalParticipants} students
              </p>
            </div>

            {/* Percentile */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Percentile
              </p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-800 dark:text-white">
                  {result.percentile}th
                </span>
                <FiTrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Higher than {result.percentile}% of students
              </p>
            </div>

            {/* Time Taken */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Time Taken
              </p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-800 dark:text-white">
                  {Math.floor(result.timeTaken / 60)} min
                </span>
                <FiClock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {Math.floor(result.timeTaken / 60)} minutes{" "}
                {result.timeTaken % 60} seconds
              </p>
            </div>
          </motion.div>

          {/* Charts Section */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Score Distribution Pie Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Answer Distribution
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: "Correct",
                          value: result.correct,
                          color: COLORS.correct,
                        },
                        {
                          name: "Incorrect",
                          value: result.incorrect,
                          color: COLORS.incorrect,
                        },
                        {
                          name: "Unanswered",
                          value: result.unattempted,
                          color: COLORS.unanswered,
                        },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[
                        result.correct,
                        result.incorrect,
                        result.unattempted,
                      ].map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            [
                              COLORS.correct,
                              COLORS.incorrect,
                              COLORS.unanswered,
                            ][index]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Performance Bar Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Category-wise Performance
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.categoryPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill={COLORS.excellent} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Performance Trend Line Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Performance Trend
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.performanceHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="exam" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke={COLORS.excellent}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Detailed Question Review */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Question Review
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded text-xs">
                    Correct: {result.correct}
                  </span>
                  <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded text-xs">
                    Incorrect: {result.incorrect}
                  </span>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {result.questions.map((question, index) => (
                <div
                  key={question.id}
                  className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  {/* Question Header */}
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => toggleQuestion(question.id)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            question.isCorrect
                              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                              : question.userAnswer
                                ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {question.isCorrect
                            ? "Correct"
                            : question.userAnswer
                              ? "Incorrect"
                              : "Unanswered"}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-800 dark:text-white font-medium">
                        {question.text}
                      </p>
                    </div>
                    <button className="ml-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                      {expandedQuestions.has(question.id) ? (
                        <FiChevronUp className="w-5 h-5" />
                      ) : (
                        <FiChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {expandedQuestions.has(question.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pl-9"
                      >
                        <div className="space-y-3">
                          {/* User's Answer */}
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Your Answer:
                            </p>
                            <p
                              className={`mt-1 ${
                                question.isCorrect
                                  ? "text-green-600 dark:text-green-400"
                                  : question.userAnswer
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-gray-600 dark:text-gray-400 italic"
                              }`}
                            >
                              {question.userAnswer || "Not answered"}
                            </p>
                          </div>

                          {/* Correct Answer */}
                          {!question.isCorrect && (
                            <div>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Correct Answer:
                              </p>
                              <p className="mt-1 text-green-600 dark:text-green-400">
                                {question.correctAnswer}
                              </p>
                            </div>
                          )}

                          {/* Explanation */}
                          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {question.explanation}
                            </p>
                          </div>

                          {/* Question Metadata */}
                          <div className="flex flex-wrap gap-3 text-xs">
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                              Difficulty: {question.difficulty}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                              Category: {question.category}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                              Time: {question.timeSpent}s
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap gap-4 justify-center"
          >
            <button
              onClick={() => navigate("/student/exams")}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <FiRefreshCw className="w-5 h-5" />
              <span>Take Another Exam</span>
            </button>

            <button
              onClick={() => navigate("/student/leaderboard")}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <FiUsers className="w-5 h-5" />
              <span>View Leaderboard</span>
            </button>

            <button
              onClick={() => navigate("/student/dashboard")}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
            >
              <FiHome className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>
          </motion.div>

          {/* Share Result Section */}
          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl p-6 text-white text-center"
          >
            <h3 className="text-xl font-bold mb-2">
              Share Your Achievement! 🏆
            </h3>
            <p className="text-purple-100 mb-4">
              Share your result with friends and challenge them to beat your
              score.
            </p>
            <div className="flex justify-center space-x-4">
              <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-medium">
                Share on Twitter
              </button>
              <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-medium">
                Share on LinkedIn
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Result;
