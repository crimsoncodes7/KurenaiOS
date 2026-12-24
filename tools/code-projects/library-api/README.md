# Test the Lending Library's API

The project of D5B, *Testing the real thing*, from KurenaiOS (Code → Module D5).
The Lending Library of unit 10 has a web API now. It works, and it has no
tests. You write them, and Kurenai plants bugs to see if they notice.

- `src/Library` — the rules: loans, late fees, reminders, the night file, the
  most popular titles.
- `src/Library.Api` — the API: `Program.cs`, `LoanEndpoints.cs`, and `LibraryDb`
  on SQLite.
- `tests/Library.Tests` — YOUR tests of the rules. It starts with one example.
- `tests/Library.ApiTests` — YOUR tests of the whole app. It starts empty.
- `bench/Library.Bench` — YOUR benchmarks.
- `tests/Library.Acceptance` — Kurenai's test for milestone 5.

## What the API does

*Today* is the UTC date of the app's `TimeProvider`.

| Request | Answer |
|---|---|
| `GET /loans?member=aya` | what Aya has out now, the soonest due first. Nothing that was given back. |
| `GET /loans/1` | 200 and the loan, or 404 |
| `POST /loans` `{"member":"aya","title":"Dune","kind":"book"}` | 201, the loan, and its address in `Location`. 400 if the member or title is empty, or the kind is not `book` or `dvd`. 409 if the member has five loans out already. |
| `POST /loans/1/renew` | 200 and the loan with its new date; 404; 409 if it may not be renewed |
| `POST /loans/1/return` `{"damaged":false}` | 200 and the fee; 404; 409 if it was given back before |
| `POST /reminders` | sends the reminders; says how many |
| `GET /popular?count=10` | the titles lent most often, those given back too; ten if you give no `count` |
| `GET /night` | every loan that is out, as a night file |
| `POST /night` | saves the loans of a night file and says how many. A line that cannot be read: 400 with its number, and **nothing** is saved. |

## The rules

- **Lending:** a book for 21 days, a DVD for 7.
- **Renewing:** 14 days more, counted from the day it was due. At most twice.
  Never once it is overdue (after the day it is due) or given back.
- **Late fees:** a book has two days' grace and then costs 25p a day. A DVD
  costs £1 a day. The fee stops at £10. Damage adds £5, but only to a fee that
  is not nothing.
- **Reminders:** one message to each member with something overdue:
  `Overdue: Emma, Dune`, the soonest due first. If a message fails with an
  `IOException`, the others still go out, and it is not counted.
- **The night file:** a line a loan, `member;title;kind;due`, the date as
  `2026-03-31` on every computer. In a member or a title, `\\` stands for a
  backslash, `\;` for a semicolon, `\n` for a new line. What `Write` writes,
  `Read` reads back exactly: every space, every sign. `Read` also takes lines
  that end in `\r\n`, and skips empty ones. For a line it cannot read it throws
  a `FormatException` whose message starts with `Line 3`, counted as an editor
  counts, empty lines too.
- **Popular:** the most often lent first; equal ones in the order of their
  characters (`StringComparer.Ordinal`); never more than you ask for.

## Work on it

1. Open `LibraryApi.sln` in JetBrains Rider. To see the API run:
   `dotnet run --project src/Library.Api`.
2. Do the milestones in `BRIEF.md`, in order.
3. Validate: run the **Kurenai Validate** configuration in Rider's toolbar, or
   `dotnet run .kurenai/validate.cs` in a terminal. It builds and tests a copy
   of the project once for each of the 18 planted bugs, so give it a few
   minutes.
4. Import the newest file in `.kurenai/reports/` into KurenaiOS
   (Code → Test the Lending Library's API → Validation).

`Directory.Build.props`, `.config/dotnet-tools.json`,
`tests/Library.Tests/stryker-config.json`, `tests/Library.Acceptance/` and
`.kurenai/validate.cs` are protected: change them and the report counts as
practice only.
