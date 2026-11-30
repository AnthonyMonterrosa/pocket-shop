namespace PocketShop.Api.Contact;

/// <summary>
/// Persistent, PII-free technical journal to support truthful error acknowledgments.
/// Does not promise delivery of a contact submission when the database is unavailable.
/// </summary>
public static class IncidentJournal
{
    public static async Task<bool> TryRecordAsync(Exception error, string dataDirectory, ILogger logger)
    {
        try
        {
            var folder = Path.Combine(dataDirectory, "incidents");
            Directory.CreateDirectory(folder);
            var incidentId = Guid.NewGuid().ToString("N");
            var path = Path.Combine(folder, $"{DateTime.UtcNow:yyyyMMddHHmmss}-{incidentId}.txt");
            await File.WriteAllTextAsync(path, $"{DateTime.UtcNow:O} | {error.GetType().Name} | submission failure\n");
            return true;
        }
        catch (Exception ioError)
        {
            logger.LogError(ioError, "Unable to persist incident journal entry");
            return false;
        }
    }
}
