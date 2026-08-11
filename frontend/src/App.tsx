import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import { api } from './api';
import { Navbar } from './components/Navbar';
import { LoginModal } from './components/LoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      if (token && storedUser) {
        try {
          const freshUser = await api.getMe();
          setUser(freshUser);
        } catch {
          api.logout();
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const handleLogout = () => {
    api.logout();
    setUser(null);
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading EduPortal...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar user={user} onLogout={handleLogout} activeRole={user?.role || null} />

      <main className="flex-1">
        {!user ? (
          <LoginModal onLoginSuccess={u => setUser(u)} />
        ) : user.role === UserRole.Admin ? (
          <AdminDashboard />
        ) : user.role === UserRole.Teacher ? (
          <TeacherDashboard />
        ) : (
          <StudentDashboard />
        )}
      </main>

      <footer className="py-4 border-t border-slate-800/80 text-center text-xs text-slate-500">
        &copy; 2026 Assignment & Submission Management System &bull; OnnoRokom Projukti Limited Evaluation
      </footer>
    </div>
  );
};

export default App;
