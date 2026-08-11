using AssignmentSubmission.Domain.Enums;

namespace AssignmentSubmission.Application.DTOs;

public record SubmissionDto(
    Guid Id,
    Guid AssignmentId,
    string AssignmentTitle,
    int MaxMarks,
    Guid StudentId,
    string StudentName,
    string StudentEmail,
    string ContentText,
    string AttachmentUrl,
    SubmissionStatus Status,
    int? MarksObtained,
    string Feedback,
    Guid? GradedByTeacherId,
    string? GradedByTeacherName,
    DateTime SubmittedAt,
    DateTime? GradedAt
);

public record CreateSubmissionRequest(
    Guid AssignmentId,
    string ContentText,
    string AttachmentUrl
);

public record UpdateSubmissionRequest(
    string ContentText,
    string AttachmentUrl
);

public record GradeSubmissionRequest(
    int MarksObtained,
    string Feedback,
    SubmissionStatus Status
);
