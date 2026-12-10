using System.Text.RegularExpressions;

namespace hoezithet.ApiService;

/// <summary>The case from the werkvoorraad whose data is in the form; null for input without a case.</summary>
public sealed record ZaakGegevens(string? Kenmerk, string? Naam, string? Aanvraag, string? Status, string? Termijn);

public sealed record UitlegAntwoord(string Kop, string[] Gegevens, string[] Motivering, string[] Aandachtspunten, string Model);

/// <summary>
/// "Leg uit": a dossieroverzicht for the zaakbehandelaar, from the case, the Lemma explanation of the rule
/// gezag and the input the engine got. The prompt is prompts/1-dossieroverzicht.md (hoezithet.Web/wwwroot/prompts),
/// copied next to this assembly: the ```text block under "## Systeem" and the one under "## Gebruiker".
/// </summary>
public sealed partial class UitlegChat(GreenPtChat chat)
{
    public const string PromptFile = "1-dossieroverzicht.md";

    private static readonly Lazy<(string System, string User)> Prompt = new(() =>
        Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "prompts", PromptFile))));

    /// <summary>The case as lines for {zaak} in the prompt. Each field is capped, so it cannot carry a long text.</summary>
    public static string ZaakTekst(ZaakGegevens? zaak)
    {
        static string V(string? s)
        {
            var t = s?.Trim() ?? "";
            return t.Length == 0 ? "onbekend" : t[..Math.Min(t.Length, 100)];
        }
        if (zaak is null || string.IsNullOrWhiteSpace(zaak.Kenmerk))
            return "Geen zaak gekozen: de medewerker heeft de gegevens zelf ingevuld.";
        return $"Kenmerk: {V(zaak.Kenmerk)}\nNaam van het kind: {V(zaak.Naam)}\nAanvraag: {V(zaak.Aanvraag)}\nStatus: {V(zaak.Status)}\nTermijn: {V(zaak.Termijn)}";
    }

    public async Task<UitlegAntwoord?> ExplainAsync(string zaak, string uitleg, string invoer, CancellationToken ct)
    {
        var (system, template) = Prompt.Value;
        // One pass, so text inside the case, the explanation or the input is never taken for a placeholder.
        var user = Placeholder().Replace(template, m => m.Groups[1].Value switch { "zaak" => zaak, "uitleg" => uitleg, _ => invoer });

        var result = await chat.CompleteJsonAsync<ModelAnswer>("Uitleg", system, user, ct);
        if (result is not var (parsed, model)) return null;
        if (string.IsNullOrWhiteSpace(parsed.Kop)) return null;

        return new UitlegAntwoord(parsed.Kop, parsed.Gegevens ?? [], parsed.Motivering ?? [], parsed.Aandachtspunten ?? [], model);
    }

    /// <summary>The ```text block under each of the headings "## Systeem" and "## Gebruiker".</summary>
    internal static (string System, string User) Parse(string markdown)
    {
        string Block(string heading)
        {
            var m = Regex.Match(markdown, $@"^##\s+{heading}\s*$.*?^```text\s*\n(.*?)^```", RegexOptions.Multiline | RegexOptions.Singleline);
            if (!m.Success) throw new InvalidOperationException($"{PromptFile}: no ```text block under \"## {heading}\".");
            return m.Groups[1].Value.TrimEnd();
        }
        return (Block("Systeem"), Block("Gebruiker"));
    }

    [GeneratedRegex(@"\{(zaak|uitleg|invoer)\}")]
    private static partial Regex Placeholder();

    private sealed record ModelAnswer(string? Kop, string[]? Gegevens, string[]? Motivering, string[]? Aandachtspunten);
}
