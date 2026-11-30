using System.Globalization;
using Microsoft.EntityFrameworkCore.Migrations;

namespace PocketShop.Api.Data;

/// <summary>Preserves the original 12-digit migration IDs while generating standard 14-digit IDs.</summary>
public sealed class CompatibleMigrationsIdGenerator : IMigrationsIdGenerator
{
    private static readonly object Sync = new();
    private static DateTime lastTimestamp;

    public string GenerateId(string name)
    {
        lock (Sync)
        {
            var now = DateTime.UtcNow;
            now = new DateTime(now.Year, now.Month, now.Day, now.Hour, now.Minute, now.Second, DateTimeKind.Utc);
            if (now <= lastTimestamp) now = lastTimestamp.AddSeconds(1);
            lastTimestamp = now;
            return now.ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture) + "_" + name;
        }
    }

    public string GetName(string id) => id[(id.IndexOf('_') + 1)..];

    public bool IsValidId(string value)
    {
        var separator = value.IndexOf('_');
        return (separator == 12 || separator == 14) && separator < value.Length - 1
            && value.AsSpan(0, separator).IndexOfAnyExceptInRange('0', '9') < 0;
    }
}
