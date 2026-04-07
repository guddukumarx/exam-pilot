// server/tests/result.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const { generateToken } = require('../utils/generateToken');

describe('Result API Tests', () => {
  let adminToken;
  let studentToken;
  let student2Token;
  let adminId;
  let studentId;
  let student2Id;
  let examId;
  let resultId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/exampilot_test');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'Admin@123',
      role: 'admin',
      username: 'admin_test'
    });
    adminId = admin._id;
    adminToken = generateToken(admin._id);

    // Create student users
    const student = await User.create({
      name: 'Student User',
      email: 'student@test.com',
      password: 'Student@123',
      role: 'student',
      username: 'student_test'
    });
    studentId = student._id;
    studentToken = generateToken(student._id);

    const student2 = await User.create({
      name: 'Student2 User',
      email: 'student2@test.com',
      password: 'Student@123',
      role: 'student',
      username: 'student2_test'
    });
    student2Id = student2._id;
    student2Token = generateToken(student2._id);
  });

  afterAll(async () => {
    // Clean up and disconnect
    await User.deleteMany({});
    await Exam.deleteMany({});
    await Question.deleteMany({});
    await Result.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear data before each test
    await Exam.deleteMany({});
    await Question.deleteMany({});
    await Result.deleteMany({});

    // Create test exam
    const exam = await Exam.create({
      title: 'Test Exam',
      description: 'For result testing',
      category: 'Mathematics',
      difficulty: 'easy',
      totalQuestions: 2,
      totalMarks: 10,
      passingMarks: 5,
      duration: 30,
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'active',
      createdBy: adminId
    });
    examId = exam._id;

    // Create questions
    const questions = await Question.create([
      {
        examId: examId,
        questionText: 'Question 1',
        questionType: 'single',
        options: ['A', 'B', 'C', 'D'],
        correctAnswers: [0],
        marks: 5,
        topic: 'Math',
        difficulty: 'easy'
      },
      {
        examId: examId,
        questionText: 'Question 2',
        questionType: 'single',
        options: ['A', 'B', 'C', 'D'],
        correctAnswers: [1],
        marks: 5,
        topic: 'Math',
        difficulty: 'easy'
      }
    ]);

    // Create result for student
    const answers = [
      {
        questionId: questions[0]._id,
        selectedIndices: [0],
        selectedValues: ['A'],
        isCorrect: true,
        marksObtained: 5,
        timeSpent: 30
      },
      {
        questionId: questions[1]._id,
        selectedIndices: [2],
        selectedValues: ['C'],
        isCorrect: false,
        marksObtained: 0,
        timeSpent: 45
      }
    ];

    const result = await Result.create({
      examId: examId,
      userId: studentId,
      answers,
      score: 5,
      totalMarks: 10,
      percentage: 50,
      correctAnswers: 1,
      incorrectAnswers: 1,
      unanswered: 0,
      passed: true,
      status: 'published',
      startedAt: new Date(Date.now() - 3600000),
      completedAt: new Date(),
      timeTaken: 1800,
      rank: 1,
      totalParticipants: 2
    });
    resultId = result._id;

    // Create result for student2
    const answers2 = [
      {
        questionId: questions[0]._id,
        selectedIndices: [1],
        selectedValues: ['B'],
        isCorrect: false,
        marksObtained: 0,
        timeSpent: 25
      },
      {
        questionId: questions[1]._id,
        selectedIndices: [1],
        selectedValues: ['B'],
        isCorrect: true,
        marksObtained: 5,
        timeSpent: 35
      }
    ];

    await Result.create({
      examId: examId,
      userId: student2Id,
      answers: answers2,
      score: 5,
      totalMarks: 10,
      percentage: 50,
      correctAnswers: 1,
      incorrectAnswers: 1,
      unanswered: 0,
      passed: true,
      status: 'published',
      startedAt: new Date(Date.now() - 7200000),
      completedAt: new Date(),
      timeTaken: 1900,
      rank: 2,
      totalParticipants: 2
    });
  });

  describe('GET /api/results/:id', () => {
    it('should get result by ID for owner', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('score', 5);
    });

    it('should get result by ID for admin', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should not get result for other student', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}`)
        .set('Authorization', `Bearer ${student2Token}`);

      expect(res.statusCode).toBe(403);
    });

    it('should return 404 for non-existent result', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/results/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /api/results/student', () => {
    it('should get all results for student', async () => {
      const res = await request(app)
        .get('/api/results/student')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.stats).toBeDefined();
    });

    it('should paginate results', async () => {
      const res = await request(app)
        .get('/api/results/student?page=1&limit=10')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.pagination).toBeDefined();
    });
  });

  describe('GET /api/results/exam/:examId', () => {
    it('should get exam results for admin', async () => {
      const res = await request(app)
        .get(`/api/results/exam/${examId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.stats).toBeDefined();
    });

    it('should not get exam results for student', async () => {
      const res = await request(app)
        .get(`/api/results/exam/${examId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /api/results/:id/summary', () => {
    it('should get result summary', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/summary`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('score', 5);
      expect(res.body.data).toHaveProperty('percentage', 50);
    });
  });

  describe('GET /api/results/:id/questions', () => {
    it('should get question analysis', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/questions`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).toHaveProperty('isCorrect');
    });
  });

  describe('GET /api/results/analytics', () => {
    it('should get performance analytics for student', async () => {
      const res = await request(app)
        .get('/api/results/analytics')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('overview');
      expect(res.body.data).toHaveProperty('performanceOverTime');
    });

    it('should filter by time range', async () => {
      const res = await request(app)
        .get('/api/results/analytics?timeRange=month')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/results/:id/compare', () => {
    it('should compare with peers', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/compare`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('rank');
      expect(res.body.data).toHaveProperty('percentile');
      expect(res.body.data).toHaveProperty('topPerformers');
    });
  });

  describe('GET /api/results/:id/topics', () => {
    it('should get topic-wise performance', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/topics`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/results/:id/difficulty', () => {
    it('should get difficulty-wise performance', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/difficulty`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/results/:id/time', () => {
    it('should get time analysis', async () => {
      const res = await request(app)
        .get(`/api/results/${resultId}/time`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalTime');
      expect(res.body.data).toHaveProperty('averageTimePerQuestion');
    });
  });

  describe('GET /api/results/leaderboard/:examId', () => {
    it('should get exam leaderboard', async () => {
      const res = await request(app)
        .get(`/api/results/leaderboard/${examId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).toHaveProperty('rank', 1);
    });

    it('should paginate leaderboard', async () => {
      const res = await request(app)
        .get(`/api/results/leaderboard/${examId}?page=1&limit=1`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination).toBeDefined();
    });
  });

  describe('GET /api/results/leaderboard', () => {
    it('should get global leaderboard', async () => {
      const res = await request(app)
        .get('/api/results/leaderboard');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should filter global leaderboard by time range', async () => {
      const res = await request(app)
        .get('/api/results/leaderboard?timeRange=month');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/results/rank/:examId', () => {
    it('should get student rank in exam', async () => {
      const res = await request(app)
        .get(`/api/results/rank/${examId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('rank');
      expect(res.body.data).toHaveProperty('total');
    });

    it('should return 404 if no result found', async () => {
      const fakeExamId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/results/rank/${fakeExamId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /api/results/admin/stats', () => {
    it('should get result stats for admin', async () => {
      const res = await request(app)
        .get('/api/results/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('overview');
      expect(res.body.data).toHaveProperty('dailyTrends');
    });

    it('should not get stats for student', async () => {
      const res = await request(app)
        .get('/api/results/admin/stats')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/results/publish/:examId', () => {
    it('should publish results for admin', async () => {
      // Create unpublished results
      const exam = await Exam.create({
        title: 'New Exam',
        description: 'Test',
        category: 'Math',
        totalQuestions: 1,
        totalMarks: 5,
        duration: 30,
        startDate: new Date(),
        endDate: new Date(),
        createdBy: adminId
      });

      const res = await request(app)
        .post(`/api/results/publish/${exam._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should not publish for student', async () => {
      const res = await request(app)
        .post(`/api/results/publish/${examId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('DELETE /api/results/:id', () => {
    it('should delete result for admin', async () => {
      const res = await request(app)
        .delete(`/api/results/${resultId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Check if result was deleted
      const result = await Result.findById(resultId);
      expect(result).toBeNull();
    });

    it('should not delete for student', async () => {
      const res = await request(app)
        .delete(`/api/results/${resultId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});