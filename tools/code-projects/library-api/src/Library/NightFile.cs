using System.Globalization;
using System.Text;

namespace Library;

/// <summary>One loan as the branches send it to each other.</summary>
public record NightLoan(string Member, string Title, string Kind, DateOnly Due);

/// <summary>The text file that the branches exchange every night: a line a loan, four fields with ; between them.</summary>
public static class NightFile
{
    public static string Write(IEnumerable<NightLoan> loans)
    {
        var file = new StringBuilder();
        foreach (NightLoan loan in loans)
        {
            string due = loan.Due.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            file.Append($"{Escape(loan.Member)};{Escape(loan.Title)};{loan.Kind};{due}\n");
        }
        return file.ToString();
    }

    /// <exception cref="FormatException">A line cannot be read; the message starts with its number.</exception>
    public static List<NightLoan> Read(string text)
    {
        var loans = new List<NightLoan>();
        string[] lines = text.Split('\n');
        for (int i = 0; i < lines.Length; i++)
        {
            string line = lines[i].TrimEnd('\r');                 // a file made on Windows ends its lines with \r\n
            if (line.Length == 0) continue;
            loans.Add(ReadLine(line) ?? throw new FormatException($"Line {i + 1} is not a loan: {line}"));
        }
        return loans;
    }

    private static NightLoan? ReadLine(string line)
    {
        if (Fields(line) is not [string member, string title, string kind, string date]) return null;
        if (kind is not ("book" or "dvd")) return null;
        return DateOnly.TryParseExact(date, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateOnly due)
            ? new NightLoan(member, title, kind, due)
            : null;
    }

    // inside a field: \\ for a backslash, \; for a semicolon, \n for a new line
    private static string Escape(string text) =>
        text.Replace("\\", "\\\\").Replace(";", "\\;").Replace("\n", "\\n");

    private static List<string> Fields(string line)
    {
        var fields = new List<string>();
        var field = new StringBuilder();
        for (int i = 0; i < line.Length; i++)
        {
            if (line[i] == ';')
            {
                fields.Add(field.ToString());
                field.Clear();
            }
            else if (line[i] == '\\' && i + 1 < line.Length)
            {
                i++;
                field.Append(line[i] == 'n' ? '\n' : line[i]);
            }
            else field.Append(line[i]);
        }
        fields.Add(field.ToString());
        return fields;
    }
}
