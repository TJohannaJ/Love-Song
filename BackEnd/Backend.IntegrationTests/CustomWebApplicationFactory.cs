using Backend.Domain.Interfaces;
using Backend.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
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

        public async Task InitializeAsync()
        {
            await _dbContainer.StartAsync();

            var connectionStringBuilder = new SqlConnectionStringBuilder(_dbContainer.GetConnectionString())
            {
                InitialCatalog = $"LoveSongTests_{Guid.NewGuid()}"
            };

            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<MyDbContext>();
            db.Database.SetConnectionString(connectionStringBuilder.ConnectionString);
            await db.Database.MigrateAsync();
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Development");

            // Megakadályozza, hogy a Program.cs a host építésekor hiányzó DefaultConnection miatt elszálljon
            if (_dbContainer.GetConnectionString() is { Length: > 0 } connStr)
            {
                builder.UseSetting("ConnectionStrings:DefaultConnection", connStr);
            }

            builder.ConfigureServices(services =>
            {
                var descriptorsToRemove = services.Where(d =>
                    d.ServiceType == typeof(MyDbContext) ||
                    d.ServiceType == typeof(DbContextOptions<MyDbContext>) ||
                    d.ServiceType == typeof(DbContextOptions)).ToList();

                foreach (var descriptor in descriptorsToRemove)
                {
                    services.Remove(descriptor);
                }

                var connectionStringBuilder = new SqlConnectionStringBuilder(_dbContainer.GetConnectionString())
                {
                    InitialCatalog = $"LoveSongTests_{Guid.NewGuid()}"
                };

                services.AddDbContext<MyDbContext>(options =>
                {
                    options.UseSqlServer(connectionStringBuilder.ConnectionString);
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