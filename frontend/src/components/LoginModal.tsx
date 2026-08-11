import React, { useState } from 'react';
import { api } from '../api';
import { User, UserRole } from '../types';
import { GraduationCap, Shield, BookOpen, UserCheck, KeyRound, Mail } from 'lucide-react';

interface LoginModalProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('admin@school.com');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(email, password);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role: UserRole) => {
    switch (role) {
      case UserRole.Admin:
        setEmail('admin@school.com');
        setPassword('Admin@123');
        break;
      case UserRole.Teacher:
        setEmail('teacher@school.com');
        setPassword('Teacher@123');
        break;
      case UserRole.Student:
        setEmail('student@school.com');
        setPassword('Student@123');
        break;
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="glass-panel w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <GraduationCap size={32} />
          </div>
          <h2 className="text-2xl font-bold text-white">Assignment & Submission Portal</h2>
          <p className="text-xs text-slate-400">Sign in to access your role-based academic portal</p>
        </div>

        {/* Demo Quick Select Buttons */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-400 text-center uppercase tracking-wider">Quick Demo Login</div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDemoCredentials(UserRole.Admin)}
              className="btn btn-outline btn-sm justify-center text-xs text-purple-400 border-purple-500/30 hover:bg-purple-500/10"
            >
              <Shield size={14} /> Admin
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials(UserRole.Teacher)}
              className="btn btn-outline btn-sm justify-center text-xs text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/10"
            >
              <BookOpen size={14} /> Teacher
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials(UserRole.Student)}
              className="btn btn-outline btn-sm justify-center text-xs text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
            >
              <GraduationCap size={14} /> Student
            </button>
          </div>
        </div>

        {error && <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-xs">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="input-group">
            <label className="input-label flex items-center gap-1"><Mail size={14} /> Email Address</label>
            <input required type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label flex items-center gap-1"><KeyRound size={14} /> Password</label>
            <input required type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center py-3">
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>
      </div>
    </div>
  );
};
