// client/src/pages/About.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  FiShield,
  FiClock,
  FiGrid,
  FiBarChart2,
  FiUsers,
  FiSmartphone,
  FiBookOpen,
  FiTarget,
  FiZap,
  FiCheckCircle,
  FiAward,
  FiTrendingUp,
  FiHeart,
  FiCode,
  FiServer,
  FiDatabase,
  FiLayout,
  FiGithub,
  FiLinkedin,
  FiTwitter,
  FiMail,
  FiArrowRight,
} from "react-icons/fi";
import {
  SiReact,
  SiNodedotjs,
  SiMongodb,
  SiExpress,
  SiTailwindcss,
  SiJavascript,
  SiRedux,
  SiSocketdotio,
  SiJest,
} from "react-icons/si";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Loader from "../components/Loader";

const About = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  // Fetch platform statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        setStats({
          totalStudents: 50000,
          totalExams: 250,
          totalQuestions: 15000,
          examsCompleted: 125000,
          activeUsers: 2500,
          countries: 45,
        });
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Refs for scroll animations
  const SectionWrapper = ({ children, className = "" }) => {
    const ref = React.useRef(null);
    const inView = useInView(ref, { once: true, margin: "-100px" });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={className}
      >
        {children}
      </motion.div>
    );
  };

  // Features data
  const features = [
    {
      icon: FiShield,
      title: "Secure Exam Environment",
      description:
        "Enterprise-grade security with anti-cheating measures, fullscreen enforcement, and tab-switch detection.",
      color: "text-indigo-600 dark:text-indigo-400",
      bgColor: "bg-indigo-100 dark:bg-indigo-900/30",
    },
    {
      icon: FiClock,
      title: "Smart Timer System",
      description:
        "Intelligent timers with visual warnings, auto-submit functionality, and time tracking for each question.",
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      icon: FiGrid,
      title: "Advanced Question Navigation",
      description:
        "Easily navigate through questions with our intuitive question navigator showing answered and marked questions.",
      color: "text-pink-600 dark:text-pink-400",
      bgColor: "bg-pink-100 dark:bg-pink-900/30",
    },
    {
      icon: FiBarChart2,
      title: "Instant Results & Analytics",
      description:
        "Get detailed performance analytics, topic-wise breakdowns, and personalized improvement suggestions.",
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
    {
      icon: FiUsers,
      title: "Leaderboards & Rankings",
      description:
        "Compare your performance with peers and track your progress on global and subject-specific leaderboards.",
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    },
    {
      icon: FiSmartphone,
      title: "Fully Responsive Design",
      description:
        "Practice anywhere, anytime with our responsive interface that works seamlessly on all devices.",
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
  ];

  // How it works steps
  const steps = [
    {
      icon: FiBookOpen,
      title: "Create Account",
      description: "Sign up in seconds and get instant access to all features.",
      step: "01",
    },
    {
      icon: FiTarget,
      title: "Browse & Choose",
      description:
        "Explore our extensive library of exams across various subjects.",
      step: "02",
    },
    {
      icon: FiZap,
      title: "Start Exam",
      description:
        "Begin your timed exam in our secure, distraction-free environment.",
      step: "03",
    },
    {
      icon: FiCheckCircle,
      title: "Submit Answers",
      description:
        "Complete your exam and get immediate feedback on your performance.",
      step: "04",
    },
    {
      icon: FiTrendingUp,
      title: "Analyze & Improve",
      description:
        "Review detailed analytics and track your progress over time.",
      step: "05",
    },
  ];

  // Team members data
  const team = [
    {
      name: "Alex Morgan",
      role: "Founder & Lead Developer",
      bio: "Full-stack developer passionate about education technology. Created ExamPilot to help students prepare better.",
      avatar: "https://i.pravatar.cc/300?img=1",
      social: {
        github: "#",
        linkedin: "#",
        twitter: "#",
      },
    },
    {
      name: "Sarah Chen",
      role: "UX/UI Designer",
      bio: "Award-winning designer focused on creating intuitive and accessible learning experiences.",
      avatar: "https://i.pravatar.cc/300?img=2",
      social: {
        github: "#",
        linkedin: "#",
        twitter: "#",
      },
    },
    {
      name: "Michael Patel",
      role: "Backend Architect",
      bio: "Specializes in scalable systems and database optimization for high-performance applications.",
      avatar: "https://i.pravatar.cc/300?img=3",
      social: {
        github: "#",
        linkedin: "#",
        twitter: "#",
      },
    },
    {
      name: "Emily Rodriguez",
      role: "Content Strategist",
      bio: "Education expert ensuring all exam content meets high-quality standards and learning objectives.",
      avatar: "https://i.pravatar.cc/300?img=4",
      social: {
        github: "#",
        linkedin: "#",
        twitter: "#",
      },
    },
  ];

  // Technology stack
  const techStack = [
    { name: "React", icon: SiReact, color: "#61DAFB" },
    { name: "Node.js", icon: SiNodedotjs, color: "#339933" },
    { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
    { name: "Express", icon: SiExpress, color: "#000000" },
    { name: "TailwindCSS", icon: SiTailwindcss, color: "#06B6D4" },
    { name: "Redux", icon: SiRedux, color: "#764ABC" },
    { name: "Socket.io", icon: SiSocketdotio, color: "#010101" },
    { name: "Jest", icon: SiJest, color: "#C21325" },
  ];

  // Values data
  const values = [
    {
      icon: FiHeart,
      title: "Student-First Approach",
      description: "Every feature is designed with students' needs in mind.",
    },
    {
      icon: FiShield,
      title: "Integrity & Fairness",
      description: "We maintain the highest standards of exam integrity.",
    },
    {
      icon: FiTrendingUp,
      title: "Continuous Improvement",
      description:
        "Regular updates based on user feedback and latest technology.",
    },
    {
      icon: FiUsers,
      title: "Community Driven",
      description: "Built with input from educators and students worldwide.",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Navbar />
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader size="large" message="Loading about page..." />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-20 lg:py-28">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-200 dark:bg-indigo-900 rounded-full filter blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 dark:bg-purple-900 rounded-full filter blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              About{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                ExamPilot
              </span>
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
              ExamPilot is a modern online exam and assessment platform designed
              to help students practice exams, analyze performance, and improve
              learning outcomes through intelligent testing and detailed
              analytics.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <SectionWrapper className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                To revolutionize the way students prepare for exams by providing
                a realistic, secure, and insightful testing environment that not
                only assesses knowledge but also helps identify areas for
                improvement.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                We believe that effective exam preparation should be accessible,
                engaging, and data-driven. That's why we've built ExamPilot with
                cutting-edge technology and input from educators worldwide.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <FiCheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    10,000+ students
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <FiCheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    250+ exams
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <FiCheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    15k+ questions
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <FiCheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    45+ countries
                  </span>
                </div>
              </div>
            </div>

            <div className="relative">
              <img
                src="https://illustrations.popsy.co/white/team-goals.svg"
                alt="Our Mission"
                className="w-full max-w-md mx-auto"
              />

              {/* Floating Stats Cards */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="absolute -top-4 -right-4 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4"
              >
                <div className="flex items-center space-x-2">
                  <FiUsers className="w-5 h-5 text-indigo-600" />
                  <span className="text-sm font-semibold">50K+ Users</span>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ repeat: Infinity, duration: 4, delay: 0.5 }}
                className="absolute -bottom-4 -left-4 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4"
              >
                <div className="flex items-center space-x-2">
                  <FiAward className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-semibold">125K+ Exams</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* Core Values Section */}
      <SectionWrapper className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The principles that guide everything we do at ExamPilot
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all group"
                >
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SectionWrapper>

      {/* Features Section */}
      <SectionWrapper className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to prepare for exams effectively
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-50 dark:bg-gray-800 rounded-xl p-8 hover:shadow-xl transition-all group"
                >
                  <div
                    className={`w-14 h-14 ${feature.bgColor} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}
                  >
                    <Icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SectionWrapper>

      {/* How It Works Section */}
      <SectionWrapper className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How ExamPilot Works
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Get started in minutes with our simple 5-step process
            </p>
          </div>

          <div className="relative">
            {/* Connection Line */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-300 to-purple-300 dark:from-indigo-700 dark:to-purple-700 transform -translate-y-1/2 hidden lg:block"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center relative z-10"
                  >
                    <div className="bg-white dark:bg-gray-900 w-20 h-20 rounded-full border-4 border-indigo-200 dark:border-indigo-800 flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Icon className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* Statistics Section */}
      <SectionWrapper className="py-20 bg-indigo-600 dark:bg-indigo-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="text-center text-white">
              <div className="text-4xl lg:text-5xl font-bold mb-2">
                {stats.totalStudents.toLocaleString()}+
              </div>
              <div className="text-indigo-200">Active Students</div>
            </div>

            <div className="text-center text-white">
              <div className="text-4xl lg:text-5xl font-bold mb-2">
                {stats.totalExams}+
              </div>
              <div className="text-indigo-200">Available Exams</div>
            </div>

            <div className="text-center text-white">
              <div className="text-4xl lg:text-5xl font-bold mb-2">
                {stats.totalQuestions.toLocaleString()}+
              </div>
              <div className="text-indigo-200">Questions</div>
            </div>

            <div className="text-center text-white">
              <div className="text-4xl lg:text-5xl font-bold mb-2">
                {stats.examsCompleted.toLocaleString()}+
              </div>
              <div className="text-indigo-200">Exams Completed</div>
            </div>

            <div className="text-center text-white">
              <div className="text-4xl lg:text-5xl font-bold mb-2">
                {stats.countries}+
              </div>
              <div className="text-indigo-200">Countries</div>
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* Technology Stack Section */}
      <SectionWrapper className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Built With Modern Technology
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Powered by cutting-edge technologies for performance and
              reliability
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-8">
            {techStack.map((tech, index) => {
              const Icon = tech.icon;
              return (
                <motion.div
                  key={tech.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative"
                >
                  <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all group-hover:scale-110">
                    <Icon className="w-10 h-10" style={{ color: tech.color }} />
                  </div>
                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs bg-gray-800 dark:bg-gray-700 text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {tech.name}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SectionWrapper>

      {/* Team Section */}
      <SectionWrapper className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Meet the Team
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Passionate people dedicated to transforming exam preparation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all group"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {member.name}
                  </h3>
                  <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-3">
                    {member.role}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {member.bio}
                  </p>
                  <div className="flex space-x-3">
                    <a
                      href={member.social.github}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <FiGithub className="w-4 h-4" />
                    </a>
                    <a
                      href={member.social.linkedin}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <FiLinkedin className="w-4 h-4" />
                    </a>
                    <a
                      href={member.social.twitter}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <FiTwitter className="w-4 h-4" />
                    </a>
                    <a
                      href={`mailto:${member.name.toLowerCase().replace(" ", ".")}@exampilot.com`}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <FiMail className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </SectionWrapper>

      {/* CTA Section */}
      <SectionWrapper className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of students who are already improving their exam
            performance with ExamPilot.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-4 bg-white text-indigo-600 rounded-xl font-semibold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
            >
              <FiUsers className="w-5 h-5" />
              <span>Create Free Account</span>
            </Link>
            <Link
              to="/student/exams"
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-semibold hover:bg-white hover:text-indigo-600 transition-all transform hover:scale-105 flex items-center space-x-2"
            >
              <FiBookOpen className="w-5 h-5" />
              <span>Browse Exams</span>
            </Link>
          </div>
        </div>
      </SectionWrapper>

      <Footer />
    </div>
  );
};

export default About;
