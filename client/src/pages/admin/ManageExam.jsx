// client/src/pages/admin/ManageExam.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiEdit2,
  FiEye,
  FiTrash2,
  FiCopy,
  FiDownload,
  FiUpload,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiCalendar,
  FiBookOpen,
  FiAward,
  FiBarChart2,
  FiUsers,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiAlertCircle,
  FiPlus,
  FiGrid,
  FiList,
  FiSliders,
  FiEyeOff,
  FiArchive,
  FiSend,
  FiX,
} from "react-icons/fi";
import { format, formatDistance } from "date-fns";
import Loader from "../../components/Loader";
import examService from "../../services/examService";
import { showToast } from "../../utils/toast";

const ManageExam = () => {
  const navigate = useNavigate();

  // State management
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    scheduled: 0,
    completed: 0,
    draft: 0,
    archived: 0,
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalExams, setTotalExams] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedExams, setSelectedExams] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkAction, setBulkAction] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Filter options
  const [filters, setFilters] = useState({
    categories: [],
    difficulties: [],
    statuses: [],
    dateRange: "all",
    sortBy: "newest",
  });

  // Filter options data
  const filterOptions = {
    categories: [
      "Mathematics",
      "Physics",
      "Chemistry",
      "Biology",
      "Computer Science",
      "History",
      "Geography",
      "Literature",
    ],
    difficulties: ["Easy", "Medium", "Hard"],
    statuses: ["draft", "scheduled", "active", "completed", "archived"],
    dateRanges: [
      { value: "all", label: "All Time" },
      { value: "today", label: "Today" },
      { value: "week", label: "This Week" },
      { value: "month", label: "This Month" },
    ],
    sortOptions: [
      { value: "newest", label: "Newest First" },
      { value: "oldest", label: "Oldest First" },
      { value: "title-asc", label: "Title (A-Z)" },
      { value: "title-desc", label: "Title (Z-A)" },
      { value: "marks-high", label: "Highest Marks" },
      { value: "marks-low", label: "Lowest Marks" },
      { value: "duration-long", label: "Longest Duration" },
      { value: "duration-short", label: "Shortest Duration" },
    ],
  };

  // Fetch exams
  const fetchExams = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await examService.getExams({
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery,
        categories: filters.categories.join(","),
        difficulties: filters.difficulties.join(","),
        statuses: filters.statuses.join(","),
        dateRange: filters.dateRange,
        sortBy: filters.sortBy,
      });

      setExams(response.data || []);
      setFilteredExams(response.data || []);
      setTotalPages(response.pagination?.pages || 1);
      setTotalExams(response.pagination?.total || 0);

      // Calculate stats
      const examStats = {
        total: response.pagination?.total || 0,
        active: (response.data || []).filter((e) => e.status === "active")
          .length,
        scheduled: (response.data || []).filter((e) => e.status === "scheduled")
          .length,
        completed: (response.data || []).filter((e) => e.status === "completed")
          .length,
        draft: (response.data || []).filter((e) => e.status === "draft").length,
        archived: (response.data || []).filter((e) => e.status === "archived")
          .length,
      };
      setStats(examStats);
    } catch (err) {
      console.error("Failed to fetch exams:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load exams. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchQuery, filters]);

  // Initial fetch
  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  // Handle exam deletion
  const handleDeleteExam = async () => {
    if (!examToDelete) return;

    setActionLoading(true);
    try {
      await examService.deleteExam(examToDelete.id);

      // Refresh list
      await fetchExams();
      setSelectedExams((prev) => prev.filter((id) => id !== examToDelete.id));
      showToast.success("Exam deleted successfully");
    } catch (error) {
      console.error("Failed to delete exam:", error);
      showToast.error(error.response?.data?.message || "Failed to delete exam");
    } finally {
      setActionLoading(false);
      setShowDeleteModal(false);
      setExamToDelete(null);
    }
  };

  // Handle bulk action
  const handleBulkAction = async () => {
    if (!bulkAction || selectedExams.length === 0) return;

    setActionLoading(true);
    try {
      if (bulkAction === "delete") {
        await examService.bulkDeleteExams(selectedExams);
        showToast.success(`${selectedExams.length} exams deleted successfully`);
      } else if (bulkAction === "publish") {
        await examService.bulkUpdateStatus(selectedExams, "active");
        showToast.success(
          `${selectedExams.length} exams published successfully`,
        );
      } else if (bulkAction === "archive") {
        await examService.bulkUpdateStatus(selectedExams, "archived");
        showToast.success(
          `${selectedExams.length} exams archived successfully`,
        );
      }

      // Refresh list
      await fetchExams();
      setSelectedExams([]);
    } catch (error) {
      console.error("Failed to perform bulk action:", error);
      showToast.error(
        error.response?.data?.message || `Failed to ${bulkAction} exams`,
      );
    } finally {
      setActionLoading(false);
      setShowBulkModal(false);
      setBulkAction("");
    }
  };

  // Handle exam duplication
  const handleDuplicateExam = async (exam) => {
    try {
      const newExam = await examService.duplicateExam(exam.id);

      // Add to list
      setExams((prev) => [newExam, ...prev]);
      showToast.success("Exam duplicated successfully");
    } catch (error) {
      console.error("Failed to duplicate exam:", error);
      showToast.error(
        error.response?.data?.message || "Failed to duplicate exam",
      );
    }
  };

  // Handle export
  const handleExport = async (format = "csv") => {
    try {
      await examService.exportExams(format, {
        search: searchQuery,
        ...filters,
      });
      showToast.success(`Exams exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error("Failed to export exams:", error);
      showToast.error(
        error.response?.data?.message || "Failed to export exams",
      );
    }
  };

  // Handle status change
  const handleStatusChange = async (examId, newStatus) => {
    try {
      await examService.updateExam(examId, { status: newStatus });

      // Update local state
      setExams((prev) =>
        prev.map((exam) =>
          exam.id === examId ? { ...exam, status: newStatus } : exam,
        ),
      );
      showToast.success(`Exam status updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update exam status:", error);
      showToast.error(
        error.response?.data?.message || "Failed to update status",
      );
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      categories: [],
      difficulties: [],
      statuses: [],
      dateRange: "all",
      sortBy: "newest",
    });
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const config = {
      draft: {
        color: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
        icon: FiEyeOff,
      },
      scheduled: {
        color:
          "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
        icon: FiCalendar,
      },
      active: {
        color:
          "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
        icon: FiCheckCircle,
      },
      completed: {
        color:
          "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
        icon: FiAward,
      },
      archived: {
        color:
          "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
        icon: FiArchive,
      },
    };

    const { color, icon: Icon } = config[status] || config.draft;

    return (
      <span
        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${color}`}
      >
        <Icon className="w-3 h-3" />
        <span className="capitalize">{status}</span>
      </span>
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedExams.length === filteredExams.length) {
      setSelectedExams([]);
    } else {
      setSelectedExams(filteredExams.map((exam) => exam.id));
    }
  };

  // Handle individual select
  const handleSelectExam = (examId) => {
    setSelectedExams((prev) =>
      prev.includes(examId)
        ? prev.filter((id) => id !== examId)
        : [...prev, examId],
    );
  };

  if (loading && exams.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading exams..." />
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
                Manage Exams
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Monitor, edit, and manage all exams on the platform
              </p>
            </div>

            {/* Create New Exam Button */}
            <button
              onClick={() => navigate("/admin/create-exam")}
              className="mt-4 md:mt-0 flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              <FiPlus className="w-4 h-4" />
              <span>Create New Exam</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-red-700 dark:text-red-400">{error}</span>
              </div>
              <button
                onClick={fetchExams}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
              >
                Retry
              </button>
            </div>
          )}

          {/* Search and Filter Bar */}
          <div className="mt-6 flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search exams by title, category, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              <FiSliders className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-gray-700 dark:text-gray-300">Filters</span>
              {(filters.categories.length > 0 ||
                filters.difficulties.length > 0 ||
                filters.statuses.length > 0) && (
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">
                  {filters.categories.length +
                    filters.difficulties.length +
                    filters.statuses.length}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sortBy: e.target.value }))
              }
              className="px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {filterOptions.sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Export Button */}
            <div className="relative group">
              <button
                onClick={() => handleExport("csv")}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <FiDownload className="w-4 h-4" />
                <span>Export</span>
              </button>

              {/* Export Dropdown */}
              <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hidden group-hover:block">
                <button
                  onClick={() => handleExport("csv")}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => handleExport("pdf")}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Export as PDF
                </button>
              </div>
            </div>

            {/* View Toggle */}
            <div className="flex items-center space-x-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "table"
                    ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <FiList className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "grid"
                    ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <FiGrid className="w-4 h-4" />
              </button>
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
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Categories */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Categories
                      </label>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {filterOptions.categories.map((category) => (
                          <label
                            key={category}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.categories.includes(category)}
                              onChange={(e) => {
                                setFilters((prev) => ({
                                  ...prev,
                                  categories: e.target.checked
                                    ? [...prev.categories, category]
                                    : prev.categories.filter(
                                        (c) => c !== category,
                                      ),
                                }));
                              }}
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {category}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Difficulties */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Difficulties
                      </label>
                      <div className="space-y-2">
                        {filterOptions.difficulties.map((difficulty) => (
                          <label
                            key={difficulty}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.difficulties.includes(
                                difficulty,
                              )}
                              onChange={(e) => {
                                setFilters((prev) => ({
                                  ...prev,
                                  difficulties: e.target.checked
                                    ? [...prev.difficulties, difficulty]
                                    : prev.difficulties.filter(
                                        (d) => d !== difficulty,
                                      ),
                                }));
                              }}
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {difficulty}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Statuses */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Statuses
                      </label>
                      <div className="space-y-2">
                        {filterOptions.statuses.map((status) => (
                          <label
                            key={status}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.statuses.includes(status)}
                              onChange={(e) => {
                                setFilters((prev) => ({
                                  ...prev,
                                  statuses: e.target.checked
                                    ? [...prev.statuses, status]
                                    : prev.statuses.filter((s) => s !== status),
                                }));
                              }}
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                              {status}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Date Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Date Range
                      </label>
                      <select
                        value={filters.dateRange}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {filterOptions.dateRanges.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Clear Filters */}
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={clearFilters}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                    >
                      <FiRefreshCw className="w-3 h-3" />
                      <span>Clear all filters</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bulk Actions Bar */}
          {selectedExams.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg flex flex-wrap items-center justify-between gap-4"
            >
              <span className="text-sm text-indigo-700 dark:text-indigo-300">
                {selectedExams.length} exam(s) selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setBulkAction("publish");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                  disabled={actionLoading}
                >
                  <FiSend className="w-4 h-4" />
                  <span>Publish</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("archive");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                  disabled={actionLoading}
                >
                  <FiArchive className="w-4 h-4" />
                  <span>Archive</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("delete");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                  disabled={actionLoading}
                >
                  <FiTrash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
                <button
                  onClick={() => setSelectedExams([])}
                  className="px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
                  disabled={actionLoading}
                >
                  Clear
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Exams
            </p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">
              {stats.total}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Active Exams
            </p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {stats.active}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Upcoming Exams
            </p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.scheduled}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Completed Exams
            </p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {stats.completed}
            </p>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredExams.length} of {totalExams} exams
        </div>

        {/* Table/Grid View */}
        {viewMode === "table" ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedExams.length === filteredExams.length &&
                          filteredExams.length > 0
                        }
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Exam Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Questions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Marks
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Schedule
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredExams.map((exam) => (
                    <tr
                      key={exam.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedExams.includes(exam.id)}
                          onChange={() => handleSelectExam(exam.id)}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {exam.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {exam.category} • {exam.difficulty}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Created{" "}
                          {formatDistance(
                            new Date(exam.createdAt),
                            new Date(),
                            { addSuffix: true },
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {exam.totalQuestions}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {exam.duration} min
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {exam.totalMarks}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(exam.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          <div>
                            Start:{" "}
                            {format(new Date(exam.startDate), "MMM dd, yyyy")}
                          </div>
                          <div>
                            End:{" "}
                            {format(new Date(exam.endDate), "MMM dd, yyyy")}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/admin/exam/${exam.id}`)}
                            className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            title="View Details"
                          >
                            <FiEye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/admin/edit-exam/${exam.id}`)
                            }
                            className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            title="Edit Exam"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/admin/exam/${exam.id}/questions`)
                            }
                            className="p-1 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                            title="Manage Questions"
                          >
                            <FiBookOpen className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/admin/exam/${exam.id}/results`)
                            }
                            className="p-1 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                            title="View Results"
                          >
                            <FiBarChart2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicateExam(exam)}
                            className="p-1 text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors"
                            title="Duplicate Exam"
                          >
                            <FiCopy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setExamToDelete(exam);
                              setShowDeleteModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Delete Exam"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <motion.div
                key={exam.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedExams.includes(exam.id)}
                        onChange={() => handleSelectExam(exam.id)}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      {getStatusBadge(exam.status)}
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">
                    {exam.title}
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {exam.category} • {exam.difficulty}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <FiBookOpen className="w-4 h-4" />
                      <span>{exam.totalQuestions} Q</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <FiClock className="w-4 h-4" />
                      <span>{exam.duration} min</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <FiAward className="w-4 h-4" />
                      <span>{exam.totalMarks} marks</span>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <FiUsers className="w-4 h-4" />
                      <span>{exam.attempts || 0} attempts</span>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center space-x-1 mb-1">
                      <FiCalendar className="w-3 h-3" />
                      <span>
                        Start:{" "}
                        {format(new Date(exam.startDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FiCalendar className="w-3 h-3" />
                      <span>
                        End: {format(new Date(exam.endDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => navigate(`/admin/exam/${exam.id}`)}
                      className="flex-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/admin/edit-exam/${exam.id}`)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setExamToDelete(exam);
                        setShowDeleteModal(true);
                      }}
                      className="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredExams.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
              No exams found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchQuery ||
              filters.categories.length > 0 ||
              filters.difficulties.length > 0 ||
              filters.statuses.length > 0
                ? "Try adjusting your search or filter criteria"
                : "Get started by creating your first exam"}
            </p>
            {!searchQuery &&
              filters.categories.length === 0 &&
              filters.difficulties.length === 0 &&
              filters.statuses.length === 0 && (
                <button
                  onClick={() => navigate("/admin/create-exam")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors inline-flex items-center space-x-2"
                >
                  <FiPlus className="w-4 h-4" />
                  <span>Create New Exam</span>
                </button>
              )}
          </div>
        )}

        {/* Pagination */}
        {filteredExams.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-2 mb-4 sm:mb-0">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Show
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {[10, 20, 50, 100].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                per page
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <FiChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>

              <span className="text-sm text-gray-700 dark:text-gray-300">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <FiChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>

              <h3 className="text-lg font-semibold text-gray-800 dark:text-white text-center mb-2">
                Delete Exam
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                Are you sure you want to delete "{examToDelete?.title}"? This
                action cannot be undone.
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteExam}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {actionLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Action Modal */}
      <AnimatePresence>
        {showBulkModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setShowBulkModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  bulkAction === "delete"
                    ? "bg-red-100 dark:bg-red-900/30"
                    : bulkAction === "publish"
                      ? "bg-green-100 dark:bg-green-900/30"
                      : "bg-yellow-100 dark:bg-yellow-900/30"
                }`}
              >
                {bulkAction === "delete" && (
                  <FiTrash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                )}
                {bulkAction === "publish" && (
                  <FiSend className="w-6 h-6 text-green-600 dark:text-green-400" />
                )}
                {bulkAction === "archive" && (
                  <FiArchive className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-800 dark:text-white text-center mb-2 capitalize">
                {bulkAction} Exams
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                Are you sure you want to {bulkAction} {selectedExams.length}{" "}
                selected exam(s)?
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowBulkModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAction}
                  disabled={actionLoading}
                  className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center ${
                    bulkAction === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : bulkAction === "publish"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-yellow-600 hover:bg-yellow-700"
                  }`}
                >
                  {actionLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    "Confirm"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageExam;
