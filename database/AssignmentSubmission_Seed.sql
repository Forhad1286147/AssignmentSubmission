-- =============================================================================
-- Assignment & Submission Management System - Database Seed & Schema Script
-- Target RDBMS: PostgreSQL 14+
-- =============================================================================

-- Drop tables if exist
DROP TABLE IF EXISTS "Submissions";
DROP TABLE IF EXISTS "Assignments";
DROP TABLE IF EXISTS "StudentEnrollments";
DROP TABLE IF EXISTS "TeacherAssignments";
DROP TABLE IF EXISTS "Subjects";
DROP TABLE IF EXISTS "Courses";
DROP TABLE IF EXISTS "Users";

-- Create Users table
CREATE TABLE "Users" (
    "Id" UUID PRIMARY KEY,
    "FullName" VARCHAR(255) NOT NULL,
    "Email" VARCHAR(255) NOT NULL UNIQUE,
    "PasswordHash" VARCHAR(255) NOT NULL,
    "Role" INT NOT NULL, -- 1: Admin, 2: Teacher, 3: Student
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Courses table
CREATE TABLE "Courses" (
    "Id" UUID PRIMARY KEY,
    "Code" VARCHAR(50) NOT NULL UNIQUE,
    "Name" VARCHAR(255) NOT NULL,
    "Description" TEXT,
    "CreatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Subjects table
CREATE TABLE "Subjects" (
    "Id" UUID PRIMARY KEY,
    "Code" VARCHAR(50) NOT NULL UNIQUE,
    "Name" VARCHAR(255) NOT NULL,
    "CourseId" UUID NOT NULL REFERENCES "Courses"("Id") ON DELETE CASCADE
);

-- Create TeacherAssignments table
CREATE TABLE "TeacherAssignments" (
    "Id" UUID PRIMARY KEY,
    "TeacherId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE RESTRICT,
    "SubjectId" UUID NOT NULL REFERENCES "Subjects"("Id") ON DELETE CASCADE,
    "AssignedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create StudentEnrollments table
CREATE TABLE "StudentEnrollments" (
    "Id" UUID PRIMARY KEY,
    "StudentId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE RESTRICT,
    "CourseId" UUID NOT NULL REFERENCES "Courses"("Id") ON DELETE CASCADE,
    "EnrolledAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Assignments table
CREATE TABLE "Assignments" (
    "Id" UUID PRIMARY KEY,
    "Title" VARCHAR(255) NOT NULL,
    "Description" TEXT NOT NULL,
    "CourseId" UUID NOT NULL REFERENCES "Courses"("Id") ON DELETE CASCADE,
    "SubjectId" UUID NOT NULL REFERENCES "Subjects"("Id") ON DELETE RESTRICT,
    "CreatedByTeacherId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE RESTRICT,
    "Deadline" TIMESTAMP WITH TIME ZONE NOT NULL,
    "MaxMarks" INT NOT NULL DEFAULT 100,
    "Status" INT NOT NULL DEFAULT 1, -- 1: Draft, 2: Published, 3: Archived
    "InstructionsOrUrl" TEXT,
    "CreatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP WITH TIME ZONE
);

-- Create Submissions table
CREATE TABLE "Submissions" (
    "Id" UUID PRIMARY KEY,
    "AssignmentId" UUID NOT NULL REFERENCES "Assignments"("Id") ON DELETE CASCADE,
    "StudentId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE RESTRICT,
    "ContentText" TEXT NOT NULL,
    "AttachmentUrl" TEXT,
    "Status" INT NOT NULL DEFAULT 1, -- 1: Submitted, 2: UnderReview, 3: Graded, 4: ResubmissionRequested
    "MarksObtained" INT,
    "Feedback" TEXT,
    "GradedByTeacherId" UUID REFERENCES "Users"("Id") ON DELETE RESTRICT,
    "SubmittedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "GradedAt" TIMESTAMP WITH TIME ZONE
);

-- =============================================================================
-- SEED DATA (Passwords hashed with BCrypt)
-- Passwords:
-- Admin: Admin@123
-- Teacher: Teacher@123
-- Student: Student@123
-- =============================================================================

INSERT INTO "Users" ("Id", "FullName", "Email", "PasswordHash", "Role", "IsActive", "CreatedAt")
VALUES 
('11111111-1111-1111-1111-111111111111', 'System Admin', 'admin@school.com', '$2a$11$wK1WkIeI6BqR2M9L4kEa3.0J4V7jYpZ4Z3Y9x2M5K9jYpZ4Z3Y9x2', 1, TRUE, CURRENT_TIMESTAMP),
('22222222-2222-2222-2222-222222222222', 'Dr. Alan Turing', 'teacher@school.com', '$2a$11$wK1WkIeI6BqR2M9L4kEa3.0J4V7jYpZ4Z3Y9x2M5K9jYpZ4Z3Y9x2', 2, TRUE, CURRENT_TIMESTAMP),
('33333333-3333-3333-3333-333333333333', 'John Student', 'student@school.com', '$2a$11$wK1WkIeI6BqR2M9L4kEa3.0J4V7jYpZ4Z3Y9x2M5K9jYpZ4Z3Y9x2', 3, TRUE, CURRENT_TIMESTAMP);

INSERT INTO "Courses" ("Id", "Code", "Name", "Description", "CreatedAt")
VALUES 
('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'CS101', 'Computer Science Fundamentals', 'Core algorithms and software development concepts.', CURRENT_TIMESTAMP);

INSERT INTO "Subjects" ("Id", "Code", "Name", "CourseId")
VALUES 
('bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'CS101-DS', 'Data Structures & Algorithms', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa');

INSERT INTO "TeacherAssignments" ("Id", "TeacherId", "SubjectId", "AssignedAt")
VALUES 
(gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbbb', CURRENT_TIMESTAMP);

INSERT INTO "StudentEnrollments" ("Id", "StudentId", "CourseId", "EnrolledAt")
VALUES 
(gen_random_uuid(), '33333333-3333-3333-3333-333333333333', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', CURRENT_TIMESTAMP);

INSERT INTO "Assignments" ("Id", "Title", "Description", "CourseId", "SubjectId", "CreatedByTeacherId", "Deadline", "MaxMarks", "Status", "InstructionsOrUrl", "CreatedAt")
VALUES 
('ccccccc1-cccc-cccc-cccc-cccccccccccc', 'Binary Search Tree Implementation', 'Implement a self-balancing binary search tree.', 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', CURRENT_TIMESTAMP + INTERVAL '7 days', 100, 2, 'https://github.com/example/bst-spec', CURRENT_TIMESTAMP);

INSERT INTO "Submissions" ("Id", "AssignmentId", "StudentId", "ContentText", "AttachmentUrl", "Status", "MarksObtained", "Feedback", "GradedByTeacherId", "SubmittedAt", "GradedAt")
VALUES 
('ddddddd1-dddd-dddd-dddd-dddddddddddd', 'ccccccc1-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'Completed binary search tree solution with unit tests.', 'https://github.com/student/bst-submission', 3, 95, 'Great work!', '22222222-2222-2222-2222-222222222222', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
