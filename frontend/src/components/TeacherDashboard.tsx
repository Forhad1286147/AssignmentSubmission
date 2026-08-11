import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { TeacherStats, Assignment, Course, Submission, AssignmentStatus, SubmissionStatus } from '../types';
import { BookOpen, FileText, CheckCircle2, Clock, Plus, Edit3, Trash2, Eye, Award, ExternalLink } from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const [stats, setStats] = useState<TeacherStats | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Assignment Modal State
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [assignmentForm, setAssignmentForm] = useState<{
    title: string;
    description: string;
    courseId: string;
    subjectId: string;
    deadline: string;
    maxMarks: number;
    status: number;
    instructionsOrUrl: string;
  }>({
    title: '',
    description: '',
    courseId: '',
    subjectId: '',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    maxMarks: 100,
    status: AssignmentStatus.Published,
    instructionsOrUrl: '',
  });

  // Submissions Modal State
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Grade Modal State
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [gradeForm, setGradeForm] = useState<{
    marksObtained: number;
    feedback: string;
    status: number;
  }>({
    marksObtained: 0,
    feedback: '',
    status: SubmissionStatus.Graded,
  });

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, assignmentsData, coursesData] = await Promise.all([
        api.getTeacherStats(),
        api.getAssignments(),
        api.getCourses(),
      ]);
      setStats(statsData);
      setAssignments(assignmentsData);
      setCourses(coursesData);
    } catch (err: any) {
      setError(err.message || 'Failed to load teacher dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const allSubjects = courses.flatMap(c => c.subjects);

  const handleOpenCreateAssignment = () => {
    setEditingAssignmentId(null);
    setAssignmentForm({
      title: '',
      description: '',
      courseId: courses[0]?.id || '',
      subjectId: allSubjects[0]?.id || '',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      maxMarks: 100,
      status: AssignmentStatus.Published as any,
      instructionsOrUrl: '',
    });
    setShowAssignmentModal(true);
  };

  const handleOpenEditAssignment = (a: Assignment) => {
    setEditingAssignmentId(a.id);
    setAssignmentForm({
      title: a.title,
      description: a.description,
      courseId: a.courseId,
      subjectId: a.subjectId,
      deadline: new Date(a.deadline).toISOString().slice(0, 16),
      maxMarks: a.maxMarks,
      status: a.status,
      instructionsOrUrl: a.instructionsOrUrl,
    });
    setShowAssignmentModal(true);
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...assignmentForm,
        deadline: new Date(assignmentForm.deadline).toISOString(),
      };

      if (editingAssignmentId) {
        await api.updateAssignment(editingAssignmentId, payload);
        setMessage('Assignment updated successfully!');
      } else {
        await api.createAssignment(payload);
        setMessage('Assignment created successfully!');
      }
      setShowAssignmentModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await api.deleteAssignment(id);
      setMessage('Assignment deleted successfully.');
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleViewSubmissions = async (a: Assignment) => {
    setSelectedAssignment(a);
    try {
      const data = await api.getSubmissionsByAssignment(a.id);
      setSubmissions(data);
      setShowSubmissionsModal(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleOpenGradeModal = (sub: Submission) => {
    setGradingSubmission(sub);
    setGradeForm({
      marksObtained: sub.marksObtained ?? selectedAssignment?.maxMarks ?? 100,
      feedback: sub.feedback || '',
      status: SubmissionStatus.Graded,
    });
    setShowGradeModal(true);
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    try {
      await api.gradeSubmission(gradingSubmission.id, gradeForm);
      setMessage('Submission graded successfully!');
      setShowGradeModal(false);
      if (selectedAssignment) {
        const data = await api.getSubmissionsByAssignment(selectedAssignment.id);
        setSubmissions(data);
      }
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Teacher Workspace...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-purple-900/60 to-indigo-900/60 p-6 rounded-2xl border border-purple-500/20">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="text-purple-400" /> Teacher Workspace
          </h2>
          <p className="text-sm text-slate-300">Create coursework, review student answers, and provide grades & feedback.</p>
        </div>
        <button onClick={handleOpenCreateAssignment} className="btn btn-primary btn-sm">
          <Plus size={16} /> Create Assignment
        </button>
      </div>

      {message && <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-sm">{message}</div>}
      {error && <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-sm">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="grid-stats">
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.assignedSubjectsCount}</div>
              <div className="stat-lbl">Assigned Subjects</div>
            </div>
            <BookOpen className="text-indigo-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.createdAssignmentsCount}</div>
              <div className="stat-lbl">Assignments Created</div>
            </div>
            <FileText className="text-purple-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.pendingGradingCount}</div>
              <div className="stat-lbl">Pending Submissions</div>
            </div>
            <Clock className="text-amber-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.totalGradedCount}</div>
              <div className="stat-lbl">Graded Submissions</div>
            </div>
            <CheckCircle2 className="text-emerald-400" size={32} />
          </div>
        </div>
      )}

      {/* Assignments List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Course Assignments ({assignments.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assignments.map(a => (
            <div key={a.id} className="glass-panel p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono text-indigo-400 font-bold uppercase">{a.courseName} &bull; {a.subjectName}</span>
                  <span className={`badge ${a.status === AssignmentStatus.Published ? 'badge-published' : 'badge-draft'}`}>
                    {a.status === AssignmentStatus.Published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white mt-1">{a.title}</h4>
                <p className="text-xs text-slate-300 mt-2 line-clamp-3">{a.description}</p>
                {a.instructionsOrUrl && (
                  <a href={a.instructionsOrUrl} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs text-indigo-400 hover:underline mt-2">
                    <ExternalLink size={12} className="mr-1" /> Resource Link
                  </a>
                )}
              </div>

              <div className="border-t border-slate-700/50 pt-3 flex items-center justify-between text-xs text-slate-400">
                <div>Deadline: <span className="text-white font-medium">{new Date(a.deadline).toLocaleDateString()}</span></div>
                <div>Max Marks: <span className="text-white font-semibold">{a.maxMarks}</span></div>
                <div>Submissions: <span className="text-emerald-400 font-bold">{a.submissionsCount}</span></div>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button onClick={() => handleViewSubmissions(a)} className="btn btn-emerald btn-sm">
                  <Eye size={14} /> Submissions ({a.submissionsCount})
                </button>
                <button onClick={() => handleOpenEditAssignment(a)} className="btn btn-secondary btn-sm">
                  <Edit3 size={14} /> Edit
                </button>
                <button onClick={() => handleDeleteAssignment(a.id)} className="btn btn-outline btn-sm text-rose-400 border-rose-500/30">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Create/Edit Assignment */}
      {showAssignmentModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-4">{editingAssignmentId ? 'Edit Assignment' : 'Create New Assignment'}</h3>
            <form onSubmit={handleSaveAssignment} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Assignment Title</label>
                <input required type="text" className="form-input" value={assignmentForm.title} onChange={e => setAssignmentForm({ ...assignmentForm, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="input-label">Description / Instructions</label>
                <textarea required rows={3} className="form-textarea" value={assignmentForm.description} onChange={e => setAssignmentForm({ ...assignmentForm, description: e.target.value })} />
              </div>
              {!editingAssignmentId && (
                <>
                  <div className="input-group">
                    <label className="input-label">Course</label>
                    <select required className="form-select" value={assignmentForm.courseId} onChange={e => setAssignmentForm({ ...assignmentForm, courseId: e.target.value })}>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Subject</label>
                    <select required className="form-select" value={assignmentForm.subjectId} onChange={e => setAssignmentForm({ ...assignmentForm, subjectId: e.target.value })}>
                      {allSubjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                    </select>
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="input-label">Deadline</label>
                  <input required type="datetime-local" className="form-input" value={assignmentForm.deadline} onChange={e => setAssignmentForm({ ...assignmentForm, deadline: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Max Marks</label>
                  <input required type="number" min={1} className="form-input" value={assignmentForm.maxMarks} onChange={e => setAssignmentForm({ ...assignmentForm, maxMarks: Number(e.target.value) })} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Publishing Status</label>
                <select className="form-select" value={assignmentForm.status} onChange={e => setAssignmentForm({ ...assignmentForm, status: Number(e.target.value) as any })}>
                  <option value={AssignmentStatus.Published}>Published (Visible to enrolled students)</option>
                  <option value={AssignmentStatus.Draft}>Draft (Teacher work-in-progress)</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Resource / Starter Code Link (Optional)</label>
                <input type="url" className="form-input" value={assignmentForm.instructionsOrUrl} onChange={e => setAssignmentForm({ ...assignmentForm, instructionsOrUrl: e.target.value })} placeholder="https://github.com/..." />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowAssignmentModal(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm">Save Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: View Submissions */}
      {showSubmissionsModal && selectedAssignment && (
        <div className="modal-overlay">
          <div className="modal-content max-w-4xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Submissions for: {selectedAssignment.title}</h3>
                <p className="text-xs text-slate-400">Max Marks: {selectedAssignment.maxMarks}</p>
              </div>
              <button onClick={() => setShowSubmissionsModal(false)} className="btn btn-secondary btn-sm">Close</button>
            </div>

            {submissions.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No student submissions received yet.</div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Submitted At</th>
                      <th>Content Preview</th>
                      <th>Status</th>
                      <th>Marks</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map(sub => (
                      <tr key={sub.id}>
                        <td>
                          <div className="font-semibold text-white">{sub.studentName}</div>
                          <div className="text-xs text-slate-400">{sub.studentEmail}</div>
                        </td>
                        <td className="text-xs text-slate-300">{new Date(sub.submittedAt).toLocaleString()}</td>
                        <td className="text-xs text-slate-300 max-w-xs truncate">{sub.contentText}</td>
                        <td>
                          <span className={`badge ${sub.status === SubmissionStatus.Graded ? 'badge-graded' : 'badge-draft'}`}>
                            {sub.status === SubmissionStatus.Graded ? 'Graded' : 'Needs Review'}
                          </span>
                        </td>
                        <td className="font-bold text-indigo-400">
                          {sub.marksObtained !== null ? `${sub.marksObtained} / ${selectedAssignment.maxMarks}` : '-'}
                        </td>
                        <td>
                          <button onClick={() => handleOpenGradeModal(sub)} className="btn btn-emerald btn-sm text-xs">
                            <Award size={14} /> Grade
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Grade Submission */}
      {showGradeModal && gradingSubmission && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-2">Grade Student Submission</h3>
            <p className="text-xs text-slate-400 mb-4">Student: <span className="text-white font-medium">{gradingSubmission.studentName}</span></p>
            
            <div className="bg-slate-900/80 p-3 rounded-xl mb-4 border border-slate-700 text-xs text-slate-300 space-y-2">
              <div><strong>Answer Text:</strong> {gradingSubmission.contentText}</div>
              {gradingSubmission.attachmentUrl && (
                <div><strong>Attachment:</strong> <a href={gradingSubmission.attachmentUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">{gradingSubmission.attachmentUrl}</a></div>
              )}
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Marks Obtained (Max: {selectedAssignment?.maxMarks})</label>
                <input required type="number" min={0} max={selectedAssignment?.maxMarks} className="form-input" value={gradeForm.marksObtained} onChange={e => setGradeForm({ ...gradeForm, marksObtained: Number(e.target.value) })} />
              </div>
              <div className="input-group">
                <label className="input-label">Teacher Feedback</label>
                <textarea rows={3} className="form-textarea" value={gradeForm.feedback} onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })} placeholder="Provide constructive feedback..." />
              </div>
              <div className="input-group">
                <label className="input-label">Submission Status</label>
                <select className="form-select" value={gradeForm.status} onChange={e => setGradeForm({ ...gradeForm, status: Number(e.target.value) as any })}>
                  <option value={SubmissionStatus.Graded}>Graded (Complete)</option>
                  <option value={SubmissionStatus.ResubmissionRequested}>Resubmission Requested</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowGradeModal(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-emerald btn-sm">Save Grade</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
