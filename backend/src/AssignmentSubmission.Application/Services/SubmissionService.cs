using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Application.Services;

public class SubmissionService
{
    private readonly IApplicationDbContext _context;

    public SubmissionService(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<SubmissionDto>> GetSubmissionsByAssignmentAsync(Guid assignmentId)
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .Include(s => s.GradedByTeacher)
            .Where(s => s.AssignmentId == assignmentId)
            .OrderByDescending(s => s.SubmittedAt)
            .Select(s => MapToDto(s))
            .ToListAsync();
    }

    public async Task<List<SubmissionDto>> GetSubmissionsByStudentAsync(Guid studentId)
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .Include(s => s.GradedByTeacher)
            .Where(s => s.StudentId == studentId)
            .OrderByDescending(s => s.SubmittedAt)
            .Select(s => MapToDto(s))
            .ToListAsync();
    }

    public async Task<SubmissionDto?> GetSubmissionByIdAsync(Guid id)
    {
        var s = await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .Include(s => s.GradedByTeacher)
            .FirstOrDefaultAsync(x => x.Id == id);

        return s == null ? null : MapToDto(s);
    }

    public async Task<SubmissionDto> CreateOrUpdateSubmissionAsync(CreateSubmissionRequest request, Guid studentId)
    {
        var assignment = await _context.Assignments.FindAsync(request.AssignmentId);
        if (assignment == null) throw new InvalidOperationException("Assignment not found.");
        if (assignment.Status != AssignmentStatus.Published) throw new InvalidOperationException("Cannot submit to an unpublished draft assignment.");

        // Check deadline
        if (DateTime.UtcNow > assignment.Deadline)
        {
            throw new InvalidOperationException("The deadline for this assignment has passed.");
        }

        var existingSubmission = await _context.Submissions
            .FirstOrDefaultAsync(s => s.AssignmentId == request.AssignmentId && s.StudentId == studentId);

        if (existingSubmission != null)
        {
            if (existingSubmission.Status == SubmissionStatus.Graded)
            {
                throw new InvalidOperationException("Submission has already been graded and cannot be updated.");
            }

            existingSubmission.ContentText = request.ContentText;
            existingSubmission.AttachmentUrl = request.AttachmentUrl ?? "";
            existingSubmission.SubmittedAt = DateTime.UtcNow;
            existingSubmission.Status = SubmissionStatus.Submitted;

            await _context.SaveChangesAsync();

            return (await GetSubmissionByIdAsync(existingSubmission.Id))!;
        }

        var submission = new Submission
        {
            Id = Guid.NewGuid(),
            AssignmentId = request.AssignmentId,
            StudentId = studentId,
            ContentText = request.ContentText,
            AttachmentUrl = request.AttachmentUrl ?? "",
            Status = SubmissionStatus.Submitted,
            SubmittedAt = DateTime.UtcNow
        };

        _context.Submissions.Add(submission);
        await _context.SaveChangesAsync();

        return (await GetSubmissionByIdAsync(submission.Id))!;
    }

    public async Task<SubmissionDto> GradeSubmissionAsync(Guid submissionId, GradeSubmissionRequest request, Guid teacherId)
    {
        var submission = await _context.Submissions
            .Include(s => s.Assignment)
            .FirstOrDefaultAsync(s => s.Id == submissionId);

        if (submission == null) throw new InvalidOperationException("Submission not found.");

        if (request.MarksObtained < 0)
        {
            throw new ArgumentException("Marks obtained cannot be negative.");
        }

        if (submission.Assignment != null && request.MarksObtained > submission.Assignment.MaxMarks)
        {
            throw new ArgumentException($"Marks obtained ({request.MarksObtained}) cannot exceed maximum allowed marks ({submission.Assignment.MaxMarks}).");
        }

        submission.MarksObtained = request.MarksObtained;
        submission.Feedback = request.Feedback ?? "";
        submission.Status = request.Status;
        submission.GradedByTeacherId = teacherId;
        submission.GradedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return (await GetSubmissionByIdAsync(submission.Id))!;
    }

    private static SubmissionDto MapToDto(Submission s)
    {
        return new SubmissionDto(
            s.Id,
            s.AssignmentId,
            s.Assignment != null ? s.Assignment.Title : "",
            s.Assignment != null ? s.Assignment.MaxMarks : 100,
            s.StudentId,
            s.Student != null ? s.Student.FullName : "",
            s.Student != null ? s.Student.Email : "",
            s.ContentText,
            s.AttachmentUrl,
            s.Status,
            s.MarksObtained,
            s.Feedback,
            s.GradedByTeacherId,
            s.GradedByTeacher != null ? s.GradedByTeacher.FullName : null,
            s.SubmittedAt,
            s.GradedAt
        );
    }
}
