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
// Revalidate the pages and scripts on every load (cheap with ETags), so a change is never hidden by the browser cache.
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx => ctx.Context.Response.Headers.CacheControl = "no-cache",
});

// The Lemma engine (npm @lemmabase/lemma-engine, pinned in package.json) is served
// from node_modules at /lib/lemma-engine, so the browser loads the JS and its .wasm.
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        Path.Combine(builder.Environment.ContentRootPath, "node_modules", "@lemmabase", "lemma-engine")),
    RequestPath = "/lib/lemma-engine",
});

// The Lemma specs in /open-algoritme (repo root) are served at /specs, with
// /specs/index.json listing them, so gezag.html can load them into the engine.
// Published (in the container) they sit in open-algoritme under the content root.
var specsPath = Path.Combine(builder.Environment.ContentRootPath, "open-algoritme");
if (!Directory.Exists(specsPath))
{
    specsPath = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "..", "..", "open-algoritme"));
}
var lemmaTypes = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
lemmaTypes.Mappings[".lemma"] = "text/plain; charset=utf-8";
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(specsPath),
    RequestPath = "/specs",
    ContentTypeProvider = lemmaTypes,
    // Always revalidate: a cached old spec next to a fresh index.json fails to load
    // (it refers to specs that are gone).
    OnPrepareResponse = ctx => ctx.Context.Response.Headers.CacheControl = "no-cache",
});
app.MapGet("/specs/index.json", (HttpResponse response) =>
{
    response.Headers.CacheControl = "no-cache";
    return Results.Json(Directory.EnumerateFiles(specsPath, "*.lemma").Select(Path.GetFileName).Order());
});

// "Vraag het handboek" and "Leg uit": the browser posts here; the API service calls GreenPT,
// so the API key never reaches the browser.
foreach (var (path, target) in new[] { ("/api/handboek", "/handboek"), ("/api/uitleg", "/uitleg") })
{
    app.MapPost(path, async (HttpRequest request, IHttpClientFactory factory, CancellationToken ct) =>
    {
        using var body = new StreamContent(request.Body);
        body.Headers.ContentType = new("application/json");
        using var res = await factory.CreateClient("api").PostAsync(target, body, ct);
        var json = await res.Content.ReadAsStringAsync(ct);
        return Results.Content(json, res.Content.Headers.ContentType?.ToString() ?? "application/json", statusCode: (int)res.StatusCode);
    });
}

app.MapDefaultEndpoints();

app.Run();
