using hoezithet.ApiService;

var builder = WebApplication.CreateBuilder(args);

// Add service defaults & Aspire client integrations.
builder.AddServiceDefaults();

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services.Configure<GreenPtOptions>(builder.Configuration.GetSection("GreenPT"));
builder.Services.AddHttpClient<HandboekChat>(client => client.Timeout = TimeSpan.FromSeconds(90));

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/", () => "HoeZitHet API. POST /handboek with { \"vraag\": \"...\" }.");

app.MapPost("/handboek", async (HandboekVraag body, HandboekChat chat, CancellationToken ct) =>
{
    var vraag = body.Vraag?.Trim() ?? "";
    if (vraag.Length is 0 or > 1000)
    {
        return Results.BadRequest(new { error = "Stel een vraag van 1 tot 1000 tekens." });
    }

    var antwoord = await chat.AskAsync(vraag, ct);
    return antwoord is null
        ? Results.Problem("Het handboek kon de vraag nu niet beantwoorden.", statusCode: 502)
        : Results.Ok(antwoord);
})
.WithName("VraagHetHandboek");

app.MapDefaultEndpoints();

app.Run();

record HandboekVraag(string? Vraag);
