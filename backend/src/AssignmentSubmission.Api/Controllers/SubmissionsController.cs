using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentSubmission.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SubmissionsController : ControllerBase
{
    private readonly SubmissionService _submissionService;
    private readonly ICurrentUserService _currentUserService;

    public SubmissionsController(
        SubmissionService submissionService,
        ICurrentUserService currentUserService)
    {
        _submissionService = submissionService;
        _currentUserService = currentUserService;
    }

    [HttpGet("assignment/{assignmentId}")]
    [Authorize(Roles = "Teacher,Admin")]
    public async Task<ActionResult<List<SubmissionDto>>> GetSubmissionsByAssignment(Guid assignmentId)
    {
        var submissions = await _submissionService.GetSubmissionsByAssignmentAsync(assignmentId);
        return Ok(submissions);
    }

    [HttpGet("my-submissions")]
    [Authorize(Roles = "Student")]
    public async Task<ActionResult<List<SubmissionDto>>> GetMySubmissions()
    {
        var studentId = _currentUserService.UserId;
        if (!studentId.HasValue) return Unauthorized();

        var submissions = await _submissionService.GetSubmissionsByStudentAsync(studentId.Value);
        return Ok(submissions);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SubmissionDto>> GetSubmissionById(Guid id)
    {
        var submission = await _submissionService.GetSubmissionByIdAsync(id);
        if (submission == null) return NotFound();
        return Ok(submission);
    }

    [HttpPost]
    [Authorize(Roles = "Student")]
    public async Task<ActionResult<SubmissionDto>> Submit([FromBody] CreateSubmissionRequest request)
    {
        var studentId = _currentUserService.UserId;
        if (!studentId.HasValue) return Unauthorized();

        try
        {
            var submission = await _submissionService.CreateOrUpdateSubmissionAsync(request, studentId.Value);
            return Ok(submission);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id}/grade")]
    [Authorize(Roles = "Teacher")]
    public async Task<ActionResult<SubmissionDto>> Grade(Guid id, [FromBody] GradeSubmissionRequest request)
    {
        var teacherId = _currentUserService.UserId;
        if (!teacherId.HasValue) return Unauthorized();

        try
        {
            var submission = await _submissionService.GradeSubmissionAsync(id, request, teacherId.Value);
            return Ok(submission);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
