using Microsoft.EntityFrameworkCore;

namespace Library.Api;

public class LibraryDb(DbContextOptions<LibraryDb> options) : DbContext(options)
{
    public DbSet<Loan> Loans => Set<Loan>();
}
