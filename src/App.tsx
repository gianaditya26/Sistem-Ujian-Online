/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Login from './pages/auth/Login';

// Layouts
import AdminLayout from './components/layout/AdminLayout';
import TeacherLayout from './components/layout/TeacherLayout';
import StudentLayout from './components/layout/StudentLayout';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageSubjects from './pages/admin/ManageSubjects';
import ManageQuestions from './pages/admin/ManageQuestions';
import ManageUsers from './pages/admin/ManageUsers';
import ManagePins from './pages/admin/ManagePins';
import ViewScores from './pages/admin/ViewScores';
import Settings from './pages/admin/Settings';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import ExamRoom from './pages/student/ExamRoom';
import CheatWarning from './pages/student/CheatWarning';

export default function App() {
  const currentUser = useStore((state) => state.currentUser);

  return (
    <Router>
      <Routes>
        <Route path="/" element={!currentUser ? <Login /> : <Navigate to={`/${currentUser.role}`} />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={currentUser?.role === 'admin' ? <AdminLayout /> : <Navigate to="/" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="subjects" element={<ManageSubjects />} />
          <Route path="questions" element={<ManageQuestions />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="pins" element={<ManagePins />} />
          <Route path="scores" element={<ViewScores />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={currentUser?.role === 'teacher' ? <TeacherLayout /> : <Navigate to="/" />}>
          <Route index element={<TeacherDashboard />} />
        </Route>

        {/* Student Routes */}
        <Route path="/student" element={currentUser?.role === 'student' ? <StudentLayout /> : <Navigate to="/" />}>
          <Route index element={<StudentDashboard />} />
          <Route path="exam/:subjectId" element={<ExamRoom />} />
          <Route path="warning" element={<CheatWarning />} />
        </Route>
      </Routes>
    </Router>
  );
}
