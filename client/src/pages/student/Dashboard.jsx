// client/src/pages/student/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { 
  FiBookOpen, 
  FiClock, 
  FiCheckCircle, 
  FiTrendingUp, 
  FiAward,
  FiCalendar,
  FiBarChart2,
  FiUsers,
  FiBell,
  FiArrowRight,
  FiStar,
  FiTarget,
  FiPieChart,
  FiActivity,
  FiChevronRight,
  FiUser,
  FiLogOut,
  FiSettings,
  FiHelpCircle
} from 'react-icons/fi';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State for dashboard data
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [weakTopics, setWeakTopics] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Simulate API calls - Replace with actual API endpoints
        await Promise.all([
          fetchStats(),
          fetchUpcomingExams(),
          fetchRecentResults(),
          fetchNotifications(),
          fetchLeaderboard(),
          fetchPerformanceData(),
          fetchWeakTopics()
        ]);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Mock data functions - Replace with actual API calls
  const fetchStats = async () => {
    setStats({
      totalExams: 24,
      upcomingExams: 3,
      completedExams: 18,
      averageScore: 78.5,
      rank: 156,
      totalStudents: 1250,
      streak: 7,
      accuracy: 82,
      totalTime: 3600 // minutes
    });
  };

  const fetchUpcomingExams = async () => {
    setUpcomingExams([
      {
        id: 1,
        title: 'Mathematics Final Exam',
        category: 'Mathematics',
        duration: 120,
        totalMarks: 100,
        date: '2024-03-25T10:00:00',
        difficulty: 'Hard',
        topics: ['Algebra', 'Calculus', 'Geometry']
      },
      {
        id: 2,
        title: 'Physics Mid-Term',
        category: 'Science',
        duration: 90,
        totalMarks: 75,
        date: '2024-03-27T14:00:00',
        difficulty: 'Medium',
        topics: ['Mechanics', 'Thermodynamics']
      },
      {
        id: 3,
        title: 'English Literature Quiz',
        category: 'Language',
        duration: 45,
        totalMarks: 50,
        date: '2024-03-28T09:00:00',
        difficulty: 'Easy',
        topics: ['Shakespeare', 'Poetry']
      }
    ]);
  };

  const fetchRecentResults = async () => {
    setRecentResults([
      {
        id: 1,
        examName: 'Algebra Practice Test',
        score: 85,
        totalMarks: 100,
        percentage: 85,
        date: '2024-03-20',
        rank: 12,
        totalStudents: 150,
        status: 'passed'
      },
      {
        id: 2,
        examName: 'Chemical Reactions Quiz',
        score: 42,
        totalMarks: 50,
        percentage: 84,
        date: '2024-03-18',
        rank: 8,
        totalStudents: 120,
        status: 'passed'
      },
      {
        id: 3,
        examName: 'World History Test',
        score: 68,
        totalMarks: 100,
        percentage: 68,
        date: '2024-03-15',
        rank: 45,
        totalStudents: 200,
        status: 'passed'
      },
      {
        id: 4,
        examName: 'Computer Science Basics',
        score: 92,
        totalMarks: 100,
        percentage: 92,
        date: '2024-03-12',
        rank: 3,
        totalStudents: 180,
        status: 'excellent'
      }
    ]);
  };

  const fetchNotifications = async () => {
    setNotifications([
      {
        id: 1,
        type: 'exam',
        message: 'Mathematics Final Exam starts in 2 days',
        time: '2h ago',
        read: false
      },
      {
        id: 2,
        type: 'result',
        message: 'Your Physics result is now available',
        time: '5h ago',
        read: false
      },
      {
        id: 3,
        type: 'announcement',
        message: 'New practice tests added for Chemistry',
        time: '1d ago',
        read: true
      },
      {
        id: 4,
        type: 'achievement',
        message: 'Congratulations! You earned a streak badge',
        time: '2d ago',
        read: true
      }
    ]);
  };

  const fetchLeaderboard = async () => {
    setLeaderboard([
      { id: 1, name: 'Sarah Johnson', score: 9850, avatar: 'https://i.pravatar.cc/40?img=1' },
      { id: 2, name: 'Michael Chen', score: 9720, avatar: 'https://i.pravatar.cc/40?img=2' },
      { id: 3, name: 'Emma Williams', score: 9650, avatar: 'https://i.pravatar.cc/40?img=3' },
      { id: 4, name: 'James Brown', score: 9540, avatar: 'https://i.pravatar.cc/40?img=4' },
      { id: 5, name: 'Lisa Davis', score: 9480, avatar: 'https://i.pravatar.cc/40?img=5' }
    ]);
  };

  const fetchPerformanceData = async () => {
    setPerformanceData([
      { month: 'Jan', score: 65, average: 60, accuracy: 70 },
      { month: 'Feb', score: 72, average: 62, accuracy: 75 },
      { month: 'Mar', score: 68, average: 64, accuracy: 68 },
      { month: 'Apr', score: 85, average: 65, accuracy: 82 },
      { month: 'May', score: 78, average: 66, accuracy: 79 },
      { month: 'Jun', score: 82, average: 67, accuracy: 84 }
    ]);
  };

  const fetchWeakTopics = async () => {
    setWeakTopics([
      { topic: 'Calculus', accuracy: 45, exams: 3 },
      { topic: 'Thermodynamics', accuracy: 52, exams: 2 },
      { topic: 'Organic Chemistry', accuracy: 58, exams: 4 },
      { topic: 'Quantum Physics', accuracy: 48, exams: 2 }
    ]);
  };

  // Colors for charts
  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch(status) {
      case 'excellent': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
      case 'passed': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-200 dark:border-indigo-800 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Navigation Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
              Student Dashboard
            </h1>
            
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 transition-colors"
                >
                  <FiBell className="w-5 h-5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map(notification => (
                        <div
                          key={notification.id}
                          className={`p-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors ${
                            !notification.read ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                          }`}
                        >
                          <p className="text-sm text-gray-800 dark:text-gray-200">{notification.message}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{notification.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <img
                  src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'Student'}&background=6366f1&color=fff`}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full"
                />
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Student</p>
                </div>
              </div>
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
          {/* Welcome Section */}
          <motion.div variants={itemVariants} className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
                </h2>
                <p className="text-indigo-100">
                  Ready for your next challenge? You have {stats.upcomingExams} upcoming exams this week.
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex items-center space-x-3">
                <div className="bg-white/20 rounded-lg px-4 py-2">
                  <p className="text-sm opacity-90">Current Streak</p>
                  <p className="text-2xl font-bold">{stats.streak} days 🔥</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Exams */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Exams</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stats.totalExams}</p>
                </div>
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                  <FiBookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 dark:text-green-400 flex items-center">
                  <FiTrendingUp className="w-4 h-4 mr-1" />
                  +12%
                </span>
                <span className="text-gray-500 dark:text-gray-400 ml-2">from last month</span>
              </div>
            </div>

            {/* Average Score */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Average Score</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stats.averageScore}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <FiTarget className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-600 dark:bg-green-500 h-2 rounded-full" 
                    style={{ width: `${stats.averageScore}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Accuracy */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Accuracy</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{stats.accuracy}%</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <FiPieChart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-yellow-600 dark:text-yellow-400">Top 15%</span>
                <span className="text-gray-500 dark:text-gray-400 ml-2">in accuracy</span>
              </div>
            </div>

            {/* Rank */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Your Rank</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">#{stats.rank}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                  <FiAward className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-500 dark:text-gray-400">out of {stats.totalStudents} students</span>
              </div>
            </div>
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upcoming Exams */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Upcoming Exams</h3>
                    <Link to="/student/exams" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center">
                      View all <FiArrowRight className="ml-1 w-4 h-4" />
                    </Link>
                  </div>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {upcomingExams.map((exam) => (
                    <div key={exam.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-800 dark:text-white">{exam.title}</h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              exam.difficulty === 'Hard' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                              exam.difficulty === 'Medium' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' :
                              'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            }`}>
                              {exam.difficulty}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center">
                              <FiBookOpen className="w-4 h-4 mr-1" />
                              {exam.category}
                            </span>
                            <span className="flex items-center">
                              <FiClock className="w-4 h-4 mr-1" />
                              {exam.duration} min
                            </span>
                            <span className="flex items-center">
                              <FiAward className="w-4 h-4 mr-1" />
                              {exam.totalMarks} marks
                            </span>
                            <span className="flex items-center">
                              <FiCalendar className="w-4 h-4 mr-1" />
                              {formatDate(exam.date)}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => navigate(`/student/exam/${exam.id}`)}
                          className="mt-4 md:mt-0 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Start Exam
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Performance Chart */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Performance Trend</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                      <XAxis dataKey="month" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: 'none',
                          borderRadius: '8px',
                          color: '#F9FAFB'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#6366f1" 
                        fillOpacity={1} 
                        fill="url(#colorScore)" 
                        name="Your Score"
                      />
                      <Line type="monotone" dataKey="average" stroke="#9CA3AF" strokeDasharray="5 5" name="Class Average" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Recent Results */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Results</h3>
                    <Link to="/student/results" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center">
                      View all <FiArrowRight className="ml-1 w-4 h-4" />
                    </Link>
                  </div>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentResults.slice(0, 3).map((result) => (
                    <div key={result.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800 dark:text-white">{result.examName}</h4>
                          <div className="mt-1 flex items-center space-x-4 text-sm">
                            <span className="text-gray-500 dark:text-gray-400">{result.date}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusColor(result.status)}`}>
                              {result.percentage}%
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-gray-800 dark:text-white">{result.score}/{result.totalMarks}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Rank: #{result.rank}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right Column - 1/3 width */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => navigate('/student/exams')}
                    className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors group"
                  >
                    <FiBookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">New Exam</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/student/results')}
                    className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors group"
                  >
                    <FiBarChart2 className="w-6 h-6 text-green-600 dark:text-green-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-green-600 dark:text-green-400">Results</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/student/leaderboard')}
                    className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors group"
                  >
                    <FiUsers className="w-6 h-6 text-purple-600 dark:text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-purple-600 dark:text-purple-400">Leaderboard</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/student/profile')}
                    className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors group"
                  >
                    <FiUser className="w-6 h-6 text-orange-600 dark:text-orange-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-orange-600 dark:text-orange-400">Profile</span>
                  </button>
                </div>
              </motion.div>

              {/* Weak Topics */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Topics to Improve</h3>
                <div className="space-y-3">
                  {weakTopics.map((topic, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700 dark:text-gray-300">{topic.topic}</span>
                        <span className="text-gray-500 dark:text-gray-400">{topic.accuracy}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-orange-500 h-2 rounded-full"
                          style={{ width: `${topic.accuracy}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="mt-4 w-full text-center text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                  Practice weak topics
                </button>
              </motion.div>

              {/* Leaderboard Preview */}
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Top Performers</h3>
                  <Link to="/student/leaderboard" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                    View all
                  </Link>
                </div>
                <div className="space-y-3">
                  {leaderboard.slice(0, 3).map((student, index) => (
                    <div key={student.id} className="flex items-center space-x-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium
                        ${index === 0 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' :
                          index === 1 ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400' :
                          'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'}`}>
                        #{index + 1}
                      </span>
                      <img src={student.avatar} alt={student.name} className="w-8 h-8 rounded-full" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800 dark:text-white">{student.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{student.score} points</p>
                      </div>
                      {index === 0 && <FiStar className="w-4 h-4 text-yellow-500" />}
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Your Position</span>
                    <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">#{stats.rank}</span>
                  </div>
                </div>
              </motion.div>

              {/* Daily Tip */}
              <motion.div variants={itemVariants} className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl p-6 text-white">
                <FiHelpCircle className="w-8 h-8 mb-3 opacity-80" />
                <h4 className="font-semibold mb-2">Daily Study Tip</h4>
                <p className="text-sm text-indigo-100">
                  Take short breaks every 25 minutes to maintain focus and retention during your exam preparation.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;