// server/models/Question.js
const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
    index: true
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    minlength: [10, 'Question must be at least 10 characters'],
    maxlength: [1000, 'Question cannot exceed 1000 characters']
  },
  questionType: {
    type: String,
    enum: ['single', 'multiple', 'truefalse'],
    required: true,
    default: 'single'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
    default: 'medium'
  },
  options: [{
    type: String,
    required: true,
    trim: true,
    maxlength: [200, 'Option too long']
  }],
  correctAnswers: [{
    type: Number,
    required: true
  }],
  marks: {
    type: Number,
    required: true,
    min: [1, 'Marks must be at least 1'],
    max: [100, 'Marks cannot exceed 100']
  },
  negativeMarks: {
    type: Number,
    default: 0,
    min: 0
  },
  topic: {
    type: String,
    required: [true, 'Topic is required'],
    trim: true
  },
  explanation: {
    type: String,
    maxlength: [500, 'Explanation too long']
  },
  image: {
    url: String,
    publicId: String
  },
  codeSnippet: {
    language: {
      type: String,
      enum: ['javascript', 'python', 'java', 'cpp', 'c', 'html', 'css', 'sql']
    },
    code: String
  },
  tags: [String],
  order: {
    type: Number,
    default: 0
  },
  timeLimit: {
    type: Number, // Time limit in seconds per question (optional)
    default: null
  },
  hints: [{
    text: String,
    penalty: {
      type: Number,
      default: 0
    }
  }],
  metadata: {
    source: String,
    createdBy: String,
    lastUsed: Date,
    usageCount: {
      type: Number,
      default: 0
    },
    averageTime: Number,
    successRate: Number
  }
}, {
  timestamps: true
});

// Validate correct answers based on question type
questionSchema.pre('validate', function(next) {
  // For true/false questions, ensure only 2 options
  if (this.questionType === 'truefalse') {
    this.options = ['True', 'False'];
    this.correctAnswers = this.correctAnswers.filter(i => i === 0 || i === 1);
  }
  
  // Ensure correct answers are within options range
  if (this.correctAnswers.length > 0) {
    const maxIndex = this.options.length - 1;
    this.correctAnswers = this.correctAnswers.filter(i => i >= 0 && i <= maxIndex);
  }
  
  // For single choice, ensure only one correct answer
  if (this.questionType === 'single' && this.correctAnswers.length > 1) {
    this.correctAnswers = [this.correctAnswers[0]];
  }
  
  // For multiple choice, ensure at least one correct answer
  if (this.questionType === 'multiple' && this.correctAnswers.length === 0) {
    next(new Error('Multiple choice questions must have at least one correct answer'));
  }
  
  next();
});

// Index for faster queries
questionSchema.index({ examId: 1, order: 1 });
questionSchema.index({ topic: 1 });
questionSchema.index({ difficulty: 1 });
questionSchema.index({ 'metadata.usageCount': -1 });

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;