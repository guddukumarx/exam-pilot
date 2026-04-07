// server/tests/question.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { generateToken } = require('../utils/generateToken');

describe('Question API Tests', () => {
  let adminToken;
  let studentToken;
  let adminId;
  let examId;
  let questionId;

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

    // Create student user
    const student = await User.create({
      name: 'Student User',
      email: 'student@test.com',
      password: 'Student@123',
      role: 'student',
      username: 'student_test'
    });
    studentToken = generateToken(student._id);
  });

  afterAll(async () => {
    // Clean up and disconnect
    await User.deleteMany({});
    await Exam.deleteMany({});
    await Question.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear data before each test
    await Exam.deleteMany({});
    await Question.deleteMany({});

    // Create test exam
    const exam = await Exam.create({
      title: 'Test Exam',
      description: 'For question testing',
      category: 'Mathematics',
      difficulty: 'easy',
      totalQuestions: 0,
      totalMarks: 0,
      duration: 30,
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: adminId
    });
    examId = exam._id;
  });

  describe('POST /api/questions', () => {
    it('should add question with admin token', async () => {
      const res = await request(app)
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          examId: examId.toString(),
          questionText: 'What is 2+2?',
          questionType: 'single',
          difficulty: 'easy',
          options: ['3', '4', '5', '6'],
          correctAnswers: [1],
          marks: 5,
          topic: 'Arithmetic',
          explanation: '2+2 equals 4'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('questionText', 'What is 2+2?');

      // Check if exam question count updated
      const exam = await Exam.findById(examId);
      expect(exam.totalQuestions).toBe(1);
    });

    it('should not add question with student token', async () => {
      const res = await request(app)
        .post('/api/questions')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          examId: examId.toString(),
          questionText: 'What is 2+2?',
          questionType: 'single',
          difficulty: 'easy',
          options: ['3', '4', '5', '6'],
          correctAnswers: [1],
          marks: 5,
          topic: 'Arithmetic'
        });

      expect(res.statusCode).toBe(403);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          examId: examId.toString(),
          questionText: 'What is 2+2?'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.errors).toBeDefined();
    });

    it('should validate correct answers for single choice', async () => {
      const res = await request(app)
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          examId: examId.toString(),
          questionText: 'What is 2+2?',
          questionType: 'single',
          difficulty: 'easy',
          options: ['3', '4', '5', '6'],
          correctAnswers: [1, 2], // Multiple correct answers for single choice
          marks: 5,
          topic: 'Arithmetic'
        });

      expect(res.statusCode).toBe(400);
    });

    it('should create true/false question', async () => {
      const res = await request(app)
        .post('/api/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          examId: examId.toString(),
          questionText: 'Earth is round',
          questionType: 'truefalse',
          difficulty: 'easy',
          options: ['True', 'False'],
          correctAnswers: [0],
          marks: 3,
          topic: 'Geography'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.questionType).toBe('truefalse');
    });
  });

  describe('GET /api/questions/exam/:examId', () => {
    beforeEach(async () => {
      // Add questions
      await Question.create([
        {
          examId: examId,
          questionText: 'Question 1',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5,
          topic: 'Math'
        },
        {
          examId: examId,
          questionText: 'Question 2',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [1],
          marks: 5,
          topic: 'Math'
        },
        {
          examId: examId,
          questionText: 'Question 3',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [2],
          marks: 5,
          topic: 'Math'
        }
      ]);
    });

    it('should get all questions for an exam', async () => {
      const res = await request(app)
        .get(`/api/questions/exam/${examId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(3);
    });

    it('should paginate questions', async () => {
      const res = await request(app)
        .get(`/api/questions/exam/${examId}?page=1&limit=2`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination).toBeDefined();
    });
  });

  describe('GET /api/questions/:id', () => {
    beforeEach(async () => {
      const question = await Question.create({
        examId: examId,
        questionText: 'Test Question',
        questionType: 'single',
        options: ['A', 'B', 'C', 'D'],
        correctAnswers: [0],
        marks: 5,
        topic: 'Math'
      });
      questionId = question._id;
    });

    it('should get question by ID', async () => {
      const res = await request(app)
        .get(`/api/questions/${questionId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('questionText', 'Test Question');
    });

    it('should return 404 for non-existent question', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/questions/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(404);
    });
  });

  describe('PUT /api/questions/:id', () => {
    beforeEach(async () => {
      const question = await Question.create({
        examId: examId,
        questionText: 'Original Question',
        questionType: 'single',
        options: ['A', 'B', 'C', 'D'],
        correctAnswers: [0],
        marks: 5,
        topic: 'Math'
      });
      questionId = question._id;
    });

    it('should update question with admin token', async () => {
      const res = await request(app)
        .put(`/api/questions/${questionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          questionText: 'Updated Question',
          marks: 10,
          difficulty: 'hard'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.questionText).toBe('Updated Question');
      expect(res.body.data.marks).toBe(10);
    });

    it('should not update with student token', async () => {
      const res = await request(app)
        .put(`/api/questions/${questionId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          questionText: 'Updated Question'
        });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('DELETE /api/questions/:id', () => {
    beforeEach(async () => {
      const question = await Question.create({
        examId: examId,
        questionText: 'Question to Delete',
        questionType: 'single',
        options: ['A', 'B', 'C', 'D'],
        correctAnswers: [0],
        marks: 5,
        topic: 'Math'
      });
      questionId = question._id;
    });

    it('should delete question with admin token', async () => {
      const res = await request(app)
        .delete(`/api/questions/${questionId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Check if question was deleted
      const question = await Question.findById(questionId);
      expect(question).toBeNull();

      // Check if exam question count updated
      const exam = await Exam.findById(examId);
      expect(exam.totalQuestions).toBe(0);
    });
  });

  describe('GET /api/questions/topics', () => {
    beforeEach(async () => {
      await Question.create([
        {
          examId: examId,
          questionText: 'Q1',
          topic: 'Algebra',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5
        },
        {
          examId: examId,
          questionText: 'Q2',
          topic: 'Geometry',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5
        },
        {
          examId: examId,
          questionText: 'Q3',
          topic: 'Algebra',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5
        }
      ]);
    });

    it('should get distinct topics', async () => {
      const res = await request(app)
        .get('/api/questions/topics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toContain('Algebra');
      expect(res.body.data).toContain('Geometry');
      expect(res.body.data.length).toBe(2);
    });
  });

  describe('POST /api/questions/bulk-delete', () => {
    let questionIds;

    beforeEach(async () => {
      const questions = await Question.create([
        {
          examId: examId,
          questionText: 'Q1',
          topic: 'Math',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5
        },
        {
          examId: examId,
          questionText: 'Q2',
          topic: 'Math',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5
        }
      ]);
      questionIds = questions.map(q => q._id.toString());
    });

    it('should bulk delete questions', async () => {
      const res = await request(app)
        .post('/api/questions/bulk-delete')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ questionIds });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Check if questions were deleted
      const remaining = await Question.find({ _id: { $in: questionIds } });
      expect(remaining).toHaveLength(0);
    });
  });
});