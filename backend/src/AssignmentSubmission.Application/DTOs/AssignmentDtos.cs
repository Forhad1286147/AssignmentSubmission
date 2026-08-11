using AssignmentSubmission.Domain.Enums;

namespace AssignmentSubmission.Application.DTOs;

public record AssignmentDto(
    Guid Id,
    string Title,
    string Description,
    Guid CourseId,
    string CourseName,
    Guid SubjectId,
    string SubjectName,
    Guid CreatedByTeacherId,
    string TeacherName,
    DateTime Deadline,
    int MaxMarks,
    AssignmentStatus Status,
    string InstructionsOrUrl,
    DateTime CreatedAt,
    int SubmissionsCount
);

public record CreateAssignmentRequest(
    string Title,
    string Description,
    Guid CourseId,
    Guid SubjectId,
    DateTime Deadline,
    int MaxMarks,
    AssignmentStatus Status,
    string InstructionsOrUrl
);

public record UpdateAssignmentRequest(
    string Title,
    string Description,
    DateTime Deadline,
    int MaxMarks,
    AssignmentStatus Status,
    string InstructionsOrUrl
);
