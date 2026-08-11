import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { StudentStats, Assignment, Submission, SubmissionStatus } from '../types';
import { GraduationCap, BookOpen, Clock, CheckCircle2, Send, ExternalLink, MessageSquare, AlertTriangle } from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  // Submit Modal State
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submitForm, setSubmitForm] = useState({
    contentText: '',
    attachmentUrl: '',
  });

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, assignmentsData, submissionsData] = await Promise.all([
        api.getStudentStats(),
        api.getAssignments(),
        api.getMySubmissions(),
      ]);
      setStats(statsData);
      setAssignments(assignmentsData);
      setMySubmissions(submissionsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load student portal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getSubmissionForAssignment = (assignmentId: string) => {
    return mySubmissions.find(s => s.assignmentId === assignmentId);
  };

  const handleOpenSubmitModal = (a: Assignment) => {
    setSelectedAssignment(a);
    const existing = getSubmissionForAssignment(a.id);
    setSubmitForm({
      contentText: existing?.contentText || '',
      attachmentUrl: existing?.attachmentUrl || '',
    });
    setShowSubmitModal(true);
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    try {
      await api.submitAssignment({
        assignmentId: selectedAssignment.id,
        ...submitForm,
      });
      setMessage('Assignment submitted successfully!');
      setShowSubmitModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading Student Portal...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-900/60 to-teal-900/60 p-6 rounded-2xl border border-emerald-500/20">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="text-emerald-400" /> Student Portal
          </h2>
          <p className="text-sm text-slate-300">View enrolled course assignments, submit your work, and check teacher feedback.</p>
        </div>
      </div>

      {message && <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-sm">{message}</div>}
      {error && <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-sm">{error}</div>}

      {/* Stats Cards */}
      {stats && (
        <div className="grid-stats">
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.enrolledCoursesCount}</div>
              <div className="stat-lbl">Enrolled Courses</div>
            </div>
            <BookOpen className="text-indigo-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.totalAssignmentsCount}</div>
              <div className="stat-lbl">Total Assignments</div>
            </div>
            <GraduationCap className="text-purple-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.submittedAssignmentsCount}</div>
              <div className="stat-lbl">Submitted Assignments</div>
            </div>
            <CheckCircle2 className="text-emerald-400" size={32} />
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-val">{stats.pendingAssignmentsCount}</div>
              <div className="stat-lbl">Pending Assignments</div>
            </div>
            <Clock className="text-amber-400" size={32} />
          </div>
        </div>
      )}

      {/* Assigned Tasks */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Coursework & Assignments ({assignments.length})</h3>
        
        {assignments.length === 0 ? (
          <div className="glass-panel p-8 text-center text-slate-400">No active assignments for your enrolled courses.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map(a => {
              const submission = getSubmissionForAssignment(a.id);
              const isPastDeadline = new Date() > new Date(a.deadline);

              return (
                <div key={a.id} className="glass-panel p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono text-emerald-400 font-bold uppercase">{a.courseName} &bull; {a.subjectName}</span>
                      {submission ? (
                        <span className={`badge ${submission.status === SubmissionStatus.Graded ? 'badge-graded' : 'badge-published'}`}>
                          {submission.status === SubmissionStatus.Graded ? `Graded: ${submission.marksObtained}/${a.maxMarks}` : 'Submitted'}
                        </span>
                      ) : isPastDeadline ? (
                        <span className="badge bg-rose-500/20 text-rose-400">Overdue</span>
                      ) : (
                        <span className="badge badge-draft">Pending Submission</span>
                      )}
                    </div>
                    
                    <h4 className="text-lg font-bold text-white mt-1">{a.title}</h4>
                    <p className="text-xs text-slate-300 mt-2 line-clamp-3">{a.description}</p>
                    
                    {a.instructionsOrUrl && (
                      <a href={a.instructionsOrUrl} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs text-indigo-400 hover:underline mt-2">
                        <ExternalLink size={12} className="mr-1" /> Resource Link
                      </a>
                    )}
                  </div>

                  {/* Submission & Feedback info if present */}
                  {submission && (
                    <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-700 text-xs space-y-1">
                      <div className="text-slate-400"><strong>Submitted On:</strong> {new Date(submission.submittedAt).toLocaleString()}</div>
                      {submission.feedback && (
                        <div className="text-emerald-300 flex items-start gap-1 mt-1">
                          <MessageSquare size={14} className="shrink-0 mt-0.5" />
                          <div><strong>Teacher Feedback:</strong> {submission.feedback}</div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-700/50 pt-3 flex items-center justify-between text-xs text-slate-400">
                    <div>Teacher: <span className="text-white font-medium">{a.teacherName}</span></div>
                    <div>Deadline: <span className="text-white font-medium">{new Date(a.deadline).toLocaleDateString()}</span></div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => handleOpenSubmitModal(a)}
                      disabled={isPastDeadline && submission?.status === SubmissionStatus.Graded}
                      className={`btn btn-sm ${submission ? 'btn-secondary' : 'btn-emerald'}`}
                    >
                      <Send size={14} /> {submission ? 'Update Submission' : 'Submit Assignment'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Submit Assignment */}
      {showSubmitModal && selectedAssignment && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="text-lg font-bold text-white mb-2">Submit Answer: {selectedAssignment.title}</h3>
            <p className="text-xs text-slate-400 mb-4">Max Marks: {selectedAssignment.maxMarks} &bull; Deadline: {new Date(selectedAssignment.deadline).toLocaleString()}</p>
            
            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div className="input-group">
                <label className="input-label">Your Solution / Answer Text</label>
                <textarea required rows={5} className="form-textarea" value={submitForm.contentText} onChange={e => setSubmitForm({ ...submitForm, contentText: e.target.value })} placeholder="Type your full submission text here..." />
              </div>
              <div className="input-group">
                <label className="input-label">GitHub / Project Repository Link (Optional)</label>
                <input type="url" className="form-input" value={submitForm.attachmentUrl} onChange={e => setSubmitForm({ ...submitForm, attachmentUrl: e.target.value })} placeholder="https://github.com/..." />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowSubmitModal(false)} className="btn btn-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-emerald btn-sm">Submit Solution</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
