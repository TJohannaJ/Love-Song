using Backend.Domain.Interfaces;
using Backend.Infrastructure.DBEntities;
using Backend.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;
using Testcontainers.MsSql;
using Xunit;

[assembly: Xunit.CollectionBehavior(DisableTestParallelization = true)]

namespace Backend.IntegrationTests
{
    public class CustomWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
    {
        private readonly MsSqlContainer _dbContainer = new MsSqlBuilder()
            .WithImage("mcr.microsoft.com/mssql/server:2022-latest")
            .Build();

        private readonly string _databaseName = $"LoveSongTests_{Guid.NewGuid():N}";
        private string? _connectionString;

        private string BuildConnectionString()
        {
            var builder = new SqlConnectionStringBuilder(_dbContainer.GetConnectionString())
            {
                InitialCatalog = _databaseName
            };
            return builder.ConnectionString;
        }

        public async Task InitializeAsync()
        {
            await _dbContainer.StartAsync();
            _connectionString = BuildConnectionString();

            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<MyDbContext>();
            db.Database.SetConnectionString(_connectionString);
            await db.Database.MigrateAsync();
            if (!await db.Users.AnyAsync(u => u.Id == "test-user-id"))
            {
                db.Users.Add(new DBUser
                {
                    Id = "test-user-id",
                    UserName = "testuser@example.com",
                    NormalizedUserName = "TESTUSER@EXAMPLE.COM",
                    Email = "testuser@example.com",
                    NormalizedEmail = "TESTUSER@EXAMPLE.COM",
                    EmailConfirmed = true,
                    SpotifyToken = "test-spotify-token",
                    FullName = "Test User",
                    BirthDate = new DateTime(1998, 5, 15),
                    Gender = "Female",
                    City = "Budapest",
                    ShortIntro = "Test short intro",
                    LongIntro = "Test long intro",
                    PictureUrl = null,
                    MusicVector = null
                });
                await db.SaveChangesAsync();
            }
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Development");

            const string fallbackConnStr =
                "Server=localhost,1433;Database=LoveSongTests;User Id=sa;Password=Dummy_password123;TrustServerCertificate=True;";

            Environment.SetEnvironmentVariable("Groq__ApiKey", "gsk_dummy_test_key_123456");
            Environment.SetEnvironmentVariable("ConnectionStrings__DefaultConnection", fallbackConnStr);

            builder.UseSetting("Groq:ApiKey", "gsk_dummy_test_key_123456");
            builder.UseSetting("ConnectionStrings:DefaultConnection", fallbackConnStr);

            builder.UseSetting("Jwt:Key", "SuperSecretTestSigningKeyForIntegrationTests_2026_123456!");
            builder.UseSetting("Jwt:Secret", "SuperSecretTestSigningKeyForIntegrationTests_2026_123456!");
            builder.UseSetting("Jwt:Issuer", "LoveSongTest");
            builder.UseSetting("Jwt:Audience", "LoveSongTest");
            
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<DbContextOptions<MyDbContext>>();
                services.RemoveAll<DbContextOptions>();
                services.RemoveAll<MyDbContext>();

                services.AddDbContext<MyDbContext>(options =>
                {
                    var connStr = _connectionString ?? BuildConnectionString();
                    options.UseSqlServer(connStr, sql => sql.EnableRetryOnFailure());
                });

                services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = "Test";
                    options.DefaultChallengeScheme = "Test";
                    options.DefaultScheme = "Test";
                }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", options => { });

                services.AddSingleton<IBlobService>(new Mock<IBlobService>().Object);
                services.AddSingleton<ISpotifyService>(new Mock<ISpotifyService>().Object);
            });
        }

        public new async Task DisposeAsync()
        {
            await _dbContainer.DisposeAsync();
            await base.DisposeAsync();
        }
    }
}