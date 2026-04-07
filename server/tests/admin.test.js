// server/tests/admin.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const { generateToken } = require('../utils/generateToken');

describe('Admin API Tests', () => {
  let adminToken;
  let studentToken;
  let adminId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/exampilot_test');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'Admin@123',
      role: 'admin',
      username: 'admin_test',
      status: 'active'
    });
    adminId = admin._id;
    adminToken = generateToken(admin._id);

    // Create student user
    const student = await User.create({
      name: 'Student User',
      email: 'student@test.com',
      password: 'Student@123',
      role: 'student',
      username: 'student_test',
      status: 'active'
    });
    studentToken = generateToken(student._id);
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
    await User.deleteMany({ _id: { $ne: adminId } }); // Keep admin
    await Exam.deleteMany({});
    await Question.deleteMany({});
    await Result.deleteMany({});
  });

  describe('Admin Profile', () => {
    describe('GET /api/admin/profile', () => {
      it('should get admin profile', async () => {
        const res = await request(app)
          .get('/api/admin/profile')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('email', 'admin@test.com');
        expect(res.body.data).toHaveProperty('role', 'admin');
      });

      it('should not get profile for student', async () => {
        const res = await request(app)
          .get('/api/admin/profile')
          .set('Authorization', `Bearer ${studentToken}`);

        expect(res.statusCode).toBe(403);
      });
    });

    describe('PUT /api/admin/profile', () => {
      it('should update admin profile', async () => {
        const res = await request(app)
          .put('/api/admin/profile')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            name: 'Updated Admin',
            phone: '+1234567890',
            bio: 'New bio',
            location: 'New York'
          });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.name).toBe('Updated Admin');
        expect(res.body.data.phone).toBe('+1234567890');
      });
    });

    describe('POST /api/admin/profile/change-password', () => {
      it('should change admin password', async () => {
        const res = await request(app)
          .post('/api/admin/profile/change-password')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            currentPassword: 'Admin@123',
            newPassword: 'NewAdmin@123'
          });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);

        // Try logging in with new password
        const loginRes = await request(app)
          .post('/api/auth/login')
          .send({
            email: 'admin@test.com',
            password: 'NewAdmin@123'
          });

        expect(loginRes.statusCode).toBe(200);
      });

      it('should not change with wrong current password', async () => {
        const res = await request(app)
          .post('/api/admin/profile/change-password')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            currentPassword: 'WrongPass@123',
            newPassword: 'NewAdmin@123'
          });

        expect(res.statusCode).toBe(401);
      });
    });
  });

  describe('Admin Dashboard', () => {
    beforeEach(async () => {
      // Create test data
      await User.create([
        {
          name: 'Student 1',
          email: 'student1@test.com',
          password: 'Student@123',
          role: 'student',
          username: 'student1',
          createdAt: new Date()
        },
        {
          name: 'Student 2',
          email: 'student2@test.com',
          password: 'Student@123',
          role: 'student',
          username: 'student2',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        }
      ]);

      const exam = await Exam.create({
        title: 'Dashboard Exam',
        description: 'Test',
        category: 'Math',
        difficulty: 'easy',
        totalQuestions: 2,
        totalMarks: 10,
        duration: 30,
        startDate: new Date(),
        endDate: new Date(),
        createdBy: adminId,
        status: 'active'
      });

      await Question.create([
        {
          examId: exam._id,
          questionText: 'Q1',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5,
          topic: 'Math'
        },
        {
          examId: exam._id,
          questionText: 'Q2',
          questionType: 'single',
          options: ['A', 'B', 'C', 'D'],
          correctAnswers: [0],
          marks: 5,
          topic: 'Math'
        }
      ]);
    });

    describe('GET /api/admin/dashboard/stats', () => {
      it('should get dashboard statistics', async () => {
        const res = await request(app)
          .get('/api/admin/dashboard/stats')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('users');
        expect(res.body.data).toHaveProperty('exams');
        expect(res.body.data).toHaveProperty('questions');
        expect(res.body.data).toHaveProperty('results');
        expect(res.body.data).toHaveProperty('recentActivity');
      });
    });

    describe('GET /api/admin/dashboard/activity', () => {
      it('should get recent activity', async () => {
        const res = await request(app)
          .get('/api/admin/dashboard/activity')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });

      it('should limit recent activity', async () => {
        const res = await request(app)
          .get('/api/admin/dashboard/activity?limit=5')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.data.length).toBeLessThanOrEqual(5);
      });
    });
  });

  describe('Admin Analytics', () => {
    describe('GET /api/admin/analytics/performance', () => {
      it('should get performance analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/performance')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('daily');
        expect(res.body.data).toHaveProperty('bySubject');
        expect(res.body.data).toHaveProperty('byDifficulty');
      });

      it('should filter by time range', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/performance?timeRange=month')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
      });
    });

    describe('GET /api/admin/analytics/user-growth', () => {
      it('should get user growth data', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/user-growth')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('growth');
        expect(res.body.data).toHaveProperty('roles');
        expect(res.body.data).toHaveProperty('statuses');
      });
    });

    describe('GET /api/admin/analytics/categories', () => {
      it('should get category distribution', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/categories')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });
    });
  });

  describe('Admin Sessions', () => {
    describe('GET /api/admin/sessions', () => {
      it('should get active sessions', async () => {
        const res = await request(app)
          .get('/api/admin/sessions')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });
    });

    describe('POST /api/admin/sessions/terminate-all', () => {
      it('should terminate all other sessions', async () => {
        const res = await request(app)
          .post('/api/admin/sessions/terminate-all')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body).toHaveProperty('refreshToken');
      });
    });
  });

  describe('Admin Export', () => {
    describe('GET /api/admin/export/:dataType', () => {
      it('should export users as CSV', async () => {
        const res = await request(app)
          .get('/api/admin/export/users?format=csv')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.headers['content-type']).toContain('text/csv');
      });

      it('should export exams as CSV', async () => {
        const res = await request(app)
          .get('/api/admin/export/exams?format=csv')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.headers['content-type']).toContain('text/csv');
      });

      it('should return error for invalid data type', async () => {
        const res = await request(app)
          .get('/api/admin/export/invalid')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(400);
      });
    });
  });

  describe('Admin System', () => {
    describe('GET /api/admin/system/health', () => {
      it('should get system health', async () => {
        const res = await request(app)
          .get('/api/admin/system/health')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('status');
        expect(res.body.data).toHaveProperty('database');
      });
    });

    describe('POST /api/admin/system/clear-cache', () => {
      it('should clear system cache', async () => {
        const res = await request(app)
          .post('/api/admin/system/clear-cache')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Admin Notifications', () => {
    describe('GET /api/admin/notifications', () => {
      it('should get notifications', async () => {
        const res = await request(app)
          .get('/api/admin/notifications')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });
    });

    describe('POST /api/admin/notifications/read-all', () => {
      it('should mark all notifications as read', async () => {
        const res = await request(app)
          .post('/api/admin/notifications/read-all')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });
});