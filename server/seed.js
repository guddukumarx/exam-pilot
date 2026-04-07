// server/seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Exam = require('./models/Exam');
const Question = require('./models/Question');
const Result = require('./models/Result');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected for seeding'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@exampilot.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'active',
    emailVerified: true,
    username: 'admin',
    bio: 'Platform administrator',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=6366f1&color=fff'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    emailVerified: true,
    username: 'johndoe',
    bio: 'Computer Science student passionate about learning',
    avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=10b981&color=fff'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    emailVerified: true,
    username: 'janesmith',
    bio: 'Medical student preparing for entrance exams',
    avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=f59e0b&color=fff'
  },
  {
    name: 'Mike Johnson',
    email: 'mike@example.com',
    password: 'Student@123',
    role: 'student',
    status: 'inactive',
    emailVerified: false,
    username: 'mikejohnson',
    bio: 'Engineering student',
    avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=ef4444&color=fff'
  },
  {
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    password: 'Student@123',
    role: 'student',
    status: 'active',
    emailVerified: true,
    username: 'sarahwilson',
    bio: 'High school student preparing for college',
    avatar: 'https://ui-avatars.com/api/?name=Sarah+Wilson&background=8b5cf6&color=fff'
  }
];

const sampleExams = [
  {
    title: 'Mathematics Fundamentals',
    description: 'Test your knowledge of basic mathematics concepts including algebra, geometry, and arithmetic.',
    category: 'Mathematics',
    difficulty: 'easy',
    totalQuestions: 20,
    totalMarks: 100,
    passingMarks: 40,
    duration: 60,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: 'active',
    visibility: 'published',
    instructions: [
      'Read each question carefully',
      'You can mark questions for review',
      'No negative marking',
      'Submit before time runs out'
    ],
    tags: ['math', 'algebra', 'geometry'],
    shuffleQuestions: true,
    shuffleOptions: true,
    showResult: true,
    allowReview: true,
    attemptsAllowed: 2
  },
  {
    title: 'Advanced JavaScript',
    description: 'Test your JavaScript knowledge including ES6+, async programming, and modern frameworks.',
    category: 'Computer Science',
    difficulty: 'hard',
    totalQuestions: 30,
    totalMarks: 150,
    passingMarks: 75,
    duration: 90,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: 'active',
    visibility: 'published',
    instructions: [
      'All questions are mandatory',
      'Negative marking applies',
      'Time management is crucial',
      'Code snippets are included'
    ],
    tags: ['javascript', 'programming', 'web'],
    shuffleQuestions: true,
    shuffleOptions: true,
    showResult: true,
    allowReview: true,
    attemptsAllowed: 1,
    negativeMarking: true,
    negativeMarkingValue: 0.25
  },
  {
    title: 'Physics: Mechanics',
    description: 'Test your understanding of classical mechanics, motion, forces, and energy.',
    category: 'Physics',
    difficulty: 'medium',
    totalQuestions: 25,
    totalMarks: 125,
    passingMarks: 50,
    duration: 75,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: 'active',
    visibility: 'published',
    instructions: [
      'All questions are compulsory',
      'Use g = 10 m/s² where needed',
      'Show your calculations',
      'No negative marking'
    ],
    tags: ['physics', 'mechanics', 'science'],
    shuffleQuestions: true,
    shuffleOptions: true,
    showResult: true,
    allowReview: true,
    attemptsAllowed: 3
  }
];

const sampleQuestions = [
  // Mathematics questions
  {
    questionText: 'What is the value of x in the equation 2x + 5 = 15?',
    questionType: 'single',
    difficulty: 'easy',
    options: ['5', '10', '7.5', '5.5'],
    correctAnswers: [0],
    marks: 5,
    negativeMarks: 0,
    topic: 'Algebra',
    explanation: '2x + 5 = 15 → 2x = 10 → x = 5',
    tags: ['algebra', 'equations']
  },
  {
    questionText: 'Which of the following are prime numbers?',
    questionType: 'multiple',
    difficulty: 'medium',
    options: ['2', '4', '7', '9', '11'],
    correctAnswers: [0, 2, 4],
    marks: 8,
    negativeMarks: 0,
    topic: 'Number Theory',
    explanation: 'Prime numbers are numbers greater than 1 that have only two factors: 1 and themselves. 2, 7, and 11 are prime.',
    tags: ['numbers', 'primes']
  },
  {
    questionText: 'The square root of 144 is 12.',
    questionType: 'truefalse',
    difficulty: 'easy',
    options: ['True', 'False'],
    correctAnswers: [0],
    marks: 3,
    negativeMarks: 0,
    topic: 'Arithmetic',
    explanation: '12 × 12 = 144, so the statement is true.',
    tags: ['square roots']
  },
  
  // JavaScript questions
  {
    questionText: 'What will be the output of: console.log(typeof [])?',
    questionType: 'single',
    difficulty: 'medium',
    options: ['array', 'object', 'undefined', 'null'],
    correctAnswers: [1],
    marks: 5,
    negativeMarks: 1,
    topic: 'JavaScript Basics',
    explanation: 'In JavaScript, arrays are objects. typeof [] returns "object".',
    tags: ['javascript', 'types']
  },
  {
    questionText: 'Which of the following are valid ways to declare a variable in JavaScript?',
    questionType: 'multiple',
    difficulty: 'easy',
    options: ['var', 'let', 'const', 'int', 'string'],
    correctAnswers: [0, 1, 2],
    marks: 6,
    negativeMarks: 1,
    topic: 'Variables',
    explanation: 'var, let, and const are used for variable declaration in JavaScript.',
    tags: ['javascript', 'variables']
  },
  {
    questionText: 'JavaScript is a statically typed language.',
    questionType: 'truefalse',
    difficulty: 'easy',
    options: ['True', 'False'],
    correctAnswers: [1],
    marks: 3,
    negativeMarks: 0,
    topic: 'JavaScript Basics',
    explanation: 'JavaScript is dynamically typed, not statically typed.',
    tags: ['javascript', 'types']
  },
  
  // Physics questions
  {
    questionText: 'What is the SI unit of force?',
    questionType: 'single',
    difficulty: 'easy',
    options: ['Newton', 'Joule', 'Watt', 'Pascal'],
    correctAnswers: [0],
    marks: 4,
    negativeMarks: 0,
    topic: 'Mechanics',
    explanation: 'The SI unit of force is Newton (N).',
    tags: ['physics', 'units']
  },
  {
    questionText: 'Which of the following are vector quantities?',
    questionType: 'multiple',
    difficulty: 'medium',
    options: ['Velocity', 'Mass', 'Acceleration', 'Time', 'Force'],
    correctAnswers: [0, 2, 4],
    marks: 8,
    negativeMarks: 1,
    topic: 'Mechanics',
    explanation: 'Vector quantities have both magnitude and direction. Velocity, acceleration, and force are vectors.',
    tags: ['physics', 'vectors']
  },
  {
    questionText: 'Newton\'s first law of motion is also known as the law of inertia.',
    questionType: 'truefalse',
    difficulty: 'easy',
    options: ['True', 'False'],
    correctAnswers: [0],
    marks: 3,
    negativeMarks: 0,
    topic: 'Mechanics',
    explanation: 'Yes, Newton\'s first law states that an object at rest stays at rest unless acted upon by an external force.',
    tags: ['physics', 'newton']
  }
];

// Hash passwords
const hashPasswords = async (users) => {
  const salt = await bcrypt.genSalt(10);
  return Promise.all(users.map(async user => ({
    ...user,
    password: await bcrypt.hash(user.password, salt)
  })));
};

// Clear database
const clearDatabase = async () => {
  await User.deleteMany({});
  await Exam.deleteMany({});
  await Question.deleteMany({});
  await Result.deleteMany({});
  console.log('🗑️ Database cleared');
};

// Seed database
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data
    await clearDatabase();
    
    // Hash passwords
    const hashedUsers = await hashPasswords(sampleUsers);
    
    // Insert users
    const users = await User.insertMany(hashedUsers);
    console.log(`✅ Inserted ${users.length} users`);
    
    // Get admin user ID
    const adminUser = users.find(u => u.role === 'admin');
    
    // Insert exams with admin as creator
    const examsWithCreator = sampleExams.map(exam => ({
      ...exam,
      createdBy: adminUser._id
    }));
    
    const exams = await Exam.insertMany(examsWithCreator);
    console.log(`✅ Inserted ${exams.length} exams`);
    
    // Insert questions for each exam
    let questionCount = 0;
    for (let i = 0; i < exams.length; i++) {
      const exam = exams[i];
      const examQuestions = sampleQuestions
        .slice(i * 3, (i + 1) * 3)
        .map(q => ({
          ...q,
          examId: exam._id
        }));
      
      const inserted = await Question.insertMany(examQuestions);
      questionCount += inserted.length;
      
      // Update exam question count
      exam.totalQuestions = inserted.length;
      await exam.save();
    }
    
    console.log(`✅ Inserted ${questionCount} questions`);
    
    // Create sample results for students
    const students = users.filter(u => u.role === 'student');
    const results = [];
    
    for (const student of students.slice(0, 2)) { // Only for first 2 students
      for (const exam of exams) {
        const questions = await Question.find({ examId: exam._id });
        const answers = [];
        let score = 0;
        let correctCount = 0;
        
        for (const q of questions) {
          const isCorrect = Math.random() > 0.4; // 60% chance correct
          const selectedIndices = isCorrect ? q.correctAnswers : [Math.floor(Math.random() * q.options.length)];
          
          if (isCorrect) {
            score += q.marks;
            correctCount++;
          }
          
          answers.push({
            questionId: q._id,
            selectedIndices,
            isCorrect,
            marksObtained: isCorrect ? q.marks : 0,
            timeSpent: Math.floor(Math.random() * 60) + 30
          });
        }
        
        const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
        const percentage = (score / totalMarks) * 100;
        const passed = percentage >= exam.passingMarks;
        
        results.push({
          examId: exam._id,
          userId: student._id,
          answers,
          score,
          totalMarks,
          percentage,
          correctAnswers: correctCount,
          incorrectAnswers: questions.length - correctCount,
          unanswered: 0,
          passed,
          status: 'published',
          startedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          completedAt: new Date(),
          timeTaken: exam.duration * 60 - Math.floor(Math.random() * 600)
        });
      }
    }
    
    const insertedResults = await Result.insertMany(results);
    console.log(`✅ Inserted ${insertedResults.length} results`);
    
    // Update ranks for each exam
    for (const exam of exams) {
      const examResults = await Result.find({ examId: exam._id }).sort({ score: -1, timeTaken: 1 });
      for (let i = 0; i < examResults.length; i++) {
        examResults[i].rank = i + 1;
        examResults[i].totalParticipants = examResults.length;
        await examResults[i].save();
      }
    }
    
    console.log('✅ Updated ranks');
    
    console.log('🎉 Database seeding completed successfully!');
    
    // Log credentials
    console.log('\n📝 Test Credentials:');
    console.log('Admin: admin@exampilot.com / Admin@123');
    console.log('Student: john@example.com / Student@123');
    console.log('Student: jane@example.com / Student@123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();