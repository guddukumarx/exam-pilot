// client/src/pages/Home.jsx

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiPlayCircle,
  FiBookOpen,
  FiUsers,
  FiBarChart2,
  FiClock,
  FiShield,
  FiTrendingUp,
  FiCheckCircle,
  FiArrowRight,
  FiStar,
  FiUserPlus,
} from "react-icons/fi";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Loader from "../components/Loader";

const Home = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [stats] = useState({
    students: 50000,
    exams: 250,
    questions: 15000,
    attempts: 125000,
  });

  const [exams] = useState([
    {
      id: 1,
      title: "Mathematics Fundamentals",
      questions: 45,
      duration: 60,
      difficulty: "Beginner",
    },
    {
      id: 2,
      title: "JavaScript Advanced",
      questions: 60,
      duration: 90,
      difficulty: "Advanced",
    },
    {
      id: 3,
      title: "Physics Mechanics",
      questions: 40,
      duration: 75,
      difficulty: "Intermediate",
    },
    {
      id: 4,
      title: "English Literature",
      questions: 50,
      duration: 60,
      difficulty: "Beginner",
    },
    {
      id: 5,
      title: "Chemistry Essentials",
      questions: 55,
      duration: 80,
      difficulty: "Intermediate",
    },
    {
      id: 6,
      title: "Data Structures",
      questions: 70,
      duration: 120,
      difficulty: "Advanced",
    },
  ]);

  const testimonials = [
    {
      name: "Rahul Sharma",
      role: "Engineering Student",
      content:
        "ExamPilot helped me practice exams in a real environment. My performance improved a lot.",
    },
    {
      name: "Anjali Verma",
      role: "Medical Aspirant",
      content:
        "The analytics feature is amazing. I can easily track my weak topics.",
    },
    {
      name: "Amit Patel",
      role: "Computer Science Student",
      content:
        "The interface feels exactly like a real exam system. Highly recommended.",
    },
    {
      name: "Sneha Gupta",
      role: "Teacher",
      content:
        "I recommend ExamPilot to my students for better exam preparation.",
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
    }, 1200);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader message="Loading ExamPilot..." />
      </div>
    );
  }

  const features = [
    {
      icon: FiClock,
      title: "Real Exam Timer",
      desc: "Practice with real-time countdown timers.",
    },
    {
      icon: FiBarChart2,
      title: "Detailed Analytics",
      desc: "Track performance with powerful analytics.",
    },
    {
      icon: FiShield,
      title: "Secure Environment",
      desc: "Anti cheating exam environment.",
    },
    {
      icon: FiUsers,
      title: "Leaderboards",
      desc: "Compare your performance globally.",
    },
    {
      icon: FiTrendingUp,
      title: "Progress Tracking",
      desc: "Monitor your improvement over time.",
    },
    {
      icon: FiCheckCircle,
      title: "Instant Results",
      desc: "Get results instantly after exam submission.",
    },
  ];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <Navbar />

      {/* HERO */}

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
              Practice Exams Smarter with
              <span className="text-indigo-600"> ExamPilot</span>
            </h1>

            <p className="mt-6 text-lg text-gray-600 dark:text-gray-400">
              Real exam simulation, instant analytics and smart performance
              tracking to help students improve faster.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/student/exams"
                className="flex items-center gap-2 px-7 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition shadow"
              >
                <FiPlayCircle />
                Start Practicing
              </Link>

              <Link
                to="/register"
                className="flex items-center gap-2 px-7 py-3 border border-indigo-600 text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition"
              >
                <FiUserPlus />
                Create Account
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <img
              src="https://illustrations.popsy.co/white/online-learning.svg"
              alt="hero"
              className="w-full max-w-lg mx-auto"
            />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}

      <section className="py-24 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-14 text-gray-900 dark:text-white">
            Why Choose ExamPilot
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;

              return (
                <div
                  key={i}
                  className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition"
                >
                  <Icon className="text-indigo-600 text-3xl mb-4" />

                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                    {f.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* POPULAR EXAMS */}

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Popular Exams
            </h2>

            <Link
              to="/student/exams"
              className="flex items-center gap-2 text-indigo-600 font-semibold"
            >
              View All
              <FiArrowRight />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => (
              <div
                key={exam.id}
                onClick={() => navigate(`/student/exam/${exam.id}`)}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-xl hover:shadow-lg transition cursor-pointer"
              >
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                  {exam.title}
                </h3>

                <div className="flex justify-between text-sm mt-4 text-gray-500">
                  <span>{exam.questions} Questions</span>
                  <span>{exam.duration} mins</span>
                </div>

                <button className="mt-6 text-indigo-600 font-semibold flex items-center gap-2">
                  Start Exam
                  <FiArrowRight />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}

      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div>
            <h3 className="text-4xl font-bold">{stats.students}+</h3>
            <p>Students</p>
          </div>

          <div>
            <h3 className="text-4xl font-bold">{stats.exams}+</h3>
            <p>Exams</p>
          </div>

          <div>
            <h3 className="text-4xl font-bold">{stats.questions}+</h3>
            <p>Questions</p>
          </div>

          <div>
            <h3 className="text-4xl font-bold">{stats.attempts}+</h3>
            <p>Attempts</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}

      <section className="py-24 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-14 text-gray-900 dark:text-white">
            What Students Say
          </h2>

          <div className="flex gap-6 overflow-x-auto pb-4">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="min-w-[320px] bg-gray-50 dark:bg-gray-800 p-6 rounded-xl shadow"
              >
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="text-yellow-400" />
                  ))}
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  "{t.content}"
                </p>

                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {t.name}
                  </p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}

      <section className="py-24 bg-indigo-600 text-center text-white">
        <h2 className="text-4xl font-bold mb-6">
          Ready to Start Your Exam Journey?
        </h2>

        <Link
          to="/register"
          className="inline-block px-8 py-4 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition"
        >
          Create Free Account
        </Link>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
