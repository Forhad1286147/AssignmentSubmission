import {
  AuthResponse,
  User,
  Course,
  Assignment,
  Submission,
  AdminStats,
  TeacherStats,
  StudentStats,
  UserRole,
  AssignmentStatus,
  SubmissionStatus,
} from './types';

const API_BASE = 'http://localhost:5000/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMsg = errorData.message || errorMsg;
    } catch {
      errorMsg = response.statusText;
    }
    throw new Error(errorMsg);
  }
  return response.json();
}

export const api = {
  // Auth API
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse<AuthResponse>(res);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeader(),
    });
    return handleResponse<User>(res);
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Users API
  async getUsers(role?: UserRole): Promise<User[]> {
    const url = role ? `${API_BASE}/users?role=${role}` : `${API_BASE}/users`;
    const res = await fetch(url, { headers: getAuthHeader() });
    return handleResponse<User[]>(res);
  },

  async createUser(userData: { fullName: string; email: string; password: string; role: UserRole }): Promise<User> {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(userData),
    });
    return handleResponse<User>(res);
  },

  async toggleUserStatus(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/users/${id}/toggle-status`, {
      method: 'PUT',
      headers: getAuthHeader(),
    });
    await handleResponse<{ message: string }>(res);
  },

  // Courses & Subjects API
  async getCourses(): Promise<Course[]> {
    const res = await fetch(`${API_BASE}/courses`, { headers: getAuthHeader() });
    return handleResponse<Course[]>(res);
  },

  async createCourse(course: { code: string; name: string; description: string }): Promise<Course> {
    const res = await fetch(`${API_BASE}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(course),
    });
    return handleResponse<Course>(res);
  },

  async createSubject(subject: { code: string; name: string; courseId: string }): Promise<any> {
    const res = await fetch(`${API_BASE}/courses/subjects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(subject),
    });
    return handleResponse<any>(res);
  },

  async assignTeacher(teacherId: string, subjectId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/courses/assign-teacher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ teacherId, subjectId }),
    });
    await handleResponse<any>(res);
  },

  async enrollStudent(studentId: string, courseId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/courses/enroll-student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ studentId, courseId }),
    });
    await handleResponse<any>(res);
  },

  // Assignments API
  async getAssignments(courseId?: string): Promise<Assignment[]> {
    const url = courseId ? `${API_BASE}/assignments?courseId=${courseId}` : `${API_BASE}/assignments`;
    const res = await fetch(url, { headers: getAuthHeader() });
    return handleResponse<Assignment[]>(res);
  },

  async createAssignment(data: {
    title: string;
    description: string;
    courseId: string;
    subjectId: string;
    deadline: string;
    maxMarks: number;
    status: number;
    instructionsOrUrl: string;
  }): Promise<Assignment> {
    const res = await fetch(`${API_BASE}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<Assignment>(res);
  },

  async updateAssignment(id: string, data: {
    title: string;
    description: string;
    deadline: string;
    maxMarks: number;
    status: number;
    instructionsOrUrl: string;
  }): Promise<Assignment> {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<Assignment>(res);
  },

  async deleteAssignment(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/assignments/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    await handleResponse<any>(res);
  },

  // Submissions API
  async getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]> {
    const res = await fetch(`${API_BASE}/submissions/assignment/${assignmentId}`, {
      headers: getAuthHeader(),
    });
    return handleResponse<Submission[]>(res);
  },

  async getMySubmissions(): Promise<Submission[]> {
    const res = await fetch(`${API_BASE}/submissions/my-submissions`, {
      headers: getAuthHeader(),
    });
    return handleResponse<Submission[]>(res);
  },

  async submitAssignment(data: { assignmentId: string; contentText: string; attachmentUrl: string }): Promise<Submission> {
    const res = await fetch(`${API_BASE}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<Submission>(res);
  },

  async gradeSubmission(id: string, data: { marksObtained: number; feedback: string; status: number }): Promise<Submission> {
    const res = await fetch(`${API_BASE}/submissions/${id}/grade`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<Submission>(res);
  },

  // Dashboard API
  async getAdminStats(): Promise<AdminStats> {
    const res = await fetch(`${API_BASE}/dashboard/admin`, { headers: getAuthHeader() });
    return handleResponse<AdminStats>(res);
  },

  async getTeacherStats(): Promise<TeacherStats> {
    const res = await fetch(`${API_BASE}/dashboard/teacher`, { headers: getAuthHeader() });
    return handleResponse<TeacherStats>(res);
  },

  async getStudentStats(): Promise<StudentStats> {
    const res = await fetch(`${API_BASE}/dashboard/student`, { headers: getAuthHeader() });
    return handleResponse<StudentStats>(res);
  },
};
