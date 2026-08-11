namespace AssignmentSubmission.Domain.Entities;

public class TeacherAssignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TeacherId { get; set; }
    public User? Teacher { get; set; }

    public Guid SubjectId { get; set; }
    public Subject? Subject { get; set; }

    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
}
