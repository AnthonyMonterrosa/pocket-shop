using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PocketShop.Api.Data;

#nullable disable

namespace PocketShop.Api.Migrations;

/// <summary>Support distinct call/text preferences and optional alternate contact details.</summary>
[DbContext(typeof(ContactsDbContext))]
[Migration("202611090001_ContactPreferenceChannels")]
public partial class ContactPreferenceChannels : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "alternate_value",
            table: "contact_methods",
            type: "character varying(254)",
            maxLength: 254,
            nullable: true);
        migrationBuilder.DropCheckConstraint(
            name: "ck_contact_methods_kind",
            table: "contact_methods");
        migrationBuilder.AddCheckConstraint(
            name: "ck_contact_methods_kind",
            table: "contact_methods",
            sql: "kind IN ('email', 'phone', 'call', 'text')");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Retain contact records when rolling back to the legacy phone-only constraint.
        migrationBuilder.DropCheckConstraint(
            name: "ck_contact_methods_kind",
            table: "contact_methods");
        migrationBuilder.Sql("UPDATE contact_methods SET kind = 'phone' WHERE kind IN ('call', 'text')");
        migrationBuilder.AddCheckConstraint(
            name: "ck_contact_methods_kind",
            table: "contact_methods",
            sql: "kind IN ('email', 'phone')");
        migrationBuilder.DropColumn(
            name: "alternate_value",
            table: "contact_methods");
    }
}
