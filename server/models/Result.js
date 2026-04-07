// server/models/Result.js
const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  selectedIndices: [Number],
  selectedValues: [String],
  isCorrect: Boolean,
  marksObtained: Number,
  timeSpent: Number,
  attemptedAt: Date
}, { _id: false });

const resultSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  answers: [answerSchema],
  score: {
    type: Number,
    required: true,
    default: 0
  },
  totalMarks: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  incorrectAnswers: {
    type: Number,
    default: 0
  },
  unanswered: {
    type: Number,
    default: 0
  },
  rank: {
    type: Number,
    default: null
  },
  totalParticipants: {
    type: Number,
    default: 0
  },
  percentile: {
    type: Number,
    default: null
  },
  passed: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'evaluated', 'published'],
    default: 'completed'
  },
  startedAt: {
    type: Date,
    required: true
  },
  completedAt: {
    type: Date,
    required: true
  },
  timeTaken: {
    type: Number, // in seconds
    required: true
  },
  timePerQuestion: {
    type: Map,
    of: Number
  },
  topicPerformance: [{
    topic: String,
    total: Number,
    correct: Number,
    accuracy: Number
  }],
  difficultyPerformance: [{
    difficulty: String,
    total: Number,
    correct: Number,
    accuracy: Number
  }],
  questionTimes: [{
    questionId: mongoose.Schema.Types.ObjectId,
    timeSpent: Number
  }],
  flaggedQuestions: [{
    questionId: mongoose.Schema.Types.ObjectId,
    flaggedAt: Date
  }],
  ipAddress: String,
  device: String,
  browser: String,
  os: String,
  tabSwitches: {
    type: Number,
    default: 0
  },
  fullscreenExits: {
    type: Number,
    default: 0
  },
  events: [{
    type: {
      type: String,
      enum: ['tab-switch', 'fullscreen-exit', 'copy-attempt', 'paste-attempt']
    },
    timestamp: Date,
    details: String
  }],
  publishedAt: Date,
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Calculate derived fields before saving
resultSchema.pre('save', function(next) {
  // Calculate percentage
  if (this.totalMarks > 0) {
    this.percentage = (this.score / this.totalMarks) * 100;
  }
  
  // Calculate pass/fail
  if (this.percentage >= 40) { // Default passing marks
    this.passed = true;
  }
  
  // Calculate correct/incorrect/unanswered
  if (this.answers && this.answers.length > 0) {
    this.correctAnswers = this.answers.filter(a => a.isCorrect).length;
    this.incorrectAnswers = this.answers.filter(a => !a.isCorrect && a.selectedIndices?.length > 0).length;
    this.unanswered = this.answers.filter(a => !a.selectedIndices || a.selectedIndices.length === 0).length;
  }
  
  next();
});

// Calculate topic-wise performance
resultSchema.methods.calculateTopicPerformance = async function() {
  const Question = mongoose.model('Question');
  const questions = await Question.find({ _id: { $in: this.answers.map(a => a.questionId) } });
  
  const topicMap = new Map();
  
  this.answers.forEach(answer => {
    const question = questions.find(q => q._id.equals(answer.questionId));
    if (question && question.topic) {
      if (!topicMap.has(question.topic)) {
        topicMap.set(question.topic, { total: 0, correct: 0 });
      }
      const topic = topicMap.get(question.topic);
      topic.total++;
      if (answer.isCorrect) topic.correct++;
    }
  });
  
  this.topicPerformance = Array.from(topicMap.entries()).map(([topic, data]) => ({
    topic,
    total: data.total,
    correct: data.correct,
    accuracy: (data.correct / data.total) * 100
  }));
  
  return this.save();
};

// Calculate difficulty-wise performance
resultSchema.methods.calculateDifficultyPerformance = async function() {
  const Question = mongoose.model('Question');
  const questions = await Question.find({ _id: { $in: this.answers.map(a => a.questionId) } });
  
  const difficultyMap = new Map();
  
  this.answers.forEach(answer => {
    const question = questions.find(q => q._id.equals(answer.questionId));
    if (question && question.difficulty) {
      if (!difficultyMap.has(question.difficulty)) {
        difficultyMap.set(question.difficulty, { total: 0, correct: 0 });
      }
      const diff = difficultyMap.get(question.difficulty);
      diff.total++;
      if (answer.isCorrect) diff.correct++;
    }
  });
  
  this.difficultyPerformance = Array.from(difficultyMap.entries()).map(([difficulty, data]) => ({
    difficulty,
    total: data.total,
    correct: data.correct,
    accuracy: (data.correct / data.total) * 100
  }));
  
  return this.save();
};

// Update rank
resultSchema.methods.updateRank = async function() {
  const results = await this.constructor.find({ examId: this.examId })
    .sort({ score: -1, timeTaken: 1 })
    .select('_id');
  
  const rank = results.findIndex(r => r._id.equals(this._id)) + 1;
  this.rank = rank;
  this.totalParticipants = results.length;
  this.percentile = ((results.length - rank) / results.length) * 100;
  
  return this.save();
};

// Index for faster queries
resultSchema.index({ examId: 1, userId: 1 }, { unique: true });
resultSchema.index({ userId: 1, completedAt: -1 });
resultSchema.index({ examId: 1, score: -1 });
resultSchema.index({ rank: 1 });
resultSchema.index({ status: 1 });

const Result = mongoose.model('Result', resultSchema);

module.exports = Result;