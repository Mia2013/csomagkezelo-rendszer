using Csomagkuldo.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Csomagkuldo.Data
{
    public class AppDbContext : IdentityUserContext<User, int>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // Users táblát már tartalmazza az "IdentityUserContext<User, int>"
        public DbSet<CourierTask> CourierTasks { get; set; } = null!;
        public DbSet<Package> Packages { get; set; } = null!;
        public DbSet<PackageStatusHistory> PackageStatuses { get; set; } = null!;
        public DbSet<WarehouseLog> WarehouseLogs { get; set; } = null!;
        public DbSet<CourierCar> CourierCars { get; set; } = null!;
        public DbSet<ShippingFee>ShippingFees { get; set; } = null!;

        protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
        {
            configurationBuilder.Properties<Enum>().HaveConversion<string>();
        }
        
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Package>().Property(p => p.TrackingNumber).HasMaxLength(36);
            modelBuilder.Entity<Package>().HasIndex(p => p.TrackingNumber).IsUnique();
            modelBuilder.Entity<Package>().Property(p => p.SenderPhoneNumber).HasMaxLength(30);
            modelBuilder.Entity<Package>().Property(p => p.RecipientPhoneNumber).HasMaxLength(30);
            modelBuilder.Entity<Package>().Property(p => p.RecipientEmail).HasMaxLength(254);
            modelBuilder.Entity<Package>().Property(p => p.PickupSlot).HasMaxLength(11);

            // A futár feladatai maradjanak meg törlési kísérletnél.
            modelBuilder.Entity<CourierTask>()
                .HasOne(task => task.Courier)
                .WithMany(user => user.CourierTasks)
                .HasForeignKey(task => task.CourierId)
                .OnDelete(DeleteBehavior.Restrict);
            modelBuilder.Entity<Package>()
                .HasOne<ShippingFee>()
                .WithMany(s => s.Packages)
                .HasForeignKey(p => p.Size)
                .HasPrincipalKey(s => s.Type);
            modelBuilder.Entity<Package>()
      .HasOne(p => p.ShippingFee)
      .WithMany(sf => sf.Packages)
      .HasForeignKey(p => p.Size)
      .HasPrincipalKey(sf => sf.Type);

          modelBuilder.Entity<User>().HasQueryFilter(u => u.IsActive);
        }
    }
}
