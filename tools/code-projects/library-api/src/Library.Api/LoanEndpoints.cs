using System.Text;
using Microsoft.EntityFrameworkCore;

namespace Library.Api;

public record LoanIn(string? Member, string? Title, string? Kind);
public record ReturnIn(bool Damaged);
public record LoanOut(int Id, string Member, string Title, string Kind, DateOnly Due, int Renewals, DateOnly? Returned);
public record FeeOut(decimal Fee);
public record SentOut(int Sent);
public record SavedOut(int Saved);

public static class LoanEndpoints
{
    public const int MostLoans = 5;

    public static void MapLoans(this WebApplication app)
    {
        app.MapGet("/loans", async (string member, LibraryDb db, CancellationToken stop) =>
        {
            List<Loan> loans = await db.Loans
                .Where(l => l.Member == member && l.Returned == null)
                .OrderBy(l => l.Due).ThenBy(l => l.Id)
                .ToListAsync(stop);
            return loans.Select(Out);
        });

        app.MapGet("/loans/{id:int}", async (int id, LibraryDb db, CancellationToken stop) =>
            await db.Loans.FindAsync([id], stop) is { } loan ? Results.Ok(Out(loan)) : Results.NotFound());

        app.MapPost("/loans", async (LoanIn input, LibraryDb db, TimeProvider clock, CancellationToken stop) =>
        {
            var errors = new Dictionary<string, string[]>();
            if (string.IsNullOrWhiteSpace(input.Member)) errors["member"] = ["Who is borrowing it?"];
            if (string.IsNullOrWhiteSpace(input.Title)) errors["title"] = ["Which title?"];
            if (input.Kind is not ("book" or "dvd")) errors["kind"] = ["A kind is book or dvd."];
            if (errors.Count > 0) return Results.ValidationProblem(errors);

            int now = await db.Loans.CountAsync(l => l.Member == input.Member && l.Returned == null, stop);
            if (now >= MostLoans) return Refused($"{MostLoans} loans at a time is the limit.");

            var loan = Loan.Lend(input.Member!, input.Title!, input.Kind!, Today(clock));
            db.Loans.Add(loan);
            await db.SaveChangesAsync(stop);
            return Results.Created($"/loans/{loan.Id}", Out(loan));
        });

        app.MapPost("/loans/{id:int}/renew", async (int id, LibraryDb db, TimeProvider clock, CancellationToken stop) =>
        {
            if (await db.Loans.FindAsync([id], stop) is not { } loan) return Results.NotFound();
            try { loan.Renew(Today(clock)); }
            catch (InvalidOperationException e) { return Refused(e.Message); }
            await db.SaveChangesAsync(stop);                      // the new date
            return Results.Ok(Out(loan));
        });

        app.MapPost("/loans/{id:int}/return", async (int id, ReturnIn input, LibraryDb db, TimeProvider clock, CancellationToken stop) =>
        {
            if (await db.Loans.FindAsync([id], stop) is not { } loan) return Results.NotFound();
            decimal fee;
            try { fee = loan.GiveBack(Today(clock), input.Damaged); }
            catch (InvalidOperationException e) { return Refused(e.Message); }
            await db.SaveChangesAsync(stop);                      // the day it came back
            return Results.Ok(new FeeOut(fee));
        });

        app.MapPost("/reminders", async (Reminders reminders, LibraryDb db, TimeProvider clock, CancellationToken stop) =>
            new SentOut(reminders.SendOverdue(await db.Loans.ToListAsync(stop), Today(clock))));

        app.MapGet("/popular", async (int? count, LibraryDb db, CancellationToken stop) =>
            Popular.Top(await db.Loans.Select(l => l.Title).ToListAsync(stop), count ?? 10));

        app.MapGet("/night", async (LibraryDb db, CancellationToken stop) =>
        {
            List<Loan> loans = await db.Loans.Where(l => l.Returned == null).OrderBy(l => l.Id).ToListAsync(stop);
            return Results.Text(NightFile.Write(loans.Select(l => new NightLoan(l.Member, l.Title, l.Kind, l.Due))));
        });

        app.MapPost("/night", async (HttpRequest request, LibraryDb db, CancellationToken stop) =>
        {
            using var body = new StreamReader(request.Body, Encoding.UTF8);
            List<NightLoan> loans;
            try { loans = NightFile.Read(await body.ReadToEndAsync(stop)); }
            catch (FormatException e) { return Results.Problem(e.Message, statusCode: StatusCodes.Status400BadRequest); }
            db.Loans.AddRange(loans.Select(l => new Loan { Member = l.Member, Title = l.Title, Kind = l.Kind, Due = l.Due }));
            await db.SaveChangesAsync(stop);
            return Results.Ok(new SavedOut(loans.Count));
        });
    }

    private static DateOnly Today(TimeProvider clock) => DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime);
    private static IResult Refused(string why) => Results.Problem(why, statusCode: StatusCodes.Status409Conflict);
    private static LoanOut Out(Loan l) => new(l.Id, l.Member, l.Title, l.Kind, l.Due, l.Renewals, l.Returned);
}
