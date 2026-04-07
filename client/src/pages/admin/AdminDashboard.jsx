import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import {
  FiUsers,
  FiBookOpen,
  FiHelpCircle,
  FiBarChart2,
  FiAward,
  FiTrendingUp,
  FiActivity,
  FiSettings,
  FiEye,
  FiPlusCircle,
  FiDatabase,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format, formatDistance } from "date-fns";
import Loader from "../../components/Loader";
import adminService from "../../services/adminService";

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalExams: 0,
    totalQuestions: 0,
    examsToday: 0,
    resultsGenerated: 0,
    activeExams: 0,
    averageScore: 0,
    completionRate: 0,
    storageUsed: "0 GB",
    apiCalls: "0",
    uptime: "0%",
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentExams, setRecentExams] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [timeRange, setTimeRange] = useState("week");

  // Colors for charts
  const COLORS = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#f43f5e",
    "#f97316",
    "#10b981",
  ];

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch real data from APIs
      const [
        statsData,
        activityData,
        examsData,
        usersData,
        performanceStats,
        growthData,
      ] = await Promise.all([
        adminService.getDashboardStats().catch(() => null),
        adminService
          .getRecentActivity({ limit: 10 })
          .catch(() => ({ data: [] })),
        adminService.getRecentExams({ limit: 5 }).catch(() => ({ exams: [] })),
        adminService.getRecentUsers({ limit: 5 }).catch(() => ({ users: [] })),
        adminService
          .getPerformanceAnalytics({ timeRange })
          .catch(() => ({ daily: [] })),
        adminService
          .getUserGrowth({ period: "monthly" })
          .catch(() => ({ growth: [] })),
      ]);

      // Set statistics
      if (statsData) {
        setStats({
          totalUsers: statsData.users?.total || 0,
          totalStudents: statsData.users?.students || 0,
          totalExams: statsData.exams?.total || 0,
          totalQuestions: statsData.questions?.total || 0,
          examsToday: statsData.exams?.today || 0,
          resultsGenerated: statsData.results?.total || 0,
          activeExams: statsData.exams?.active || 0,
          averageScore: statsData.results?.averageScore || 0,
          completionRate: statsData.results?.completionRate || 0,
          storageUsed: statsData.system?.storageUsed || "0 GB",
          apiCalls: statsData.system?.apiCalls || "0",
          uptime: statsData.system?.uptime || "0%",
        });
      }

      // Set recent activity
      setRecentActivity(activityData?.data || []);

      // Set recent exams
      setRecentExams(examsData?.exams || []);

      // Set recent users
      setRecentUsers(usersData?.users || []);

      // Set performance data
      setPerformanceData(performanceStats?.daily || []);

      // Set user growth data
      setUserGrowth(growthData?.growth || []);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError("Failed to load dashboard data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  // Initial fetch
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(fetchDashboardData, 300000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400";
      case "upcoming":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400";
      case "completed":
        return "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400";
      case "draft":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400";
      case "inactive":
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
        delayChildren: 0.1,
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

  if (loading && !stats.totalUsers) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading admin dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Unable to Load Dashboard
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2 mx-auto"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Welcome back, {user?.name || "Admin"}! Here's what's happening
                with your platform today.
              </p>
            </div>

            {/* Time Range Selector - FIXED: Added key prop */}
            <div className="flex items-center space-x-2 mt-4 md:mt-0">
              {["week", "month", "quarter"].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 rounded-lg text-sm capitalize transition-colors ${
                    timeRange === range
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Quick Stats Row */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            <StatCard
              title="Total Users"
              value={stats.totalUsers.toLocaleString()}
              icon={FiUsers}
              color="indigo"
              trend={stats.userGrowth}
            />
            <StatCard
              title="Total Exams"
              value={stats.totalExams.toLocaleString()}
              icon={FiBookOpen}
              color="purple"
              subtext={`${stats.activeExams} active now`}
            />
            <StatCard
              title="Questions"
              value={stats.totalQuestions.toLocaleString()}
              icon={FiHelpCircle}
              color="green"
              subtext="Avg. 24 per exam"
            />
            <StatCard
              title="Results"
              value={stats.resultsGenerated.toLocaleString()}
              icon={FiAward}
              color="orange"
              subtext={`${stats.examsToday} today`}
            />
            <StatCard
              title="Avg. Score"
              value={`${stats.averageScore}%`}
              icon={FiTrendingUp}
              color="blue"
              subtext={`${stats.completionRate}% completion`}
            />
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <ActionButton
                icon={FiPlusCircle}
                label="New Exam"
                onClick={() => navigate("/admin/create-exam")}
                color="indigo"
              />
              <ActionButton
                icon={FiHelpCircle}
                label="Add Question"
                onClick={() => navigate("/admin/add-question")}
                color="purple"
              />
              <ActionButton
                icon={FiUsers}
                label="Manage Users"
                onClick={() => navigate("/admin/manage-users")}
                color="green"
              />
              <ActionButton
                icon={FiAward}
                label="View Results"
                onClick={() => navigate("/admin/results")}
                color="orange"
              />
              <ActionButton
                icon={FiBarChart2}
                label="Analytics"
                onClick={() => navigate("/admin/analytics")}
                color="blue"
              />
              <ActionButton
                icon={FiSettings}
                label="Settings"
                onClick={() => navigate("/admin/settings")}
                color="gray"
              />
            </div>
          </motion.div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Exam Activity Chart */}
            <ChartCard
              title="Exam Activity"
              items={[{ color: "indigo", label: "Exams Taken" }]}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorExams" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#374151"
                    opacity={0.1}
                  />
                  <XAxis dataKey="date" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1F2937",
                      border: "none",
                      borderRadius: "8px",
                      color: "#F9FAFB",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="exams"
                    stroke="#6366f1"
                    fillOpacity={1}
                    fill="url(#colorExams)"
                    name="Exams Taken"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* User Growth Chart */}
            <ChartCard
              title="User Growth"
              items={[
                { color: "indigo", label: "Students" },
                { color: "purple", label: "Admins" },
              ]}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userGrowth}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#374151"
                    opacity={0.1}
                  />
                  <XAxis dataKey="month" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1F2937",
                      border: "none",
                      borderRadius: "8px",
                      color: "#F9FAFB",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="students" fill="#6366f1" name="Students" />
                  <Bar dataKey="admins" fill="#8b5cf6" name="Admins" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Recent Exams Table */}
          {recentExams.length > 0 && (
            <motion.div
              variants={itemVariants}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Recent Exams
                  </h2>
                  <button
                    onClick={() => navigate("/admin/manage-exams")}
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                  >
                    <span>View all</span>
                    <FiEye className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Exam Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Questions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Attempts
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {recentExams.map((exam, index) => (
                      <tr
                        key={exam?.id || `recent-exam-${index}`}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/admin/manage-exams`)}
                      >
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {exam.title}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {exam.questions}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {exam.duration} min
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${getStatusColor(exam.status)}`}
                          >
                            {exam.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {exam.attempts}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {formatDistance(
                            new Date(exam.createdAt),
                            new Date(),
                            { addSuffix: true },
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Recent Users and Activity Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            {recentUsers.length > 0 && (
              <motion.div
                variants={itemVariants}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                      Recent Users
                    </h2>
                    <button
                      onClick={() => navigate("/admin/manage-users")}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                    >
                      <span>View all</span>
                      <FiEye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentUsers.slice(0, 4).map((user, index) => (
                    <div
                      key={user?.id || `recent-user-${index}`}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={
                            user.avatar ||
                            `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff`
                          }
                          alt={user.name}
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-800 dark:text-white">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {user.email}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${getStatusColor(user.status)}`}
                            >
                              {user.status}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Role: {user.role}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Exams: {user.examsCompleted}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Activity */}
            {recentActivity.length > 0 && (
              <motion.div
                variants={itemVariants}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Recent Activity
                  </h2>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentActivity.slice(0, 5).map((activity, index) => (
                    <div
                      key={activity?.id || `recent-activity-${index}`}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            activity.type === "user"
                              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                              : activity.type === "exam"
                                ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                                : activity.type === "result"
                                  ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                  : "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                          }`}
                        >
                          {activity.type === "user" && (
                            <FiUsers className="w-4 h-4" />
                          )}
                          {activity.type === "exam" && (
                            <FiBookOpen className="w-4 h-4" />
                          )}
                          {activity.type === "result" && (
                            <FiAward className="w-4 h-4" />
                          )}
                          {activity.type === "question" && (
                            <FiHelpCircle className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 dark:text-white">
                            {activity.action}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {formatDistance(
                              new Date(activity.timestamp),
                              new Date(),
                              { addSuffix: true },
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* System Status */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              System Status
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatusItem
                icon={FiCheckCircle}
                label="API Status"
                value="Operational"
                color="green"
              />
              <StatusItem
                icon={FiDatabase}
                label="Storage Used"
                value={stats.storageUsed}
                color="blue"
              />
              <StatusItem
                icon={FiActivity}
                label="API Calls Today"
                value={stats.apiCalls}
                color="purple"
              />
              <StatusItem
                icon={FiClock}
                label="Uptime"
                value={stats.uptime}
                color="green"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color, trend, subtext }) => {
  const colorClasses = {
    indigo:
      "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400",
    purple:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
    green:
      "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
    orange:
      "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400",
    blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 ${colorClasses[color]} rounded-lg flex items-center justify-center`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {trend && (
        <div className="mt-2 flex items-center text-xs">
          <span className="text-green-600 dark:text-green-400 flex items-center">
            <FiTrendingUp className="w-3 h-3 mr-1" />+{trend}%
          </span>
          <span className="text-gray-500 dark:text-gray-400 ml-2">
            from last month
          </span>
        </div>
      )}
      {subtext && (
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {subtext}
        </div>
      )}
    </div>
  );
};

// Action Button Component
const ActionButton = ({ icon: Icon, label, onClick, color }) => {
  const colorClasses = {
    indigo:
      "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30",
    purple:
      "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30",
    green:
      "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30",
    orange:
      "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30",
    blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30",
    gray: "bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600",
  };

  return (
    <button
      onClick={onClick}
      className={`p-3 ${colorClasses[color]} rounded-lg transition-colors group`}
    >
      <Icon className="w-5 h-5 mx-auto mb-2 group-hover:scale-110 transition-transform" />
      <span className="text-xs">{label}</span>
    </button>
  );
};

// Chart Card Component - FIXED: Added key to legend items
const ChartCard = ({ title, items, children }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
        {title}
      </h2>
      <div className="flex items-center space-x-4">
        {items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="flex items-center space-x-1"
          >
            <span
              className={`w-3 h-3 bg-${item.color}-600 rounded-full`}
            ></span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
    <div className="h-64">{children}</div>
  </div>
);

// Status Item Component
const StatusItem = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    green:
      "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
    blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
    purple:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
  };

  return (
    <div className="flex items-center space-x-3">
      <div
        className={`w-8 h-8 ${colorClasses[color]} rounded-lg flex items-center justify-center`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-800 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;
