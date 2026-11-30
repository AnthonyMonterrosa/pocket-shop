using System.Net.Mail;
using System.Text.RegularExpressions;

namespace PocketShop.Api.Contact;

public sealed record ContactInput(
    string Name,
    string PreferredContact,
    string Email,
    string Phone,
    string Message,
    string? ModelInterest
);

public static partial class ContactValidation
{
    [GeneratedRegex("^\\+?[0-9 .()\\-]{7,32}$", RegexOptions.CultureInvariant)]
    private static partial Regex PhonePattern();

    [GeneratedRegex("^[a-z0-9-]{1,80}$", RegexOptions.CultureInvariant)]
    private static partial Regex ModelSlugPattern();

    public static string? ErrorFor(ContactInput input)
    {
        if (input.Name.Length is < 1 or > 120) return "Enter a name of up to 120 characters.";
        if (input.Message.Length is < 1 or > 5000) return "Enter a message of up to 5,000 characters.";
        // Keep accepting "phone" for older deployed frontends and existing data.
        if (input.PreferredContact is not ("email" or "call" or "text" or "phone"))
            return "Choose email, call, or text.";

        // The selected channel must be supplied; the other channel may be omitted.
        // Validate either value if supplied so optional details can be stored safely.
        if (input.PreferredContact == "email" || input.Email.Length > 0)
        {
            if (input.Email.Length is < 3 or > 254 || !MailAddress.TryCreate(input.Email, out var address) ||
                (address is null || address.Address != input.Email) || !input.Email.Contains('.', StringComparison.Ordinal))
                return "Enter a valid email address.";
        }
        if (input.PreferredContact != "email" || input.Phone.Length > 0)
        {
            if (!PhonePattern().IsMatch(input.Phone) || input.Phone.Count(char.IsDigit) < 7)
                return "Enter a valid cell phone number.";
        }

        if (input.ModelInterest is { Length: > 0 } && !ModelSlugPattern().IsMatch(input.ModelInterest))
            return "The selected cooler model is invalid.";
        return null;
    }
}
