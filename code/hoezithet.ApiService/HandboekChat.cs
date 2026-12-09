using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;

namespace hoezithet.ApiService;

public sealed class GreenPtOptions
{
    public string Endpoint { get; set; } = "https://api.greenpt.ai/v1";
    public string ApiKey { get; set; } = "";
    // Pinned model, so answers are reproducible (see docs/integrations/greenpt-api.md).
    public string Model { get; set; } = "mistral-medium-3.5-128b";
}

public sealed record Bron(string Soort, string Titel);

public sealed record HandboekAntwoord(bool Gevonden, string[] Antwoord, Bron[] Bronnen, string Model);

/// <summary>
/// Answers a question from a Burgerzaken employee, using only the text in Handboek.md,
/// through GreenPT's OpenAI-compatible chat completions API.
/// </summary>
public sealed class HandboekChat(HttpClient http, IOptions<GreenPtOptions> options, ILogger<HandboekChat> logger)
{
    private static readonly string Handboek =
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Handboek.md"));

    private static readonly string SystemPrompt = $$"""
        Je bent het digitale handboek van de afdeling Burgerzaken van de gemeente Vlietstad.
        Je beantwoordt vragen van medewerkers over gezag, reisdocumenten voor minderjarigen
        en de rekenregel gezag_minderjarige.

        Regels:
        - Gebruik ALLEEN de tekst van het handboek hieronder. Voeg geen feiten, wetsartikelen of
          gevolgen toe die daar niet in staan.
        - Staat het antwoord niet in het handboek, zet "gevonden" op false en geef geen inhoudelijk antwoord.
        - Schrijf in helder Nederlands op B1-niveau, in korte alinea's, en spreek de medewerker aan met "u".
        - Noem bij "bronnen" alleen bronnen die in het handboek bij het gebruikte onderwerp staan,
          met de soort (Wet, Lemma of Werkinstructie) en de titel zoals in het handboek.

        Antwoord uitsluitend met JSON in deze vorm:
        {"gevonden": true, "antwoord": ["alinea 1", "alinea 2"], "bronnen": [{"soort": "Wet", "titel": "..."}]}

        --- HANDBOEK ---
        {{Handboek}}
        --- EINDE HANDBOEK ---
        """;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task<HandboekAntwoord?> AskAsync(string vraag, CancellationToken ct)
    {
        var o = options.Value;
        if (string.IsNullOrWhiteSpace(o.ApiKey))
        {
            logger.LogError("GreenPT:ApiKey is not configured.");
            return null;
        }

        var request = new
        {
            model = o.Model,
            temperature = 0,
            response_format = new { type = "json_object" },
            messages = new object[]
            {
                new { role = "system", content = SystemPrompt },
                new { role = "user", content = vraag },
            },
        };

        using var msg = new HttpRequestMessage(HttpMethod.Post, $"{o.Endpoint.TrimEnd('/')}/chat/completions")
        {
            Content = JsonContent.Create(request),
        };
        msg.Headers.Authorization = new AuthenticationHeaderValue("Bearer", o.ApiKey);

        // Prompt and response are logged: they are part of the audit trail.
        logger.LogInformation("Handboek vraag ({Model}): {Vraag}", o.Model, vraag);

        try
        {
            using var res = await http.SendAsync(msg, ct);
            var raw = await res.Content.ReadAsStringAsync(ct);
            if (!res.IsSuccessStatusCode)
            {
                logger.LogError("GreenPT returned {Status}: {Body}", (int)res.StatusCode, raw);
                return null;
            }

            var completion = JsonSerializer.Deserialize<Completion>(raw, Json);
            var content = completion?.Choices?.FirstOrDefault()?.Message?.Content;
            logger.LogInformation("Handboek antwoord: {Content}", content);
            if (string.IsNullOrWhiteSpace(content)) return null;

            var parsed = JsonSerializer.Deserialize<ModelAnswer>(StripCodeFence(content), Json);
            if (parsed is null) return null;

            return new HandboekAntwoord(
                parsed.Gevonden,
                parsed.Antwoord ?? [],
                parsed.Bronnen?.Where(b => !string.IsNullOrWhiteSpace(b.Titel)).ToArray() ?? [],
                completion?.Model ?? o.Model);
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            logger.LogError(ex, "Calling GreenPT failed.");
            return null;
        }
    }

    private static string StripCodeFence(string s)
    {
        s = s.Trim();
        if (!s.StartsWith("```")) return s;
        var start = s.IndexOf('\n') + 1;
        var end = s.LastIndexOf("```", StringComparison.Ordinal);
        return end > start ? s[start..end] : s;
    }

    private sealed record Completion(string? Model, Choice[]? Choices);
    private sealed record Choice(ChoiceMessage? Message);
    private sealed record ChoiceMessage(string? Content);
    private sealed record ModelAnswer(
        bool Gevonden,
        string[]? Antwoord,
        Bron[]? Bronnen);
}
