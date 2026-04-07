// client/src/utils/axiosInterceptor.js
import axios from "axios";

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

const setupAxiosInterceptors = () => {
  // Request interceptor
  axios.interceptors.request.use(
    (config) => {
      // Get token from storage
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      // If token exists, add to headers
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add content type for multipart forms
      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      }

      // Add timestamp to prevent caching for GET requests
      if (config.method === "get") {
        config.params = {
          ...config.params,
          _t: Date.now(),
        };
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  // Response interceptor
  axios.interceptors.response.use(
    (response) => {
      return response;
    },
    async (error) => {
      const originalRequest = error.config;

      // If error is not 401 or request already retried, reject
      if (
        !error.response ||
        error.response.status !== 401 ||
        originalRequest._retry
      ) {
        return Promise.reject(error);
      }

      // Handle token refresh
      if (error.response.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          // If already refreshing, queue the request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return axios(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken =
          localStorage.getItem("refreshToken") ||
          sessionStorage.getItem("refreshToken");

        if (!refreshToken) {
          // No refresh token, redirect to login
          isRefreshing = false;
          processQueue(new Error("No refresh token"));

          // Clear storage and redirect
          localStorage.clear();
          sessionStorage.clear();
          window.location.href = "/login";
          return Promise.reject(error);
        }

        try {
          // Attempt to refresh token
          const response = await axios.post(
            `${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/auth/refresh-token`,
            {
              refreshToken,
            },
          );

          const { token, refreshToken: newRefreshToken } = response.data;

          // Store new tokens
          if (localStorage.getItem("token")) {
            localStorage.setItem("token", token);
            if (newRefreshToken)
              localStorage.setItem("refreshToken", newRefreshToken);
          } else {
            sessionStorage.setItem("token", token);
            if (newRefreshToken)
              sessionStorage.setItem("refreshToken", newRefreshToken);
          }

          // Update authorization header
          axios.defaults.headers.common.Authorization = `Bearer ${token}`;

          // Process queued requests
          processQueue(null, token);

          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axios(originalRequest);
        } catch (refreshError) {
          // Refresh failed - clear storage and redirect to login
          processQueue(refreshError, null);

          localStorage.clear();
          sessionStorage.clear();
          delete axios.defaults.headers.common.Authorization;

          window.location.href = "/login";
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      // Handle other errors
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;

        switch (status) {
          case 403:
            // Forbidden - redirect to unauthorized
            window.location.href = "/unauthorized";
            break;

          case 404:
            // Not found - could handle 404s globally
            console.error("Resource not found:", error.response.config.url);
            break;

          case 500:
            // Server error
            console.error("Server error:", error.response.data);
            break;

          default:
            break;
        }
      } else if (error.request) {
        // Request made but no response (network error)
        console.error("Network error - no response received");
      } else {
        // Something else happened
        console.error("Error:", error.message);
      }

      return Promise.reject(error);
    },
  );

  // Add retry interceptor for network failures
  axios.interceptors.response.use(undefined, async (err) => {
    const { config } = err;

    // If config doesn't exist or retry limit reached, reject
    if (!config || !config.retry) return Promise.reject(err);

    config.retryCount = config.retryCount || 0;

    // Check if we've exceeded max retries
    if (config.retryCount >= config.retry) {
      return Promise.reject(err);
    }

    // Increase retry count
    config.retryCount += 1;

    // Create new promise to handle exponential backoff
    const backoff = new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, config.retryDelay || 1000);
    });

    // Wait for backoff and retry
    await backoff;
    return axios(config);
  });

  // Add request timeout
  axios.defaults.timeout = 30000; // 30 seconds

  // Add withCredentials for cookies if needed
  axios.defaults.withCredentials = false;

  // Set default headers
  axios.defaults.headers.common["Content-Type"] = "application/json";
  axios.defaults.headers.common["Accept"] = "application/json";
};

export default setupAxiosInterceptors;
