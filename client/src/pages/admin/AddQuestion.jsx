// client/src/pages/admin/AddQuestion.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiHelpCircle,
  FiCheckCircle,
  FiXCircle,
  FiUpload,
  FiPlus,
  FiTrash2,
  FiSave,
  FiEdit2,
  FiCopy,
  FiCode,
  FiImage,
  FiFileText,
  FiDownload,
  FiUploadCloud,
  FiCheckSquare,
  FiSquare,
  FiRadio,
  FiToggleLeft,
  FiAlertCircle,
  FiAward,
  FiBarChart2,
  FiTag,
  FiLayers,
} from "react-icons/fi";
import Loader from "../../components/Loader";
import questionService from "../../services/questionService";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";

const AddQuestion = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const csvFileInputRef = useRef(null);

  // State for exams list
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(examId || "");
  const [loadingExams, setLoadingExams] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    questionText: "",
    questionType: "single",
    difficulty: "medium",
    options: ["", "", "", ""],
    correctAnswers: [],
    marks: 1,
    negativeMarks: 0,
    topic: "",
    explanation: "",
    image: null,
    codeSnippet: "",
    codeLanguage: "javascript",
    tags: [],
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkData, setBulkData] = useState(null);
  const [bulkPreview, setBulkPreview] = useState([]);
  const [tagInput, setTagInput] = useState("");

  // Fetch exams on mount
  useEffect(() => {
    fetchExams();
  }, []);

  // Fetch exams list
  const fetchExams = async () => {
    try {
      setLoadingExams(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock exams data
      const mockExams = [
        { id: "1", title: "Mathematics Final Examination" },
        { id: "2", title: "Physics Mid-Term Test" },
        { id: "3", title: "Chemistry Quiz" },
        { id: "4", title: "Biology Assessment" },
        { id: "5", title: "Computer Science Basics" },
      ];

      setExams(mockExams);
    } catch (error) {
      setErrorMessage("Failed to load exams");
    } finally {
      setLoadingExams(false);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      validateField(name, value);
    }
  };

  // Handle option changes
  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData((prev) => ({ ...prev, options: newOptions }));

    // Clear option errors
    if (errors[`option${index}`]) {
      setErrors((prev) => ({ ...prev, [`option${index}`]: "" }));
    }
  };

  // Handle correct answer selection based on question type
  const handleCorrectAnswerChange = (index) => {
    let newCorrectAnswers;

    if (formData.questionType === "multiple") {
      // Multiple correct answers
      newCorrectAnswers = formData.correctAnswers.includes(index)
        ? formData.correctAnswers.filter((i) => i !== index)
        : [...formData.correctAnswers, index];
    } else {
      // Single correct answer
      newCorrectAnswers = [index];
    }

    setFormData((prev) => ({ ...prev, correctAnswers: newCorrectAnswers }));
  };

  // Handle true/false question
  const handleTrueFalseChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      options: ["True", "False"],
      correctAnswers: [value === "true" ? 0 : 1],
    }));
  };

  // Add new option
  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData((prev) => ({
        ...prev,
        options: [...prev.options, ""],
      }));
    }
  };

  // Remove option
  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      const newCorrectAnswers = formData.correctAnswers
        .filter((i) => i !== index)
        .map((i) => (i > index ? i - 1 : i));

      setFormData((prev) => ({
        ...prev,
        options: newOptions,
        correctAnswers: newCorrectAnswers,
      }));
    }
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrorMessage("Please upload an image file");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrorMessage("Image size should be less than 2MB");
        return;
      }

      setFormData((prev) => ({ ...prev, image: file }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
  };

  // Handle tag addition
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  // Validation
  const validateField = (name, value) => {
    let error = "";

    switch (name) {
      case "questionText":
        if (!value) error = "Question text is required";
        else if (value.length < 10)
          error = "Question must be at least 10 characters";
        break;

      case "topic":
        if (!value) error = "Topic is required";
        break;

      case "marks":
        if (!value || value <= 0) error = "Marks must be greater than 0";
        else if (value > 100) error = "Marks cannot exceed 100";
        break;

      case "negativeMarks":
        if (value < 0) error = "Negative marks cannot be negative";
        else if (value > formData.marks)
          error = "Negative marks cannot exceed total marks";
        break;

      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  // Validate options
  const validateOptions = () => {
    const errors = {};

    // Check if at least 2 options are filled
    const filledOptions = formData.options.filter((opt) => opt.trim() !== "");
    if (filledOptions.length < 2) {
      errors.options = "At least 2 options are required";
    }

    // Check if correct answer is selected
    if (formData.correctAnswers.length === 0) {
      errors.correctAnswers = "Please select the correct answer(s)";
    }

    // For multiple choice, ensure at least one correct answer
    if (
      formData.questionType === "multiple" &&
      formData.correctAnswers.length === 0
    ) {
      errors.correctAnswers = "Please select at least one correct answer";
    }

    return errors;
  };

  // Validate entire form
  const validateForm = () => {
    const newErrors = {};

    // Basic fields
    if (!formData.questionText)
      newErrors.questionText = "Question text is required";
    if (!formData.topic) newErrors.topic = "Topic is required";
    if (!formData.marks || formData.marks <= 0)
      newErrors.marks = "Valid marks are required";

    // Options validation
    const optionErrors = validateOptions();
    Object.assign(newErrors, optionErrors);

    setErrors(newErrors);

    // Mark all as touched
    setTouched({
      questionText: true,
      topic: true,
      marks: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (resetAfter = false) => {
    if (!selectedExam) {
      setErrorMessage("Please select an exam");
      return;
    }

    if (!validateForm()) {
      setErrorMessage("Please fix the errors before submitting");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      // Prepare question data
      const questionData = {
        ...formData,
        examId: selectedExam,
        options: formData.options.filter((opt) => opt.trim() !== ""),
        createdAt: new Date().toISOString(),
      };

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setSuccessMessage("Question added successfully!");

      if (resetAfter) {
        // Reset form for next question
        setFormData({
          questionText: "",
          questionType: "single",
          difficulty: "medium",
          options: ["", "", "", ""],
          correctAnswers: [],
          marks: 1,
          negativeMarks: 0,
          topic: "",
          explanation: "",
          image: null,
          codeSnippet: "",
          codeLanguage: "javascript",
          tags: [],
        });
        setImagePreview(null);
        setErrors({});
        setTouched({});
      }

      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Failed to add question",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle bulk upload
  const handleBulkUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          // Parse CSV or JSON
          if (file.name.endsWith(".json")) {
            const data = JSON.parse(event.target.result);
            setBulkPreview(data.slice(0, 5));
            setBulkData(data);
          } else {
            // Simple CSV parsing
            const lines = event.target.result.split("\n");
            const headers = lines[0].split(",");
            const data = lines.slice(1).map((line) => {
              const values = line.split(",");
              return headers.reduce((obj, header, i) => {
                obj[header.trim()] = values[i]?.trim();
                return obj;
              }, {});
            });
            setBulkPreview(data.slice(0, 5));
            setBulkData(data);
          }
        } catch (error) {
          setErrorMessage("Failed to parse file");
        }
      };
      reader.readAsText(file);
    }
  };

  // Process bulk upload
  const processBulkUpload = async () => {
    if (!bulkData || bulkData.length === 0) {
      setErrorMessage("No data to upload");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 3000));

      setSuccessMessage(`Successfully added ${bulkData.length} questions!`);
      setShowBulkUpload(false);
      setBulkData(null);
      setBulkPreview([]);
    } catch (error) {
      setErrorMessage("Failed to process bulk upload");
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Add Question
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Create and manage questions for your exams
              </p>
            </div>

            {/* Bulk Upload Button */}
            <button
              onClick={() => setShowBulkUpload(true)}
              className="mt-4 md:mt-0 flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
              <FiUploadCloud className="w-4 h-4" />
              <span>Bulk Upload</span>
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
          className="space-y-6"
        >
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

          {/* Exam Selection */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Exam <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              disabled={loadingExams}
              className="w-full md:w-96 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Choose an exam</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>
          </motion.div>

          {/* Question Form */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-semibold text-gray-800 dark:text-white flex items-center space-x-2">
                <FiHelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Question Details</span>
              </h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Question Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Question Text <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="questionText"
                  value={formData.questionText}
                  onChange={handleChange}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, questionText: true }))
                  }
                  rows="3"
                  placeholder="Enter your question here..."
                  className={`w-full px-3 py-2 rounded-lg border ${
                    touched.questionText && errors.questionText
                      ? "border-red-500 dark:border-red-500"
                      : "border-gray-300 dark:border-gray-600"
                  } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {touched.questionText && errors.questionText && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.questionText}
                  </p>
                )}
              </div>

              {/* Question Type and Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Question Type
                  </label>
                  <select
                    name="questionType"
                    value={formData.questionType}
                    onChange={(e) => {
                      handleChange(e);
                      // Reset options for true/false
                      if (e.target.value === "truefalse") {
                        setFormData((prev) => ({
                          ...prev,
                          options: ["True", "False"],
                          correctAnswers: [],
                        }));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="single">Single Choice (MCQ)</option>
                    <option value="multiple">Multiple Correct Answers</option>
                    <option value="truefalse">True/False</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Topic/Category <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, topic: true }))
                    }
                    placeholder="e.g., Algebra, Thermodynamics"
                    className={`w-full px-3 py-2 rounded-lg border ${
                      touched.topic && errors.topic
                        ? "border-red-500 dark:border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  {touched.topic && errors.topic && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.topic}
                    </p>
                  )}
                </div>
              </div>

              {/* Answer Options */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Answer Options <span className="text-red-500">*</span>
                  </label>
                  {formData.options.length < 6 &&
                    formData.questionType !== "truefalse" && (
                      <button
                        onClick={addOption}
                        className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                      >
                        <FiPlus className="w-4 h-4" />
                        <span>Add Option</span>
                      </button>
                    )}
                </div>

                <div className="space-y-3">
                  {formData.questionType === "truefalse" ? (
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="truefalse"
                          checked={formData.correctAnswers[0] === 0}
                          onChange={() => handleTrueFalseChange("true")}
                          className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        />
                        <span className="text-gray-700 dark:text-gray-300">
                          True
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="truefalse"
                          checked={formData.correctAnswers[0] === 1}
                          onChange={() => handleTrueFalseChange("false")}
                          className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        />
                        <span className="text-gray-700 dark:text-gray-300">
                          False
                        </span>
                      </label>
                    </div>
                  ) : (
                    formData.options.map((option, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        {formData.questionType === "multiple" ? (
                          <button
                            type="button"
                            onClick={() => handleCorrectAnswerChange(index)}
                            className="focus:outline-none"
                          >
                            {formData.correctAnswers.includes(index) ? (
                              <FiCheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            ) : (
                              <FiSquare className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCorrectAnswerChange(index)}
                            className="focus:outline-none"
                          >
                            {formData.correctAnswers.includes(index) ? (
                              <FiCheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            ) : (
                              <FiRadio className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                        )}

                        <input
                          type="text"
                          value={option}
                          onChange={(e) =>
                            handleOptionChange(index, e.target.value)
                          }
                          placeholder={`Option ${String.fromCharCode(65 + index)}`}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />

                        {formData.options.length > 2 && (
                          <button
                            onClick={() => removeOption(index)}
                            className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {errors.options && (
                  <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                    {errors.options}
                  </p>
                )}
                {errors.correctAnswers && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.correctAnswers}
                  </p>
                )}
              </div>

              {/* Marks and Negative Marking */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Marks <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="marks"
                    value={formData.marks}
                    onChange={handleChange}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, marks: true }))
                    }
                    min="1"
                    max="100"
                    step="0.5"
                    className={`w-full px-3 py-2 rounded-lg border ${
                      touched.marks && errors.marks
                        ? "border-red-500 dark:border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  {touched.marks && errors.marks && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.marks}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Negative Marks (if any)
                  </label>
                  <input
                    type="number"
                    name="negativeMarks"
                    value={formData.negativeMarks}
                    onChange={handleChange}
                    min="0"
                    max={formData.marks}
                    step="0.25"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Question Image (Optional)
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                  >
                    <FiImage className="w-4 h-4" />
                    <span>Upload Image</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {imagePreview && (
                  <div className="mt-4 relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-40 rounded-lg border border-gray-300 dark:border-gray-600"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                    >
                      <FiXCircle className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Code Snippet Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowCodeEditor(!showCodeEditor)}
                  className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <FiCode className="w-4 h-4" />
                  <span>
                    {showCodeEditor
                      ? "Remove Code Snippet"
                      : "Add Code Snippet"}
                  </span>
                </button>

                <AnimatePresence>
                  {showCodeEditor && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4"
                    >
                      <select
                        value={formData.codeLanguage}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            codeLanguage: e.target.value,
                          }))
                        }
                        className="mb-3 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                      </select>

                      <CodeMirror
                        value={formData.codeSnippet}
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            codeSnippet: value,
                          }))
                        }
                        height="200px"
                        extensions={[
                          formData.codeLanguage === "javascript"
                            ? javascript()
                            : formData.codeLanguage === "python"
                              ? python()
                              : formData.codeLanguage === "java"
                                ? java()
                                : cpp(),
                        ]}
                        theme={oneDark}
                        className="rounded-lg overflow-hidden"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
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
                    onKeyPress={(e) => e.key === "Enter" && addTag()}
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
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center space-x-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm"
                    >
                      <span>{tag}</span>
                      <FiXCircle
                        className="w-4 h-4 cursor-pointer hover:text-indigo-800 dark:hover:text-indigo-300"
                        onClick={() => removeTag(tag)}
                      />
                    </span>
                  ))}
                </div>
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Explanation (Optional)
                </label>
                <textarea
                  name="explanation"
                  value={formData.explanation}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Provide an explanation for the correct answer..."
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex justify-end space-x-4"
          >
            <button
              onClick={() => navigate(`/admin/manage-exams`)}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSubmit(false)}
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <FiSave className="w-4 h-4" />
                  <span>Add Question</span>
                </>
              )}
            </button>
            <button
              onClick={() => handleSubmit(true)}
              disabled={loading}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <FiPlus className="w-4 h-4" />
              <span>Save & Add Another</span>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bulk Upload Modal */}
      <AnimatePresence>
        {showBulkUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
            onClick={() => setShowBulkUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Bulk Upload Questions
                  </h3>
                  <button
                    onClick={() => setShowBulkUpload(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <FiXCircle className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Template Download */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Download template to format your questions correctly:
                    </p>
                    <button className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1">
                      <FiDownload className="w-4 h-4" />
                      <span>Download CSV Template</span>
                    </button>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Upload CSV or JSON File
                    </label>
                    <input
                      ref={csvFileInputRef}
                      type="file"
                      accept=".csv,.json"
                      onChange={handleBulkUpload}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>

                  {/* Preview */}
                  {bulkPreview.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Preview (First 5 rows)
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                          <thead>
                            <tr>
                              {Object.keys(bulkPreview[0]).map((key) => (
                                <th
                                  key={key}
                                  className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase"
                                >
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {bulkPreview.map((row, i) => (
                              <tr key={i}>
                                {Object.values(row).map((value, j) => (
                                  <td
                                    key={j}
                                    className="px-3 py-2 text-sm text-gray-800 dark:text-gray-200"
                                  >
                                    {value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      onClick={() => setShowBulkUpload(false)}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={processBulkUpload}
                      disabled={!bulkData || loading}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                      {loading ? "Processing..." : "Upload Questions"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddQuestion;
