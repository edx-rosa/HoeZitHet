var builder = WebApplication.CreateBuilder(args);

// Add service defaults & Aspire client integrations.
builder.AddServiceDefaults();

// The API service is found through Aspire service discovery.
builder.Services.AddHttpClient("api", client =>
{
    client.BaseAddress = new("https+http://apiservice");
    client.Timeout = TimeSpan.FromSeconds(100);
});

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseHttpsRedirection();

// Serve the static HoeZitHet site from wwwroot, with index.html at "/".
app.UseDefaultFiles();
app.UseStaticFiles();

// "Vraag het handboek": the browser posts here; the API service calls GreenPT,
// so the API key never reaches the browser.
app.MapPost("/api/handboek", async (HttpRequest request, IHttpClientFactory factory, CancellationToken ct) =>
{
    using var body = new StreamContent(request.Body);
    body.Headers.ContentType = new("application/json");
    using var res = await factory.CreateClient("api").PostAsync("/handboek", body, ct);
    var json = await res.Content.ReadAsStringAsync(ct);
    return Results.Content(json, res.Content.Headers.ContentType?.ToString() ?? "application/json", statusCode: (int)res.StatusCode);
});

app.MapDefaultEndpoints();

app.Run();
