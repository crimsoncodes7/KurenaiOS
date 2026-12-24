namespace DurationText
{
    /// <summary>Works on a list of durations. Finished: it does what it should, in a style of its own.</summary>
    public static class Durations
    {
        /// <summary>All of them added up. Zero for an empty list.</summary>
        public static TimeSpan Total(List<TimeSpan> times)
        {
            TimeSpan total = TimeSpan.Zero;
            foreach (TimeSpan time in times) total += time;
            return total;
        }

        /// <summary>The longest of them.</summary>
        /// <exception cref="ArgumentException">The list is empty.</exception>
        public static TimeSpan Longest( List<TimeSpan> times )
        {
            if (times.Count() == 0) throw new ArgumentException("There is no longest of no durations.", "times");
            TimeSpan longest = times[0];
            foreach (TimeSpan time in times)
                if (time > longest) longest = time;
            return longest;
        }

        /// <summary>Whole minutes for a table, such as 85 min. A part of a minute is cut off.</summary>
        public static string InMinutes(TimeSpan time)
        {
            long minutes = (long)time.TotalMinutes;
            return minutes.ToString() + " min";
        }
    }
}
