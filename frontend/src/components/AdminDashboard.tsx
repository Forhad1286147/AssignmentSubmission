import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { AdminStats, User, Course, UserRole } from '../types';
import { Users, BookOpen, FileText, CheckCircle2, UserPlus, FolderPlus, Plus, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses'>('overview');

  // Form modals state
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [showAssignTeacher, setShowAssignTeacher] = useState(false);
  const [showEnrollStudent, setShowEnrollStudent] = useState(false);

  // Forms inputs
  const [newUser, setNewUser] = useState({ fullName: '', email: '', password: 'Password@123', role: UserRole.Student });
  const [newCourse, setNewCourse] = useState({ code: '', name: '', description: '' });
  const [newSubject, setNewSubject] = useState({ code: '', name: '', courseId: '' });
  const [assignForm, setAssignForm] = useState({ teacherId: '', subjectId: '' });
  const [enrollForm, setEnrollForm] = useState({ studentId: '', courseId: '' });

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, usersData, coursesData] = await Promise.all([
        api.getAdminStats(),
        api.getUsers(),
        api.getCourses(),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setCourses(coursesData);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createUser(newUser);
      setMessage('User created successfully!');
      setShowAddUser(false);
      setNewUser({ fullName: '', email: '', password: 'Password@123', role: UserRole.Student });
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await api.toggleUserStatus(id);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCourse(newCourse);
      setMessage('Course created successfully!');
      setShowAddCourse(false);
      setNewCourse({ code: '', name: '', description: '' });
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSubject(newSubject);
      setMessage('Subject added successfully!');
      setShowAddSubject(false);
      setNewSubject({ code: '', name: '', courseId: '' });
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.assignTeacher(assignForm.teacherId, assignForm.subjectId);
      setMessage('Teacher assigned successfully!');
      setShowAssignTeacher(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.enrollStudent(enrollForm.studentId, enrollForm.courseId);
      setMessage('Student enrolled successfully!');
      setShowEnrollStudent(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Admin Dashboard...</div>;
  }

  const allSubjects = courses.flatMap(c => c.subjects);
  const teachers = users.filter(u => u.role === UserRole.Teacher);
  const students = users.filter(u => u.role === UserRole.Student);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900/60 to-purple-900/60 p-6 rounded-2xl border border-indigo-500/20">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="text-indigo-400" /> Admin Command Center
          </h2>
          <p className="text-sm text-slate-300">Manage users, academic courses, subjects, and system settings.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAddUser(true)} className="btn btn-primary btn-sm">
            <UserPlus size={16} /> Add User
          </button>
          <button onClick={() => setShowAddCourse(true)} className="btn btn-emerald btn-sm">
            <FolderPlus size={16} /> Add Course
          </button>
        </div>
      </div>

      {message && <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-sm">{message}</div>}
      {error && <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-sm">{error}</div>}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          Overview Stats
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          User Management ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'courses' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          Course & Subject Management ({courses.length})
        </button>
      </div>

      {/* Tab 1: Overview Stats */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid-stats">
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalUsers}</div>
                <div className="stat-lbl">Total Users</div>
              </div>
              <Users className="text-indigo-400" size={32} />
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalTeachers}</div>
                <div className="stat-lbl">Teachers</div>
              </div>
              <BookOpen className="text-purple-400" size={32} />
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalStudents}</div>
                <div className="stat-lbl">Students</div>
              </div>
              <Users className="text-emerald-400" size={32} />
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalCourses}</div>
                <div className="stat-lbl">Courses</div>
              </div>
              <FolderPlus className="text-amber-400" size={32} />
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalAssignments}</div>
                <div className="stat-lbl">Assignments</div>
              </div>
              <FileText className="text-cyan-400" size={32} />
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-val">{stats.totalSubmissions}</div>
                <div className="stat-lbl">Submissions</div>
              </div>
              <CheckCircle2 className="text-rose-400" size={32} />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: User Management */}
      {activeTab === 'users' && (
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-white">System Users</h3>
            <button onClick={() => setShowAddUser(true)} className="btn btn-primary btn-sm">
              <Plus size={16} /> New User
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="font-semibold text-white">{u.fullName}</td>
                    <td className="text-slate-300">{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === UserRole.Admin ? 'badge-admin' : u.role === UserRole.Teacher ? 'badge-teacher' : 'badge-student'}`}>
                        {u.role === UserRole.Admin ? 'Admin' : u.role === UserRole.Teacher ? 'Teacher' : 'Student'}
                      </span>
                    </td>
                    <td>
                      <span className={`px-2 py-1 text-xs rounded-full ${u.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleToggleStatus(u.id)} className="btn btn-outline btn-sm text-xs">
                        {u.isActive ? <ToggleRight className="text-emerald-400" size={16} /> : <ToggleLeft className="text-slate-500" size={16} />}
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Courses & Subjects Management */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex gap-3">
            <button onClick={() => setShowAddCourse(true)} className="btn btn-primary btn-sm">
              <Plus size={16} /> Add Course
            </button>
            <button onClick={() => setShowAddSubject(true)} className="btn btn-secondary btn-sm">
              <Plus size={16} /> Add Subject
            </button>
            <button onClick={() => setShowAssignTeacher(true)} className="btn btn-outline btn-sm">
              Assign Teacher to Subject
            </button>
            <button onClick={() => setShowEnrollStudent(true)} className="btn btn-emerald btn-sm">
              Enroll Student in Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map(c => (
              <div key={c.id} className="glass-panel p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider">{c.code}</span>
                    <h4 className="text-lg font-bold text-white">{c.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">{c.description}</p>
                  </div>
                  <span className="badge badge-student">{c.enrolledStudentsCount} Enrolled</span>
                </div>

                <div className="border-t border-slate-700/50 pt-3">
                  <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Subjects & Teachers</h5>
                  {c.subjects.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No subjects added yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {c.subjects.map(s => (
                        <div key={s.id} className="bg-slate-800/60 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                          <div>
                            <div className="text-sm font-semibold text-white">{s.name} <span className="text-xs text-slate-400">({s.code})</span></div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              Teacher: {s.assignedTeachers.length > 0 ? s.assignedTeachers.map(t => t.fullName).join(', ') : <span className="text-amber-400">Unassigned</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal 1: Add User */}
      {showAddUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">Create New User Account</h3>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <input required type="text" className="form-input" value={newUser.fullName} onChange={e => setNewUser({ ...newUser, fullName: e.target.value })} placeholder="e.g. Sarah Connor" />
              </div>
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input required type="email" className="form-input" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="e.g. sarah@school.com" />
              </div>
              <div className="input-group">
                <label className="input-label">Initial Password</label>
                <input required type="text" className="form-input" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">User Role</label>
                <select className="form-select" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: Number(e.target.value) as any })}>
                  <option value={UserRole.Student}>Student</option>
                  <option value={UserRole.Teacher}>Teacher</option>
                  <option value={UserRole.Admin}>Admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddUser(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Course */}
      {showAddCourse && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">Add Academic Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Course Code</label>
                <input required type="text" className="form-input" value={newCourse.code} onChange={e => setNewCourse({ ...newCourse, code: e.target.value })} placeholder="e.g. CS101" />
              </div>
              <div className="input-group">
                <label className="input-label">Course Name</label>
                <input required type="text" className="form-input" value={newCourse.name} onChange={e => setNewCourse({ ...newCourse, name: e.target.value })} placeholder="e.g. Computer Science 101" />
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <textarea className="form-textarea" value={newCourse.description} onChange={e => setNewCourse({ ...newCourse, description: e.target.value })} placeholder="Course overview..." />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddCourse(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-emerald btn-sm">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Add Subject */}
      {showAddSubject && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">Add Subject to Course</h3>
            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Target Course</label>
                <select required className="form-select" value={newSubject.courseId} onChange={e => setNewSubject({ ...newSubject, courseId: e.target.value })}>
                  <option value="">-- Select Course --</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Subject Code</label>
                <input required type="text" className="form-input" value={newSubject.code} onChange={e => setNewSubject({ ...newSubject, code: e.target.value })} placeholder="e.g. CS101-DS" />
              </div>
              <div className="input-group">
                <label className="input-label">Subject Name</label>
                <input required type="text" className="form-input" value={newSubject.name} onChange={e => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="e.g. Data Structures" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAddSubject(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Add Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Assign Teacher */}
      {showAssignTeacher && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">Assign Teacher to Subject</h3>
            <form onSubmit={handleAssignTeacher} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Teacher</label>
                <select required className="form-select" value={assignForm.teacherId} onChange={e => setAssignForm({ ...assignForm, teacherId: e.target.value })}>
                  <option value="">-- Select Teacher --</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.fullName} ({t.email})</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Subject</label>
                <select required className="form-select" value={assignForm.subjectId} onChange={e => setAssignForm({ ...assignForm, subjectId: e.target.value })}>
                  <option value="">-- Select Subject --</option>
                  {allSubjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAssignTeacher(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 5: Enroll Student */}
      {showEnrollStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">Enroll Student into Course</h3>
            <form onSubmit={handleEnrollStudent} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Student</label>
                <select required className="form-select" value={enrollForm.studentId} onChange={e => setEnrollForm({ ...enrollForm, studentId: e.target.value })}>
                  <option value="">-- Select Student --</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.fullName} ({s.email})</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Course</label>
                <select required className="form-select" value={enrollForm.courseId} onChange={e => setEnrollForm({ ...enrollForm, courseId: e.target.value })}>
                  <option value="">-- Select Course --</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowEnrollStudent(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-emerald btn-sm">Enroll Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
