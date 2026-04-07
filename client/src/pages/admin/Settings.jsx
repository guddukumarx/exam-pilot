// client/src/pages/admin/Settings.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiSettings,
  FiGlobe,
  FiMail,
  FiPhone,
  FiLink,
  FiImage,
  FiClock,
  FiHelpCircle,
  FiToggleLeft,
  FiToggleRight,
  FiUsers,
  FiUserCheck,
  FiShield,
  FiBell,
  FiSun,
  FiMoon,
  FiLock,
  FiKey,
  FiSave,
  FiRefreshCw,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiSliders,
  FiCalendar,
  FiEye,
  FiEyeOff,
  FiBookOpen,
  FiAward,
  FiBarChart2,
  FiDatabase,
  FiServer,
  FiCloud
} from 'react-icons/fi';
import Loader from '../../components/Loader';
import settingsService from '../../services/settingsService';

const AdminSettings = () => {
  // State for active tab
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    general: {
      platformName: 'ExamPilot',
      platformLogo: '/logo.png',
      platformDescription: 'Modern online exam and assessment platform for students and educators',
      contactEmail: 'support@exampilot.com',
      supportPhone: '+1 (555) 123-4567',
      websiteUrl: 'https://exampilot.com',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      language: 'en'
    },
    exam: {
      defaultDuration: 60,
      defaultQuestions: 25,
      negativeMarking: false,
      negativeMarkingValue: 0.25,
      randomizeQuestions: true,
      randomizeOptions: true,
      autoSubmit: true,
      allowReview: true,
      showResults: true,
      passingPercentage: 40,
      attemptsAllowed: 1,
      allowLateSubmission: false,
      latePenalty: 10,
      shuffleAcrossAttempts: true
    },
    user: {
      allowRegistration: true,
      defaultRole: 'student',
      requireEmailVerification: true,
      allowSocialLogin: false,
      allowGuestAccess: false,
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      lockoutDuration: 15,
      passwordMinLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true
    },
    notification: {
      emailNewRegistration: true,
      emailExamReminder: true,
      emailResultAnnouncement: true,
      emailSystemAlert: true,
      emailWeeklyDigest: false,
      smsExamReminder: false,
      pushNotifications: true,
      notificationSound: true,
      browserNotifications: true,
      reminderTime: 24 // hours before exam
    },
    theme: {
      defaultTheme: 'light',
      allowUserTheme: true,
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
      accentColor: '#ec4899',
      fontFamily: 'Inter',
      borderRadius: 'medium',
      compactMode: false,
      showAvatars: true
    },
    security: {
      twoFactorAuth: false,
      ipWhitelisting: false,
      sessionTimeout: 60,
      maxConcurrentSessions: 3,
      loginRateLimit: 5,
      apiRateLimit: 100,
      requireMfaForAdmin: true,
      auditLogging: true,
      dataEncryption: true,
      backupFrequency: 'daily',
      retentionPeriod: 30
    },
    api: {
      apiVersion: 'v1',
      enableGraphQL: false,
      enableWebhooks: false,
      webhookUrl: '',
      apiKeyRequired: true,
      rateLimiting: true,
      corsEnabled: true,
      allowedOrigins: ['*'],
      cacheDuration: 300
    }
  });

  // Original settings for reset
  const [originalSettings, setOriginalSettings] = useState(settings);

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      // In production, replace with: const data = await settingsService.getSettings();
      // setSettings(data);
      // setOriginalSettings(data);
    } catch (error) {
      setErrorMessage('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  // Handle toggle switches
  const handleToggle = (section, field) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: !prev[section][field]
      }
    }));
    setHasChanges(true);
  };

  // Handle save
  const handleSave = async () => {
    setSaving(true);
    setErrorMessage('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setOriginalSettings(settings);
      setHasChanges(false);
      setSuccessMessage('Settings saved successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Handle reset
  const handleReset = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setSettings(originalSettings);
      setHasChanges(false);
      setSuccessMessage('Settings reset to default');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (hasChanges && window.confirm('Discard all unsaved changes?')) {
      setSettings(originalSettings);
      setHasChanges(false);
    }
  };

  // Tabs configuration
  const tabs = [
    { id: 'general', label: 'General', icon: FiGlobe },
    { id: 'exam', label: 'Exam Settings', icon: FiBookOpen },
    { id: 'user', label: 'User Settings', icon: FiUsers },
    { id: 'notification', label: 'Notifications', icon: FiBell },
    { id: 'theme', label: 'Theme & Appearance', icon: FiSun },
    { id: 'security', label: 'Security', icon: FiShield },
    { id: 'api', label: 'API & Integration', icon: FiCloud }
  ];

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader size="large" message="Loading platform settings..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Platform Settings</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Configure and manage global platform settings and preferences
              </p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handleCancel}
                disabled={!hasChanges || saving}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                disabled={saving}
                className="px-4 py-2 border border-yellow-300 dark:border-yellow-600 text-yellow-700 dark:text-yellow-400 rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                <FiRefreshCw className="w-4 h-4" />
                <span>Reset</span>
              </button>
              <button
                onClick={handleSave}
                disabled={!hasChanges || saving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Success/Error Messages */}
          <AnimatePresence>
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-4 bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 rounded-lg p-4 flex items-center space-x-2"
              >
                <FiCheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="text-green-700 dark:text-green-400">{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg p-4 flex items-center space-x-2"
              >
                <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-red-700 dark:text-red-400">{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tabs Navigation */}
          <div className="mt-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            <nav className="flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={activeTab}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* General Settings */}
          {activeTab === 'general' && (
            <>
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                    <FiGlobe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>Platform Information</span>
                  </h3>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Platform Name
                      </label>
                      <input
                        type="text"
                        value={settings.general.platformName}
                        onChange={(e) => handleChange('general', 'platformName', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={settings.general.contactEmail}
                        onChange={(e) => handleChange('general', 'contactEmail', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Support Phone
                      </label>
                      <input
                        type="tel"
                        value={settings.general.supportPhone}
                        onChange={(e) => handleChange('general', 'supportPhone', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Website URL
                      </label>
                      <input
                        type="url"
                        value={settings.general.websiteUrl}
                        onChange={(e) => handleChange('general', 'websiteUrl', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Platform Description
                      </label>
                      <textarea
                        value={settings.general.platformDescription}
                        onChange={(e) => handleChange('general', 'platformDescription', e.target.value)}
                        rows="3"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                    <FiClock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>Regional Settings</span>
                  </h3>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Timezone
                      </label>
                      <select
                        value={settings.general.timezone}
                        onChange={(e) => handleChange('general', 'timezone', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Date Format
                      </label>
                      <select
                        value={settings.general.dateFormat}
                        onChange={(e) => handleChange('general', 'dateFormat', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Language
                      </label>
                      <select
                        value={settings.general.language}
                        onChange={(e) => handleChange('general', 'language', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}

          {/* Exam Settings */}
          {activeTab === 'exam' && (
            <>
              <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                    <FiBookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>Exam Configuration</span>
                  </h3>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Default Duration (minutes)
                      </label>
                      <input
                        type="number"
                        value={settings.exam.defaultDuration}
                        onChange={(e) => handleChange('exam', 'defaultDuration', parseInt(e.target.value))}
                        min="1"
                        max="300"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Default Questions
                      </label>
                      <input
                        type="number"
                        value={settings.exam.defaultQuestions}
                        onChange={(e) => handleChange('exam', 'defaultQuestions', parseInt(e.target.value))}
                        min="1"
                        max="200"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Passing Percentage
                      </label>
                      <input
                        type="number"
                        value={settings.exam.passingPercentage}
                        onChange={(e) => handleChange('exam', 'passingPercentage', parseInt(e.target.value))}
                        min="0"
                        max="100"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Negative Marking</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Deduct marks for incorrect answers</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'negativeMarking')}
                          className="focus:outline-none"
                        >
                          {settings.exam.negativeMarking ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>

                      {settings.exam.negativeMarking && (
                        <div className="ml-4">
                          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                            Penalty per wrong answer
                          </label>
                          <input
                            type="number"
                            value={settings.exam.negativeMarkingValue}
                            onChange={(e) => handleChange('exam', 'negativeMarkingValue', parseFloat(e.target.value))}
                            min="0"
                            max="1"
                            step="0.25"
                            className="w-32 px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Randomize Questions</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Shuffle question order for each student</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'randomizeQuestions')}
                          className="focus:outline-none"
                        >
                          {settings.exam.randomizeQuestions ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Randomize Options</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Shuffle answer options for each question</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'randomizeOptions')}
                          className="focus:outline-none"
                        >
                          {settings.exam.randomizeOptions ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Auto-submit on Time End</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Automatically submit when timer reaches zero</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'autoSubmit')}
                          className="focus:outline-none"
                        >
                          {settings.exam.autoSubmit ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Allow Answer Review</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Students can review answers after submission</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'allowReview')}
                          className="focus:outline-none"
                        >
                          {settings.exam.allowReview ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Show Results Immediately</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Display results right after submission</p>
                        </div>
                        <button
                          onClick={() => handleToggle('exam', 'showResults')}
                          className="focus:outline-none"
                        >
                          {settings.exam.showResults ? (
                            <FiToggleRight className="w-8 h-8 text-indigo-600" />
                          ) : (
                            <FiToggleLeft className="w-8 h-8 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}

          {/* User Settings */}
          {activeTab === 'user' && (
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiUsers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>User Management</span>
                </h3>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Allow Registration</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Enable new user sign-ups</p>
                    </div>
                    <button
                      onClick={() => handleToggle('user', 'allowRegistration')}
                      className="focus:outline-none"
                    >
                      {settings.user.allowRegistration ? (
                        <FiToggleRight className="w-8 h-8 text-indigo-600" />
                      ) : (
                        <FiToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Email Verification</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Require email verification for new accounts</p>
                    </div>
                    <button
                      onClick={() => handleToggle('user', 'requireEmailVerification')}
                      className="focus:outline-none"
                    >
                      {settings.user.requireEmailVerification ? (
                        <FiToggleRight className="w-8 h-8 text-indigo-600" />
                      ) : (
                        <FiToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Social Login</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Allow login with Google, GitHub, etc.</p>
                    </div>
                    <button
                      onClick={() => handleToggle('user', 'allowSocialLogin')}
                      className="focus:outline-none"
                    >
                      {settings.user.allowSocialLogin ? (
                        <FiToggleRight className="w-8 h-8 text-indigo-600" />
                      ) : (
                        <FiToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Default User Role
                  </label>
                  <select
                    value={settings.user.defaultRole}
                    onChange={(e) => handleChange('user', 'defaultRole', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notification' && (
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiBell className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Notification Preferences</span>
                </h3>
              </div>

              <div className="p-6">
                <div className="space-y-3">
                  {Object.entries(settings.notification).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('notification', key)}
                        className="focus:outline-none"
                      >
                        {value ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Theme Settings */}
          {activeTab === 'theme' && (
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiSun className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Theme & Appearance</span>
                </h3>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Default Theme
                    </label>
                    <select
                      value={settings.theme.defaultTheme}
                      onChange={(e) => handleChange('theme', 'defaultTheme', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="system">System Default</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Primary Color
                    </label>
                    <input
                      type="color"
                      value={settings.theme.primaryColor}
                      onChange={(e) => handleChange('theme', 'primaryColor', e.target.value)}
                      className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Border Radius
                    </label>
                    <select
                      value={settings.theme.borderRadius}
                      onChange={(e) => handleChange('theme', 'borderRadius', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Allow User Theme</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Let users choose their own theme</p>
                    </div>
                    <button
                      onClick={() => handleToggle('theme', 'allowUserTheme')}
                      className="focus:outline-none"
                    >
                      {settings.theme.allowUserTheme ? (
                        <FiToggleRight className="w-8 h-8 text-indigo-600" />
                      ) : (
                        <FiToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiShield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Security Configuration</span>
                </h3>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Session Timeout (minutes)
                    </label>
                    <input
                      type="number"
                      value={settings.security.sessionTimeout}
                      onChange={(e) => handleChange('security', 'sessionTimeout', parseInt(e.target.value))}
                      min="5"
                      max="240"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Max Concurrent Sessions
                    </label>
                    <input
                      type="number"
                      value={settings.security.maxConcurrentSessions}
                      onChange={(e) => handleChange('security', 'maxConcurrentSessions', parseInt(e.target.value))}
                      min="1"
                      max="10"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Login Rate Limit (per minute)
                    </label>
                    <input
                      type="number"
                      value={settings.security.loginRateLimit}
                      onChange={(e) => handleChange('security', 'loginRateLimit', parseInt(e.target.value))}
                      min="1"
                      max="20"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Backup Frequency
                    </label>
                    <select
                      value={settings.security.backupFrequency}
                      onChange={(e) => handleChange('security', 'backupFrequency', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Two-Factor Authentication</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Require 2FA for all users</p>
                      </div>
                      <button
                        onClick={() => handleToggle('security', 'twoFactorAuth')}
                        className="focus:outline-none"
                      >
                        {settings.security.twoFactorAuth ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">IP Whitelisting</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Restrict access to specific IPs</p>
                      </div>
                      <button
                        onClick={() => handleToggle('security', 'ipWhitelisting')}
                        className="focus:outline-none"
                      >
                        {settings.security.ipWhitelisting ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Audit Logging</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Track all administrative actions</p>
                      </div>
                      <button
                        onClick={() => handleToggle('security', 'auditLogging')}
                        className="focus:outline-none"
                      >
                        {settings.security.auditLogging ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Data Encryption</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Encrypt sensitive data at rest</p>
                      </div>
                      <button
                        onClick={() => handleToggle('security', 'dataEncryption')}
                        className="focus:outline-none"
                      >
                        {settings.security.dataEncryption ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* API Settings */}
          {activeTab === 'api' && (
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiCloud className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>API & Integration</span>
                </h3>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      API Version
                    </label>
                    <input
                      type="text"
                      value={settings.api.apiVersion}
                      onChange={(e) => handleChange('api', 'apiVersion', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Cache Duration (seconds)
                    </label>
                    <input
                      type="number"
                      value={settings.api.cacheDuration}
                      onChange={(e) => handleChange('api', 'cacheDuration', parseInt(e.target.value))}
                      min="0"
                      max="3600"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">GraphQL Support</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enable GraphQL API endpoint</p>
                      </div>
                      <button
                        onClick={() => handleToggle('api', 'enableGraphQL')}
                        className="focus:outline-none"
                      >
                        {settings.api.enableGraphQL ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Webhooks</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enable webhook notifications</p>
                      </div>
                      <button
                        onClick={() => handleToggle('api', 'enableWebhooks')}
                        className="focus:outline-none"
                      >
                        {settings.api.enableWebhooks ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    {settings.api.enableWebhooks && (
                      <div className="ml-4">
                        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                          Webhook URL
                        </label>
                        <input
                          type="url"
                          value={settings.api.webhookUrl}
                          onChange={(e) => handleChange('api', 'webhookUrl', e.target.value)}
                          placeholder="https://your-webhook-url.com"
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">API Key Required</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Require API key for external access</p>
                      </div>
                      <button
                        onClick={() => handleToggle('api', 'apiKeyRequired')}
                        className="focus:outline-none"
                      >
                        {settings.api.apiKeyRequired ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">Rate Limiting</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enable API rate limiting</p>
                      </div>
                      <button
                        onClick={() => handleToggle('api', 'rateLimiting')}
                        className="focus:outline-none"
                      >
                        {settings.api.rateLimiting ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">CORS Enabled</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Allow cross-origin requests</p>
                      </div>
                      <button
                        onClick={() => handleToggle('api', 'corsEnabled')}
                        className="focus:outline-none"
                      >
                        {settings.api.corsEnabled ? (
                          <FiToggleRight className="w-8 h-8 text-indigo-600" />
                        ) : (
                          <FiToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminSettings;