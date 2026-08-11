using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Application.Services;

public class AssignmentService
{
    private readonly IApplicationDbContext _context;

    public AssignmentService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<AssignmentDto>> GetAssignmentsAsync(Guid? studentId = null, Guid? teacherId = null, Guid? courseId = null)
    {
        var query = _context.Assignments
            .Include(a => a.Course)
            .Include(a => a.Subject)
            .Include(a => a.CreatedByTeacher)
            .Include(a => a.Submissions)
            .AsQueryable();

        if (teacherId.HasValue)
        {
            query = query.Where(a => a.CreatedByTeacherId == teacherId.Value);
        }
        else if (studentId.HasValue)
        {
            // Get enrolled courses for student
            var enrolledCourseIds = await _context.StudentEnrollments
                .Where(se => se.StudentId == studentId.Value)
                .Select(se => se.CourseId)
                .ToListAsync();

            query = query.Where(a => enrolledCourseIds.Contains(a.CourseId) && a.Status == AssignmentStatus.Published);
        }

        if (courseId.HasValue)
        {
            query = query.Where(a => a.CourseId == courseId.Value);
        }

        return await query
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AssignmentDto(
                a.Id,
                a.Title,
                a.Description,
                a.CourseId,
                a.Course != null ? a.Course.Name : "",
                a.SubjectId,
                a.Subject != null ? a.Subject.Name : "",
                a.CreatedByTeacherId,
                a.CreatedByTeacher != null ? a.CreatedByTeacher.FullName : "",
                a.Deadline,
                a.MaxMarks,
                a.Status,
                a.InstructionsOrUrl,
                a.CreatedAt,
                a.Submissions.Count
            ))
            .ToListAsync();
    }

    public async Task<AssignmentDto?> GetAssignmentByIdAsync(Guid id)
    {
        var a = await _context.Assignments
            .Include(a => a.Course)
            .Include(a => a.Subject)
            .Include(a => a.CreatedByTeacher)
            .Include(a => a.Submissions)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (a == null) return null;

        return new AssignmentDto(
            a.Id,
            a.Title,
            a.Description,
            a.CourseId,
            a.Course != null ? a.Course.Name : "",
            a.SubjectId,
            a.Subject != null ? a.Subject.Name : "",
            a.CreatedByTeacherId,
            a.CreatedByTeacher != null ? a.CreatedByTeacher.FullName : "",
            a.Deadline,
            a.MaxMarks,
            a.Status,
            a.InstructionsOrUrl,
            a.CreatedAt,
            a.Submissions.Count
        );
    }

    public async Task<AssignmentDto> CreateAssignmentAsync(CreateAssignmentRequest request, Guid teacherId)
    {
        if (request.MaxMarks <= 0)
        {
            throw new ArgumentException("Maximum marks must be greater than 0.");
        }

        var course = await _context.Courses.FindAsync(request.CourseId);
        if (course == null) throw new InvalidOperationException("Selected course not found.");

        var subject = await _context.Subjects.FindAsync(request.SubjectId);
        if (subject == null) throw new InvalidOperationException("Selected subject not found.");

        var assignment = new Assignment
        {
            Id = Guid.NewGuid(),
            Title = request.Title,
            Description = request.Description,
            CourseId = request.CourseId,
            SubjectId = request.SubjectId,
            CreatedByTeacherId = teacherId,
            Deadline = request.Deadline,
            MaxMarks = request.MaxMarks,
            Status = request.Status,
            InstructionsOrUrl = request.InstructionsOrUrl ?? "",
            CreatedAt = DateTime.UtcNow
        };

        _context.Assignments.Add(assignment);
        await _context.SaveChangesAsync();

        var teacher = await _context.Users.FindAsync(teacherId);

        return new AssignmentDto(
            assignment.Id,
            assignment.Title,
            assignment.Description,
            assignment.CourseId,
            course.Name,
            assignment.SubjectId,
            subject.Name,
            teacherId,
            teacher != null ? teacher.FullName : "",
            assignment.Deadline,
            assignment.MaxMarks,
            assignment.Status,
            assignment.InstructionsOrUrl,
            assignment.CreatedAt,
            0
        );
    }

    public async Task<AssignmentDto> UpdateAssignmentAsync(Guid id, UpdateAssignmentRequest request, Guid teacherId)
    {
        var assignment = await _context.Assignments
            .Include(a => a.Course)
            .Include(a => a.Subject)
            .Include(a => a.CreatedByTeacher)
            .Include(a => a.Submissions)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assignment == null) throw new InvalidOperationException("Assignment not found.");
        if (assignment.CreatedByTeacherId != teacherId) throw new UnauthorizedAccessException("Only the authoring teacher can update this assignment.");

        if (request.MaxMarks <= 0)
        {
            throw new ArgumentException("Maximum marks must be greater than 0.");
        }

        assignment.Title = request.Title;
        assignment.Description = request.Description;
        assignment.Deadline = request.Deadline;
        assignment.MaxMarks = request.MaxMarks;
        assignment.Status = request.Status;
        assignment.InstructionsOrUrl = request.InstructionsOrUrl ?? "";
        assignment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return new AssignmentDto(
            assignment.Id,
            assignment.Title,
            assignment.Description,
            assignment.CourseId,
            assignment.Course != null ? assignment.Course.Name : "",
            assignment.SubjectId,
            assignment.Subject != null ? assignment.Subject.Name : "",
            assignment.CreatedByTeacherId,
            assignment.CreatedByTeacher != null ? assignment.CreatedByTeacher.FullName : "",
            assignment.Deadline,
            assignment.MaxMarks,
            assignment.Status,
            assignment.InstructionsOrUrl,
            assignment.CreatedAt,
            assignment.Submissions.Count
        );
    }

    public async Task<bool> DeleteAssignmentAsync(Guid id, Guid teacherId)
    {
        var assignment = await _context.Assignments.FindAsync(id);
        if (assignment == null) return false;
        if (assignment.CreatedByTeacherId != teacherId) throw new UnauthorizedAccessException("Only the authoring teacher can delete this assignment.");

        _context.Assignments.Remove(assignment);
        await _context.SaveChangesAsync();
        return true;
    }
}
