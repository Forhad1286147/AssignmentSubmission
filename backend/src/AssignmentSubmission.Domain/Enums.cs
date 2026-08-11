namespace AssignmentSubmission.Domain.Enums;

public enum UserRole
{
    Admin = 1,
    Teacher = 2,
    Student = 3
}

public enum AssignmentStatus
{
    Draft = 1,
    Published = 2,
    Archived = 3
}

public enum SubmissionStatus
{
    Submitted = 1,
    UnderReview = 2,
    Graded = 3,
    ResubmissionRequested = 4
}
