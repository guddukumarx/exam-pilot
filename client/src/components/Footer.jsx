// client/src/components/Footer.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiGithub, 
  FiLinkedin, 
  FiTwitter, 
  FiInstagram, 
  FiMail, 
  FiMapPin, 
  FiSend,
  FiCheckCircle,
  FiAlertCircle 
} from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle newsletter subscription
  const handleSubscribe = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    try {
      // In production, replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Validate email
      if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        setSubscriptionStatus({
          type: 'error',
          message: 'Please enter a valid email address'
        });
      } else {
        setSubscriptionStatus({
          type: 'success',
          message: 'Successfully subscribed to updates!'
        });
        setEmail('');
      }
    } catch (error) {
      setSubscriptionStatus({
        type: 'error',
        message: 'Something went wrong. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
      // Clear status after 5 seconds
      setTimeout(() => setSubscriptionStatus(null), 5000);
    }
  };

  // Navigation links data
  const quickLinks = [
    { to: '/', label: 'Home' },
    { to: '/exams', label: 'Exams' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/results', label: 'Results' },
    { to: '/leaderboard', label: 'Leaderboard' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const studentResources = [
    { to: '/practice-tests', label: 'Practice Tests' },
    { to: '/mock-exams', label: 'Mock Exams' },
    { to: '/analytics', label: 'Performance Analytics' },
    { to: '/guidelines', label: 'Exam Guidelines' },
    { to: '/help-center', label: 'Help Center' },
  ];

  const companyLinks = [
    { to: '/about-us', label: 'About Us' },
    { to: '/careers', label: 'Careers' },
    { to: '/privacy-policy', label: 'Privacy Policy' },
    { to: '/terms-of-service', label: 'Terms of Service' },
    { to: '/support', label: 'Support' },
  ];

  const socialLinks = [
    { icon: <FiGithub className="w-5 h-5" />, href: 'https://github.com/exampilot', label: 'GitHub' },
    { icon: <FiLinkedin className="w-5 h-5" />, href: 'https://linkedin.com/company/exampilot', label: 'LinkedIn' },
    { icon: <FiTwitter className="w-5 h-5" />, href: 'https://twitter.com/exampilot', label: 'Twitter' },
    { icon: <FiInstagram className="w-5 h-5" />, href: 'https://instagram.com/exampilot', label: 'Instagram' },
  ];

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 transition-colors duration-200">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Section - Logo, Description, Newsletter */}
          <div className="lg:col-span-2 space-y-6">
            {/* Logo and Description */}
            <div>
              <Link to="/" className="inline-flex items-center space-x-2 group">
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">
                  ExamPilot
                </span>
                <span className="text-xs bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded-full">
                  v2.0
                </span>
              </Link>
              <p className="mt-4 text-gray-600 dark:text-gray-400 text-sm leading-relaxed max-w-md">
                ExamPilot is a comprehensive online exam and assessment platform that helps students 
                practice, analyze their performance, and achieve academic excellence through 
                intelligent testing and detailed analytics.
              </p>
              <p className="mt-2 text-indigo-600 dark:text-indigo-400 font-medium">
                Your success, our priority! 🎯
              </p>
            </div>

            {/* Newsletter Subscription */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider">
                Subscribe to Newsletter
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Get latest exam updates and announcements directly in your inbox.
              </p>
              <form onSubmit={handleSubscribe} className="relative max-w-md">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 transition-all"
                      disabled={isSubmitting}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
                  >
                    <span>{isSubmitting ? 'Subscribing...' : 'Subscribe'}</span>
                    <FiSend className={`w-4 h-4 ${isSubmitting ? 'animate-pulse' : ''}`} />
                  </button>
                </div>
                
                {/* Subscription Status Message */}
                {subscriptionStatus && (
                  <div className={`absolute -bottom-8 left-0 right-0 flex items-center space-x-2 text-xs ${
                    subscriptionStatus.type === 'success' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {subscriptionStatus.type === 'success' 
                      ? <FiCheckCircle className="w-3 h-3" /> 
                      : <FiAlertCircle className="w-3 h-3" />
                    }
                    <span>{subscriptionStatus.message}</span>
                  </div>
                )}
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <FiMail className="w-4 h-4" />
                <a href="mailto:support@exampilot.com" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  support@exampilot.com
                </a>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <FiMapPin className="w-4 h-4" />
                <span>San Francisco, CA 94105</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200 inline-block hover:translate-x-1 transform"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Student Resources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Student Resources
            </h3>
            <ul className="space-y-2">
              {studentResources.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200 inline-block hover:translate-x-1 transform"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Company
            </h3>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200 inline-block hover:translate-x-1 transform"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section - Social Links and Copyright */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            
            {/* Social Media Icons */}
            <div className="flex items-center space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="p-2 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all duration-200 hover:scale-110"
                >
                  {social.icon}
                </a>
              ))}
            </div>

            {/* Copyright */}
            <div className="text-sm text-gray-600 dark:text-gray-400 text-center">
              <p>© {currentYear} ExamPilot. All rights reserved.</p>
              <p className="text-xs mt-1">
                Designed for academic excellence and professional growth
              </p>
            </div>

            {/* Trust Badges / Additional Info */}
            <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-500">
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>99.9% Uptime</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>Secure</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                <span>24/7 Support</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button (Optional) */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="hidden lg:block fixed bottom-8 right-8 p-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        aria-label="Back to top"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
    </footer>
  );
};

export default Footer;