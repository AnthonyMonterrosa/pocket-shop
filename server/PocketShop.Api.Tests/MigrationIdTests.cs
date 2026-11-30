using PocketShop.Api.Data;
using Xunit;

namespace PocketShop.Api.Tests;

public sealed class MigrationIdTests
{
    [Theory]
    [InlineData("202610270001_InitialContacts", "InitialContacts")]
    [InlineData("20261106000100_PersistContactAttachments", "PersistContactAttachments")]
    public void RecognizesLegacyAndStandardIds(string id, string name)
    {
        var generator = new CompatibleMigrationsIdGenerator();
        Assert.True(generator.IsValidId(id));
        Assert.Equal(name, generator.GetName(id));
    }

    [Fact]
    public void GeneratesIncreasingStandardIds()
    {
        var generator = new CompatibleMigrationsIdGenerator();
        var first = generator.GenerateId("First");
        var second = generator.GenerateId("Second");
        Assert.True(generator.IsValidId(first));
        Assert.True(string.CompareOrdinal(first, second) < 0);
        Assert.False(generator.IsValidId("InitialContacts"));
    }
}
