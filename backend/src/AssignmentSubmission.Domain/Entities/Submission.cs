using AssignmentSubmission.Domain.Enums;

namespace AssignmentSubmission.Domain.Entities;

public class Submission
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid AssignmentId { get; set; }
    public Assignment? Assignment { get; set; }

    public Guid StudentId { get; set; }
    public User? Student { get; set; }

    public string ContentText { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;

    public SubmissionStatus Status { get; set; } = SubmissionStatus.Submitted;

    public int? MarksObtained { get; set; }
    public string Feedback { get; set; } = string.Empty;

    public Guid? GradedByTeacherId { get; set; }
    public User? GradedByTeacher { get; set; }

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public DateTime? GradedAt { get; set; }
}
