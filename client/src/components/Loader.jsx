import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiAward } from "react-icons/fi";

const Loader = ({
  size = "medium",
  message = "Loading ExamPilot...",
  fullScreen = false,
  variant = "spinner", // spinner, pulse, progress, dots
  showLogo = true,
  overlay = true,
  className = "",
  progress = null, // for progress variant (0-100)
}) => {
  // Size mappings
  const sizeClasses = {
    small: {
      container: "w-16 h-16",
      logo: "w-8 h-8",
      text: "text-sm",
      spinner: "w-6 h-6",
      dot: "w-2 h-2",
    },
    medium: {
      container: "w-24 h-24",
      logo: "w-12 h-12",
      text: "text-base",
      spinner: "w-8 h-8",
      dot: "w-3 h-3",
    },
    large: {
      container: "w-32 h-32",
      logo: "w-16 h-16",
      text: "text-lg",
      spinner: "w-10 h-10",
      dot: "w-4 h-4",
    },
  };

  const selectedSize = sizeClasses[size];

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.5,
        yoyo: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const dotVariants = {
    animate: (i) => ({
      y: ["0%", "-50%", "0%"],
      transition: {
        duration: 1,
        repeat: Infinity,
        delay: i * 0.2,
        ease: "easeInOut",
      },
    }),
  };

  // Spinner Loader
  const SpinnerLoader = () => (
    <div className="relative">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className={`${selectedSize.spinner} border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-400 rounded-full`}
      />
      {showLogo && (
        <motion.div
          variants={logoVariants}
          initial="initial"
          animate="animate"
          className="absolute inset-0 flex items-center justify-center"
        >
          <span
            className={`${selectedSize.logo} font-bold text-indigo-600 dark:text-indigo-400`}
          >
            EP
          </span>
        </motion.div>
      )}
    </div>
  );

  // Pulse Loader
  const PulseLoader = () => (
    <div className="relative">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={`${selectedSize.container} bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center`}
      >
        {showLogo && <span className="text-white font-bold text-xl">EP</span>}
      </motion.div>
    </div>
  );

  // Dots Loader - FIXED: Added key to dots
  const DotsLoader = () => (
    <div className="flex space-x-2 items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={`dot-${i}`}
          custom={i}
          variants={dotVariants}
          animate="animate"
          className={`${selectedSize.dot} bg-indigo-600 dark:bg-indigo-400 rounded-full`}
        />
      ))}
    </div>
  );

  // Progress Loader
  const ProgressLoader = () => (
    <div className="w-48 space-y-2">
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress || 0}%` }}
          transition={{ duration: 0.5 }}
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
        />
      </div>
      {message && (
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          {message} {progress && `${progress}%`}
        </p>
      )}
    </div>
  );

  // Main loader content based on variant
  const LoaderContent = () => {
    switch (variant) {
      case "pulse":
        return <PulseLoader />;
      case "dots":
        return <DotsLoader />;
      case "progress":
        return <ProgressLoader />;
      case "spinner":
      default:
        return <SpinnerLoader />;
    }
  };

  // Full screen loader
  if (fullScreen) {
    return (
      <AnimatePresence>
        <motion.div
          variants={containerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`fixed inset-0 z-50 flex items-center justify-center ${
            overlay
              ? "bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm"
              : "bg-transparent"
          }`}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center space-y-4"
          >
            <LoaderContent />
            {message && variant !== "progress" && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className={`${selectedSize.text} text-gray-600 dark:text-gray-400 font-medium`}
              >
                {message}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // Inline loader
  return (
    <div
      className={`flex flex-col items-center justify-center space-y-3 ${className}`}
    >
      <LoaderContent />
      {message && variant !== "progress" && (
        <p
          className={`${selectedSize.text} text-gray-600 dark:text-gray-400 font-medium`}
        >
          {message}
        </p>
      )}
    </div>
  );
};

// Specialized loader for buttons
export const ButtonLoader = ({ size = "small", color = "white" }) => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
    className={`w-4 h-4 border-2 border-${color} border-t-transparent rounded-full`}
  />
);

// Specialized loader for exam environment - FIXED: Added key to dots
export const ExamLoader = ({
  message = "Preparing your exam environment...",
}) => (
  <div className="flex flex-col items-center justify-center space-y-6 p-8">
    <motion.div
      animate={{
        scale: [1, 1.1, 1],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative"
    >
      <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
        <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
          EP
        </span>
      </div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="absolute -inset-2 border-2 border-indigo-300 dark:border-indigo-700 rounded-3xl border-t-indigo-600 dark:border-t-indigo-400"
      />
    </motion.div>
    <div className="text-center space-y-2">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
        {message}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Please don't refresh the page
      </p>
    </div>
    <div className="flex space-x-1">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={`exam-dot-${i}`}
          animate={{ y: [-5, 0, -5] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
          className="w-2 h-2 bg-indigo-600 dark:bg-indigo-400 rounded-full"
        />
      ))}
    </div>
  </div>
);

// Specialized loader for results calculation - FIXED: Added key
export const ResultsLoader = ({ message = "Calculating your results..." }) => (
  <div className="flex flex-col items-center justify-center space-y-4">
    <div className="relative">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-16 h-16 border-4 border-indigo-200 dark:border-indigo-800 rounded-full"
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <FiAward className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
      </motion.div>
    </div>
    <p className="text-gray-600 dark:text-gray-400 font-medium">{message}</p>
    <div className="w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ duration: 3, repeat: Infinity }}
        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
      />
    </div>
  </div>
);

// Skeleton loader for content - FIXED: Added key to mapped items
export const SkeletonLoader = ({ type = "card", count = 1 }) => {
  const skeletons = {
    card: (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse" />
      </div>
    ),
    line: (
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6 animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/6 animate-pulse" />
      </div>
    ),
    profile: (
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 animate-pulse" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse" />
        </div>
      </div>
    ),
    table: (
      <div className="space-y-2">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    ),
  };

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <div key={`skeleton-${type}-${index}`}>
          {skeletons[type] || skeletons.card}
        </div>
      ))}
    </div>
  );
};

export default Loader;
