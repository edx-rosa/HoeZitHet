var builder = DistributedApplication.CreateBuilder(args);

// Deployment target for `aspire deploy`: an Azure Container Apps environment
// (with a container registry, a Log Analytics workspace and the Aspire dashboard).
builder.AddAzureContainerAppEnvironment("env");

// GreenPT API key: a secret parameter. Set it with
//   dotnet user-secrets set "Parameters:greenpt-api-key" "<key>" --project hoezithet.AppHost
// or the dashboard will ask for it at startup.
var greenPtApiKey = builder.AddParameter("greenpt-api-key", secret: true);

var apiService = builder.AddDotnetProject("apiservice", "../hoezithet.ApiService/hoezithet.ApiService.csproj")
    .WithEnvironment("GreenPT__ApiKey", greenPtApiKey)
    .WithHttpHealthCheck("/health");

builder.AddDotnetProject("webfrontend", "../hoezithet.Web/hoezithet.Web.csproj")
    .WithExternalHttpEndpoints()
    .WithHttpHealthCheck("/health")
    .WithReference(apiService)
    .WaitFor(apiService);

builder.Build().Run();
