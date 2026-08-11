using AssignmentSubmission.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Course> Courses { get; }
    DbSet<Subject> Subjects { get; }
    DbSet<TeacherAssignment> TeacherAssignments { get; }
    DbSet<StudentEnrollment> StudentEnrollments { get; }
    DbSet<Assignment> Assignments { get; }
    DbSet<Submission> Submissions { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
