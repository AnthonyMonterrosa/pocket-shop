using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PocketShop.Api.Data;

#nullable disable

namespace PocketShop.Api.Migrations;

[DbContext(typeof(ContactsDbContext))]
[Migration("202611060001_PersistContactAttachments")]
public partial class PersistContactAttachments : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "contact_attachments",
            columns: table => new
            {
                contact_info_id = table.Column<Guid>(type: "uuid", nullable: false),
                content_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                contents = table.Column<byte[]>(type: "bytea", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_contact_attachments", x => x.contact_info_id);
                table.ForeignKey("fk_contact_attachments_info", x => x.contact_info_id,
                    "contact_infos", "id", onDelete: ReferentialAction.Cascade);
            });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("contact_attachments");
    }
}
