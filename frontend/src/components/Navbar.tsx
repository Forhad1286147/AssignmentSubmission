import React from 'react';
import { User, UserRole } from '../types';
import { GraduationCap, LogOut, User as UserIcon, Shield, BookOpen } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  activeRole: UserRole | null;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const getRoleBadge = (role?: UserRole) => {
    switch (role) {
      case UserRole.Admin:
        return <span className="badge badge-admin"><Shield size={12} className="mr-1" /> Admin</span>;
      case UserRole.Teacher:
        return <span className="badge badge-teacher"><BookOpen size={12} className="mr-1" /> Teacher</span>;
      case UserRole.Student:
        return <span className="badge badge-student"><GraduationCap size={12} className="mr-1" /> Student</span>;
      default:
        return null;
    }
  };

  return (
    <nav className="glass-nav sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
          <GraduationCap size={24} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-wide">EduPortal</h1>
          <p className="text-xs text-slate-400">Assignment & Submission Portal</p>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-indigo-400 font-semibold">
              {user.fullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-white">{user.fullName}</span>
                {getRoleBadge(user.role)}
              </div>
              <span className="text-xs text-slate-400">{user.email}</span>
            </div>
          </div>

          <button onClick={onLogout} className="btn btn-outline btn-sm text-rose-400 border-rose-500/30 hover:bg-rose-500/10">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      )}
    </nav>
  );
};
