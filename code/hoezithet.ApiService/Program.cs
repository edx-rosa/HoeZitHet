using hoezithet.ApiService;

var builder = WebApplication.CreateBuilder(args);

// Add service defaults & Aspire client integrations.
builder.AddServiceDefaults();

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services.Configure<GreenPtOptions>(builder.Configuration.GetSection("GreenPT"));
builder.Services.AddHttpClient<GreenPtChat>(client => client.Timeout = TimeSpan.FromSeconds(90));
builder.Services.AddTransient<HandboekChat>();
builder.Services.AddTransient<UitlegChat>();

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

// "Leg uit" on the page Gezag bepalen: the case, the Lemma explanation and the engine input, as context.
app.MapPost("/uitleg", async (UitlegVraag body, UitlegChat chat, CancellationToken ct) =>
{
    var uitleg = body.Uitleg?.Trim() ?? "";
    var invoer = body.Invoer?.Trim() ?? "";
    if (uitleg.Length is 0 or > 20000 || invoer.Length > 20000)
    {
        return Results.BadRequest(new { error = "Geef de uitleg van Lemma (tot 20000 tekens) en de invoer mee." });
    }

    var antwoord = await chat.ExplainAsync(UitlegChat.ZaakTekst(body.Zaak), uitleg, invoer, ct);
    return antwoord is null
        ? Results.Problem("De uitleg kon nu niet gemaakt worden.", statusCode: 502)
        : Results.Ok(antwoord);
})
.WithName("LegUit");

app.MapDefaultEndpoints();

app.Run();

record HandboekVraag(string? Vraag);
record UitlegVraag(string? Uitleg, string? Invoer, ZaakGegevens? Zaak);
