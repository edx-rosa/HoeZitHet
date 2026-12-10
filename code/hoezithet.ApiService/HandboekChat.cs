namespace hoezithet.ApiService;

public sealed record Bron(string Soort, string Titel);

public sealed record HandboekAntwoord(bool Gevonden, string[] Antwoord, Bron[] Bronnen, string Model);

/// <summary>
/// Answers a question from a Burgerzaken employee, using only the text in Handboek.md.
/// </summary>
public sealed class HandboekChat(GreenPtChat chat)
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

    public async Task<HandboekAntwoord?> AskAsync(string vraag, CancellationToken ct)
    {
        var result = await chat.CompleteJsonAsync<ModelAnswer>("Handboek", SystemPrompt, vraag, ct);
        if (result is not var (parsed, model)) return null;

        return new HandboekAntwoord(
            parsed.Gevonden,
            parsed.Antwoord ?? [],
            parsed.Bronnen?.Where(b => !string.IsNullOrWhiteSpace(b.Titel)).ToArray() ?? [],
            model);
    }

    private sealed record ModelAnswer(bool Gevonden, string[]? Antwoord, Bron[]? Bronnen);
}
