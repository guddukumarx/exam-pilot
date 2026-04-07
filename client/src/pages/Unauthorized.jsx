// client/src/pages/Unauthorized.jsx
import React from "react";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiHome, FiLogIn } from "react-icons/fi";

const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiAlertCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
        </div>

        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
          Access Denied
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mb-8">
          You don't have permission to access this page. Please log in with
          appropriate credentials or contact your administrator.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <FiHome className="w-5 h-5" />
            <span>Go to Home</span>
          </Link>

          <Link
            to="/login"
            className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
          >
            <FiLogIn className="w-5 h-5" />
            <span>Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
