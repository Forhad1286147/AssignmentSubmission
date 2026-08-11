using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using AssignmentSubmission.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace AssignmentSubmission.Application.Tests;

public class SubmissionServiceTests
{
    private ApplicationDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        var context = new ApplicationDbContext(options);

        var teacher = new User { Id = Guid.NewGuid(), FullName = "Teacher", Email = "teacher@test.com", Role = UserRole.Teacher };
        var student = new User { Id = Guid.NewGuid(), FullName = "Student", Email = "student@test.com", Role = UserRole.Student };

        var course = new Course { Id = Guid.NewGuid(), Code = "CS101", Name = "Computer Science" };
        var subject = new Subject { Id = Guid.NewGuid(), Code = "CS101-DS", Name = "Data Structures", CourseId = course.Id };

        var assignment = new Assignment
        {
            Id = Guid.NewGuid(),
            Title = "Midterm Project",
            Description = "Build tree structures",
            CourseId = course.Id,
            SubjectId = subject.Id,
            CreatedByTeacherId = teacher.Id,
            Deadline = DateTime.UtcNow.AddDays(3),
            MaxMarks = 100,
            Status = AssignmentStatus.Published
        };

        context.Users.AddRange(teacher, student);
        context.Courses.Add(course);
        context.Subjects.Add(subject);
        context.Assignments.Add(assignment);
        context.SaveChanges();

        return context;
    }

    [Fact]
    public async Task SubmitAssignment_ShouldSucceed_WhenBeforeDeadline()
    {
        // Arrange
        var context = GetInMemoryDbContext();
        var service = new SubmissionService(context);
        var student = await context.Users.FirstAsync(u => u.Role == UserRole.Student);
        var assignment = await context.Assignments.FirstAsync();

        var request = new CreateSubmissionRequest(
            AssignmentId: assignment.Id,
            ContentText: "Here is my completed assignment answer.",
            AttachmentUrl: "https://github.com/student/project"
        );

        // Act
        var result = await service.CreateOrUpdateSubmissionAsync(request, student.Id);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(SubmissionStatus.Submitted, result.Status);
        Assert.Equal("Here is my completed assignment answer.", result.ContentText);
    }

    [Fact]
    public async Task GradeSubmission_ShouldSucceed_WhenMarksAreValid()
    {
        // Arrange
        var context = GetInMemoryDbContext();
        var service = new SubmissionService(context);
        var student = await context.Users.FirstAsync(u => u.Role == UserRole.Student);
        var teacher = await context.Users.FirstAsync(u => u.Role == UserRole.Teacher);
        var assignment = await context.Assignments.FirstAsync();

        var submissionRequest = new CreateSubmissionRequest(assignment.Id, "My Answer", "");
        var submission = await service.CreateOrUpdateSubmissionAsync(submissionRequest, student.Id);

        var gradeRequest = new GradeSubmissionRequest(
            MarksObtained: 85,
            Feedback: "Great work, clean logic!",
            Status: SubmissionStatus.Graded
        );

        // Act
        var result = await service.GradeSubmissionAsync(submission.Id, gradeRequest, teacher.Id);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(85, result.MarksObtained);
        Assert.Equal(SubmissionStatus.Graded, result.Status);
        Assert.Equal("Great work, clean logic!", result.Feedback);
    }

    [Fact]
    public async Task GradeSubmission_ShouldThrow_WhenMarksExceedMaxMarks()
    {
        // Arrange
        var context = GetInMemoryDbContext();
        var service = new SubmissionService(context);
        var student = await context.Users.FirstAsync(u => u.Role == UserRole.Student);
        var teacher = await context.Users.FirstAsync(u => u.Role == UserRole.Teacher);
        var assignment = await context.Assignments.FirstAsync(); // MaxMarks = 100

        var submissionRequest = new CreateSubmissionRequest(assignment.Id, "My Answer", "");
        var submission = await service.CreateOrUpdateSubmissionAsync(submissionRequest, student.Id);

        var gradeRequest = new GradeSubmissionRequest(
            MarksObtained: 150, // Exceeds 100
            Feedback: "Over maximum marks",
            Status: SubmissionStatus.Graded
        );

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.GradeSubmissionAsync(submission.Id, gradeRequest, teacher.Id));
    }
}
