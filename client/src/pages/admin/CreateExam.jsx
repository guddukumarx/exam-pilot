// client/src/pages/admin/CreateExam.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiBook,
  FiFileText,
  FiTag,
  FiBarChart2,
  FiHelpCircle,
  FiAward,
  FiClock,
  FiCalendar,
  FiEye,
  FiEyeOff,
  FiUpload,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiSave,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiImage
} from 'react-icons/fi';
import { format } from 'date-fns';
import Loader from '../../components/Loader';
import examService from '../../services/examService';

const CreateExam = () => {
  const navigate = useNavigate();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'medium',
    totalQuestions: 0,
    totalMarks: 0,
    duration: 60,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    negativeMarking: false,
    negativeMarkingValue: 0.25,
    passingMarks: 0,
    visibility: 'draft',
    instructions: [''],
    tags: [],
    banner: null,
    shuffleQuestions: true,
    shuffleOptions: true,
    showResult: true,
    allowReview: true,
    attemptsAllowed: 1
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [bannerPreview, setBannerPreview] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Categories list (can be fetched from API)
  const categories = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'Computer Science',
    'History',
    'Geography',
    'Literature',
    'English',
    'General Knowledge'
  ];

  // Validation functions
  const validateField = (name, value) => {
    switch(name) {
      case 'title':
        if (!value) return 'Exam title is required';
        if (value.length < 5) return 'Title must be at least 5 characters';
        if (value.length > 100) return 'Title must be less than 100 characters';
        return '';
      
      case 'description':
        if (!value) return 'Description is required';
        if (value.length < 20) return 'Description must be at least 20 characters';
        if (value.length > 1000) return 'Description must be less than 1000 characters';
        return '';
      
      case 'category':
        if (!value) return 'Please select a category';
        return '';
      
      case 'totalQuestions':
        if (!value || value <= 0) return 'Number of questions must be greater than 0';
        if (value > 200) return 'Maximum 200 questions allowed';
        return '';
      
      case 'totalMarks':
        if (!value || value <= 0) return 'Total marks must be greater than 0';
        if (value > 1000) return 'Maximum 1000 marks allowed';
        return '';
      
      case 'duration':
        if (!value || value <= 0) return 'Duration must be greater than 0';
        if (value > 300) return 'Maximum 300 minutes (5 hours) allowed';
        return '';
      
      case 'passingMarks':
        if (value < 0) return 'Passing marks cannot be negative';
        if (value > formData.totalMarks) return 'Passing marks cannot exceed total marks';
        return '';
      
      case 'startDate':
        if (!value) return 'Start date is required';
        return '';
      
      case 'endDate':
        if (!value) return 'End date is required';
        if (formData.startDate && formData.startTime && value) {
          const start = new Date(`${formData.startDate}T${formData.startTime || '00:00'}`);
          const end = new Date(`${value}T${formData.endTime || '23:59'}`);
          if (end <= start) return 'End date must be after start date';
        }
        return '';
      
      default:
        return '';
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Clear field error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle number inputs
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    const numValue = parseInt(value) || 0;
    
    setFormData(prev => ({
      ...prev,
      [name]: numValue
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle blur for validation
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Handle instructions
  const addInstruction = () => {
    setFormData(prev => ({
      ...prev,
      instructions: [...prev.instructions, '']
    }));
  };

  const removeInstruction = (index) => {
    setFormData(prev => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index)
    }));
  };

  const updateInstruction = (index, value) => {
    setFormData(prev => ({
      ...prev,
      instructions: prev.instructions.map((item, i) => i === index ? value : item)
    }));
  };

  // Handle tags
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  // Handle banner upload
  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Please upload an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Image size should be less than 5MB');
        return;
      }

      setFormData(prev => ({ ...prev, banner: file }));
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove banner
  const removeBanner = () => {
    setFormData(prev => ({ ...prev, banner: null }));
    setBannerPreview(null);
  };

  // Validate entire form
  const validateForm = () => {
    const newErrors = {};
    const fieldsToValidate = [
      'title', 'description', 'category', 'totalQuestions', 
      'totalMarks', 'duration', 'startDate', 'endDate'
    ];
    
    fieldsToValidate.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Additional validations
    if (formData.passingMarks > formData.totalMarks) {
      newErrors.passingMarks = 'Passing marks cannot exceed total marks';
    }

    setErrors(newErrors);
    
    // Mark all fields as touched
    const touchedFields = {};
    fieldsToValidate.forEach(field => {
      touchedFields[field] = true;
    });
    setTouched(touchedFields);

    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (status = 'published') => {
    if (!validateForm()) {
      setErrorMessage('Please fix the errors before submitting');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      // Prepare exam data
      const examData = {
        ...formData,
        visibility: status,
        startDateTime: `${formData.startDate}T${formData.startTime || '00:00'}`,
        endDateTime: `${formData.endDate}T${formData.endTime || '23:59'}`,
        createdAt: new Date().toISOString()
      };

      // Simulate API call - Replace with actual API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSuccessMessage(`Exam ${status === 'draft' ? 'saved as draft' : 'created'} successfully!`);
      
      // Redirect after success
      setTimeout(() => {
        navigate('/admin/manage-exams');
      }, 2000);

    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Failed to create exam. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All entered data will be lost.')) {
      navigate('/admin/manage-exams');
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Create New Exam
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Configure exam settings, questions, and availability for students
              </p>
            </div>
            
            {/* Preview Toggle */}
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="mt-4 md:mt-0 flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              {showPreview ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Success/Error Messages */}
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-green-100 dark:bg-green-900/30 border border-green-400 dark:border-green-700 rounded-lg p-4 flex items-center space-x-2"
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
                  className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 rounded-lg p-4 flex items-center space-x-2"
                >
                  <FiAlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  <span className="text-red-700 dark:text-red-400">{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Basic Information */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiBook className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Basic Information</span>
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                {/* Exam Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Exam Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g., Mathematics Final Examination 2024"
                    className={`w-full px-3 py-2 rounded-lg border ${
                      touched.title && errors.title
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-gray-600'
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  {touched.title && errors.title && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    rows="4"
                    placeholder="Provide a detailed description of the exam, including topics covered, format, and any important information for students..."
                    className={`w-full px-3 py-2 rounded-lg border ${
                      touched.description && errors.description
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-gray-600'
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  {touched.description && errors.description && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description}</p>
                  )}
                </div>

                {/* Category and Difficulty */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Category/Subject <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.category && errors.category
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    >
                      <option value="">Select a category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    {touched.category && errors.category && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.category}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Difficulty Level
                    </label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Exam Configuration */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiBarChart2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Exam Configuration</span>
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Total Questions */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Total Questions <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="totalQuestions"
                      value={formData.totalQuestions}
                      onChange={handleNumberChange}
                      onBlur={handleBlur}
                      min="1"
                      max="200"
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.totalQuestions && errors.totalQuestions
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    {touched.totalQuestions && errors.totalQuestions && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.totalQuestions}</p>
                    )}
                  </div>

                  {/* Total Marks */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Total Marks <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="totalMarks"
                      value={formData.totalMarks}
                      onChange={handleNumberChange}
                      onBlur={handleBlur}
                      min="1"
                      max="1000"
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.totalMarks && errors.totalMarks
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    {touched.totalMarks && errors.totalMarks && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.totalMarks}</p>
                    )}
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Duration (minutes) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleNumberChange}
                      onBlur={handleBlur}
                      min="1"
                      max="300"
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.duration && errors.duration
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    {touched.duration && errors.duration && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.duration}</p>
                    )}
                  </div>
                </div>

                {/* Negative Marking */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="negativeMarking"
                      checked={formData.negativeMarking}
                      onChange={handleChange}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Enable Negative Marking
                    </label>
                  </div>
                  
                  {formData.negativeMarking && (
                    <div className="mt-3 flex items-center space-x-2">
                      <label className="text-sm text-gray-600 dark:text-gray-400">
                        Penalty per wrong answer:
                      </label>
                      <input
                        type="number"
                        name="negativeMarkingValue"
                        value={formData.negativeMarkingValue}
                        onChange={handleNumberChange}
                        min="0"
                        max="1"
                        step="0.25"
                        className="w-24 px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  )}
                </div>

                {/* Passing Marks */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Passing Marks
                  </label>
                  <input
                    type="number"
                    name="passingMarks"
                    value={formData.passingMarks}
                    onChange={handleNumberChange}
                    onBlur={handleBlur}
                    min="0"
                    max={formData.totalMarks}
                    className={`w-full px-3 py-2 rounded-lg border ${
                      touched.passingMarks && errors.passingMarks
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-gray-300 dark:border-gray-600'
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  {touched.passingMarks && errors.passingMarks && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.passingMarks}</p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Schedule */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                  <FiCalendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Schedule & Availability</span>
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      min={format(new Date(), 'yyyy-MM-dd')}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.startDate && errors.startDate
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    {touched.startDate && errors.startDate && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.startDate}</p>
                    )}
                  </div>

                  {/* Start Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      min={formData.startDate || format(new Date(), 'yyyy-MM-dd')}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        touched.endDate && errors.endDate
                          ? 'border-red-500 dark:border-red-500'
                          : 'border-gray-300 dark:border-gray-600'
                      } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    {touched.endDate && errors.endDate && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.endDate}</p>
                    )}
                  </div>

                  {/* End Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Visibility */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Exam Visibility
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="visibility"
                        value="draft"
                        checked={formData.visibility === 'draft'}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Draft</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="visibility"
                        value="scheduled"
                        checked={formData.visibility === 'scheduled'}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Scheduled</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="visibility"
                        value="published"
                        checked={formData.visibility === 'published'}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Published</span>
                    </label>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Advanced Settings */}
            <motion.div variants={itemVariants} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div 
                className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 cursor-pointer"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                    <FiFileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <span>Advanced Settings</span>
                  </h2>
                  <button className="text-gray-500 dark:text-gray-400">
                    {showAdvanced ? <FiMinus className="w-5 h-5" /> : <FiPlus className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-6 space-y-4"
                  >
                    {/* Instructions */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Exam Instructions
                      </label>
                      {formData.instructions.map((instruction, index) => (
                        <div key={index} className="flex items-center space-x-2 mb-2">
                          <input
                            type="text"
                            value={instruction}
                            onChange={(e) => updateInstruction(index, e.target.value)}
                            placeholder={`Instruction ${index + 1}`}
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <button
                            onClick={() => removeInstruction(index)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={addInstruction}
                        className="mt-2 text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                      >
                        <FiPlus className="w-4 h-4" />
                        <span>Add Instruction</span>
                      </button>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tags
                      </label>
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addTag()}
                          placeholder="Add a tag"
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          onClick={addTag}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map(tag => (
                          <span
                            key={tag}
                            className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm"
                          >
                            <span>{tag}</span>
                            <FiX
                              className="w-4 h-4 cursor-pointer hover:text-indigo-800 dark:hover:text-indigo-300"
                              onClick={() => removeTag(tag)}
                            />
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Additional Options */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="shuffleQuestions"
                          checked={formData.shuffleQuestions}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Shuffle questions</span>
                      </label>
                      
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="shuffleOptions"
                          checked={formData.shuffleOptions}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Shuffle options</span>
                      </label>
                      
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="showResult"
                          checked={formData.showResult}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Show result immediately after completion</span>
                      </label>
                      
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          name="allowReview"
                          checked={formData.allowReview}
                          onChange={handleChange}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Allow students to review answers</span>
                      </label>
                    </div>

                    {/* Attempts Allowed */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Attempts Allowed
                      </label>
                      <select
                        name="attemptsAllowed"
                        value={formData.attemptsAllowed}
                        onChange={handleChange}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="1">1 attempt only</option>
                        <option value="2">2 attempts</option>
                        <option value="3">3 attempts</option>
                        <option value="unlimited">Unlimited attempts</option>
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Action Buttons */}
            <motion.div variants={itemVariants} className="flex justify-end space-x-4">
              <button
                onClick={handleCancel}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSubmit('draft')}
                disabled={loading}
                className="px-6 py-3 border border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleSubmit('published')}
                disabled={loading}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4" />
                    <span>Create Exam</span>
                  </>
                )}
              </button>
            </motion.div>
          </div>

          {/* Preview Panel */}
          {showPreview && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:col-span-1"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-24">
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-800 dark:text-white">Exam Preview</h3>
                </div>
                
                <div className="p-6 space-y-4">
                  {/* Banner Preview */}
                  {bannerPreview && (
                    <div className="relative">
                      <img
                        src={bannerPreview}
                        alt="Exam banner"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    </div>
                  )}

                  {/* Exam Details */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-1">
                      {formData.title || 'Exam Title'}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {formData.category || 'Category'} • {formData.difficulty}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Questions</p>
                      <p className="text-lg font-semibold text-gray-800 dark:text-white">
                        {formData.totalQuestions || 0}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Marks</p>
                      <p className="text-lg font-semibold text-gray-800 dark:text-white">
                        {formData.totalMarks || 0}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                      <p className="text-lg font-semibold text-gray-800 dark:text-white">
                        {formData.duration || 0} min
                      </p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Passing</p>
                      <p className="text-lg font-semibold text-gray-800 dark:text-white">
                        {formData.passingMarks || 0}
                      </p>
                    </div>
                  </div>

                  {/* Schedule */}
                  {formData.startDate && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p>Starts: {new Date(`${formData.startDate}T${formData.startTime || '00:00'}`).toLocaleString()}</p>
                      <p>Ends: {new Date(`${formData.endDate}T${formData.endTime || '23:59'}`).toLocaleString()}</p>
                    </div>
                  )}

                  {/* Tags */}
                  {formData.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {formData.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    formData.visibility === 'published' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                    formData.visibility === 'scheduled' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {formData.visibility.charAt(0).toUpperCase() + formData.visibility.slice(1)}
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

export default CreateExam;