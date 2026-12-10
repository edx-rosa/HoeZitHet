# Hoe zit het?

Prototype for the Open Algoritme challenge. A travel-document application for a minor, explained from the public gezag rules.

The rules are the Lemma specs in `open-algoritme/` at the repository root. Read these first:

- `open-algoritme/gezag.lemma` — who has custody
- `open-algoritme/persoon.lemma` — who can hold custody
- `open-algoritme/leeftijd.lemma` — whether the child is a minor

The browser runs them with `@lemmabase/lemma-engine` 0.11.5 (`hoezithet.Web/package.json`). The gezag outcome is calculated there. The API only rephrases that result for a caseworker (`POST /uitleg`). The prompt is `hoezithet.Web/wwwroot/prompts/1-dossieroverzicht.md`: it may use only the Lemma explanation and the engine input.

## Run

.NET 10 SDK and Node. From this folder:

```bash
dotnet run --project hoezithet.AppHost
```

The Aspire dashboard prints the web URL. Open `/` for the explanation (Mees, and Noor via `#noor`). Open `/gezag.html` to run the spec and read the explain tree.

The rephrasing step calls GreenPT. The rule result does not need a key. To enable it:

```bash
dotnet user-secrets set "Parameters:greenpt-api-key" "<key>" --project hoezithet.AppHost
```

`npm ci` runs as part of the web build. `node_modules/` is not in git.

## Where to look

| Path | What |
|---|---|
| `hoezithet.Web/wwwroot/index.html` | Explanation for the resident and the caseworker |
| `hoezithet.Web/wwwroot/gezag.html` | The spec, evaluated in the browser |
| `../open-algoritme/gezag.lemma` | The custody spec the UI evaluates |
| `../open-algoritme/persoon.lemma` | Who can hold custody |
| `../open-algoritme/leeftijd.lemma` | Whether the child is a minor |
| `hoezithet.ApiService/UitlegChat.cs` | Rephrasing only |
