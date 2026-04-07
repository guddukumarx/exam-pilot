// client/src/utils/toast.js
import toast from "react-hot-toast";

// Toast configuration
const defaultOptions = {
  duration: 4000,
  position: "top-right",
  style: {
    background: "#1F2937",
    color: "#F9FAFB",
    padding: "12px 16px",
    borderRadius: "8px",
    fontFamily: "Inter, sans-serif",
    fontSize: "14px",
  },
};

export const showToast = {
  /**
   * Show success toast
   * @param {string} message - Success message
   */
  success: (message) => {
    toast.success(message, {
      ...defaultOptions,
      duration: 3000,
      icon: "✅",
      style: {
        ...defaultOptions.style,
        background: "#10B981",
      },
    });
  },

  /**
   * Show error toast
   * @param {string} message - Error message
   */
  error: (message) => {
    toast.error(message, {
      ...defaultOptions,
      duration: 4000,
      icon: "❌",
      style: {
        ...defaultOptions.style,
        background: "#EF4444",
      },
    });
  },

  /**
   * Show info toast
   * @param {string} message - Info message
   */
  info: (message) => {
    toast(message, {
      ...defaultOptions,
      icon: "ℹ️",
      style: {
        ...defaultOptions.style,
        background: "#3B82F6",
      },
    });
  },

  /**
   * Show warning toast
   * @param {string} message - Warning message
   */
  warning: (message) => {
    toast(message, {
      ...defaultOptions,
      icon: "⚠️",
      style: {
        ...defaultOptions.style,
        background: "#F59E0B",
      },
    });
  },

  /**
   * Show promise toast (for async operations)
   * @param {Promise} promise - Promise to track
   * @param {Object} messages - Loading, success, error messages
   */
  promise: async (promise, messages) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading || "Loading...",
        success: messages.success || "Success!",
        error: messages.error || "Error occurred",
      },
      {
        ...defaultOptions,
        success: {
          ...defaultOptions,
          style: {
            ...defaultOptions.style,
            background: "#10B981",
          },
        },
        error: {
          ...defaultOptions,
          style: {
            ...defaultOptions.style,
            background: "#EF4444",
          },
        },
      },
    );
  },

  /**
   * Dismiss all toasts
   */
  dismiss: () => {
    toast.dismiss();
  },

  /**
   * Show custom toast
   * @param {string} message - Toast message
   * @param {Object} options - Custom options
   */
  custom: (message, options = {}) => {
    toast(message, {
      ...defaultOptions,
      ...options,
    });
  },
};

export default showToast;
