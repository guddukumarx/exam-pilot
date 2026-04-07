// client/src/pages/admin/UserDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCalendar,
  FiClock,
  FiAward,
  FiBookOpen,
  FiBarChart2,
  FiShield,
  FiEdit2,
  FiTrash2,
  FiLock,
  FiAlertCircle,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import { format } from "date-fns";
import Loader from "../../components/Loader";
import userService from "../../services/userService";
import resultService from "../../services/resultService";

const UserDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userStats, setUserStats] = useState({});
  const [recentResults, setRecentResults] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const [userData, statsData, resultsData] = await Promise.all([
        userService.getUserById(userId),
        userService.getUserStats(userId),
        resultService.getStudentResults(userId, { limit: 5 }),
      ]);

      setUser(userData);
      setUserStats(statsData);
      setRecentResults(resultsData.results);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (window.confirm(`Are you sure you want to ${newStatus} this user?`)) {
      try {
        await userService.updateUserStatus(userId, newStatus);
        setUser((prev) => ({ ...prev, status: newStatus }));
      } catch (error) {
        console.error("Failed to update user status:", error);
      }
    }
  };

  const handleRoleChange = async (newRole) => {
    if (window.confirm(`Are you sure you want to change role to ${newRole}?`)) {
      try {
        await userService.updateUserRole(userId, newRole);
        setUser((prev) => ({ ...prev, role: newRole }));
      } catch (error) {
        console.error("Failed to update user role:", error);
      }
    }
  };

  const handleResetPassword = async () => {
    if (window.confirm("Send password reset email to this user?")) {
      try {
        await userService.resetUserPassword(userId);
        alert("Password reset email sent successfully");
      } catch (error) {
        console.error("Failed to reset password:", error);
      }
    }
  };

  const handleDeleteUser = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this user? This action cannot be undone.",
      )
    ) {
      try {
        await userService.deleteUser(userId);
        navigate("/admin/manage-users");
      } catch (error) {
        console.error("Failed to delete user:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading user details..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            User not found
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              User Details
            </h1>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(`/admin/edit-user/${userId}`)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <FiEdit2 className="w-4 h-4" />
                <span>Edit User</span>
              </button>
              <button
                onClick={handleDeleteUser}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <FiTrash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <img
              src={
                user.avatar ||
                `https://ui-avatars.com/api/?name=${user.name}&background=6366f1&color=fff&size=128`
              }
              alt={user.name}
              className="w-24 h-24 rounded-full border-4 border-indigo-100 dark:border-indigo-900"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {user.name}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.status === "active"
                      ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                      : user.status === "inactive"
                        ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                        : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                  }`}
                >
                  {user.status}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.role === "admin"
                      ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                      : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <p className="text-gray-600 dark:text-gray-400 flex items-center">
                  <FiMail className="w-4 h-4 mr-2" />
                  {user.email}
                </p>
                <p className="text-gray-600 dark:text-gray-400 flex items-center">
                  <FiPhone className="w-4 h-4 mr-2" />
                  {user.phone || "No phone provided"}
                </p>
                <p className="text-gray-600 dark:text-gray-400 flex items-center">
                  <FiCalendar className="w-4 h-4 mr-2" />
                  Joined {format(new Date(user.createdAt), "MMMM dd, yyyy")}
                </p>
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <button
                onClick={handleResetPassword}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <FiLock className="w-4 h-4" />
                <span>Reset Password</span>
              </button>
              <select
                onChange={(e) => handleStatusChange(e.target.value)}
                value={user.status}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="active">Set Active</option>
                <option value="inactive">Set Inactive</option>
                <option value="suspended">Set Suspended</option>
              </select>
              <select
                onChange={(e) => handleRoleChange(e.target.value)}
                value={user.role}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="student">Make Student</option>
                <option value="admin">Make Admin</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Exams
            </p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">
              {userStats.totalExams || 0}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Avg. Score
            </p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {userStats.averageScore || 0}%
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Best Score
            </p>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {userStats.bestScore || 0}%
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Current Rank
            </p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              #{userStats.rank || "N/A"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab("overview")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "overview"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("exams")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "exams"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              Exam History
            </button>
            <button
              onClick={() => setActiveTab("activity")}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === "activity"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              Activity Log
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              User Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Username
                </p>
                <p className="text-gray-900 dark:text-white">
                  @{user.username}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Email Verified
                </p>
                <p className="flex items-center text-gray-900 dark:text-white">
                  {user.emailVerified ? (
                    <>
                      <FiCheckCircle className="w-4 h-4 text-green-500 mr-1" />{" "}
                      Verified
                    </>
                  ) : (
                    <>
                      <FiXCircle className="w-4 h-4 text-red-500 mr-1" /> Not
                      Verified
                    </>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Last Login
                </p>
                <p className="text-gray-900 dark:text-white">
                  {user.lastLogin
                    ? format(new Date(user.lastLogin), "MMM dd, yyyy HH:mm")
                    : "Never"}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Last Active
                </p>
                <p className="text-gray-900 dark:text-white">
                  {user.lastActive
                    ? format(new Date(user.lastActive), "MMM dd, yyyy HH:mm")
                    : "Never"}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "exams" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Exam
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Percentage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Completed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentResults.map((result) => (
                    <tr
                      key={result.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {result.examTitle}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {result.score}/{result.totalMarks}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${
                            result.percentage >= 80
                              ? "text-green-600"
                              : result.percentage >= 60
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        >
                          {result.percentage}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            result.passed
                              ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                              : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {result.passed ? "Passed" : "Failed"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(result.completedAt), "MMM dd, yyyy")}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            navigate(`/admin/results/${result.id}`)
                          }
                          className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === "activity" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Activity log coming soon...
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default UserDetails;
