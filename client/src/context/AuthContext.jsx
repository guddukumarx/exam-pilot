// client/src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import authService from "../services/authService";

// Create Auth Context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("token") || sessionStorage.getItem("token") || null,
  );
  const [updateCounter, setUpdateCounter] = useState(0); // 🔴 FIX: Force re-render

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");

      if (storedToken && storedUser) {
        try {
          axios.defaults.headers.common["Authorization"] =
            `Bearer ${storedToken}`;

          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);
          setToken(storedToken);
        } catch (error) {
          console.error("Auth initialization error:", error);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          delete axios.defaults.headers.common["Authorization"];
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (email, password, rememberMe = false) => {
    try {
      setError(null);
      const response = await authService.login({ email, password });

      const { user: userData, token: newToken, refreshToken } = response;

      setUser(userData);
      setIsAuthenticated(true);
      setToken(newToken);

      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("user", JSON.stringify(userData));
      storage.setItem("token", newToken);
      if (refreshToken) storage.setItem("refreshToken", refreshToken);

      return { success: true, user: userData };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setError(null);
      const response = await authService.register(userData);

      if (response.token) {
        const { user: userData, token: newToken, refreshToken } = response;

        setUser(userData);
        setIsAuthenticated(true);
        setToken(newToken);

        axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

        const storage = localStorage.getItem("rememberMe")
          ? localStorage
          : sessionStorage;
        storage.setItem("user", JSON.stringify(userData));
        storage.setItem("token", newToken);
        if (refreshToken) storage.setItem("refreshToken", refreshToken);
      }

      return { success: true, data: response };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Logout function
  const logout = useCallback(async () => {
    try {
      if (token) {
        await authService.logout().catch(() => {});
      }
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setToken(null);

      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("refreshToken");

      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // 🔴 FIXED: Update user profile with proper state update
  const updateUser = async (userData) => {
    try {
      setError(null);

      console.log("🔵 AuthContext updateUser called with:", userData);

      // Determine which storage has the user data
      const hasLocalUser = localStorage.getItem("user");
      const hasSessionUser = sessionStorage.getItem("user");
      const storage = hasLocalUser
        ? localStorage
        : hasSessionUser
          ? sessionStorage
          : null;

      if (!storage) {
        console.error("❌ No user storage found");
        throw new Error("No user storage found");
      }

      // Get current user from storage
      const currentUser = JSON.parse(storage.getItem("user"));
      console.log("📦 Current user from storage:", currentUser);

      // Create updated user object
      const updatedUser = { ...currentUser, ...userData };
      console.log("🔄 Updated user object:", updatedUser);

      // 🔴 FIX 1: Update storage FIRST
      storage.setItem("user", JSON.stringify(updatedUser));

      // 🔴 FIX 2: Update state with new object (not reference)
      setUser({ ...updatedUser });

      // 🔴 FIX 3: Force re-render by updating counter
      setUpdateCounter((prev) => prev + 1);

      console.log("✅ User updated successfully in context");

      return { success: true, user: updatedUser };
    } catch (error) {
      console.error("❌ Update user error:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to update profile";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Check if user has specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Check if user has any of the allowed roles
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role);
  };

  // Get user permissions based on role
  const getPermissions = useCallback(() => {
    const permissions = {
      admin: [
        "view_dashboard",
        "create_exam",
        "edit_exam",
        "delete_exam",
        "manage_users",
        "view_analytics",
        "manage_settings",
        "view_all_results",
        "add_questions",
        "publish_exams",
      ],
      student: [
        "view_dashboard",
        "take_exam",
        "view_results",
        "view_leaderboard",
        "edit_profile",
        "view_own_exams",
      ],
    };

    return permissions[user?.role] || [];
  }, [user?.role]);

  // Check if user has specific permission
  const hasPermission = (permission) => {
    const permissions = getPermissions();
    return permissions.includes(permission);
  };

  // Clear error
  const clearError = () => setError(null);

  // Context value
  const value = {
    // State
    user,
    isAuthenticated,
    loading,
    error,
    token,
    updateCounter, // 🔴 FIX: Expose counter for debugging

    // Core auth functions
    login,
    register,
    logout,
    updateUser,

    // Role and permission helpers
    hasRole,
    hasAnyRole,
    hasPermission,
    getPermissions,

    // User metadata
    isAdmin: user?.role === "admin",
    isStudent: user?.role === "student",

    // Utility functions
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
