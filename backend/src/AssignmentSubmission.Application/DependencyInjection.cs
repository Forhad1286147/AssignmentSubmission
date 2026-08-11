using AssignmentSubmission.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace AssignmentSubmission.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddScoped<AuthService>();
        services.AddScoped<UserService>();
        services.AddScoped<CourseService>();
        services.AddScoped<AssignmentService>();
        services.AddScoped<SubmissionService>();
        services.AddScoped<DashboardService>();

        return services;
    }
}
