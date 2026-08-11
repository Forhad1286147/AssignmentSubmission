using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentSubmission.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CoursesController : ControllerBase
{
    private readonly CourseService _courseService;

    public CoursesController(CourseService courseService)
    {
        _courseService = courseService;
    }

    [HttpGet]
    public async Task<ActionResult<List<CourseDto>>> GetCourses()
    {
        var courses = await _courseService.GetAllCoursesAsync();
        return Ok(courses);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<CourseDto>> CreateCourse([FromBody] CreateCourseRequest request)
    {
        var course = await _courseService.CreateCourseAsync(request);
        return Ok(course);
    }

    [HttpPost("subjects")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<SubjectDto>> CreateSubject([FromBody] CreateSubjectRequest request)
    {
        try
        {
            var subject = await _courseService.CreateSubjectAsync(request);
            return Ok(subject);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("assign-teacher")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AssignTeacher([FromBody] AssignTeacherRequest request)
    {
        try
        {
            await _courseService.AssignTeacherToSubjectAsync(request);
            return Ok(new { message = "Teacher assigned to subject successfully." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("enroll-student")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> EnrollStudent([FromBody] EnrollStudentRequest request)
    {
        try
        {
            await _courseService.EnrollStudentToCourseAsync(request);
            return Ok(new { message = "Student enrolled in course successfully." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
