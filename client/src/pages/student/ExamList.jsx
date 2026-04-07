// client/src/pages/student/ExamList.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiClock,
  FiBookOpen,
  FiAward,
  FiCalendar,
  FiChevronDown,
  FiX,
  FiSliders,
  FiGrid,
  FiList,
  FiTrendingUp,
  FiStar,
  FiBarChart2,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";
import { useInView } from "react-intersection-observer";
import Loader from "../../components/Loader";

const ExamList = () => {
  const navigate = useNavigate();
  const { ref: loadMoreRef, inView } = useInView();

  // State management
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    categories: [],
    difficulty: [],
    status: [],
    duration: "",
    sortBy: "newest",
  });

  // Available filter options
  const filterOptions = {
    categories: [
      "Mathematics",
      "Science",
      "Language",
      "Programming",
      "History",
      "Geography",
    ],
    difficulty: ["Easy", "Medium", "Hard"],
    status: ["Upcoming", "Live", "Completed"],
    sortOptions: [
      { value: "newest", label: "Newest First" },
      { value: "oldest", label: "Oldest First" },
      { value: "highest-marks", label: "Highest Marks" },
      { value: "lowest-marks", label: "Lowest Marks" },
      { value: "shortest-duration", label: "Shortest Duration" },
      { value: "longest-duration", label: "Longest Duration" },
      { value: "most-popular", label: "Most Popular" },
    ],
  };

  // Fetch exams data
  const fetchExams = useCallback(async (pageNum = 1, reset = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      // Simulate API call - Replace with actual API
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock data generation
      const mockExams = generateMockExams(pageNum);

      setExams((prev) => (reset ? mockExams : [...prev, ...mockExams]));
      setTotalPages(5); // Mock total pages
      setHasMore(pageNum < 5);
    } catch (err) {
      setError("Failed to load exams. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Generate mock exams (replace with actual API data)
  const generateMockExams = (pageNum) => {
    const baseExams = [];
    const startIndex = (pageNum - 1) * 9;

    for (let i = 0; i < 9; i++) {
      const index = startIndex + i;
      const categories = filterOptions.categories;
      const difficulties = filterOptions.difficulty;
      const statuses = ["Upcoming", "Live", "Completed"];

      const category = categories[index % categories.length];
      const difficulty = difficulties[index % difficulties.length];
      const status = statuses[index % statuses.length];
      const isCompleted = status === "Completed";

      baseExams.push({
        id: index + 1,
        title: `${category} ${difficulty} Exam ${index + 1}`,
        description: `Test your knowledge in ${category} with this comprehensive exam covering all major topics and concepts.`,
        category,
        difficulty,
        status,
        questionsCount: Math.floor(Math.random() * 50) + 20,
        duration: Math.floor(Math.random() * 120) + 30,
        totalMarks: Math.floor(Math.random() * 100) + 50,
        passingMarks: 40,
        enrolledCount: Math.floor(Math.random() * 1000) + 100,
        rating: (Math.random() * 2 + 3).toFixed(1),
        startDate: new Date(
          Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        endDate: new Date(
          Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        instructor: `Instructor ${(index % 5) + 1}`,
        tags: [category, difficulty, "Practice"],
        prerequisites: ["Basic knowledge required"],
        isCompleted,
        score: isCompleted ? Math.floor(Math.random() * 100) : null,
      });
    }

    return baseExams;
  };

  // Initial fetch
  useEffect(() => {
    fetchExams(1, true);
  }, [fetchExams]);

  // Load more when scrolling
  useEffect(() => {
    if (inView && hasMore && !loading && !loadingMore) {
      setPage((prev) => prev + 1);
      fetchExams(page + 1);
    }
  }, [inView, hasMore, loading, loadingMore, page, fetchExams]);

  // Filter and sort exams
  useEffect(() => {
    let result = [...exams];

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (exam) =>
          exam.title.toLowerCase().includes(query) ||
          exam.category.toLowerCase().includes(query) ||
          exam.description.toLowerCase().includes(query),
      );
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      result = result.filter((exam) =>
        filters.categories.includes(exam.category),
      );
    }

    // Apply difficulty filter
    if (filters.difficulty.length > 0) {
      result = result.filter((exam) =>
        filters.difficulty.includes(exam.difficulty),
      );
    }

    // Apply status filter
    if (filters.status.length > 0) {
      result = result.filter((exam) => filters.status.includes(exam.status));
    }

    // Apply sorting
    switch (filters.sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
        break;
      case "highest-marks":
        result.sort((a, b) => b.totalMarks - a.totalMarks);
        break;
      case "lowest-marks":
        result.sort((a, b) => a.totalMarks - b.totalMarks);
        break;
      case "shortest-duration":
        result.sort((a, b) => a.duration - b.duration);
        break;
      case "longest-duration":
        result.sort((a, b) => b.duration - a.duration);
        break;
      case "most-popular":
        result.sort((a, b) => b.enrolledCount - a.enrolledCount);
        break;
      default:
        break;
    }

    setFilteredExams(result);
  }, [exams, searchQuery, filters]);

  // Handle filter changes
  const handleFilterChange = (type, value) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      if (newFilters[type].includes(value)) {
        newFilters[type] = newFilters[type].filter((v) => v !== value);
      } else {
        newFilters[type] = [...newFilters[type], value];
      }
      return newFilters;
    });
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      categories: [],
      difficulty: [],
      status: [],
      duration: "",
      sortBy: "newest",
    });
    setSearchQuery("");
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "Live":
        return "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800";
      case "Upcoming":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800";
      case "Completed":
        return "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-600";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400";
    }
  };

  // Get difficulty badge color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400";
      case "Medium":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400";
      case "Hard":
        return "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400";
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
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

  if (loading && exams.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading available exams..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Available Exams 📚
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Browse and start practicing from our collection of exams
              </p>
            </div>

            {/* View Toggle */}
            <div className="flex items-center space-x-2 mt-4 md:mt-0">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "grid"
                    ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <FiGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "list"
                    ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <FiList className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="mt-6 flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search exams by title, subject, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <FiSliders className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300">Filters</span>
              {(filters.categories.length > 0 ||
                filters.difficulty.length > 0 ||
                filters.status.length > 0) && (
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">
                  {filters.categories.length +
                    filters.difficulty.length +
                    filters.status.length}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, sortBy: e.target.value }))
                }
                className="appearance-none w-full lg:w-48 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 cursor-pointer"
              >
                {filterOptions.sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium text-gray-700 dark:text-gray-300">
                      Filter Exams
                    </h3>
                    <button
                      onClick={clearFilters}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                    >
                      <FiRefreshCw className="w-3 h-3" />
                      <span>Clear all</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Categories */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Categories
                      </label>
                      <div className="space-y-2">
                        {filterOptions.categories.map((category) => (
                          <label
                            key={category}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.categories.includes(category)}
                              onChange={() =>
                                handleFilterChange("categories", category)
                              }
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {category}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Difficulty */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Difficulty
                      </label>
                      <div className="space-y-2">
                        {filterOptions.difficulty.map((level) => (
                          <label
                            key={level}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.difficulty.includes(level)}
                              onChange={() =>
                                handleFilterChange("difficulty", level)
                              }
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {level}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Status
                      </label>
                      <div className="space-y-2">
                        {filterOptions.status.map((status) => (
                          <label
                            key={status}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.status.includes(status)}
                              onChange={() =>
                                handleFilterChange("status", status)
                              }
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {status}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Filters */}
          {(filters.categories.length > 0 ||
            filters.difficulty.length > 0 ||
            filters.status.length > 0 ||
            searchQuery) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {searchQuery && (
                <span className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm">
                  <span>Search: "{searchQuery}"</span>
                  <FiX
                    className="w-4 h-4 cursor-pointer"
                    onClick={() => setSearchQuery("")}
                  />
                </span>
              )}
              {filters.categories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm"
                >
                  <span>{cat}</span>
                  <FiX
                    className="w-4 h-4 cursor-pointer"
                    onClick={() => handleFilterChange("categories", cat)}
                  />
                </span>
              ))}
              {filters.difficulty.map((level) => (
                <span
                  key={level}
                  className="inline-flex items-center space-x-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm"
                >
                  <span>{level}</span>
                  <FiX
                    className="w-4 h-4 cursor-pointer"
                    onClick={() => handleFilterChange("difficulty", level)}
                  />
                </span>
              ))}
              {filters.status.map((status) => (
                <span
                  key={status}
                  className="inline-flex items-center space-x-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-sm"
                >
                  <span>{status}</span>
                  <FiX
                    className="w-4 h-4 cursor-pointer"
                    onClick={() => handleFilterChange("status", status)}
                  />
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredExams.length} of {exams.length} exams
        </div>

        {/* Empty State */}
        {filteredExams.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
              No exams found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Try adjusting your search or filter criteria
            </p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              Clear all filters
            </button>
          </motion.div>
        )}

        {/* Exam Grid/List */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }
        >
          {filteredExams.map((exam) => (
            <motion.div
              key={exam.id}
              variants={itemVariants}
              className={`
                bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700
                hover:shadow-lg transition-all duration-300 hover:scale-[1.02] hover:border-indigo-300 dark:hover:border-indigo-700
                ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}
              `}
            >
              {/* Status Badge */}
              <div
                className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(exam.status)}`}
              >
                {exam.status}
              </div>

              {/* Card Content */}
              <div className={`p-5 ${viewMode === "list" ? "flex-1" : ""}`}>
                {/* Title and Category */}
                <div className="mb-3">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">
                    {exam.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(exam.difficulty)}`}
                    >
                      {exam.difficulty}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {exam.category}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {exam.description}
                </p>

                {/* Exam Meta Info */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                    <FiBookOpen className="w-4 h-4" />
                    <span>{exam.questionsCount} Questions</span>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                    <FiClock className="w-4 h-4" />
                    <span>{exam.duration} min</span>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                    <FiAward className="w-4 h-4" />
                    <span>{exam.totalMarks} Marks</span>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                    <FiTrendingUp className="w-4 h-4" />
                    <span>{exam.enrolledCount} Enrolled</span>
                  </div>
                </div>

                {/* Rating and Action */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <FiStar className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {exam.rating}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      ({exam.enrolledCount} reviews)
                    </span>
                  </div>

                  {exam.isCompleted ? (
                    <button
                      onClick={() => navigate(`/student/result/${exam.id}`)}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      View Result
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => navigate(`/student/exam/${exam.id}`)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Start Exam
                      </button>
                      <button
                        onClick={() =>
                          navigate(`/student/exam-details/${exam.id}`)
                        }
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium transition-colors"
                      >
                        Details
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* List view additional content */}
              {viewMode === "list" && (
                <div className="md:w-64 bg-gray-50 dark:bg-gray-700/50 p-5 border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-700">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-700 dark:text-gray-300">
                      Quick Info
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">
                          Instructor:
                        </span>
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {exam.instructor}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">
                          Passing Marks:
                        </span>
                        <span className="text-gray-700 dark:text-gray-300">
                          {exam.passingMarks}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">
                          Start Date:
                        </span>
                        <span className="text-gray-700 dark:text-gray-300">
                          {new Date(exam.startDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {exam.tags && (
                      <div className="flex flex-wrap gap-1">
                        {exam.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Load More Trigger */}
        {hasMore && (
          <div ref={loadMoreRef} className="py-8 text-center">
            {loadingMore ? (
              <Loader size="medium" message="Loading more exams..." />
            ) : (
              <p className="text-gray-500 dark:text-gray-400">
                Scroll for more
              </p>
            )}
          </div>
        )}

        {/* End of List */}
        {!hasMore && filteredExams.length > 0 && (
          <div className="py-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              You've reached the end! 🎉
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamList;
