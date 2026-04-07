// server/models/Exam.js
const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Geography', 'Literature', 'English', 'General Knowledge']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  totalQuestions: {
    type: Number,
    required: true,
    min: [1, 'At least 1 question required'],
    max: [200, 'Cannot exceed 200 questions']
  },
  totalMarks: {
    type: Number,
    required: true,
    min: [1, 'Marks must be at least 1']
  },
  passingMarks: {
    type: Number,
    default: 40
  },
  duration: {
    type: Number,
    required: true,
    min: [1, 'Duration must be at least 1 minute'],
    max: [300, 'Duration cannot exceed 300 minutes']
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'active', 'completed', 'archived'],
    default: 'draft'
  },
  visibility: {
    type: String,
    enum: ['draft', 'scheduled', 'published'],
    default: 'draft'
  },
  instructions: [{
    type: String,
    maxlength: [500, 'Instruction too long']
  }],
  tags: [String],
  banner: {
    url: String,
    publicId: String
  },
  shuffleQuestions: {
    type: Boolean,
    default: true
  },
  shuffleOptions: {
    type: Boolean,
    default: true
  },
  showResult: {
    type: Boolean,
    default: true
  },
  allowReview: {
    type: Boolean,
    default: true
  },
  attemptsAllowed: {
    type: Number,
    default: 1
  },
  negativeMarking: {
    type: Boolean,
    default: false
  },
  negativeMarkingValue: {
    type: Number,
    default: 0,
    min: 0,
    max: 1
  },
  randomizeQuestions: {
    type: Boolean,
    default: true
  },
  randomizeOptions: {
    type: Boolean,
    default: true
  },
  autoSubmit: {
    type: Boolean,
    default: true
  },
  lateSubmission: {
    type: Boolean,
    default: false
  },
  latePenalty: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stats: {
    totalAttempts: { type: Number, default: 0 },
    totalPassed: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    averageTime: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for questions
examSchema.virtual('questions', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'examId'
});

// Virtual for results
examSchema.virtual('results', {
  ref: 'Result',
  localField: '_id',
  foreignField: 'examId'
});

// Check if exam is active
examSchema.methods.isActive = function() {
  const now = new Date();
  return now >= this.startDate && now <= this.endDate && this.status === 'active';
};

// Check if exam is upcoming
examSchema.methods.isUpcoming = function() {
  const now = new Date();
  return now < this.startDate && this.status === 'scheduled';
};

// Check if exam is completed
examSchema.methods.isCompleted = function() {
  const now = new Date();
  return now > this.endDate || this.status === 'completed';
};

// Update exam status automatically
examSchema.pre('save', function(next) {
  const now = new Date();
  
  if (this.status === 'draft') {
    // Keep as draft
  } else if (now >= this.startDate && now <= this.endDate) {
    this.status = 'active';
  } else if (now > this.endDate) {
    this.status = 'completed';
  } else if (now < this.startDate) {
    this.status = 'scheduled';
  }
  
  next();
});

// Index for faster queries
examSchema.index({ category: 1 });
examSchema.index({ difficulty: 1 });
examSchema.index({ status: 1 });
examSchema.index({ startDate: 1, endDate: 1 });
examSchema.index({ createdBy: 1 });

const Exam = mongoose.model('Exam', examSchema);

module.exports = Exam;