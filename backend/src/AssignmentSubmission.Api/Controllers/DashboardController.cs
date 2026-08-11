using AssignmentSubmission.Application.Common.Interfaces;
using AssignmentSubmission.Application.DTOs;
using AssignmentSubmission.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentSubmission.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly DashboardService _dashboardService;
    private readonly ICurrentUserService _currentUserService;

    public DashboardController(
        DashboardService dashboardService,
        ICurrentUserService currentUserService)
    {
        _dashboardService = dashboardService;
        _currentUserService = currentUserService;
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<AdminDashboardDto>> GetAdminDashboard()
    {
        var stats = await _dashboardService.GetAdminStatsAsync();
        return Ok(stats);
    }

    [HttpGet("teacher")]
    [Authorize(Roles = "Teacher")]
    public async Task<ActionResult<TeacherDashboardDto>> GetTeacherDashboard()
    {
        var teacherId = _currentUserService.UserId;
        if (!teacherId.HasValue) return Unauthorized();

        var stats = await _dashboardService.GetTeacherStatsAsync(teacherId.Value);
        return Ok(stats);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<ActionResult<StudentDashboardDto>> GetStudentDashboard()
    {
        var studentId = _currentUserService.UserId;
        if (!studentId.HasValue) return Unauthorized();

        var stats = await _dashboardService.GetStudentStatsAsync(studentId.Value);
        return Ok(stats);
    }
}
