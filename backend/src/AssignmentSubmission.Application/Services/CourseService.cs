using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Application.Services;

public class CourseService
{
    private readonly IApplicationDbContext _context;

    public CourseService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<CourseDto>> GetAllCoursesAsync()
    {
        return await _context.Courses
            .Include(c => c.Subjects)
                .ThenInclude(s => s.TeacherAssignments)
                    .ThenInclude(ta => ta.Teacher)
            .Include(c => c.StudentEnrollments)
            .Select(c => new CourseDto(
                c.Id,
                c.Code,
                c.Name,
                c.Description,
                c.CreatedAt,
                c.Subjects.Select(s => new SubjectDto(
                    s.Id,
                    s.Code,
                    s.Name,
                    s.CourseId,
                    c.Name,
                    s.TeacherAssignments
                        .Where(ta => ta.Teacher != null)
                        .Select(ta => new UserDto(ta.Teacher!.Id, ta.Teacher.FullName, ta.Teacher.Email, ta.Teacher.Role, ta.Teacher.IsActive, ta.Teacher.CreatedAt))
                        .ToList()
                )).ToList(),
                c.StudentEnrollments.Count
            ))
            .ToListAsync();
    }

    public async Task<CourseDto> CreateCourseAsync(CreateCourseRequest request)
    {
        var course = new Course
        {
            Id = Guid.NewGuid(),
            Code = request.Code,
            Name = request.Name,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow
        };

        _context.Courses.Add(course);
        await _context.SaveChangesAsync();

        return new CourseDto(course.Id, course.Code, course.Name, course.Description, course.CreatedAt, new List<SubjectDto>(), 0);
    }

    public async Task<SubjectDto> CreateSubjectAsync(CreateSubjectRequest request)
    {
        var course = await _context.Courses.FindAsync(request.CourseId);
        if (course == null) throw new InvalidOperationException("Course not found.");

        var subject = new Subject
        {
            Id = Guid.NewGuid(),
            Code = request.Code,
            Name = request.Name,
            CourseId = request.CourseId
        };

        _context.Subjects.Add(subject);
        await _context.SaveChangesAsync();

        return new SubjectDto(subject.Id, subject.Code, subject.Name, subject.CourseId, course.Name, new List<UserDto>());
    }

    public async Task<bool> AssignTeacherToSubjectAsync(AssignTeacherRequest request)
    {
        var teacher = await _context.Users.FirstOrDefaultAsync(u => u.Id == request.TeacherId && u.Role == UserRole.Teacher);
        if (teacher == null) throw new InvalidOperationException("Teacher not found.");

        var subject = await _context.Subjects.FindAsync(request.SubjectId);
        if (subject == null) throw new InvalidOperationException("Subject not found.");

        var exists = await _context.TeacherAssignments.AnyAsync(ta => ta.TeacherId == request.TeacherId && ta.SubjectId == request.SubjectId);
        if (exists) return true;

        var ta = new TeacherAssignment
        {
            Id = Guid.NewGuid(),
            TeacherId = request.TeacherId,
            SubjectId = request.SubjectId,
            AssignedAt = DateTime.UtcNow
        };

        _context.TeacherAssignments.Add(ta);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> EnrollStudentToCourseAsync(EnrollStudentRequest request)
    {
        var student = await _context.Users.FirstOrDefaultAsync(u => u.Id == request.StudentId && u.Role == UserRole.Student);
        if (student == null) throw new InvalidOperationException("Student not found.");

        var course = await _context.Courses.FindAsync(request.CourseId);
        if (course == null) throw new InvalidOperationException("Course not found.");

        var exists = await _context.StudentEnrollments.AnyAsync(se => se.StudentId == request.StudentId && se.CourseId == request.CourseId);
        if (exists) return true;

        var se = new StudentEnrollment
        {
            Id = Guid.NewGuid(),
            StudentId = request.StudentId,
            CourseId = request.CourseId,
            EnrolledAt = DateTime.UtcNow
        };

        _context.StudentEnrollments.Add(se);
        await _context.SaveChangesAsync();
        return true;
    }
}
