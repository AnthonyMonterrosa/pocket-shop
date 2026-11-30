using Microsoft.Extensions.Configuration;
using Npgsql;

namespace PocketShop.Api.Data;

public static class PostgresConnection
{
    public static string Resolve(IConfiguration configuration)
    {
        var explicitConnection = configuration.GetConnectionString("Contacts");
        if (!string.IsNullOrWhiteSpace(explicitConnection)) return explicitConnection;

        var url = configuration["DATABASE_URL"];
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) ||
            (uri.Scheme != "postgresql" && uri.Scheme != "postgres") ||
            uri.UserInfo.Length == 0 || string.IsNullOrWhiteSpace(uri.Host) ||
            uri.AbsolutePath.Trim('/').Length == 0)
            throw new InvalidOperationException("Set ConnectionStrings__Contacts or a valid DATABASE_URL.");

        var credentials = uri.UserInfo.Split(':', 2);
        if (credentials.Length != 2)
            throw new InvalidOperationException("DATABASE_URL is missing credentials.");

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort ? 5432 : uri.Port,
            Username = Uri.UnescapeDataString(credentials[0]),
            Password = Uri.UnescapeDataString(credentials[1]),
            Database = Uri.UnescapeDataString(uri.AbsolutePath.Trim('/'))
        };
        foreach (var part in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var pair = part.Split('=', 2);
            if (pair.Length == 2 && pair[0].Equals("sslmode", StringComparison.OrdinalIgnoreCase))
            {
                if (Uri.UnescapeDataString(pair[1]).Equals("require", StringComparison.OrdinalIgnoreCase))
                    builder.SslMode = SslMode.Require;
            }
        }
        return builder.ConnectionString;
    }
}
