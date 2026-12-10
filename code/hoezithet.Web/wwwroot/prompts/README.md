# Prompts voor de zaakbehandelaar

Drie varianten om de uitkomst van de rekenregel `gezag` (open-algoritme/gezag.lemma) samen te vatten
voor een medewerker Burgerzaken, met een motivering. Elke variant dient een ander moment in de behandeling:

| Bestand | Wanneer | Wat de medewerker krijgt |
|---|---|---|
| [1-dossieroverzicht.md](1-dossieroverzicht.md) | Zaak openen, snel inlezen | Wie, wat de regel concludeert en waarom, aandachtspunten |
| [2-besluitmotivering.md](2-besluitmotivering.md) | Besluit voorbereiden | Feiten, toegepaste regel en conclusie, bruikbaar als basis voor de motivering |
| [3-controle.md](3-controle.md) | Vier-ogencontrole, of twijfel | Doorslaggevende gegevens, onzekere of ontbrekende gegevens, wat te controleren |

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
