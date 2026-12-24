using Library;
using Library.Api;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<INotifier, ConsoleNotifier>();
builder.Services.AddScoped<Reminders>();
builder.Services.AddDbContext<LibraryDb>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Library") ?? "Data Source=library.db"));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<LibraryDb>().Database.EnsureCreated();

app.MapLoans();
app.Run();
