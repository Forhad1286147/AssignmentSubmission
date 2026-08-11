namespace AssignmentSubmission.Application.DTOs;

public record AdminDashboardDto(
    int TotalUsers,
    int TotalTeachers,
    int TotalStudents,
    int TotalCourses,
    int TotalAssignments,
    int TotalSubmissions
);

public record TeacherDashboardDto(
    int AssignedSubjectsCount,
    int CreatedAssignmentsCount,
    int PendingGradingCount,
    int TotalGradedCount
);

public record StudentDashboardDto(
    int EnrolledCoursesCount,
    int TotalAssignmentsCount,
    int SubmittedAssignmentsCount,
    int PendingAssignmentsCount
);
