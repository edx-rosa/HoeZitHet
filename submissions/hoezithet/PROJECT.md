# HoeZitHet: projectdocument

Team HoeZitHet · OneGov #3 · Challenge 4 Open Algoritme · versie 9 december 2026, 12:30

Dit document is de basis voor ons werk. Het beschrijft wat we willen bewijzen, wat er al ligt, welke kant we op gaan en wat nog open staat. Vul gerust aan.

## 1. In het kort

We zetten het gezag-algoritme van RvIG over naar **Lemma**, een taal om regels in vast te leggen, en publiceren het op **LemmaBase**. Vanuit die ene, openbare spec laten we zien:

1. **Voor de burger:** waarom de uitkomst is zoals hij is, in begrijpelijk Nederlands (B1), en wat je kunt doen als het antwoord "nee" is.
2. **Voor de overheid:** dat dezelfde regel controleerbaar is (gelijk aan de Java-versie op alle testgevallen), een versie heeft en te gebruiken is voor rapportage.

Alle teksten komen deterministisch tot stand: de uitkomst én de uitleg zijn bij dezelfde gegevens altijd hetzelfde.

## 2. Waarom: onze hypothese

Iedere overheidsorganisatie legt haar algoritmes nu vast in een eigen programmeertaal en op eigen IT. Het Algoritmeregister beschrijft ze, maar de regels zelf zijn niet in een gedeelde vorm te lezen, te testen of te hergebruiken.

**Hypothese:** een open, transparante standaard voor het vastleggen van regels helpt overheden om van elkaar te leren en elkaars werk te hergebruiken. Het maakt ook de vertaalslag naar de burger eenvoudiger en betrouwbaarder.

We toetsen dit met één echt voorbeeld: de gezagsbepaling in Lemma. Om het eerlijk te houden schrijven we eerst op welke eisen je aan zo'n standaard stelt (open, leesbaar, testbaar, met versies, uitlegbaar), en laten we daarna zien hoe Lemma daaraan voldoet. Ben is medeoprichter van LemmaBase: dat zeggen we zelf, voordat de jury het vraagt.

## 3. Wat er al ligt

| Wat | Waar | Stand |
|---|---|---|
| Challenge, criteria en programma | [CHALLENGE.md](../../CHALLENGE.md), [EVENT.md](../../EVENT.md), [docs/judging-criteria.md](../../docs/judging-criteria.md) | Gelezen |
| Gezag-algoritme in Java (RvIG) | `brp-api-gezag`, bron van alle regels | Uitgangspunt |
| Testgevallen van RvIG | [data/rvig-gezag/scenarios.json](../../data/rvig-gezag/scenarios.json) | Beschikbaar |
| Bestaande uitlegteksten (laag 1) | [data/uitleg/gezag.yaml](../../data/uitleg/gezag.yaml) | Startpunt voor templates |
| Lemma-spec van het gezag-algoritme | LemmaBase: `@govtechnl/open-algoritme`, specs `gezag`, `matrix`, `route`, `ouder`, `persoon`, `huwelijk`, `leeftijd` | Gepubliceerd door Ben, openbaar |
| Verkenningspagina en brainstormkit | [verkenning/](verkenning/) | Klaar |

**Over de spec `gezag`.** Elke vraag uit het hoofdstroomschema (v2.2.1) is één regel. De spec `matrix` kiest uit het antwoordenmodel (v2.2.4) de uitkomst die bij de antwoorden past, zoals de Java-code dat doet. De regels hebben al Nederlandse namen (`beide_ouders_leven`, `ouders_zijn_nu_gehuwd`, `relevante_ouder_onder_curatele`). Dat is een goed vertrekpunt voor uitleg in B1.

## 4. Wat Lemma ons geeft

| Mogelijkheid | Wat het doet | Waar we het voor gebruiken |
|---|---|---|
| `evaluate` | Rekent de regels door en geeft een uitlegboom: welke regel gaf welk antwoord, op basis van welke gegevens | De uitleg aan de burger en de motivering voor de ambtenaar |
| `invert` | Zoekt welke gegevens nodig zijn om een gewenste uitkomst te krijgen | Actiestappen: "als je dit doet, dan kan het wel" of "dit kan niet veranderen" |
| Publiceren met versies | Elke versie van de regels heeft een vaste identiteit en datum | Rapportage: welke versie gaf dit besluit, en wat veranderde er |
| Openbaar register | Iedereen kan de spec lezen, doorrekenen en hergebruiken | Het bewijs voor de standaard-hypothese |

## 5. Gekozen richting

**Hoofddemo: het burgerloket.** Een ouder vraagt een paspoort aan voor een kind en hoort dat dat niet kan. Daarna ziet de ouder in B1:

1. **Wat de uitkomst is** (wie heeft het gezag).
2. **Waarom**, op basis van de uitlegboom van Lemma.
3. **Wat je kunt doen**, berekend met `invert`, of een eerlijk "hier is niets aan te veranderen".

**Plus een dun stukje overheidskant:** één scherm dat laat zien dat het dezelfde regel is, welke versie gebruikt is en dat alle testgevallen gelijk uitkomen met Java. Dat bewijst de standaard-hypothese beter dan een betoog.

**Het verhaal over de standaard** hoort in de presentatie, niet in de demo.

### Het templatesysteem (kern van de uitleg)

Teksten worden niet door een taalmodel geschreven terwijl de burger kijkt. In plaats daarvan:

- Per regel en per uitkomst uit Lemma is er een vaste tekst in B1, met invulplekken (naam van het kind, de ouders, een datum).
- Het systeem loopt de uitlegboom van Lemma af en zet de teksten van de regels die ertoe deden achter elkaar.
- Voor actiestappen is er per veranderbaar gegeven een tekst ("U kunt het kind erkennen bij de gemeente").
- Uitkomst, uitleg en actiestappen zijn daardoor altijd herleidbaar tot een regel in de spec.

[data/uitleg/gezag.yaml](../../data/uitleg/gezag.yaml) is het startpunt. Het ontwerp van het templatesysteem werken we later samen uit.

## 6. Aandachtspunten

- **De BRP is niet de wet.** De spec volgt wat de BRP over gezag kan afleiden. Gezag dat een rechter heeft toegekend staat daar bijvoorbeeld niet in; daarom bestaat de uitkomst "niet te bepalen". De uitleg zegt dus "volgens de gegevens die de overheid van u heeft", niet "volgens de wet".
- **Niet alles is veranderbaar.** `invert` rekent met alle gegevens, ook met geboortedatum of overlijden. We moeten vastleggen welke gegevens een burger wél kan veranderen (erkenning, huwelijk, verzoek aan de rechter). Dat is een juridische keuze.
- **Geen advies dat we niet kunnen waarmaken.** Een actiestap is een mogelijkheid volgens de regels, geen garantie. De tekst moet dat zeggen.
- **Neutraliteit.** Lemma is ons voorbeeld van een standaard, niet het enige mogelijke antwoord.
- **Fictieve personen.** We werken alleen met de RvIG-testgevallen. Geen echte BRP-gegevens, geen echte BSN.
- **Scope.** Liever één scenario dat helemaal werkt dan vier half.

## 7. Stappen

| # | Stap | Wie | Stand |
|---|---|---|---|
| 1 | Lemma-spec testen tegen alle RvIG-testgevallen en verschillen oplossen | Ben, met eigen agent | To do |
| 2 | Scenario's kiezen voor de demo (3 of 4) | Team | Open |
| 3 | Templatesysteem ontwerpen: structuur van teksten per regel, uitkomst en actiestap | Rosa met Claude, samen met team | Later |
| 4 | Vastleggen welke gegevens de burger kan veranderen | Open (juridische check) | Open |
| 5 | B1-teksten schrijven voor de gekozen scenario's | Open | Open |
| 6 | Interface bouwen: burgerscherm en één overheidsscherm | Open | Open |
| 7 | Uitleg testen met iemand buiten het team (criterium M2) | Open | Open |
| 8 | Presentatie (max. 3 minuten, max. 10 slides) en indiening op Alkemio | Open | Open |

**Tijdlijn**

- Vandaag 13:30: midway check-in met de challenge-eigenaren. Goed moment om de richting en vraag 3 hieronder voor te leggen.
- Morgen 10 december, **14:00: indienen op Alkemio**. Daarna de eerste pitches per challenge.
- Morgen 15:45: finale pitches (vier finalisten).

## 8. Open vragen

1. **Actiestappen:** wie beslist welke gegevens een burger kan veranderen? Is er juridische kennis in het team, of vragen we het Minbzk?
2. **Scenario's:** welke 3 of 4 situaties tonen we? Voorstel: twee gehuwde ouders (ja), ongehuwde vader zonder erkenning (nee, met actiestap), ouder onder curatele (nee, niet te veranderen), ouder in de RNI (niet te bepalen).
3. **Overheidskant:** wie is daar de gebruiker? De baliemedewerker, de beheerder van het Algoritmeregister of een toezichthouder?
4. **Techniek van de demo:** roept de interface Lemma live aan, of rekenen we de scenario's vooraf uit? Live overtuigt meer, vooraf is veiliger op het podium.
5. **Team en rollen:** wie van de vijf doet wat (spec, interface, teksten, presentatie)?
6. **Rapportage:** wat wil de overheid terugzien over besluiten en over de stand van het algoritme (versies, verschillen met Java, meldingen)?

## 9. Bronnen

- Challenge: [CHALLENGE.md](../../CHALLENGE.md) en de criteria in [docs/judging-criteria.md](../../docs/judging-criteria.md)
- Programma en indienen: [EVENT.md](../../EVENT.md)
- Lemma-spec: LemmaBase, `@govtechnl/open-algoritme`
- Verkenning: [verkenningspagina](https://edx-rosa.github.io/HoeZitHet/submissions/hoezithet/verkenning/)
