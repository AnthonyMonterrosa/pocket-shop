using Microsoft.EntityFrameworkCore;

namespace PocketShop.Api.Data;

public sealed class ContactsDbContext(DbContextOptions<ContactsDbContext> options) : DbContext(options)
{
    public DbSet<ContactInfo> ContactInfos => Set<ContactInfo>();
    public DbSet<ContactStatus> ContactStatuses => Set<ContactStatus>();
    public DbSet<ContactName> ContactNames => Set<ContactName>();
    public DbSet<ContactMethod> ContactMethods => Set<ContactMethod>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<ContactAttachment> ContactAttachments => Set<ContactAttachment>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<ContactStatus>(e =>
        {
            e.ToTable("contact_statuses");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasConversion<int>().HasColumnName("id").ValueGeneratedNever();
            e.Property(x => x.Code).HasColumnName("code").HasMaxLength(40).IsRequired();
            e.Property(x => x.DisplayName).HasColumnName("display_name").HasMaxLength(80).IsRequired();
            e.HasIndex(x => x.Code).IsUnique();
        });

        builder.Entity<ContactInfo>(e =>
        {
            e.ToTable("contact_infos");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            e.Property(x => x.SubmittedAtUtc).HasColumnName("submitted_at_utc").HasColumnType("timestamp with time zone").IsRequired();
            e.Property(x => x.StatusId).HasConversion<int>().HasColumnName("status_id").IsRequired();
            e.Property(x => x.AttachmentKey).HasColumnName("attachment_key").HasMaxLength(32);
            e.HasOne(x => x.Status).WithMany().HasForeignKey(x => x.StatusId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => new { x.StatusId, x.SubmittedAtUtc }); // status FK is the leading index column
            e.HasIndex(x => x.SubmittedAtUtc);
        });

        builder.Entity<ContactName>(e =>
        {
            e.ToTable("contact_names");
            e.HasKey(x => x.ContactInfoId); // shared PK doubles as indexed foreign key
            e.Property(x => x.ContactInfoId).HasColumnName("contact_info_id").ValueGeneratedNever();
            e.Property(x => x.DisplayName).HasColumnName("display_name").HasMaxLength(120).IsRequired();
            e.HasOne(x => x.ContactInfo).WithOne(x => x.Name).HasForeignKey<ContactName>(x => x.ContactInfoId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ContactMethod>(e =>
        {
            e.ToTable("contact_methods", t => t.HasCheckConstraint("ck_contact_methods_kind", "kind IN ('email', 'phone', 'call', 'text')"));
            e.HasKey(x => x.ContactInfoId);
            e.Property(x => x.ContactInfoId).HasColumnName("contact_info_id").ValueGeneratedNever();
            e.Property(x => x.Kind).HasColumnName("kind").HasMaxLength(10).IsRequired();
            e.Property(x => x.Value).HasColumnName("value").HasMaxLength(254).IsRequired();
            e.Property(x => x.AlternateValue).HasColumnName("alternate_value").HasMaxLength(254);
            e.HasIndex(x => new { x.Kind, x.Value }); // supports contact-method/duplicate lookups
            e.HasOne(x => x.ContactInfo).WithOne(x => x.Method).HasForeignKey<ContactMethod>(x => x.ContactInfoId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ContactAttachment>(e =>
        {
            e.ToTable("contact_attachments");
            e.HasKey(x => x.ContactInfoId);
            e.Property(x => x.ContactInfoId).HasColumnName("contact_info_id").ValueGeneratedNever();
            e.Property(x => x.ContentType).HasColumnName("content_type").HasMaxLength(32).IsRequired();
            e.Property(x => x.Contents).HasColumnName("contents").HasColumnType("bytea").IsRequired();
            e.HasOne(x => x.ContactInfo).WithOne(x => x.Attachment).HasForeignKey<ContactAttachment>(x => x.ContactInfoId).OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ContactMessage>(e =>
        {
            e.ToTable("contact_messages");
            e.HasKey(x => x.ContactInfoId);
            e.Property(x => x.ContactInfoId).HasColumnName("contact_info_id").ValueGeneratedNever();
            e.Property(x => x.Body).HasColumnName("body").HasMaxLength(5000).IsRequired();
            e.Property(x => x.ModelInterest).HasColumnName("model_interest").HasMaxLength(80);
            e.HasOne(x => x.ContactInfo).WithOne(x => x.Message).HasForeignKey<ContactMessage>(x => x.ContactInfoId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
