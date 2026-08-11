using AssignmentSubmission.Domain.Enums;

namespace AssignmentSubmission.Domain.Entities;

public class Assignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public Guid CourseId { get; set; }
    public Course? Course { get; set; }

    public Guid SubjectId { get; set; }
    public Subject? Subject { get; set; }

    public Guid CreatedByTeacherId { get; set; }
    public User? CreatedByTeacher { get; set; }

    public DateTime Deadline { get; set; }
    public int MaxMarks { get; set; } = 100;
    public AssignmentStatus Status { get; set; } = AssignmentStatus.Draft;
    public string InstructionsOrUrl { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
}
