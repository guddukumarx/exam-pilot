// client/src/pages/admin/Profile.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiAtSign,
  FiEdit2,
  FiSave,
  FiCamera,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiShield,
  FiClock,
  FiCalendar,
  FiActivity,
  FiLogOut,
  FiSmartphone,
  FiMonitor,
  FiMapPin,
  FiBriefcase,
  FiAward,
  FiBarChart2,
  FiUsers,
  FiBookOpen,
  FiHelpCircle,
} from "react-icons/fi";
import { format, formatDistance } from "date-fns";
import Loader from "../../components/Loader";
import adminService from "../../services/adminService";
import authService from "../../services/authService";

const AdminProfile = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  // State
  const [profile, setProfile] = useState({
    avatar:
      user?.avatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "Admin")}&background=6366f1&color=fff&size=128`,
    fullName: user?.name || "",
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
    location: user?.location || "",
    department: user?.department || "Platform Administration",
    joinDate: user?.createdAt || new Date().toISOString(),
    lastLogin: user?.lastLogin || new Date().toISOString(),
    stats: {
      examsCreated: 0,
      questionsAdded: 0,
      usersManaged: 0,
      uptime: 99.9,
    },
  });

  const [loginHistory, setLoginHistory] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  const [avatarPreview, setAvatarPreview] = useState(profile.avatar);
  const [uploadingImage, setUploadingImage] = useState(false);

  // 🔴 FIX: Refresh profile data function
  const refreshProfile = useCallback(async () => {
    try {
      const profileData = await adminService.getProfile();
      if (profileData?.user) {
        setProfile((prev) => ({
          ...prev,
          ...profileData.user,
        }));
        setEditedProfile((prev) => ({
          ...prev,
          ...profileData.user,
        }));

        // ✅ Update auth context
        if (updateUser) {
          await updateUser(profileData.user);
        }
      }
    } catch (error) {
      console.error("Failed to refresh profile:", error);
    }
  }, [updateUser]);

  // Fetch profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);

        // Fetch admin profile
        let profileData = { user: {} };
        try {
          profileData = await adminService.getProfile();
          if (profileData?.user) {
            setProfile((prev) => ({ ...prev, ...profileData.user }));
            setEditedProfile((prev) => ({ ...prev, ...profileData.user }));
          }
        } catch (error) {
          console.warn("Profile fetch failed, using defaults");
        }

        // Fetch stats
        let statsData = {
          exams: { total: 0 },
          questions: { total: 0 },
          users: { total: 0 },
        };
        try {
          statsData = await adminService.getDashboardStats();
        } catch (error) {
          console.warn("Stats fetch failed, using defaults");
        }

        // Fetch login history
        let historyData = { history: [] };
        try {
          historyData = await adminService.getLoginHistory({ limit: 10 });
        } catch (error) {
          console.warn("Login history fetch failed, using defaults");
        }

        // Fetch active sessions
        let sessionsData = { sessions: [] };
        try {
          sessionsData = await adminService.getActiveSessions();
        } catch (error) {
          console.warn("Sessions fetch failed, using defaults");
        }

        // Fetch recent activity
        let activityData = { data: [] };
        try {
          activityData = await adminService.getRecentActivity({ limit: 10 });
        } catch (error) {
          console.warn("Activity fetch failed, using defaults");
        }

        // ✅ Update stats separately (not overriding profile)
        setProfile((prev) => ({
          ...prev,
          stats: {
            examsCreated: statsData?.exams?.total || 0,
            questionsAdded: statsData?.questions?.total || 0,
            usersManaged: statsData?.users?.total || 0,
            uptime: 99.9,
          },
        }));

        setLoginHistory(historyData?.history || []);
        setRecentActivity(activityData?.data || []);
        setActiveSessions(sessionsData?.sessions || []);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        setErrorMessage("Some profile data could not be loaded");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // Password strength checker
  useEffect(() => {
    if (passwordData.newPassword) {
      let strength = 0;
      if (passwordData.newPassword.length >= 8) strength += 25;
      if (/[A-Z]/.test(passwordData.newPassword)) strength += 25;
      if (/[a-z]/.test(passwordData.newPassword)) strength += 25;
      if (/[0-9!@#$%^&*]/.test(passwordData.newPassword)) strength += 25;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [passwordData.newPassword]);

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Invalid email format";
    return "";
  };

  const validatePhone = (phone) => {
    const phoneRegex =
      /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    if (phone && !phoneRegex.test(phone)) return "Invalid phone number format";
    return "";
  };

  const validateUsername = (username) => {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!username) return "Username is required";
    if (!usernameRegex.test(username))
      return "Username must be 3-20 characters and can only contain letters, numbers, and underscores";
    return "";
  };

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        return validateEmail(value);
      case "phone":
        return validatePhone(value);
      case "username":
        return validateUsername(value);
      case "fullName":
        if (!value) return "Full name is required";
        if (value.length < 2) return "Name must be at least 2 characters";
        return "";
      default:
        return "";
    }
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(passwordData.newPassword)) {
      errors.newPassword = "Must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(passwordData.newPassword)) {
      errors.newPassword = "Must contain at least one lowercase letter";
    } else if (!/[0-9!@#$%^&*]/.test(passwordData.newPassword)) {
      errors.newPassword =
        "Must contain at least one number or special character";
    }

    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (passwordData.confirmPassword !== passwordData.newPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedProfile((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please upload an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size should be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await adminService.uploadAvatar(formData);

      setAvatarPreview(response.avatar);

      // ✅ Update profile state
      setProfile((prev) => ({ ...prev, avatar: response.avatar }));

      // ✅ Update auth context
      if (updateUser) {
        await updateUser({ avatar: response.avatar });
      }

      setSuccessMessage("Profile picture updated successfully");
    } catch (error) {
      console.error("Avatar upload failed:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to upload image",
      );
      setAvatarPreview(profile.avatar);
    } finally {
      setUploadingImage(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  // 🔴 FIX: Updated handleSaveProfile with proper state updates
  const handleSaveProfile = async () => {
    // Validate
    const newErrors = {};
    ["fullName", "email", "phone", "username"].forEach((field) => {
      const error = validateField(field, editedProfile[field]);
      if (error) newErrors[field] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched({ fullName: true, email: true, phone: true, username: true });
      return;
    }

    setSaving(true);
    try {
      const response = await adminService.updateProfile({
        name: editedProfile.fullName,
        email: editedProfile.email,
        phone: editedProfile.phone,
        username: editedProfile.username,
        bio: editedProfile.bio,
        location: editedProfile.location,
        department: editedProfile.department,
      });

      console.log("Profile update response:", response); // Debug log

      // ✅ Update profile state with new data
      if (response.user) {
        setProfile((prev) => ({
          ...prev,
          ...response.user,
        }));
      }

      // ✅ Update editedProfile state
      setEditedProfile((prev) => ({
        ...prev,
        ...response.user,
      }));

      // ✅ Update auth context
      if (updateUser) {
        await updateUser(response.user);
      }

      // ✅ Exit edit mode
      setIsEditing(false);
      setSuccessMessage("Profile updated successfully");
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to update profile",
      );
    } finally {
      setSaving(false);
      setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 3000);
    }
  };

  const handlePasswordChange = async () => {
    const errors = validatePassword();
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }

    setSaving(true);
    try {
      await authService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setShowPasswordChange(false);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccessMessage("Password changed successfully");
    } catch (error) {
      console.error("Password change failed:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to change password",
      );
    } finally {
      setSaving(false);
      setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 3000);
    }
  };

  const handleLogoutAllSessions = async () => {
    if (
      !window.confirm("Are you sure you want to log out of all other sessions?")
    )
      return;

    setLoading(true);
    try {
      await adminService.terminateAllOtherSessions();
      setActiveSessions((prev) => prev.filter((s) => s.current));
      setSuccessMessage("Logged out of all other sessions");
    } catch (error) {
      console.error("Failed to terminate sessions:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to terminate sessions",
      );
    } finally {
      setLoading(false);
      setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 3000);
    }
  };

  const handleTerminateSession = async (sessionId) => {
    if (!window.confirm("Terminate this session?")) return;

    try {
      await adminService.terminateSession(sessionId);
      setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setSuccessMessage("Session terminated");
    } catch (error) {
      console.error("Failed to terminate session:", error);
      setErrorMessage(
        error.response?.data?.message || "Failed to terminate session",
      );
    } finally {
      setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 3000);
    }
  };

  const getPasswordStrengthInfo = () => {
    if (passwordStrength <= 25) return { color: "bg-red-500", text: "Weak" };
    if (passwordStrength <= 50) return { color: "bg-orange-500", text: "Fair" };
    if (passwordStrength <= 75) return { color: "bg-yellow-500", text: "Good" };
    return { color: "bg-green-500", text: "Strong" };
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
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
        <Loader size="large" message="Loading profile..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Admin Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your personal information and security settings
          </p>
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
          {/* Messages */}
          <AnimatePresence>
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 rounded-lg p-4 flex items-center space-x-2"
              >
                <FiCheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="text-green-700 dark:text-green-400">
                  {successMessage}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg p-4 flex items-center space-x-2"
              >
                <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-red-700 dark:text-red-400">
                  {errorMessage}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Profile Header */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-8">
              <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6">
                {/* Avatar */}
                <div className="relative group">
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white overflow-hidden">
                    <img
                      src={avatarPreview}
                      alt={profile.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {uploadingImage && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                  <button
                    onClick={handleAvatarClick}
                    className="absolute bottom-0 right-0 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg transition-colors"
                    disabled={uploadingImage}
                  >
                    <FiCamera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-2xl md:text-3xl font-bold text-white">
                    {profile.fullName || "Admin User"}
                  </h2>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-2">
                    <span className="px-3 py-1 bg-white/20 text-white rounded-full text-sm font-medium">
                      Administrator
                    </span>
                    <span className="px-3 py-1 bg-white/20 text-white rounded-full text-sm font-medium">
                      {profile.department}
                    </span>
                  </div>
                  <p className="text-indigo-100 mt-2">
                    {profile.bio || "Platform Administrator"}
                  </p>
                </div>

                {/* Edit Button */}
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-2"
                  >
                    <FiEdit2 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-200 dark:divide-gray-700">
              <div className="px-6 py-4 text-center">
                <p className="text-2xl font-bold text-gray-800 dark:text-white">
                  {profile.stats.examsCreated}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Exams Created
                </p>
              </div>
              <div className="px-6 py-4 text-center">
                <p className="text-2xl font-bold text-gray-800 dark:text-white">
                  {profile.stats.questionsAdded}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Questions Added
                </p>
              </div>
              <div className="px-6 py-4 text-center">
                <p className="text-2xl font-bold text-gray-800 dark:text-white">
                  {profile.stats.usersManaged}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Users Managed
                </p>
              </div>
              <div className="px-6 py-4 text-center">
                <p className="text-2xl font-bold text-gray-800 dark:text-white">
                  {profile.stats.uptime}%
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Platform Uptime
                </p>
              </div>
            </div>
          </motion.div>

          {/* Profile Information */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                <FiUser className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Profile Information</span>
              </h3>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        name="fullName"
                        value={editedProfile.fullName}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          touched.fullName && errors.fullName
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-300 dark:border-gray-600"
                        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      {touched.fullName && errors.fullName && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {errors.fullName}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      {profile.fullName || "Not set"}
                    </p>
                  )}
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Username
                  </label>
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        name="username"
                        value={editedProfile.username}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          touched.username && errors.username
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-300 dark:border-gray-600"
                        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      {touched.username && errors.username && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {errors.username}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      @{profile.username || "Not set"}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  {isEditing ? (
                    <>
                      <input
                        type="email"
                        name="email"
                        value={editedProfile.email}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          touched.email && errors.email
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-300 dark:border-gray-600"
                        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      {touched.email && errors.email && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {errors.email}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      {profile.email || "Not set"}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <>
                      <input
                        type="tel"
                        name="phone"
                        value={editedProfile.phone}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          touched.phone && errors.phone
                            ? "border-red-500 dark:border-red-500"
                            : "border-gray-300 dark:border-gray-600"
                        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      {touched.phone && errors.phone && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                          {errors.phone}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      {profile.phone || "Not set"}
                    </p>
                  )}
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Location
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="location"
                      value={editedProfile.location}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      {profile.location || "Not set"}
                    </p>
                  )}
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Department
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="department"
                      value={editedProfile.department}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-white">
                      {profile.department}
                    </p>
                  )}
                </div>

                {/* Bio */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      name="bio"
                      value={editedProfile.bio}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400">
                      {profile.bio || "No bio provided"}
                    </p>
                  )}
                </div>
              </div>

              {/* Edit Actions */}
              {isEditing && (
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedProfile(profile);
                      setErrors({});
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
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
              )}
            </div>
          </motion.div>

          {/* Security Settings */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                <FiLock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Security Settings</span>
              </h3>
            </div>

            <div className="p-6">
              {/* Password Change */}
              <div className="mb-6">
                <button
                  onClick={() => setShowPasswordChange(!showPasswordChange)}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                >
                  <FiLock className="w-4 h-4" />
                  <span>
                    {showPasswordChange ? "Cancel" : "Change Password"}
                  </span>
                </button>

                <AnimatePresence>
                  {showPasswordChange && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 space-y-4"
                    >
                      {/* Current Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Current Password
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input
                            type={showPasswords.current ? "text" : "password"}
                            value={passwordData.currentPassword}
                            onChange={(e) =>
                              setPasswordData((prev) => ({
                                ...prev,
                                currentPassword: e.target.value,
                              }))
                            }
                            className={`w-full pl-9 pr-9 py-2 rounded-lg border ${
                              passwordErrors.currentPassword
                                ? "border-red-500 dark:border-red-500"
                                : "border-gray-300 dark:border-gray-600"
                            } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswords((prev) => ({
                                ...prev,
                                current: !prev.current,
                              }))
                            }
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {showPasswords.current ? (
                              <FiEyeOff className="w-4 h-4" />
                            ) : (
                              <FiEye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {passwordErrors.currentPassword && (
                          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {passwordErrors.currentPassword}
                          </p>
                        )}
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          New Password
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input
                            type={showPasswords.new ? "text" : "password"}
                            value={passwordData.newPassword}
                            onChange={(e) =>
                              setPasswordData((prev) => ({
                                ...prev,
                                newPassword: e.target.value,
                              }))
                            }
                            className={`w-full pl-9 pr-9 py-2 rounded-lg border ${
                              passwordErrors.newPassword
                                ? "border-red-500 dark:border-red-500"
                                : "border-gray-300 dark:border-gray-600"
                            } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswords((prev) => ({
                                ...prev,
                                new: !prev.new,
                              }))
                            }
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {showPasswords.new ? (
                              <FiEyeOff className="w-4 h-4" />
                            ) : (
                              <FiEye className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Strength Meter */}
                        {passwordData.newPassword && (
                          <div className="mt-2">
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${getPasswordStrengthInfo().color} transition-all duration-300`}
                                  style={{ width: `${passwordStrength}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                {getPasswordStrengthInfo().text}
                              </span>
                            </div>
                          </div>
                        )}

                        {passwordErrors.newPassword && (
                          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {passwordErrors.newPassword}
                          </p>
                        )}
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Confirm New Password
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                          <input
                            type={showPasswords.confirm ? "text" : "password"}
                            value={passwordData.confirmPassword}
                            onChange={(e) =>
                              setPasswordData((prev) => ({
                                ...prev,
                                confirmPassword: e.target.value,
                              }))
                            }
                            className={`w-full pl-9 pr-9 py-2 rounded-lg border ${
                              passwordErrors.confirmPassword
                                ? "border-red-500 dark:border-red-500"
                                : "border-gray-300 dark:border-gray-600"
                            } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswords((prev) => ({
                                ...prev,
                                confirm: !prev.confirm,
                              }))
                            }
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {showPasswords.confirm ? (
                              <FiEyeOff className="w-4 h-4" />
                            ) : (
                              <FiEye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {passwordErrors.confirmPassword && (
                          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {passwordErrors.confirmPassword}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={handlePasswordChange}
                        disabled={saving}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        {saving ? "Updating..." : "Update Password"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Account Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <FiShield className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Account Status
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                      Active & Secure
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Last login:{" "}
                      {profile.lastLogin
                        ? formatDistance(
                            new Date(profile.lastLogin),
                            new Date(),
                            {
                              addSuffix: true,
                            },
                          )
                        : "Never"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <FiCalendar className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Account Created
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {profile.joinDate
                        ? format(new Date(profile.joinDate), "MMMM dd, yyyy")
                        : "Unknown"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Sessions */}
              {activeSessions.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Active Sessions
                    </h4>
                    <button
                      onClick={handleLogoutAllSessions}
                      className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center space-x-1"
                    >
                      <FiLogOut className="w-3 h-3" />
                      <span>Log out all other sessions</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {activeSessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          {session.device?.includes("iPhone") ||
                          session.device?.includes("iPad") ? (
                            <FiSmartphone className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          ) : (
                            <FiMonitor className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          )}
                          <div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {session.device || "Unknown Device"}
                              {session.current && (
                                <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                                  (Current)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {session.location || "Unknown"} •{" "}
                              {session.ip || "0.0.0.0"} • Last active{" "}
                              {session.lastActive || "now"}
                            </p>
                          </div>
                        </div>
                        {!session.current && (
                          <button
                            onClick={() => handleTerminateSession(session.id)}
                            className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          >
                            Terminate
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Recent Activity */}
          {recentActivity.length > 0 && (
            <motion.div
              variants={itemVariants}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiActivity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Recent Activity</span>
                </h3>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentActivity.map((activity, index) => {
                  const Icon = activity.icon || FiActivity;
                  return (
                    <div
                      key={index}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`p-2 rounded-lg ${
                            activity.type === "exam"
                              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                              : activity.type === "question"
                                ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                                : activity.type === "user"
                                  ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                                  : "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 dark:text-white">
                            {activity.action}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {activity.item}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {activity.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Login History */}
          {loginHistory.length > 0 && (
            <motion.div
              variants={itemVariants}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiClock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Login History</span>
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Device
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Platform
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        IP Address
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {loginHistory.slice(0, 5).map((login) => (
                      <tr
                        key={login.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {login.timestamp
                            ? format(
                                new Date(login.timestamp),
                                "MMM dd, yyyy HH:mm",
                              )
                            : "Unknown"}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {login.device || "Unknown"}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {login.platform || "Unknown"}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {login.location || "Unknown"}
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {login.ip || "0.0.0.0"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminProfile;
