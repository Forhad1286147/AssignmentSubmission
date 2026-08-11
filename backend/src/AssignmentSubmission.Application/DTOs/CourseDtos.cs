namespace AssignmentSubmission.Application.DTOs;

public record CourseDto(
    Guid Id,
    string Code,
    string Name,
    string Description,
    DateTime CreatedAt,
    List<SubjectDto> Subjects,
    int EnrolledStudentsCount
);

public record CreateCourseRequest(string Code, string Name, string Description);

public record SubjectDto(
    Guid Id,
    string Code,
    string Name,
    Guid CourseId,
    string? CourseName,
    List<UserDto> AssignedTeachers
);

public record CreateSubjectRequest(string Code, string Name, Guid CourseId);

public record AssignTeacherRequest(Guid TeacherId, Guid SubjectId);

public record EnrollStudentRequest(Guid StudentId, Guid CourseId);
