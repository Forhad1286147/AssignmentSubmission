using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Domain.Entities;
using AssignmentSubmission.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AssignmentSubmission.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(ApplicationDbContext context, IPasswordHasher passwordHasher)
    {
        await context.Database.EnsureCreatedAsync();

        if (await context.Users.AnyAsync())
        {
            return; // DB already seeded
        }

        var defaultPasswordHash = passwordHasher.HashPassword("Admin@123");
        var teacherPasswordHash = passwordHasher.HashPassword("Teacher@123");
        var studentPasswordHash = passwordHasher.HashPassword("Student@123");

        // Seed Users
        var admin = new User
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            FullName = "System Admin",
            Email = "admin@school.com",
            PasswordHash = defaultPasswordHash,
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var teacher = new User
        {
            Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
            FullName = "Dr. Alan Turing",
            Email = "teacher@school.com",
            PasswordHash = teacherPasswordHash,
            Role = UserRole.Teacher,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var student1 = new User
        {
            Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
            FullName = "John Student",
            Email = "student@school.com",
            PasswordHash = studentPasswordHash,
            Role = UserRole.Student,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var student2 = new User
        {
            Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
            FullName = "Rahim Ahmed",
            Email = "rahim@school.com",
            PasswordHash = studentPasswordHash,
            Role = UserRole.Student,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        context.Users.AddRange(admin, teacher, student1, student2);

        // Seed Courses
        var csCourse = new Course
        {
            Id = Guid.Parse("aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Code = "CS101",
            Name = "Computer Science Fundamentals",
            Description = "Core computer science principles, algorithms, and software design patterns.",
            CreatedAt = DateTime.UtcNow
        };

        var mathCourse = new Course
        {
            Id = Guid.Parse("aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Code = "MATH201",
            Name = "Advanced Mathematics",
            Description = "Calculus, linear algebra, and discrete mathematics for engineers.",
            CreatedAt = DateTime.UtcNow
        };

        context.Courses.AddRange(csCourse, mathCourse);

        // Seed Subjects
        var dsSubject = new Subject
        {
            Id = Guid.Parse("bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Code = "CS101-DS",
            Name = "Data Structures & Algorithms",
            CourseId = csCourse.Id
        };

        var webSubject = new Subject
        {
            Id = Guid.Parse("bbbbbbb2-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Code = "CS101-WEB",
            Name = "Web Application Engineering",
            CourseId = csCourse.Id
        };

        var calcSubject = new Subject
        {
            Id = Guid.Parse("bbbbbbb3-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Code = "MATH201-CALC",
            Name = "Integral Calculus",
            CourseId = mathCourse.Id
        };

        context.Subjects.AddRange(dsSubject, webSubject, calcSubject);

        // Seed Teacher Assignments
        context.TeacherAssignments.AddRange(
            new TeacherAssignment { Id = Guid.NewGuid(), TeacherId = teacher.Id, SubjectId = dsSubject.Id },
            new TeacherAssignment { Id = Guid.NewGuid(), TeacherId = teacher.Id, SubjectId = webSubject.Id }
        );

        // Seed Student Enrollments
        context.StudentEnrollments.AddRange(
            new StudentEnrollment { Id = Guid.NewGuid(), StudentId = student1.Id, CourseId = csCourse.Id },
            new StudentEnrollment { Id = Guid.NewGuid(), StudentId = student1.Id, CourseId = mathCourse.Id },
            new StudentEnrollment { Id = Guid.NewGuid(), StudentId = student2.Id, CourseId = csCourse.Id }
        );

        // Seed Assignments
        var assignment1 = new Assignment
        {
            Id = Guid.Parse("ccccccc1-cccc-cccc-cccc-cccccccccccc"),
            Title = "Binary Search Tree Implementation & Benchmarks",
            Description = "Implement a generic self-balancing Binary Search Tree in C# with unit tests covering insertion, deletion, and traversal.",
            CourseId = csCourse.Id,
            SubjectId = dsSubject.Id,
            CreatedByTeacherId = teacher.Id,
            Deadline = DateTime.UtcNow.AddDays(7),
            MaxMarks = 100,
            Status = AssignmentStatus.Published,
            InstructionsOrUrl = "https://github.com/example/bst-starter-code",
            CreatedAt = DateTime.UtcNow
        };

        var assignment2 = new Assignment
        {
            Id = Guid.Parse("ccccccc2-cccc-cccc-cccc-cccccccccccc"),
            Title = "RESTful API Architecture & OpenApi Documentation",
            Description = "Design a scalable REST API using ASP.NET Core Web API with JWT authentication and Swagger documentation.",
            CourseId = csCourse.Id,
            SubjectId = webSubject.Id,
            CreatedByTeacherId = teacher.Id,
            Deadline = DateTime.UtcNow.AddDays(14),
            MaxMarks = 50,
            Status = AssignmentStatus.Published,
            InstructionsOrUrl = "https://swagger.io/docs/",
            CreatedAt = DateTime.UtcNow
        };

        var assignment3 = new Assignment
        {
            Id = Guid.Parse("ccccccc3-cccc-cccc-cccc-cccccccccccc"),
            Title = "Draft: Graph Algorithms & Dijkstra's Shortest Path",
            Description = "Upcoming assignment on weighted directional graphs and Dijkstra algorithm.",
            CourseId = csCourse.Id,
            SubjectId = dsSubject.Id,
            CreatedByTeacherId = teacher.Id,
            Deadline = DateTime.UtcNow.AddDays(20),
            MaxMarks = 100,
            Status = AssignmentStatus.Draft,
            InstructionsOrUrl = "",
            CreatedAt = DateTime.UtcNow
        };

        context.Assignments.AddRange(assignment1, assignment2, assignment3);

        // Seed Submissions
        var submission1 = new Submission
        {
            Id = Guid.Parse("ddddddd1-dddd-dddd-dddd-dddddddddddd"),
            AssignmentId = assignment1.Id,
            StudentId = student1.Id,
            ContentText = "Completed the generic Binary Search Tree with AVL tree rotation balance logic. Added unit tests for 10,000 node insertions.",
            AttachmentUrl = "https://github.com/student/bst-submission",
            Status = SubmissionStatus.Graded,
            MarksObtained = 95,
            Feedback = "Outstanding submission! Excellent code organization and comprehensive unit test suite.",
            GradedByTeacherId = teacher.Id,
            SubmittedAt = DateTime.UtcNow.AddDays(-2),
            GradedAt = DateTime.UtcNow.AddDays(-1)
        };

        context.Submissions.Add(submission1);

        await context.SaveChangesAsync();
    }
}
