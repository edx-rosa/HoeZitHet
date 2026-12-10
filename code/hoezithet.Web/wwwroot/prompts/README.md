# Prompts voor de zaakbehandelaar

These prompts turn Lemma's deterministic, proven explanation into readable B1 Dutch. They do not decide gezag. The outcome and the facts come from the engine (`open-algoritme/gezag.lemma`); the model only rephrases them.

Drie varianten vatten die uitleg samen voor een medewerker Burgerzaken, met een motivering. Elke variant dient een ander moment in de behandeling:

| Bestand | Wanneer | Wat de medewerker krijgt |
|---|---|---|
| [1-dossieroverzicht.md](1-dossieroverzicht.md) | Zaak openen, snel inlezen | Wie, wat de regel concludeert en waarom, aandachtspunten |
| [2-besluitmotivering.md](2-besluitmotivering.md) | Besluit voorbereiden | Feiten, toegepaste regel en conclusie, bruikbaar als basis voor de motivering |
| [3-controle.md](3-controle.md) | Vier-ogencontrole, of twijfel | Doorslaggevende gegevens, onzekere of ontbrekende gegevens, wat te controleren |

## Prompts voor de aanvrager

Twee varianten voor de inwoner die het reisdocument aanvroeg, op taalniveau B1. Elk antwoord heeft altijd drie
delen: **Uitslag**, **Waarom** en **Wat kunt u doen?**. Bij "Wat kunt u doen?" kiest het model alleen uit een vaste
lijst stappen in de prompt, zodat het geen stappen verzint.

| Bestand | Wanneer | Wat de aanvrager krijgt |
|---|---|---|
| [4-uitleg-aanvrager.md](4-uitleg-aanvrager.md) | Scherm "Hoe zit het?" | Uitleg van de uitslag, waarom, en de volgende stappen |
| [5-vraag-aanvrager.md](5-vraag-aanvrager.md) | De aanvrager stelt een eigen vraag | Antwoord op die vraag in dezelfde drie delen |

Extra invulplekken voor prompt 4 en 5:

- `{aanvraag}`: wie de aanvraag deed (bijvoorbeeld "ouder 1"), de voornaam van het kind en het aangevraagde document.
- `{vraag}` (alleen prompt 5): de vraag van de aanvrager, letterlijk.

## Invoer

Elke prompt heeft een systeemdeel en een gebruikersdeel. "Leg uit" (`UitlegChat` in hoezithet.ApiService) gebruikt
prompt 1 en vult deze invulplekken in:

- `{zaak}` (alleen prompt 1): de zaak uit de werkvoorraad, met kenmerk, naam van het kind, aanvraag, status en termijn,
  of de zin dat er geen zaak is gekozen.
- `{uitleg}`: de uitleg van de Lemma-engine als tekst (uitkomst, wie gezag heeft, toelichting, peildatum en het
  beslispad met de voorwaarden). De component `<gezag-rekenregel>` maakt die met `context().uitleg`.
- `{invoer}`: de invoer van de engine als JSON (`context().invoer`).

Het model antwoordt met JSON. De vorm staat onderaan elke prompt.

## Uitgangspunten voor alle drie

- Alleen feiten uit de uitleg en de invoer. De rekenregel adviseert; de medewerker besluit.
- Technische namen worden gewone woorden; de woordenlijst staat in elke prompt, zodat elke prompt op zichzelf werkt.
- Geen wetsartikelen, bedragen of termijnen die niet in de invoer staan.
