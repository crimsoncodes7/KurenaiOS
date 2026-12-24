namespace DurationText
{
    /// <summary>Writes a length of time as people write it, such as 1h 25m, and reads it back.</summary>
    public static class Duration
    {
        /// <summary>Milestone 1: the text for a length of time.</summary>
        public static string Format(TimeSpan time)
        {
            throw new NotImplementedException("Milestone 1: Duration.Format");
        }

        /// <summary>Milestone 1: true if the text is a duration, and then time holds it.</summary>
        public static bool TryParse(string? text, out TimeSpan time)
        {
            throw new NotImplementedException("Milestone 1: Duration.TryParse");
        }

        /// <summary>Milestone 1: the length of time that a text stands for.</summary>
        public static TimeSpan Parse(string text)
        {
            throw new NotImplementedException("Milestone 1: Duration.Parse");
        }
    }
}
