# Assignment & Submission Management System

A role-based school/college full-stack web application designed for managing academic courses, subjects, assignments, student submissions, and grading workflows.

Built as part of the **Assistant Software Engineer Recruitment Project** (OnnoRokom Projukti Limited).

---

## 🌟 Key Features & Role Capabilities

### 1. 🛡️ Admin Role
- **User Management**: Create, view, and toggle active/inactive status for Admin, Teacher, and Student accounts.
- **Academic Management**: Create Courses (e.g. `CS101`, `MATH201`) and Subjects (e.g. `Data Structures`, `Web Engineering`).
- **Assignment & Enrollment**: Assign Teachers to specific Subjects, and enroll Students into Courses.
- **System Metrics**: Real-time overview of users, active courses, assignments, and submissions.

### 2. 👨‍🏫 Teacher Role
- **Assignment Creator**: Create, edit, and delete assignments with title, description, deadline, maximum marks, and resource/starter links.
- **Draft & Publish Control**: Keep assignments as `Draft` during preparation or toggle to `Published` for enrolled students.
- **Submission Reviewer**: View all student submissions for any assignment.
- **Grading & Feedback**: Assign scores (with validation `Marks <= MaxMarks`), submit constructive text feedback, and request resubmissions.

### 3. 🎓 Student Role
- **Enrolled Coursework**: View all published assignments for courses they are enrolled in.
- **Deadline Tracking**: Real-time status indicators (Pending, Submitted, Graded, Overdue).
- **Solution Submission**: Submit written solution content and attach repository/drive links.
- **Grade & Feedback Viewer**: View marks obtained, maximum marks, percentage, and teacher comments.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | ASP.NET Core 8 Web API, C#, Clean Architecture |
| **Database & ORM** | Entity Framework Core 8, SQLite (Default zero-config), PostgreSQL support |
| **Authentication** | JWT (JSON Web Tokens), BCrypt Password Hashing, Role-Based Authorization |
| **API Docs & Testing** | Swagger / OpenAPI UI with JWT Bearer support, xUnit, Moq, InMemory EF |
| **Frontend SPA** | React 18, TypeScript, Vite, Glassmorphism CSS Design System, Lucide React Icons |

---

## 🔑 Demo Credentials

The application automatically seeds working demo accounts on initial startup:

| Role | Email Address | Password |
| :--- | :--- | :--- |
| 🛡️ **Admin** | `admin@school.com` | `Admin@123` |
| 👨‍🏫 **Teacher** | `teacher@school.com` | `Teacher@123` |
| 🎓 **Student** | `student@school.com` | `Student@123` |

> **Tip**: The login screen includes **Quick Demo Login buttons** to easily switch between roles with a single click.

---

## 🚀 Easy Local Setup Instructions

### Prerequisites
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js (v18+) & npm](https://nodejs.org/)

---

### Step 1: Run Backend API
```bash
cd backend
dotnet run --project src/AssignmentSubmission.Api
```
- The backend server will start at: `http://localhost:5000`
- Interactive Swagger API Documentation: `http://localhost:5000/swagger`
- The SQLite database (`student_portal.db`) is automatically created and seeded on initial run.

---

### Step 2: Run Frontend SPA
```bash
cd frontend
npm install
npm run dev
```
- The frontend dev server will launch at: `http://localhost:3000` (or `http://localhost:5173`)
- Open the browser URL to test the application.

---

### Step 3: Run Unit Tests
```bash
dotnet test backend/tests/AssignmentSubmission.Application.Tests/AssignmentSubmission.Application.Tests.csproj
```
Tests cover:
- Assignment creation business logic & max marks validation.
- Submission deadline rules & duplicate submission updating.
- Grading validations (`MarksObtained <= MaxMarks`, non-negative score checks).

---

## 🗄️ Database Setup & Scripts

- **SQLite (Default)**: Zero-configuration file database (`student_portal.db`) generated automatically by EF Core upon launch.
- **PostgreSQL**: Optional support via `appsettings.json` connection string.
- **Raw SQL Script**: Located at [`database/AssignmentSubmission_Seed.sql`](file:///d:/APIs/StudentPortal/database/AssignmentSubmission_Seed.sql) with complete DDL schema definitions and sample data insertion.

---

## 📐 Assumptions & Design Decisions

1. **Dual DB Capability**: EF Core is configured with SQLite by default to ensure evaluators can run `dotnet run` instantly without installing PostgreSQL, while full PostgreSQL support and raw SQL scripts are provided.
2. **Role Authorization**: Role claims (`Admin`, `Teacher`, `Student`) are embedded in the JWT token and validated via ASP.NET Core `[Authorize(Roles = "...")]` attributes.
3. **Resubmission Flow**: Students can update their submission before the deadline unless the teacher has already graded the submission.
4. **Draft vs Published**: Students only see assignments with `Published` status for courses they are enrolled in.
