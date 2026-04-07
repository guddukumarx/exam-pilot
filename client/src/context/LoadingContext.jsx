// client/src/context/LoadingContext.jsx
import React, { createContext, useState, useContext } from "react";

// Create Loading Context
export const LoadingContext = createContext();

// Custom hook to use loading context
export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};

export const LoadingProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [loadingStack, setLoadingStack] = useState([]);
  const [loadingMessage, setLoadingMessage] = useState("Loading...");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingType, setLoadingType] = useState("spinner"); // spinner, progress, skeleton

  /**
   * Show loader with custom configuration
   * @param {Object} config - Loading configuration
   * @param {string} config.message - Loading message
   * @param {string} config.type - Loading type (spinner, progress, skeleton)
   * @param {string} config.id - Unique ID for the loading operation
   */
  const showLoader = (config = {}) => {
    const id =
      config.id ||
      `loading_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    setLoadingStack((prev) => [...prev, id]);
    setLoading(true);

    if (config.message) setLoadingMessage(config.message);
    if (config.type) setLoadingType(config.type);
    if (config.progress !== undefined) setLoadingProgress(config.progress);

    return id;
  };

  /**
   * Hide loader by ID or hide most recent
   * @param {string} id - Loading operation ID to hide
   */
  const hideLoader = (id) => {
    setLoadingStack((prev) => {
      const newStack = id
        ? prev.filter((item) => item !== id)
        : prev.slice(0, -1);

      // If stack becomes empty, hide loader
      if (newStack.length === 0) {
        setLoading(false);
        setLoadingMessage("Loading...");
        setLoadingType("spinner");
        setLoadingProgress(0);
      }

      return newStack;
    });
  };

  /**
   * Hide all loaders immediately
   */
  const hideAllLoaders = () => {
    setLoadingStack([]);
    setLoading(false);
    setLoadingMessage("Loading...");
    setLoadingType("spinner");
    setLoadingProgress(0);
  };

  /**
   * Update loading progress
   * @param {number} progress - Progress percentage (0-100)
   * @param {string} message - Optional updated message
   */
  const updateProgress = (progress, message) => {
    setLoadingProgress(Math.min(100, Math.max(0, progress)));
    if (message) setLoadingMessage(message);
  };

  /**
   * Wrap an async function with loading state
   * @param {Function} asyncFn - Async function to execute
   * @param {Object} config - Loading configuration
   * @returns {Promise} - Result of async function
   */
  const withLoading = async (asyncFn, config = {}) => {
    const id = showLoader(config);

    try {
      const result = await asyncFn();
      return result;
    } finally {
      hideLoader(id);
    }
  };

  /**
   * Create a page transition loader
   * @param {string} message - Loading message
   */
  const startPageTransition = (message = "Loading page...") => {
    return showLoader({ message, type: "spinner", id: "page_transition" });
  };

  /**
   * End page transition
   */
  const endPageTransition = () => {
    hideLoader("page_transition");
  };

  /**
   * Create a data fetching loader
   * @param {string} message - Loading message
   */
  const startDataFetch = (message = "Fetching data...") => {
    return showLoader({
      message,
      type: "spinner",
      id: `data_fetch_${Date.now()}`,
    });
  };

  /**
   * Create a form submission loader
   * @param {string} message - Loading message
   */
  const startFormSubmit = (message = "Submitting...") => {
    return showLoader({
      message,
      type: "spinner",
      id: `form_submit_${Date.now()}`,
    });
  };

  /**
   * Create a file upload loader with progress
   * @param {string} message - Loading message
   */
  const startFileUpload = (message = "Uploading...") => {
    setLoadingType("progress");
    setLoadingProgress(0);
    return showLoader({
      message,
      type: "progress",
      id: `file_upload_${Date.now()}`,
    });
  };

  /**
   * Check if loading is active
   * @returns {boolean} - Loading state
   */
  const isLoading = () => {
    return loading;
  };

  /**
   * Get current loading status
   * @returns {Object} - Loading status object
   */
  const getLoadingStatus = () => {
    return {
      isLoading: loading,
      message: loadingMessage,
      type: loadingType,
      progress: loadingProgress,
      stackSize: loadingStack.length,
    };
  };

  // Context value
  const value = {
    // State
    loading,
    loadingMessage,
    loadingType,
    loadingProgress,
    loadingStack,

    // Core functions
    showLoader,
    hideLoader,
    hideAllLoaders,
    updateProgress,
    withLoading,

    // Specialized loaders
    startPageTransition,
    endPageTransition,
    startDataFetch,
    startFormSubmit,
    startFileUpload,

    // Utility functions
    isLoading,
    getLoadingStatus,
  };

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
};

export default LoadingProvider;
