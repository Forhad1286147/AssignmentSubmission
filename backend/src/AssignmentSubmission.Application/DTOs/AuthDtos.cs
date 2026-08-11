using AssignmentSubmission.Domain.Enums;

namespace AssignmentSubmission.Application.DTOs;

public record LoginRequest(string Email, string Password);

public record RegisterRequest(string FullName, string Email, string Password, UserRole Role);

public record AuthResponse(string Token, UserDto User);

public record UserDto(
    Guid Id,
    string FullName,
    string Email,
    UserRole Role,
    bool IsActive,
    DateTime CreatedAt
);
