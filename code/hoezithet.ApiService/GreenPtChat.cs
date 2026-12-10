using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.Extensions.Options;

namespace hoezithet.ApiService;

public sealed class GreenPtOptions
{
    public string Endpoint { get; set; } = "https://api.greenpt.ai/v1";
    public string ApiKey { get; set; } = "";
    // Pinned model, so answers are reproducible (see docs/integrations/greenpt-api.md).
    public string Model { get; set; } = "mistral-medium-3.5-128b";
}

/// <summary>
/// One JSON chat completion through GreenPT's OpenAI-compatible API. Prompt and response
/// are logged: they are part of the audit trail.
/// </summary>
public sealed class GreenPtChat(HttpClient http, IOptions<GreenPtOptions> options, ILogger<GreenPtChat> logger)
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    /// <summary>The model's JSON answer, deserialized, and the model that gave it; null on any failure.</summary>
    public async Task<(T Answer, string Model)?> CompleteJsonAsync<T>(string purpose, string system, string user, CancellationToken ct)
        where T : class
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
                new { role = "system", content = system },
                new { role = "user", content = user },
            },
        };

        using var msg = new HttpRequestMessage(HttpMethod.Post, $"{o.Endpoint.TrimEnd('/')}/chat/completions")
        {
            Content = JsonContent.Create(request),
        };
        msg.Headers.Authorization = new AuthenticationHeaderValue("Bearer", o.ApiKey);

        logger.LogInformation("{Purpose} vraag ({Model}): {Vraag}", purpose, o.Model, user);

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
            logger.LogInformation("{Purpose} antwoord: {Content}", purpose, content);
            if (string.IsNullOrWhiteSpace(content)) return null;

            var parsed = JsonSerializer.Deserialize<T>(StripCodeFence(content), Json);
            return parsed is null ? null : (parsed, completion?.Model ?? o.Model);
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
}
