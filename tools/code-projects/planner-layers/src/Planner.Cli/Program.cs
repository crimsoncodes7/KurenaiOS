using System.Text.Json;

// The Revision Planner, and every part of it: the commands, the rule, the
// file, the date and the messages. It works. The tests in
// tests/Planner.Acceptance say so, and they must still say so when you have
// taken it apart. BRIEF.md has the milestones.

string file = Path.Combine("planner-data", "topics.json");

string? line;
while ((line = Console.ReadLine()) is not null)
{
    string[] words = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (words.Length == 0) continue;
    try
    {
        switch (words[0].ToLowerInvariant())
        {
            case "help":
                Console.WriteLine("Commands: clear, add <subject> <name>, rate <id> <1-5>, next <n>, list, help, quit");
                break;

            case "quit":
                Console.WriteLine("Bye.");
                return;

            case "clear":
                await SaveAsync([]);
                Console.WriteLine("Cleared.");
                break;

            case "add":
            {
                if (words.Length < 2) throw new ArgumentException("Try: add <subject> <name>");
                string subject = words[1].ToLowerInvariant(), name = string.Join(' ', words.Skip(2));
                if (name == "") throw new ArgumentException("Give the topic a name.");
                List<Topic> topics = await LoadAsync();
                if (topics.Any(t => t.Subject == subject && t.Name.Equals(name, StringComparison.OrdinalIgnoreCase)))
                    throw new InvalidOperationException($"{subject} already has {name}.");
                var topic = new Topic(topics.Count == 0 ? 1 : topics.Max(t => t.Id) + 1, subject, name);
                topics.Add(topic);
                await SaveAsync(topics);
                Console.WriteLine($"Added #{topic.Id} {topic.Subject}: {topic.Name}");
                break;
            }

            case "rate":
            {
                if (words.Length != 3 || !int.TryParse(words[1], out int id) || !int.TryParse(words[2], out int confidence))
                    throw new ArgumentException("Try: rate <id> <1-5>");
                if (confidence is < 1 or > 5) throw new ArgumentException("Confidence is 1 to 5.");
                List<Topic> topics = await LoadAsync();
                int at = topics.FindIndex(t => t.Id == id);
                if (at < 0) throw new KeyNotFoundException($"There is no topic {id}.");
                topics[at] = topics[at] with { Confidence = confidence, LastStudied = DateOnly.FromDateTime(DateTime.Today) };
                await SaveAsync(topics);
                Console.WriteLine($"Rated #{id}: {confidence}");
                break;
            }

            case "next":
            {
                if (words.Length != 2 || !int.TryParse(words[1], out int count)) throw new ArgumentException("Try: next <n>");
                if (count < 1) throw new ArgumentException("Ask for at least one topic.");
                var today = DateOnly.FromDateTime(DateTime.Today);
                var queue = new PriorityQueue<Topic, (int Score, string Name)>(
                    Comparer<(int Score, string Name)>.Create((a, b) =>
                        a.Score != b.Score ? a.Score.CompareTo(b.Score) : string.CompareOrdinal(a.Name, b.Name)));
                foreach (Topic t in await LoadAsync())
                {
                    // the rule: weak topics first, then the ones left longest
                    int days = t.LastStudied is DateOnly last ? today.DayNumber - last.DayNumber : 30;
                    if (days > 30) days = 30;
                    queue.Enqueue(t, (t.Confidence * 100 - days, t.Name));
                }
                if (queue.Count == 0) Console.WriteLine("Nothing to study.");
                for (int place = 1; place <= count && queue.TryDequeue(out Topic? t, out _); place++)
                    Console.WriteLine($"{place}. #{t.Id} {t.Subject}: {t.Name} (confidence {t.Confidence})");
                break;
            }

            case "list":
            {
                List<Topic> topics = await LoadAsync();
                if (topics.Count == 0) Console.WriteLine("No topics yet.");
                foreach (Topic t in topics.OrderBy(t => t.Id))
                    Console.WriteLine($"#{t.Id} {t.Subject}: {t.Name} (confidence {t.Confidence})");
                break;
            }

            default:
                Console.WriteLine($"Unknown command: {words[0]}");
                break;
        }
    }
    catch (Exception e)
    {
        Console.WriteLine("Error: " + e.Message);
    }
}

async Task<List<Topic>> LoadAsync()
{
    if (!File.Exists(file)) return [];
    try
    {
        await using FileStream stream = File.OpenRead(file);
        return await JsonSerializer.DeserializeAsync<List<Topic>>(stream) ?? [];
    }
    catch (JsonException)
    {
        throw new InvalidDataException("The topics file is not valid JSON.");
    }
}

async Task SaveAsync(List<Topic> topics)
{
    Directory.CreateDirectory(Path.GetDirectoryName(file)!);
    await using FileStream stream = File.Create(file);
    await JsonSerializer.SerializeAsync(stream, topics);
}

record Topic(int Id, string Subject, string Name, int Confidence = 1, DateOnly? LastStudied = null);
