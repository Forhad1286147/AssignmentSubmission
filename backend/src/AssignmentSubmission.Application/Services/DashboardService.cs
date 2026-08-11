using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Application.Services;

public class DashboardService
{
    private readonly IApplicationDbContext _context;

    public DashboardService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<AdminDashboardDto> GetAdminStatsAsync()
    {
        var totalUsers = await _context.Users.CountAsync();
        var totalTeachers = await _context.Users.CountAsync(u => u.Role == UserRole.Teacher);
        var totalStudents = await _context.Users.CountAsync(u => u.Role == UserRole.Student);
        var totalCourses = await _context.Courses.CountAsync();
        var totalAssignments = await _context.Assignments.CountAsync();
        var totalSubmissions = await _context.Submissions.CountAsync();

        return new AdminDashboardDto(totalUsers, totalTeachers, totalStudents, totalCourses, totalAssignments, totalSubmissions);
    }

    public async Task<TeacherDashboardDto> GetTeacherStatsAsync(Guid teacherId)
    {
        var assignedSubjects = await _context.TeacherAssignments.CountAsync(ta => ta.TeacherId == teacherId);
        var createdAssignments = await _context.Assignments.CountAsync(a => a.CreatedByTeacherId == teacherId);
        
        var teacherAssignmentIds = await _context.Assignments
            .Where(a => a.CreatedByTeacherId == teacherId)
            .Select(a => a.Id)
            .ToListAsync();

        var pendingGrading = await _context.Submissions
            .CountAsync(s => teacherAssignmentIds.Contains(s.AssignmentId) && s.Status == SubmissionStatus.Submitted);

        var graded = await _context.Submissions
            .CountAsync(s => teacherAssignmentIds.Contains(s.AssignmentId) && s.Status == SubmissionStatus.Graded);

        return new TeacherDashboardDto(assignedSubjects, createdAssignments, pendingGrading, graded);
    }

    public async Task<StudentDashboardDto> GetStudentStatsAsync(Guid studentId)
    {
        var enrolledCourses = await _context.StudentEnrollments.CountAsync(se => se.StudentId == studentId);

        var enrolledCourseIds = await _context.StudentEnrollments
            .Where(se => se.StudentId == studentId)
            .Select(se => se.CourseId)
            .ToListAsync();

        var totalAssignments = await _context.Assignments
            .CountAsync(a => enrolledCourseIds.Contains(a.CourseId) && a.Status == AssignmentStatus.Published);

        var submittedCount = await _context.Submissions.CountAsync(s => s.StudentId == studentId);

        return new StudentDashboardDto(enrolledCourses, totalAssignments, submittedCount, Math.Max(0, totalAssignments - submittedCount));
    }
}
