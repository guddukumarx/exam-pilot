// client/src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";

// Layouts
import AdminLayout from "../layouts/AdminLayout";
import StudentLayout from "../layouts/StudentLayout";

// Public Pages
import Home from "../pages/Home";
import About from "../pages/About";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import Unauthorized from "../pages/Unauthorized";
import Contact from "../pages/Contact";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProfile from "../pages/admin/Profile";
import AdminSettings from "../pages/admin/Settings";
import CreateExam from "../pages/admin/CreateExam";
import ManageExam from "../pages/admin/ManageExam";
import AddQuestion from "../pages/admin/AddQuestion";
import ManageUsers from "../pages/admin/ManageUsers";
import Analytics from "../pages/admin/Analytics";
import Results from "../pages/admin/Results";
import UserDetails from "../pages/admin/UserDetails";

// Student Pages
import StudentDashboard from "../pages/student/Dashboard";
import ExamList from "../pages/student/ExamList";
import StartExam from "../pages/student/StartExam";
import Result from "../pages/student/Result";
import StudentProfile from "../pages/student/Profile";
import StudentSettings from "../pages/student/Settings";
import Leaderboard from "../pages/student/Leaderboard";
import ExamDetails from "../pages/student/ExamDetails";

const AppRoutes = () => {
  return (
    <Routes>
      {/* ========== PUBLIC ROUTES ========== */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/contact" element={<Contact />} />

      {/* ========== ADMIN ROUTES ========== */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />

        {/* Exam Management */}
        <Route path="create-exam" element={<CreateExam />} />
        <Route path="manage-exams" element={<ManageExam />} />
        <Route path="edit-exam/:examId" element={<CreateExam />} />
        <Route path="add-question" element={<AddQuestion />} />
        <Route path="exam/:examId/questions" element={<AddQuestion />} />

        {/* User Management */}
        <Route path="manage-users" element={<ManageUsers />} />
        <Route path="user/:userId" element={<UserDetails />} />
        <Route
          path="edit-user/:userId"
          element={<div>Edit User Page (Coming Soon)</div>}
        />
        <Route
          path="add-user"
          element={<div>Add User Page (Coming Soon)</div>}
        />

        {/* Results & Analytics */}
        <Route path="analytics" element={<Analytics />} />
        <Route path="results" element={<Results />} />
        <Route path="results/:resultId" element={<Result />} />
        <Route path="exam/:examId/results" element={<Results />} />

        {/* Admin Profile & Settings */}
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminSettings />} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* ========== STUDENT ROUTES ========== */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />

        {/* Exam Management */}
        <Route path="exams" element={<ExamList />} />
        <Route path="exam/:examId" element={<StartExam />} />
        <Route path="exam-details/:examId" element={<ExamDetails />} />

        {/* Results */}
        <Route path="results" element={<div>All Results (Coming Soon)</div>} />
        <Route path="result/:resultId" element={<Result />} />

        {/* Leaderboard */}
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="leaderboard/:category" element={<Leaderboard />} />

        {/* Student Profile & Settings */}
        <Route path="profile" element={<StudentProfile />} />
        <Route path="settings" element={<StudentSettings />} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* ========== 404 NOT FOUND ========== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
