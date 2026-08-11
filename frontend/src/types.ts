export const UserRole = {
  Admin: 1,
  Teacher: 2,
  Student: 3,
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AssignmentStatus = {
  Draft: 1,
  Published: 2,
  Archived: 3,
} as const;
export type AssignmentStatus = (typeof AssignmentStatus)[keyof typeof AssignmentStatus];

export const SubmissionStatus = {
  Submitted: 1,
  UnderReview: 2,
  Graded: 3,
  ResubmissionRequested: 4,
} as const;
export type SubmissionStatus = (typeof SubmissionStatus)[keyof typeof SubmissionStatus];

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  courseId: string;
  courseName?: string;
  assignedTeachers: User[];
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  createdAt: string;
  subjects: Subject[];
  enrolledStudentsCount: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  subjectId: string;
  subjectName: string;
  createdByTeacherId: string;
  teacherName: string;
  deadline: string;
  maxMarks: number;
  status: AssignmentStatus;
  instructionsOrUrl: string;
  createdAt: string;
  submissionsCount: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  maxMarks: number;
  studentId: string;
  studentName: string;
  studentEmail: string;
  contentText: string;
  attachmentUrl: string;
  status: SubmissionStatus;
  marksObtained: number | null;
  feedback: string;
  gradedByTeacherId?: string;
  gradedByTeacherName?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalTeachers: number;
  totalStudents: number;
  totalCourses: number;
  totalAssignments: number;
  totalSubmissions: number;
}

export interface TeacherStats {
  assignedSubjectsCount: number;
  createdAssignmentsCount: number;
  pendingGradingCount: number;
  totalGradedCount: number;
}

export interface StudentStats {
  enrolledCoursesCount: number;
  totalAssignmentsCount: number;
  submittedAssignmentsCount: number;
  pendingAssignmentsCount: number;
}
