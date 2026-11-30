using System.Net;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using PocketShop.Api.Contact;
using PocketShop.Api.Data;

var builder = WebApplication.CreateBuilder(args);
var dataDirectory = builder.Configuration["DATA_PATH"] ?? "/data";
Directory.CreateDirectory(dataDirectory);

var connection = PostgresConnection.Resolve(builder.Configuration);
var trustCaddyClientIp = builder.Configuration.GetValue<bool>("TRUST_CADDY_CLIENT_IP");
var journalEnabled = builder.Configuration.GetValue("INCIDENT_JOURNAL_ENABLED", true);
var contactPermitLimit = Math.Clamp(builder.Configuration.GetValue("CONTACT_RATE_LIMIT_PER_MINUTE", 4), 1, 600);
builder.Services.AddDbContext<ContactsDbContext>(options => options.UseNpgsql(connection).ReplaceService<IMigrationsIdGenerator, CompatibleMigrationsIdGenerator>());
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 10_500_000;
    options.MemoryBufferThreshold = 64 * 1024;
});
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 11_000_000);

// Compose may trust X-Client-IP only behind its private Caddy reverse proxy.
// Render is a public web service: never trust arbitrary client-supplied IP headers.
// Its proxy can group multiple clients, so configure a larger fallback partition limit.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("contact", context => RateLimitPartition.GetFixedWindowLimiter(
        GetRateLimitClientIp(context, trustCaddyClientIp), _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = contactPermitLimit,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0,
            AutoReplenishment = true
        }));
    options.OnRejected = async (context, token) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        context.HttpContext.Response.Headers["Retry-After"] = "60";
        await context.HttpContext.Response.WriteAsJsonAsync(new { error = "Too many submissions. Please try again in one minute." }, token);
    };
});

// Render static sites are a different public origin from Render Docker web services.
// Only named storefront origins may invoke the public API from a browser.
var allowedOrigins = (builder.Configuration["ALLOWED_ORIGINS"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
if (allowedOrigins.Length > 0)
{
    foreach (var origin in allowedOrigins)
    {
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var u) ||
            (u.Scheme != "https" && u.Scheme != "http") || u.AbsolutePath != "/")
            throw new InvalidOperationException("ALLOWED_ORIGINS must contain comma-separated origins without paths.");
    }
    builder.Services.AddCors(options => options.AddPolicy("Storefront", policy =>
        policy.WithOrigins(allowedOrigins).WithMethods("POST", "GET").AllowAnyHeader()));
}

var app = builder.Build();
if (allowedOrigins.Length > 0) app.UseCors("Storefront");
app.UseRateLimiter();

// On Render, migrate once in preDeployCommand. Compose defaults to startup migrations.
var migrateOnly = args.Contains("--migrate-only", StringComparer.Ordinal);
if (migrateOnly || builder.Configuration.GetValue("RUN_MIGRATIONS_ON_START", true))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ContactsDbContext>();
    await db.Database.MigrateAsync();
}
if (migrateOnly) return;

app.MapGet("/api/health", async (ContactsDbContext db, CancellationToken ct) =>
    await db.Database.CanConnectAsync(ct)
        ? Results.Ok(new { status = "healthy" })
        : Results.StatusCode(StatusCodes.Status503ServiceUnavailable));

app.MapPost("/api/contact", async (HttpRequest request, ContactsDbContext db, ILogger<Program> logger, CancellationToken ct) =>
{
    if (!request.HasFormContentType || request.ContentLength is > 11_000_000)
        return Results.BadRequest(new { error = "Expected a form submission within the size limit." });

    IFormCollection form;
    try { form = await request.ReadFormAsync(ct); }
    catch (InvalidDataException) { return Results.BadRequest(new { error = "Invalid or oversized form data." }); }

    var input = new ContactInput(
        form["name"].ToString().Trim(),
        form["preferredContact"].ToString().Trim(),
        form["email"].ToString().Trim(),
        form["phone"].ToString().Trim(),
        form["message"].ToString().Trim(),
        form["modelInterest"].ToString().Trim());
    var validationError = ContactValidation.ErrorFor(input);
    if (validationError is not null) return Results.BadRequest(new { error = validationError });

    if (form.Files.Count > 1 || form.Files.Any(file => file.Name != "attachment"))
        return Results.BadRequest(new { error = "Only one attachment is supported." });
    var file = form.Files.GetFile("attachment");
    if (file is not null)
    {
        var check = await AttachmentStorage.CheckSignatureAsync(file, ct);
        if (!check.IsValid) return Results.BadRequest(new { error = check.Error });
    }

    try
    {
        var contact = new ContactInfo
        {
            Name = new ContactName { DisplayName = input.Name },
            Method = new ContactMethod
            {
                Kind = input.PreferredContact,
                Value = input.PreferredContact == "email" ? input.Email : input.Phone,
                AlternateValue = input.PreferredContact == "email"
                    ? (input.Phone.Length == 0 ? null : input.Phone)
                    : (input.Email.Length == 0 ? null : input.Email)
            },
            Message = new ContactMessage { Body = input.Message, ModelInterest = input.ModelInterest },
            Attachment = file is null ? null : new ContactAttachment
            {
                ContentType = file.ContentType,
                Contents = await AttachmentStorage.ReadBytesAsync(file, ct)
            }
        };
        db.ContactInfos.Add(contact);
        await db.SaveChangesAsync(ct);
        return Results.Json(new { received = true, reference = contact.Id }, statusCode: StatusCodes.Status201Created);
    }
    catch (OperationCanceledException) when (ct.IsCancellationRequested)
    {
        throw;
    }
    catch (Exception error)
    {
        logger.LogError(error, "Unable to persist Pocket Shop contact inquiry");
        var recorded = journalEnabled && await IncidentJournal.TryRecordAsync(error, dataDirectory, logger);
        return Results.Json(new { error = "Submission failed.", incidentRecorded = recorded }, statusCode: 500);
    }
}).RequireRateLimiting("contact");

app.Run();

static string GetRateLimitClientIp(HttpContext context, bool trustCaddyClientIp)
{
    // Never trust a caller-supplied X-Client-IP on Render's public web service.
    // The flag is enabled ONLY for local Compose's private API behind Caddy.
    if (trustCaddyClientIp)
    {
        var fromProxy = context.Request.Headers["X-Client-IP"].ToString();
        if (IPAddress.TryParse(fromProxy, out var trusted)) return trusted.ToString();
    }
    return context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
}

// Allows future ASP.NET integration tests to reference the minimal API entrypoint.
public partial class Program { }
