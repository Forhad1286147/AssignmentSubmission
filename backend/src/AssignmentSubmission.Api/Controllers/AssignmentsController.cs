using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentSubmission.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AssignmentsController : ControllerBase
{
    private readonly AssignmentService _assignmentService;
    private readonly ICurrentUserService _currentUserService;

    public AssignmentsController(
        AssignmentService assignmentService,
        ICurrentUserService currentUserService)
    {
        _assignmentService = assignmentService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<List<AssignmentDto>>> GetAssignments([FromQuery] Guid? courseId)
    {
        var role = _currentUserService.Role;
        var userId = _currentUserService.UserId;

        Guid? studentIdFilter = role == "Student" ? userId : null;
        Guid? teacherIdFilter = role == "Teacher" ? userId : null;

        var assignments = await _assignmentService.GetAssignmentsAsync(studentIdFilter, teacherIdFilter, courseId);
        return Ok(assignments);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AssignmentDto>> GetAssignmentById(Guid id)
    {
        var assignment = await _assignmentService.GetAssignmentByIdAsync(id);
        if (assignment == null) return NotFound();
        return Ok(assignment);
    }

    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<ActionResult<AssignmentDto>> CreateAssignment([FromBody] CreateAssignmentRequest request)
    {
        var teacherId = _currentUserService.UserId;
        if (!teacherId.HasValue) return Unauthorized();

        try
        {
            var assignment = await _assignmentService.CreateAssignmentAsync(request, teacherId.Value);
            return Ok(assignment);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Teacher")]
    public async Task<ActionResult<AssignmentDto>> UpdateAssignment(Guid id, [FromBody] UpdateAssignmentRequest request)
    {
        var teacherId = _currentUserService.UserId;
        if (!teacherId.HasValue) return Unauthorized();

        try
        {
            var assignment = await _assignmentService.UpdateAssignmentAsync(id, request, teacherId.Value);
            return Ok(assignment);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> DeleteAssignment(Guid id)
    {
        var teacherId = _currentUserService.UserId;
        if (!teacherId.HasValue) return Unauthorized();

        try
        {
            var deleted = await _assignmentService.DeleteAssignmentAsync(id, teacherId.Value);
            if (!deleted) return NotFound();
            return Ok(new { message = "Assignment deleted successfully." });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
