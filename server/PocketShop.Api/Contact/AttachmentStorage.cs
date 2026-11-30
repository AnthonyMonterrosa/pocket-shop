namespace PocketShop.Api.Contact;

public static class AttachmentStorage
{
    public const long MaxFileBytes = 10_000_000;
    private const string Pdf = "application/pdf";
    private const string Png = "image/png";
    private const string Jpeg = "image/jpeg";
    private const string Webp = "image/webp";

    public static async Task<(bool IsValid, string? Error)> CheckSignatureAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length is <= 0 or > MaxFileBytes) return (false, "Attachment is empty or exceeds 10 MB.");
        var first = new byte[12];
        await using var input = file.OpenReadStream();
        var read = await input.ReadAsync(first, ct);
        bool valid = file.ContentType switch
        {
            Pdf => read >= 4 && first.AsSpan(0, 4).SequenceEqual("%PDF"u8),
            Png => read >= 8 && first.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }),
            Jpeg => read >= 3 && first.AsSpan(0, 3).SequenceEqual(new byte[] { 0xFF, 0xD8, 0xFF }),
            Webp => read >= 12 && first.AsSpan(0, 4).SequenceEqual("RIFF"u8) && first.AsSpan(8, 4).SequenceEqual("WEBP"u8),
            _ => false
        };
        return valid ? (true, null) : (false, "Only valid PDF, JPG, PNG or WebP files are supported.");
    }

    // Persist the validated attachment as PostgreSQL bytea, not an ephemeral container file.
    public static async Task<byte[]> ReadBytesAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length is <= 0 or > MaxFileBytes)
            throw new InvalidDataException("Attachment is outside the permitted size range.");
        await using var stream = new MemoryStream(capacity: checked((int)file.Length));
        await file.CopyToAsync(stream, ct);
        return stream.ToArray();
    }
}
