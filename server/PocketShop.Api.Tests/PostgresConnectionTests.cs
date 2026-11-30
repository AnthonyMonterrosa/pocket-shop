using Microsoft.Extensions.Configuration;
using Npgsql;
using PocketShop.Api.Data;
using Xunit;

namespace PocketShop.Api.Tests;

public sealed class PostgresConnectionTests
{
    [Fact]
    public void Supports_Render_Url_And_Encoded_Credentials()
    {
        IConfiguration config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DATABASE_URL"] = "postgresql://shop%40user:pass%3Aword@db.example.com:5433/pocketshop?sslmode=require"
        }).Build();
        var cs = new NpgsqlConnectionStringBuilder(PostgresConnection.Resolve(config));
        Assert.Equal("shop@user", cs.Username);
        Assert.Equal("pass:word", cs.Password);
        Assert.Equal("db.example.com", cs.Host);
        Assert.Equal(5433, cs.Port);
        Assert.Equal("pocketshop", cs.Database);
        Assert.Equal(SslMode.Require, cs.SslMode);
    }

    [Fact]
    public void Explicit_Connection_String_Overrides_Database_Url()
    {
        IConfiguration config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:Contacts"] = "Host=localhost;Database=existing;Username=dev;Password=dev",
            ["DATABASE_URL"] = "postgresql://user:pass@remote/db"
        }).Build();
        var cs = new NpgsqlConnectionStringBuilder(PostgresConnection.Resolve(config));
        Assert.Equal("existing", cs.Database);
        Assert.Equal("localhost", cs.Host);
    }
}
