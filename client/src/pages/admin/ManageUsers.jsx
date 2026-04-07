// client/src/pages/admin/ManageUsers.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFilter,
  FiUsers,
  FiUserPlus,
  FiUserCheck,
  FiUserX,
  FiEdit2,
  FiEye,
  FiTrash2,
  FiMail,
  FiLock,
  FiShield,
  FiAward,
  FiCalendar,
  FiClock,
  FiTrendingUp,
  FiBarChart2,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiMoreVertical,
  FiDownload,
  FiUpload,
  FiSend,
  FiSliders,
  FiGrid,
  FiList,
  FiUser,
  FiStar,
} from "react-icons/fi";
import { format, formatDistance } from "date-fns";
import Loader from "../../components/Loader";
import userService from "../../services/userService";

const ManageUsers = () => {
  const navigate = useNavigate();

  // State management
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'grid'
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionType, setActionType] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkAction, setBulkAction] = useState("");

  // Filter options
  const [filters, setFilters] = useState({
    roles: [],
    statuses: [],
    dateRange: "all",
    sortBy: "newest",
  });

  // Filter options data
  const filterOptions = {
    roles: [
      { value: "student", label: "Student", icon: FiUser },
      { value: "admin", label: "Admin", icon: FiShield },
    ],
    statuses: [
      { value: "active", label: "Active", color: "green" },
      { value: "inactive", label: "Inactive", color: "yellow" },
      { value: "suspended", label: "Suspended", color: "red" },
      { value: "pending", label: "Pending", color: "blue" },
    ],
    dateRanges: [
      { value: "all", label: "All Time" },
      { value: "today", label: "Today" },
      { value: "week", label: "This Week" },
      { value: "month", label: "This Month" },
      { value: "year", label: "This Year" },
    ],
    sortOptions: [
      { value: "newest", label: "Newest First" },
      { value: "oldest", label: "Oldest First" },
      { value: "name-asc", label: "Name (A-Z)" },
      { value: "name-desc", label: "Name (Z-A)" },
      { value: "exams-high", label: "Most Exams Taken" },
      { value: "exams-low", label: "Least Exams Taken" },
      { value: "score-high", label: "Highest Average Score" },
      { value: "score-low", label: "Lowest Average Score" },
    ],
  };

  // Fetch users
  useEffect(() => {
    fetchUsers();
  }, [currentPage, itemsPerPage]);

  // Apply filters and search
  useEffect(() => {
    let result = [...users];

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query) ||
          user.username.toLowerCase().includes(query) ||
          user.phone?.includes(query),
      );
    }

    // Apply role filter
    if (filters.roles.length > 0) {
      result = result.filter((user) => filters.roles.includes(user.role));
    }

    // Apply status filter
    if (filters.statuses.length > 0) {
      result = result.filter((user) => filters.statuses.includes(user.status));
    }

    // Apply date range filter
    if (filters.dateRange !== "all") {
      const now = new Date();
      result = result.filter((user) => {
        const userDate = new Date(user.joinedAt);
        switch (filters.dateRange) {
          case "today":
            return userDate.toDateString() === now.toDateString();
          case "week":
            const weekAgo = new Date(now.setDate(now.getDate() - 7));
            return userDate >= weekAgo;
          case "month":
            const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
            return userDate >= monthAgo;
          case "year":
            const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
            return userDate >= yearAgo;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    switch (filters.sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt));
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt));
        break;
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "exams-high":
        result.sort((a, b) => b.examsCompleted - a.examsCompleted);
        break;
      case "exams-low":
        result.sort((a, b) => a.examsCompleted - b.examsCompleted);
        break;
      case "score-high":
        result.sort((a, b) => b.averageScore - a.averageScore);
        break;
      case "score-low":
        result.sort((a, b) => a.averageScore - b.averageScore);
        break;
      default:
        break;
    }

    setFilteredUsers(result);
  }, [users, searchQuery, filters]);

  // Mock data fetch
  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Generate mock users
      const mockUsers = generateMockUsers();
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setTotalUsers(mockUsers.length);
      setTotalPages(Math.ceil(mockUsers.length / itemsPerPage));
    } catch (err) {
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Generate mock users
  const generateMockUsers = () => {
    const users = [];
    const firstNames = [
      "John",
      "Jane",
      "Michael",
      "Sarah",
      "David",
      "Emma",
      "James",
      "Lisa",
      "Robert",
      "Maria",
    ];
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
      "Rodriguez",
      "Martinez",
    ];
    const roles = ["student", "student", "student", "student", "admin"];
    const statuses = ["active", "active", "inactive", "suspended", "pending"];

    for (let i = 1; i <= 50; i++) {
      const firstName =
        firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const name = `${firstName} ${lastName}`;
      const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}`;
      const email = `${username}@example.com`;
      const role = roles[Math.floor(Math.random() * roles.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const examsCompleted = Math.floor(Math.random() * 50);
      const averageScore = Math.floor(Math.random() * 30) + 60;
      const joinedAt = new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000,
      );
      const lastActive = new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      );

      users.push({
        id: i,
        name,
        username,
        email,
        phone: `+1 ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        role,
        status,
        avatar: `https://ui-avatars.com/api/?name=${name.replace(" ", "+")}&background=6366f1&color=fff&size=128`,
        examsCompleted,
        averageScore,
        totalTime: Math.floor(Math.random() * 5000) + 1000,
        joinedAt: joinedAt.toISOString(),
        lastActive: lastActive.toISOString(),
        lastLogin: lastActive.toISOString(),
        loginCount: Math.floor(Math.random() * 100) + 1,
        bestScore: Math.floor(Math.random() * 20) + 80,
        rank: Math.floor(Math.random() * 500) + 1,
        streak: Math.floor(Math.random() * 30),
        achievements: Math.floor(Math.random() * 10),
      });
    }

    return users;
  };

  // Handle user action
  const handleUserAction = async () => {
    if (!selectedUser) return;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      switch (actionType) {
        case "suspend":
          setUsers((prev) =>
            prev.map((user) =>
              user.id === selectedUser.id
                ? {
                    ...user,
                    status: user.status === "active" ? "suspended" : "active",
                  }
                : user,
            ),
          );
          break;
        case "delete":
          setUsers((prev) =>
            prev.filter((user) => user.id !== selectedUser.id),
          );
          break;
        case "role":
          setUsers((prev) =>
            prev.map((user) =>
              user.id === selectedUser.id
                ? {
                    ...user,
                    role: user.role === "student" ? "admin" : "student",
                  }
                : user,
            ),
          );
          break;
        default:
          break;
      }

      setShowActionModal(false);
      setSelectedUser(null);
      setActionType("");
    } catch (error) {
      console.error("Failed to perform action:", error);
    }
  };

  // Handle bulk action
  const handleBulkAction = async () => {
    if (!bulkAction || selectedUsers.length === 0) return;

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      switch (bulkAction) {
        case "suspend":
          setUsers((prev) =>
            prev.map((user) =>
              selectedUsers.includes(user.id)
                ? { ...user, status: "suspended" }
                : user,
            ),
          );
          break;
        case "activate":
          setUsers((prev) =>
            prev.map((user) =>
              selectedUsers.includes(user.id)
                ? { ...user, status: "active" }
                : user,
            ),
          );
          break;
        case "makeAdmin":
          setUsers((prev) =>
            prev.map((user) =>
              selectedUsers.includes(user.id)
                ? { ...user, role: "admin" }
                : user,
            ),
          );
          break;
        case "makeStudent":
          setUsers((prev) =>
            prev.map((user) =>
              selectedUsers.includes(user.id)
                ? { ...user, role: "student" }
                : user,
            ),
          );
          break;
        case "delete":
          setUsers((prev) =>
            prev.filter((user) => !selectedUsers.includes(user.id)),
          );
          break;
        default:
          break;
      }

      setSelectedUsers([]);
      setShowBulkModal(false);
      setBulkAction("");
    } catch (error) {
      console.error("Failed to perform bulk action:", error);
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const statusConfig = {
      active: {
        color:
          "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
        icon: FiCheckCircle,
      },
      inactive: {
        color:
          "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
        icon: FiClock,
      },
      suspended: {
        color: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
        icon: FiXCircle,
      },
      pending: {
        color:
          "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
        icon: FiAlertCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.inactive;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="w-3 h-3" />
        <span className="capitalize">{status}</span>
      </span>
    );
  };

  // Get role badge
  const getRoleBadge = (role) => {
    return role === "admin" ? (
      <span className="inline-flex items-center space-x-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-xs font-medium">
        <FiShield className="w-3 h-3" />
        <span>Admin</span>
      </span>
    ) : (
      <span className="inline-flex items-center space-x-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">
        <FiUser className="w-3 h-3" />
        <span>Student</span>
      </span>
    );
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedUsers.map((user) => user.id));
    }
  };

  // Get paginated users
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading users..." />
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
                Manage Users
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Monitor and manage all platform users, including students and
                administrators
              </p>
            </div>

            {/* Add User Button */}
            <button
              onClick={() => navigate("/admin/add-user")}
              className="mt-4 md:mt-0 flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              <FiUserPlus className="w-4 h-4" />
              <span>Add New User</span>
            </button>
          </div>

          {/* Search and Filter Bar */}
          <div className="mt-6 flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users by name, email, or username..."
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
              {(filters.roles.length > 0 || filters.statuses.length > 0) && (
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">
                  {filters.roles.length + filters.statuses.length}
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
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Roles */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        User Roles
                      </label>
                      <div className="space-y-2">
                        {filterOptions.roles.map((role) => (
                          <label
                            key={role.value}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.roles.includes(role.value)}
                              onChange={(e) => {
                                setFilters((prev) => ({
                                  ...prev,
                                  roles: e.target.checked
                                    ? [...prev.roles, role.value]
                                    : prev.roles.filter(
                                        (r) => r !== role.value,
                                      ),
                                }));
                              }}
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <role.icon className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {role.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Statuses */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Account Status
                      </label>
                      <div className="space-y-2">
                        {filterOptions.statuses.map((status) => (
                          <label
                            key={status.value}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              checked={filters.statuses.includes(status.value)}
                              onChange={(e) => {
                                setFilters((prev) => ({
                                  ...prev,
                                  statuses: e.target.checked
                                    ? [...prev.statuses, status.value]
                                    : prev.statuses.filter(
                                        (s) => s !== status.value,
                                      ),
                                }));
                              }}
                              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                            />
                            <span
                              className={`text-sm ${
                                status.value === "active"
                                  ? "text-green-600 dark:text-green-400"
                                  : status.value === "inactive"
                                    ? "text-yellow-600 dark:text-yellow-400"
                                    : status.value === "suspended"
                                      ? "text-red-600 dark:text-red-400"
                                      : "text-blue-600 dark:text-blue-400"
                              }`}
                            >
                              {status.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Date Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Registration Date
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
                      onClick={() =>
                        setFilters({
                          roles: [],
                          statuses: [],
                          dateRange: "all",
                          sortBy: "newest",
                        })
                      }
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
          {selectedUsers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg flex flex-wrap items-center justify-between gap-4"
            >
              <span className="text-sm text-indigo-700 dark:text-indigo-300">
                {selectedUsers.length} user(s) selected
              </span>
              <div className="flex items-center flex-wrap gap-2">
                <button
                  onClick={() => {
                    setBulkAction("activate");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                >
                  <FiUserCheck className="w-4 h-4" />
                  <span>Activate</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("suspend");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                >
                  <FiUserX className="w-4 h-4" />
                  <span>Suspend</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("makeAdmin");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                >
                  <FiShield className="w-4 h-4" />
                  <span>Make Admin</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("makeStudent");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                >
                  <FiUser className="w-4 h-4" />
                  <span>Make Student</span>
                </button>
                <button
                  onClick={() => {
                    setBulkAction("delete");
                    setShowBulkModal(true);
                  }}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors flex items-center space-x-1"
                >
                  <FiTrash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
                <button
                  onClick={() => setSelectedUsers([])}
                  className="px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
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
              Total Users
            </p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">
              {totalUsers}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Active Users
            </p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {users.filter((u) => u.status === "active").length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Admins</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {users.filter((u) => u.role === "admin").length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Avg. Score
            </p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {Math.round(
                users.reduce((acc, u) => acc + u.averageScore, 0) /
                  users.length,
              )}
              %
            </p>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {paginatedUsers.length} of {filteredUsers.length} users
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
                          selectedUsers.length === paginatedUsers.length &&
                          paginatedUsers.length > 0
                        }
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Role & Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Exams
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Avg. Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={() =>
                            setSelectedUsers((prev) =>
                              prev.includes(user.id)
                                ? prev.filter((id) => id !== user.id)
                                : [...prev, user.id],
                            )
                          }
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {user.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {user.email}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                              @{user.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          {getRoleBadge(user.role)}
                          {getStatusBadge(user.status)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {user.examsCompleted}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span
                            className={`text-sm font-medium ${
                              user.averageScore >= 80
                                ? "text-green-600 dark:text-green-400"
                                : user.averageScore >= 60
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {user.averageScore}%
                          </span>
                          <div className="ml-2 w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                user.averageScore >= 80
                                  ? "bg-green-600"
                                  : user.averageScore >= 60
                                    ? "bg-yellow-600"
                                    : "bg-red-600"
                              }`}
                              style={{ width: `${user.averageScore}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(user.joinedAt), "MMM dd, yyyy")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatDistance(new Date(user.lastActive), new Date(), {
                          addSuffix: true,
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/admin/user/${user.id}`)}
                            className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            title="View Profile"
                          >
                            <FiEye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/admin/edit-user/${user.id}`)
                            }
                            className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            title="Edit User"
                          >
                            <FiEdit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setActionType("role");
                              setShowActionModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                            title="Change Role"
                          >
                            <FiShield className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setActionType("suspend");
                              setShowActionModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors"
                            title={
                              user.status === "active"
                                ? "Suspend User"
                                : "Activate User"
                            }
                          >
                            {user.status === "active" ? (
                              <FiUserX className="w-4 h-4" />
                            ) : (
                              <FiUserCheck className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setActionType("delete");
                              setShowActionModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Delete User"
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
            {paginatedUsers.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() =>
                        setSelectedUsers((prev) =>
                          prev.includes(user.id)
                            ? prev.filter((id) => id !== user.id)
                            : [...prev, user.id],
                        )
                      }
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <div className="flex space-x-1">
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user.status)}
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-20 h-20 rounded-full mx-auto mb-3"
                    />
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                      {user.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      @{user.username}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {user.email}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Exams
                      </p>
                      <p className="text-lg font-semibold text-gray-800 dark:text-white">
                        {user.examsCompleted}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Avg. Score
                      </p>
                      <p
                        className={`text-lg font-semibold ${
                          user.averageScore >= 80
                            ? "text-green-600"
                            : user.averageScore >= 60
                              ? "text-yellow-600"
                              : "text-red-600"
                        }`}
                      >
                        {user.averageScore}%
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1 mb-4">
                    <div className="flex justify-between">
                      <span>Joined:</span>
                      <span>
                        {format(new Date(user.joinedAt), "MMM dd, yyyy")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Active:</span>
                      <span>
                        {formatDistance(new Date(user.lastActive), new Date(), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Streak:</span>
                      <span className="text-orange-600 dark:text-orange-400">
                        {user.streak} days 🔥
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => navigate(`/admin/user/${user.id}`)}
                      className="flex-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/admin/edit-user/${user.id}`)}
                      className="flex-1 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setActionType("delete");
                        setShowActionModal(true);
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
        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiUsers className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
              No users found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchQuery ||
              filters.roles.length > 0 ||
              filters.statuses.length > 0
                ? "Try adjusting your search or filter criteria"
                : "Get started by adding your first user"}
            </p>
            {!searchQuery &&
              filters.roles.length === 0 &&
              filters.statuses.length === 0 && (
                <button
                  onClick={() => navigate("/admin/add-user")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors inline-flex items-center space-x-2"
                >
                  <FiUserPlus className="w-4 h-4" />
                  <span>Add New User</span>
                </button>
              )}
          </div>
        )}

        {/* Pagination */}
        {filteredUsers.length > 0 && (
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

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? "bg-indigo-600 text-white"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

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

      {/* Action Confirmation Modal */}
      <AnimatePresence>
        {showActionModal && selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setShowActionModal(false)}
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
                  actionType === "delete"
                    ? "bg-red-100 dark:bg-red-900/30"
                    : actionType === "suspend"
                      ? "bg-yellow-100 dark:bg-yellow-900/30"
                      : "bg-purple-100 dark:bg-purple-900/30"
                }`}
              >
                {actionType === "delete" && (
                  <FiTrash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                )}
                {actionType === "suspend" && (
                  <FiUserX className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                )}
                {actionType === "role" && (
                  <FiShield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-800 dark:text-white text-center mb-2">
                {actionType === "delete"
                  ? "Delete User"
                  : actionType === "suspend"
                    ? `${selectedUser.status === "active" ? "Suspend" : "Activate"} User`
                    : "Change User Role"}
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                {actionType === "delete" &&
                  `Are you sure you want to delete "${selectedUser.name}"? This action cannot be undone.`}
                {actionType === "suspend" &&
                  `Are you sure you want to ${selectedUser.status === "active" ? "suspend" : "activate"} "${selectedUser.name}"?`}
                {actionType === "role" &&
                  `Are you sure you want to change "${selectedUser.name}"'s role to ${selectedUser.role === "student" ? "admin" : "student"}?`}
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowActionModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUserAction}
                  className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                    actionType === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : actionType === "suspend"
                        ? selectedUser.status === "active"
                          ? "bg-yellow-600 hover:bg-yellow-700"
                          : "bg-green-600 hover:bg-green-700"
                        : "bg-purple-600 hover:bg-purple-700"
                  }`}
                >
                  Confirm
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
                    : bulkAction === "suspend"
                      ? "bg-yellow-100 dark:bg-yellow-900/30"
                      : bulkAction === "activate"
                        ? "bg-green-100 dark:bg-green-900/30"
                        : "bg-purple-100 dark:bg-purple-900/30"
                }`}
              >
                {bulkAction === "delete" && (
                  <FiTrash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                )}
                {bulkAction === "suspend" && (
                  <FiUserX className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                )}
                {bulkAction === "activate" && (
                  <FiUserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                )}
                {bulkAction === "makeAdmin" && (
                  <FiShield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                )}
                {bulkAction === "makeStudent" && (
                  <FiUser className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-800 dark:text-white text-center mb-2 capitalize">
                {bulkAction.replace(/([A-Z])/g, " $1").trim()} Users
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                Are you sure you want to {bulkAction} {selectedUsers.length}{" "}
                selected user(s)?
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowBulkModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAction}
                  className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                    bulkAction === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : bulkAction === "suspend"
                        ? "bg-yellow-600 hover:bg-yellow-700"
                        : bulkAction === "activate"
                          ? "bg-green-600 hover:bg-green-700"
                          : bulkAction === "makeAdmin"
                            ? "bg-purple-600 hover:bg-purple-700"
                            : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageUsers;
