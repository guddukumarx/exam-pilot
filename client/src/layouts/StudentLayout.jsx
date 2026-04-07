// client/src/layouts/StudentLayout.jsx
import React, { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import {
  FiHome,
  FiBookOpen,
  FiAward,
  FiUsers,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiSearch,
  FiBell,
  FiSun,
  FiMoon,
  FiChevronDown,
  FiChevronRight,
  FiGrid,
  FiBarChart2,
  FiHelpCircle,
  FiClock,
  FiCalendar,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import Loader from "../components/Loader";

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // State management
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // Mock notifications
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "exam",
      message: "Upcoming exam: Mathematics Final in 2 days",
      time: "1 hour ago",
      read: false,
    },
    {
      id: 2,
      type: "result",
      message: "Your Physics result is now available",
      time: "3 hours ago",
      read: false,
    },
    {
      id: 3,
      type: "announcement",
      message: "New practice tests added for Chemistry",
      time: "1 day ago",
      read: true,
    },
    {
      id: 4,
      type: "achievement",
      message: "Congratulations! You earned a streak badge",
      time: "2 days ago",
      read: true,
    },
  ]);

  // Navigation items
  const navItems = [
    { path: "/student/dashboard", name: "Dashboard", icon: FiHome },
    { path: "/student/exams", name: "Exams", icon: FiBookOpen },
    { path: "/student/results", name: "Results", icon: FiAward },
    { path: "/student/leaderboard", name: "Leaderboard", icon: FiUsers },
    { path: "/student/profile", name: "Profile", icon: FiUser },
  ];

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Dark mode toggle
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMobileSearch(false);
  }, [location]);

  // Handle logout
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Generate breadcrumbs
  const generateBreadcrumbs = () => {
    const paths = location.pathname
      .split("/")
      .filter((path) => path && path !== "student");
    const breadcrumbs = [];

    paths.reduce((acc, path, index) => {
      const url = `/student/${paths.slice(0, index + 1).join("/")}`;
      let name =
        path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, " ");

      // Special case for exam routes
      if (path === "exam") name = "Take Exam";
      if (path === "result") name = "Exam Result";

      breadcrumbs.push({ name, url });
      return url;
    }, "");

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  // Get page title
  const getPageTitle = () => {
    if (location.pathname.includes("/student/exam/")) return "Take Exam";
    if (location.pathname.includes("/student/result/")) return "Exam Result";
    return breadcrumbs[breadcrumbs.length - 1]?.name || "Dashboard";
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, read: true } : notif,
      ),
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading your dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed top-0 left-0 z-50 w-64 h-screen bg-white dark:bg-gray-800 shadow-xl"
          >
            {/* Mobile Sidebar Header */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700">
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                ExamPilot
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <FiX className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* User Info */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <img
                  src={
                    user?.avatar ||
                    `https://ui-avatars.com/api/?name=${user?.name || "Student"}&background=6366f1&color=fff`
                  }
                  alt={user?.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-white">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Navigation */}
            <nav className="p-4 space-y-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    flex items-center px-4 py-3 rounded-lg transition-colors
                    ${
                      isActive
                        ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }
                  `}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>

            {/* Mobile Sidebar Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <FiLogOut className="w-5 h-5 mr-3" />
                <span>Logout</span>
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="min-h-screen flex flex-col">
        {/* Top Navigation Bar */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Left Section */}
              <div className="flex items-center">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 mr-4 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <FiMenu className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>

                {/* Logo - Desktop */}
                <NavLink to="/student/dashboard" className="hidden lg:block">
                  <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    ExamPilot
                  </span>
                </NavLink>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center space-x-1 ml-8">
                  {navItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) => `
                        flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                        ${
                          isActive
                            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        }
                      `}
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.name}
                    </NavLink>
                  ))}
                </nav>
              </div>

              {/* Right Section */}
              <div className="flex items-center space-x-2 sm:space-x-4">
                {/* Search Bar - Desktop */}
                <div className="hidden md:block relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search exams..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64 pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Mobile Search Toggle */}
                <button
                  onClick={() => setShowMobileSearch(!showMobileSearch)}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <FiSearch className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>

                {/* Dark Mode Toggle */}
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {isDarkMode ? (
                    <FiSun className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  ) : (
                    <FiMoon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  )}
                </button>

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <FiBell className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    {notifications.filter((n) => !n.read).length > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                          <h3 className="font-semibold text-gray-800 dark:text-white">
                            Notifications
                          </h3>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.map((notification) => (
                            <div
                              key={notification.id}
                              onClick={() => markAsRead(notification.id)}
                              className={`p-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors ${
                                !notification.read
                                  ? "bg-indigo-50 dark:bg-indigo-900/20"
                                  : ""
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <div
                                  className={`mt-0.5 w-2 h-2 rounded-full ${
                                    notification.type === "exam"
                                      ? "bg-blue-500"
                                      : notification.type === "result"
                                        ? "bg-green-500"
                                        : notification.type === "achievement"
                                          ? "bg-purple-500"
                                          : "bg-yellow-500"
                                  }`}
                                />
                                <div className="flex-1">
                                  <p className="text-sm text-gray-800 dark:text-gray-200">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {notification.time}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="p-2 border-t border-gray-200 dark:border-gray-700">
                          <button className="w-full text-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                            View all notifications
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* User Profile */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center space-x-3 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <img
                      src={
                        user?.avatar ||
                        `https://ui-avatars.com/api/?name=${user?.name || "Student"}&background=6366f1&color=fff`
                      }
                      alt={user?.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div className="hidden md:block text-left">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {user?.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Student
                      </p>
                    </div>
                    <FiChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 hidden md:block" />
                  </button>

                  {/* Profile Dropdown */}
                  <AnimatePresence>
                    {showProfileDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-gray-200 dark:border-gray-700 md:hidden">
                          <p className="text-sm font-medium text-gray-800 dark:text-white">
                            {user?.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {user?.email}
                          </p>
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => navigate("/student/profile")}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                          >
                            <FiUser className="w-4 h-4" />
                            <span>View Profile</span>
                          </button>
                          <button
                            onClick={() => navigate("/student/settings")}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                          >
                            <FiSettings className="w-4 h-4" />
                            <span>Settings</span>
                          </button>
                          <hr className="my-1 border-gray-200 dark:border-gray-700" />
                          <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center space-x-2"
                          >
                            <FiLogOut className="w-4 h-4" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Mobile Search Bar */}
            <AnimatePresence>
              {showMobileSearch && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="md:hidden py-3"
                >
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search exams..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      autoFocus
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Breadcrumbs */}
            <div className="flex items-center space-x-2 py-2 text-sm border-t border-gray-200 dark:border-gray-700">
              <NavLink
                to="/student/dashboard"
                className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Home
              </NavLink>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.url}>
                  <FiChevronRight className="w-4 h-4 text-gray-400" />
                  {index === breadcrumbs.length - 1 ? (
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {crumb.name}
                    </span>
                  ) : (
                    <NavLink
                      to={crumb.url}
                      className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      {crumb.name}
                    </NavLink>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </header>

        {/* Page Title - Mobile */}
        <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
          <h1 className="text-lg font-semibold text-gray-800 dark:text-white">
            {getPageTitle()}
          </h1>
        </div>

        {/* Main Content Area */}
        <main className="flex-grow">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500 dark:text-gray-400">
              <p>© 2024 ExamPilot. All rights reserved.</p>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <NavLink
                  to="/about"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  About
                </NavLink>
                <NavLink
                  to="/contact"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Contact
                </NavLink>
                <NavLink
                  to="/privacy"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Privacy
                </NavLink>
                <NavLink
                  to="/terms"
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Terms
                </NavLink>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Quick Action Floating Button (Mobile) */}
      <div className="lg:hidden fixed bottom-4 right-4 z-40">
        <button
          onClick={() => navigate("/student/exams")}
          className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        >
          <FiBookOpen className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default StudentLayout;
