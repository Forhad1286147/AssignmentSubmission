using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using AssignmentSubmission.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace AssignmentSubmission.Application.Tests;

public class AssignmentServiceTests
{
    private ApplicationDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        var context = new ApplicationDbContext(options);

        // Seed basic course & subject
        var course = new Course
        {
            Id = Guid.NewGuid(),
            Code = "CS101",
            Name = "Computer Science Fundamentals"
        };
        var subject = new Subject
        {
            Id = Guid.NewGuid(),
            Code = "CS101-DS",
            Name = "Data Structures",
            CourseId = course.Id
        };
        var teacher = new User
        {
            Id = Guid.NewGuid(),
            FullName = "Test Teacher",
            Email = "teacher@test.com",
            Role = UserRole.Teacher
        };

        context.Courses.Add(course);
        context.Subjects.Add(subject);
        context.Users.Add(teacher);
        context.SaveChanges();

        return context;
    }

    [Fact]
    public async Task CreateAssignment_ShouldSucceed_WhenDataIsValid()
    {
        // Arrange
        var context = GetInMemoryDbContext();
        var service = new AssignmentService(context);
        var teacher = await context.Users.FirstAsync();
        var course = await context.Courses.FirstAsync();
        var subject = await context.Subjects.FirstAsync();

        var request = new CreateAssignmentRequest(
            Title: "Algorithms Assignment 1",
            Description: "Solve sorting problems",
            CourseId: course.Id,
            SubjectId: subject.Id,
            Deadline: DateTime.UtcNow.AddDays(5),
            MaxMarks: 100,
            Status: AssignmentStatus.Published,
            InstructionsOrUrl: "https://example.com/spec"
        );

        // Act
        var result = await service.CreateAssignmentAsync(request, teacher.Id);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Algorithms Assignment 1", result.Title);
        Assert.Equal(100, result.MaxMarks);
        Assert.Equal(AssignmentStatus.Published, result.Status);
    }

    [Fact]
    public async Task CreateAssignment_ShouldThrow_WhenMaxMarksIsZeroOrNegative()
    {
        // Arrange
        var context = GetInMemoryDbContext();
        var service = new AssignmentService(context);
        var teacher = await context.Users.FirstAsync();
        var course = await context.Courses.FirstAsync();
        var subject = await context.Subjects.FirstAsync();

        var request = new CreateAssignmentRequest(
            Title: "Invalid Assignment",
            Description: "Invalid marks",
            CourseId: course.Id,
            SubjectId: subject.Id,
            Deadline: DateTime.UtcNow.AddDays(5),
            MaxMarks: 0,
            Status: AssignmentStatus.Published,
            InstructionsOrUrl: ""
        );

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAssignmentAsync(request, teacher.Id));
    }
}
