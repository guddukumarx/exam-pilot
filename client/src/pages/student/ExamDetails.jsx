// client/src/pages/student/ExamDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiClock,
  FiBookOpen,
  FiAward,
  FiCalendar,
  FiUsers,
  FiStar,
  FiBarChart2,
  FiCheckCircle,
  FiAlertCircle,
  FiPlayCircle,
  FiChevronRight,
} from "react-icons/fi";
import { format } from "date-fns";
import Loader from "../../components/Loader";
import examService from "../../services/examService";

const ExamDetails = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchExamDetails();
  }, [examId]);

  const fetchExamDetails = async () => {
    setLoading(true);
    try {
      const data = await examService.getExamById(examId);
      setExam(data);
    } catch (err) {
      setError("Failed to load exam details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading exam details..." />
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            {error || "Exam not found"}
          </h2>
          <button
            onClick={() => navigate("/student/exams")}
            className="mt-4 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            Back to Exams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {exam.title}
              </h1>
              <p className="text-indigo-100 text-lg">{exam.category}</p>
            </div>
            <button
              onClick={() => navigate(`/student/exam/${examId}`)}
              className="mt-4 md:mt-0 px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
            >
              <FiPlayCircle className="w-5 h-5" />
              <span>Start Exam Now</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
                About this Exam
              </h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {exam.description}
              </p>
            </div>

            {/* What You'll Learn */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
                Topics Covered
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {exam.topics?.map((topic, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <FiCheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {topic}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
                Exam Instructions
              </h2>
              <ul className="space-y-3">
                {exam.instructions?.map((instruction, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <span className="w-5 h-5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {instruction}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column - Stats & Actions */}
          <div className="space-y-6">
            {/* Info Cards */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Exam Details
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiClock className="w-4 h-4" />
                    <span>Duration</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {exam.duration} minutes
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiBookOpen className="w-4 h-4" />
                    <span>Questions</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {exam.totalQuestions}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiAward className="w-4 h-4" />
                    <span>Total Marks</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {exam.totalMarks}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiBarChart2 className="w-4 h-4" />
                    <span>Passing Marks</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {exam.passingMarks}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiCalendar className="w-4 h-4" />
                    <span>Available From</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {format(new Date(exam.startDate), "MMM dd, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiCalendar className="w-4 h-4" />
                    <span>Available Until</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {format(new Date(exam.endDate), "MMM dd, yyyy")}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Statistics
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiUsers className="w-4 h-4" />
                    <span>Total Attempts</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {exam.totalAttempts}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiStar className="w-4 h-4" />
                    <span>Average Score</span>
                  </div>
                  <span className="font-medium text-green-600 dark:text-green-400">
                    {exam.averageScore}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                    <FiAward className="w-4 h-4" />
                    <span>Pass Rate</span>
                  </div>
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    {exam.passRate}%
                  </span>
                </div>
              </div>
            </div>

            {/* Difficulty Badge */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Difficulty Level
              </h3>
              <div
                className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                  exam.difficulty === "Easy"
                    ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                    : exam.difficulty === "Medium"
                      ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                      : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                }`}
              >
                {exam.difficulty}
              </div>
            </div>

            {/* Tags */}
            {exam.tags && exam.tags.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {exam.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={() => navigate(`/student/exam/${examId}`)}
              className="w-full px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
            >
              <FiPlayCircle className="w-5 h-5" />
              <span>Start Exam Now</span>
              <FiChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamDetails;
