using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PocketShop.Api.Data;

#nullable disable

namespace PocketShop.Api.Migrations;

/// <summary>Initial five-relation, 5NF-oriented contact information schema.</summary>
[DbContext(typeof(ContactsDbContext))]
[Migration("202610270001_InitialContacts")]
public partial class InitialContacts : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "contact_statuses",
            columns: table => new
            {
                id = table.Column<int>(type: "integer", nullable: false),
                code = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                display_name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false)
            },
            constraints: table => table.PrimaryKey("pk_contact_statuses", x => x.id));

        migrationBuilder.CreateTable(
            name: "contact_infos",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                submitted_at_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                status_id = table.Column<int>(type: "integer", nullable: false),
                attachment_key = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_contact_infos", x => x.id);
                table.ForeignKey("fk_contact_infos_status", x => x.status_id, "contact_statuses", "id", onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateTable(
            name: "contact_names",
            columns: table => new
            {
                contact_info_id = table.Column<Guid>(type: "uuid", nullable: false),
                display_name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_contact_names", x => x.contact_info_id);
                table.ForeignKey("fk_contact_names_info", x => x.contact_info_id, "contact_infos", "id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "contact_methods",
            columns: table => new
            {
                contact_info_id = table.Column<Guid>(type: "uuid", nullable: false),
                kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                value = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_contact_methods", x => x.contact_info_id);
                table.ForeignKey("fk_contact_methods_info", x => x.contact_info_id, "contact_infos", "id", onDelete: ReferentialAction.Cascade);
            });
        migrationBuilder.AddCheckConstraint("ck_contact_methods_kind", "contact_methods", "kind IN ('email', 'phone')");

        migrationBuilder.CreateTable(
            name: "contact_messages",
            columns: table => new
            {
                contact_info_id = table.Column<Guid>(type: "uuid", nullable: false),
                body = table.Column<string>(type: "character varying(5000)", maxLength: 5000, nullable: false),
                model_interest = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_contact_messages", x => x.contact_info_id);
                table.ForeignKey("fk_contact_messages_info", x => x.contact_info_id, "contact_infos", "id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("ix_contact_statuses_code", "contact_statuses", "code", unique: true);
        migrationBuilder.CreateIndex("ix_contact_infos_status_submitted", "contact_infos", new[] { "status_id", "submitted_at_utc" });
        migrationBuilder.CreateIndex("ix_contact_infos_submitted_at", "contact_infos", "submitted_at_utc");
        migrationBuilder.CreateIndex("ix_contact_methods_kind_value", "contact_methods", new[] { "kind", "value" });

        migrationBuilder.InsertData(
            table: "contact_statuses",
            columns: new[] { "id", "code", "display_name" },
            values: new object[,]
            {
                { 1, "received_uninvestigated", "Received and uninvestigated" },
                { 2, "under_investigation", "Under investigation" },
                { 3, "completed", "Completed" },
                { 4, "rejected", "Rejected" },
                { 5, "invalid", "Invalid" },
                { 6, "duplicate", "Duplicate" }
            });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("contact_messages");
        migrationBuilder.DropTable("contact_methods");
        migrationBuilder.DropTable("contact_names");
        migrationBuilder.DropTable("contact_infos");
        migrationBuilder.DropTable("contact_statuses");
    }
}
