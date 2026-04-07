// server/tests/exam.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { generateToken } = require('../utils/generateToken');

describe('Exam API Tests', () => {
  let adminToken;
  let studentToken;
  let adminId;
  let studentId;
  let examId;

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
    studentId = student._id;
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
    // Clear exams before each test
    await Exam.deleteMany({});
    await Question.deleteMany({});
  });

  describe('GET /api/exams', () => {
    beforeEach(async () => {
      // Create sample exams
      await Exam.create([
        {
          title: 'Mathematics Test',
          description: 'Basic math test',
          category: 'Mathematics',
          difficulty: 'easy',
          totalQuestions: 10,
          totalMarks: 50,
          duration: 30,
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: 'active',
          createdBy: adminId
        },
        {
          title: 'Physics Test',
          description: 'Physics fundamentals',
          category: 'Physics',
          difficulty: 'medium',
          totalQuestions: 15,
          totalMarks: 75,
          duration: 45,
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: 'active',
          createdBy: adminId
        },
        {
          title: 'Chemistry Test',
          description: 'Chemistry basics',
          category: 'Chemistry',
          difficulty: 'hard',
          totalQuestions: 20,
          totalMarks: 100,
          duration: 60,
          startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
          status: 'scheduled',
          createdBy: adminId
        }
      ]);
    });

    it('should get all exams', async () => {
      const res = await request(app)
        .get('/api/exams');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(3);
    });

    it('should filter exams by category', async () => {
      const res = await request(app)
        .get('/api/exams?category=Mathematics');

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].category).toBe('Mathematics');
    });

    it('should filter exams by difficulty', async () => {
      const res = await request(app)
        .get('/api/exams?difficulty=medium');

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].difficulty).toBe('medium');
    });

    it('should search exams by title', async () => {
      const res = await request(app)
        .get('/api/exams?search=Mathematics');

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toContain('Mathematics');
    });

    it('should paginate results', async () => {
      const res = await request(app)
        .get('/api/exams?page=1&limit=2');

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.total).toBe(3);
      expect(res.body.pagination.pages).toBe(2);
    });
  });

  describe('GET /api/exams/:id', () => {
    beforeEach(async () => {
      const exam = await Exam.create({
        title: 'Test Exam',
        description: 'Test description',
        category: 'Mathematics',
        difficulty: 'easy',
        totalQuestions: 10,
        totalMarks: 50,
        duration: 30,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'active',
        createdBy: adminId
      });
      examId = exam._id;
    });

    it('should get exam by ID', async () => {
      const res = await request(app)
        .get(`/api/exams/${examId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('title', 'Test Exam');
    });

    it('should return 404 for non-existent exam', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/exams/${fakeId}`);

      expect(res.statusCode).toBe(404);
    });

    it('should return 400 for invalid ID format', async () => {
      const res = await request(app)
        .get('/api/exams/invalid-id');

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/admin/exams', () => {
    it('should create exam with admin token', async () => {
      const res = await request(app)
        .post('/api/admin/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'New Exam',
          description: 'New exam description',
          category: 'Mathematics',
          difficulty: 'medium',
          totalQuestions: 20,
          totalMarks: 100,
          duration: 60,
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('title', 'New Exam');
    });

    it('should not create exam with student token', async () => {
      const res = await request(app)
        .post('/api/admin/exams')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'New Exam',
          description: 'New exam description',
          category: 'Mathematics',
          difficulty: 'medium',
          totalQuestions: 20,
          totalMarks: 100,
          duration: 60,
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

      expect(res.statusCode).toBe(403);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/admin/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'New Exam'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.errors).toBeDefined();
    });
  });

  describe('PUT /api/admin/exams/:id', () => {
    beforeEach(async () => {
      const exam = await Exam.create({
        title: 'Exam to Update',
        description: 'Original description',
        category: 'Mathematics',
        difficulty: 'easy',
        totalQuestions: 10,
        totalMarks: 50,
        duration: 30,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdBy: adminId
      });
      examId = exam._id;
    });

    it('should update exam with admin token', async () => {
      const res = await request(app)
        .put(`/api/admin/exams/${examId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Updated Exam',
          description: 'Updated description',
          difficulty: 'hard'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Exam');
      expect(res.body.data.difficulty).toBe('hard');
    });

    it('should not update with student token', async () => {
      const res = await request(app)
        .put(`/api/admin/exams/${examId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Updated Exam'
        });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('DELETE /api/admin/exams/:id', () => {
    beforeEach(async () => {
      const exam = await Exam.create({
        title: 'Exam to Delete',
        description: 'Will be deleted',
        category: 'Mathematics',
        difficulty: 'easy',
        totalQuestions: 10,
        totalMarks: 50,
        duration: 30,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdBy: adminId
      });
      examId = exam._id;

      // Add questions to exam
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
        }
      ]);
    });

    it('should delete exam and its questions with admin token', async () => {
      const res = await request(app)
        .delete(`/api/admin/exams/${examId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);

      // Check if exam was deleted
      const exam = await Exam.findById(examId);
      expect(exam).toBeNull();

      // Check if questions were deleted
      const questions = await Question.find({ examId });
      expect(questions).toHaveLength(0);
    });
  });

  describe('POST /api/exams/:id/start', () => {
    beforeEach(async () => {
      const exam = await Exam.create({
        title: 'Startable Exam',
        description: 'Exam to start',
        category: 'Mathematics',
        difficulty: 'easy',
        totalQuestions: 10,
        totalMarks: 50,
        duration: 30,
        startDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'active',
        createdBy: adminId
      });
      examId = exam._id;

      // Add questions
      await Question.create([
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
    });

    it('should start exam for authenticated student', async () => {
      const res = await request(app)
        .post(`/api/exams/${examId}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('exam');
      expect(res.body.data).toHaveProperty('questions');
      expect(res.body.data.questions).toHaveLength(2);
    });

    it('should not start exam without token', async () => {
      const res = await request(app)
        .post(`/api/exams/${examId}/start`);

      expect(res.statusCode).toBe(401);
    });

    it('should not start exam that has not started', async () => {
      const futureExam = await Exam.create({
        title: 'Future Exam',
        description: 'Not started yet',
        category: 'Mathematics',
        difficulty: 'easy',
        totalQuestions: 10,
        totalMarks: 50,
        duration: 30,
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
        createdBy: adminId
      });

      const res = await request(app)
        .post(`/api/exams/${futureExam._id}/start`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/exams/categories', () => {
    beforeEach(async () => {
      await Exam.create([
        {
          title: 'Math Exam',
          category: 'Mathematics',
          description: 'Test',
          totalQuestions: 10,
          totalMarks: 50,
          duration: 30,
          startDate: new Date(),
          endDate: new Date(),
          createdBy: adminId
        },
        {
          title: 'Physics Exam',
          category: 'Physics',
          description: 'Test',
          totalQuestions: 10,
          totalMarks: 50,
          duration: 30,
          startDate: new Date(),
          endDate: new Date(),
          createdBy: adminId
        }
      ]);
    });

    it('should get all categories', async () => {
      const res = await request(app)
        .get('/api/exams/categories');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toContain('Mathematics');
      expect(res.body.data).toContain('Physics');
    });
  });

  describe('GET /api/exams/popular', () => {
    beforeEach(async () => {
      await Exam.create([
        {
          title: 'Popular Exam 1',
          category: 'Mathematics',
          description: 'Test',
          totalQuestions: 10,
          totalMarks: 50,
          duration: 30,
          startDate: new Date(),
          endDate: new Date(),
          status: 'active',
          createdBy: adminId,
          'stats.totalAttempts': 100
        },
        {
          title: 'Popular Exam 2',
          category: 'Physics',
          description: 'Test',
          totalQuestions: 10,
          totalMarks: 50,
          duration: 30,
          startDate: new Date(),
          endDate: new Date(),
          status: 'active',
          createdBy: adminId,
          'stats.totalAttempts': 80
        }
      ]);
    });

    it('should get popular exams', async () => {
      const res = await request(app)
        .get('/api/exams/popular');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
    });
  });
});