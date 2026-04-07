// client/src/components/PasswordStrengthIndicator.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { FiCheck, FiX } from 'react-icons/fi';

/**
 * PasswordStrengthIndicator component
 * @param {Object} props - Component props
 * @param {string} props.password - Password to check strength for
 * @param {boolean} props.showRequirements - Whether to show requirements list
 * @param {string} props.className - Additional CSS classes
 */
const PasswordStrengthIndicator = ({ 
  password = '', 
  showRequirements = true,
  className = '' 
}) => {
  
  // Password strength criteria
  const criteria = [
    {
      label: 'At least 8 characters',
      test: (pwd) => pwd.length >= 8
    },
    {
      label: 'Contains uppercase letter',
      test: (pwd) => /[A-Z]/.test(pwd)
    },
    {
      label: 'Contains lowercase letter',
      test: (pwd) => /[a-z]/.test(pwd)
    },
    {
      label: 'Contains number',
      test: (pwd) => /[0-9]/.test(pwd)
    },
    {
      label: 'Contains special character',
      test: (pwd) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)
    }
  ];

  // Calculate strength score (0-100)
  const calculateStrength = () => {
    if (!password) return 0;
    
    const passedCriteria = criteria.filter(c => c.test(password)).length;
    return (passedCriteria / criteria.length) * 100;
  };

  // Get strength level and color
  const getStrengthInfo = () => {
    const score = calculateStrength();
    
    if (score === 0) {
      return { level: 'None', color: 'bg-gray-200', textColor: 'text-gray-500', message: 'Enter a password' };
    }
    if (score <= 20) {
      return { level: 'Very Weak', color: 'bg-red-500', textColor: 'text-red-600', message: 'Too weak - add more characters' };
    }
    if (score <= 40) {
      return { level: 'Weak', color: 'bg-red-400', textColor: 'text-red-500', message: 'Weak - try adding numbers' };
    }
    if (score <= 60) {
      return { level: 'Fair', color: 'bg-orange-500', textColor: 'text-orange-600', message: 'Fair - could be stronger' };
    }
    if (score <= 80) {
      return { level: 'Good', color: 'bg-yellow-500', textColor: 'text-yellow-600', message: 'Good password' };
    }
    return { level: 'Strong', color: 'bg-green-500', textColor: 'text-green-600', message: 'Excellent password!' };
  };

  const strength = getStrengthInfo();
  const score = calculateStrength();

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Strength Bar */}
      {password && (
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Password Strength
            </span>
            <span className={`text-xs font-medium ${strength.textColor}`}>
              {strength.level}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.3 }}
              className={`h-full ${strength.color} rounded-full`}
            />
          </div>
          
          {/* Strength Message */}
          <p className={`text-xs mt-1 ${strength.textColor}`}>
            {strength.message}
          </p>
        </div>
      )}

      {/* Requirements List */}
      {showRequirements && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Password must contain:
          </p>
          <ul className="space-y-1">
            {criteria.map((criterion, index) => {
              const isMet = criterion.test(password);
              return (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center space-x-2 text-xs"
                >
                  {isMet ? (
                    <FiCheck className="w-3.5 h-3.5 text-green-500" />
                  ) : (
                    <FiX className="w-3.5 h-3.5 text-gray-400" />
                  )}
                  <span className={isMet ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}>
                    {criterion.label}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Password Tips */}
      {password && score < 80 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
        >
          <p className="text-xs text-blue-600 dark:text-blue-400">
            💡 Tip: Use a mix of uppercase, lowercase, numbers, and special characters for a stronger password.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default PasswordStrengthIndicator;