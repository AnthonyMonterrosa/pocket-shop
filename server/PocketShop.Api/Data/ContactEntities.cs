namespace PocketShop.Api.Data;

/// <summary>
/// The persisted enum values are foreign keys to the contact_statuses lookup table.
/// Never renumber an existing member; add a migration and new lookup row instead.
/// </summary>
public enum ContactStatusCode
{
    ReceivedUninvestigated = 1,
    UnderInvestigation = 2,
    Completed = 3,
    Rejected = 4,
    Invalid = 5,
    Duplicate = 6
}

public sealed class ContactStatus
{
    public ContactStatusCode Id { get; set; }
    public required string Code { get; set; }
    public required string DisplayName { get; set; }
}

/// <summary>Anchor; identifying/contact/message facts are stored in dependent relations.</summary>
public sealed class ContactInfo
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime SubmittedAtUtc { get; set; } = DateTime.UtcNow;
    public ContactStatusCode StatusId { get; set; } = ContactStatusCode.ReceivedUninvestigated;
    public ContactStatus? Status { get; set; }
    public string? AttachmentKey { get; set; }
    public ContactName Name { get; set; } = null!;
    public ContactMethod Method { get; set; } = null!;
    public ContactMessage Message { get; set; } = null!;
    public ContactAttachment? Attachment { get; set; }
}

public sealed class ContactName
{
    public Guid ContactInfoId { get; set; }
    public ContactInfo ContactInfo { get; set; } = null!;
    public required string DisplayName { get; set; }
}

public sealed class ContactMethod
{
    public Guid ContactInfoId { get; set; }
    public ContactInfo ContactInfo { get; set; } = null!;
    /// <summary>Preferred contact channel: email, call, text (or legacy phone).</summary>
    public required string Kind { get; set; }
    public required string Value { get; set; }
    /// <summary>Optional non-preferred contact detail: phone for email, email for call/text.</summary>
    public string? AlternateValue { get; set; }
}

public sealed class ContactMessage
{
    public Guid ContactInfoId { get; set; }
    public ContactInfo ContactInfo { get; set; } = null!;
    public required string Body { get; set; }
    public string? ModelInterest { get; set; }
}

/// <summary>Optional contact file stored transactionally with its inquiry (max 10 MB).</summary>
public sealed class ContactAttachment
{
    public Guid ContactInfoId { get; set; }
    public ContactInfo ContactInfo { get; set; } = null!;
    public required string ContentType { get; set; }
    public required byte[] Contents { get; set; }
}
