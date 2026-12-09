# Overdracht richting 1: casus-speeltuin (9-12-2026)

Voor de collega die richting 1 oppakt met een schone context. Dit document is een wegwijzer en een lijst van wat nergens anders staat. Het mag weg zodra de speeltuin er staat en Rosa hem heeft gezien.

## Waar je bent

- Map: `submissions/hoezithet/avond-sessie-9-12-rosa/` in de repo HoeZitHet. Bouw hier.
- Branch: `main`. Lokaal staat één eigen commit van Rosa die nog niet gepusht is. Deze map is nog niet gecommit, net als `.mcp.json` en `.playwright-mcp/` in de root van de repo.
- Er is nog niets gebouwd voor deze richting.
- Geverifieerd op 9-12-2026 rond 20:30: de openbare HTTP API van LemmaBase rekent zonder sleutel (zie "Wat nergens anders staat").
- Niet geverifieerd: of de uitlegboom (explain) via de API terugkomt, en of de spec op alle testgevallen gelijk uitkomt met Java (stap 1 in `PROJECT.md` staat nog op to do).

## Doel

Eén pagina waarop je het gezagsalgoritme leert begrijpen door ermee te spelen:
- de vragen van het hoofdstroomschema van RvIG als overzichtelijk schema;
- je kiest een gezin uit de testgevallen en ziet de route door het schema oplichten tot de uitkomst;
- je verandert één feit (erkend voor of na 2023, getrouwd ja of nee, ouder onder curatele, datum van evaluatie) en ziet route en uitkomst live verspringen. Dat is de contrafactische uitleg uit `visie.md`, door te spelen.

Later kan dezelfde pagina een ambtenaarsweergave krijgen: de route van deze casus en wat de ambtenaar de burger kan vragen.

## Lees eerst

1. `visie.md` (in deze map): de visie, vooral blok 2 (beslisspoor, contrafactisch) en 3 (eerst de invoer).
2. `../PROJECT.md`: het teamplan, de keuze voor Lemma, aandachtspunten en open vragen.
3. `../../../docs/use-case-gezag.md`: wat gezag is, de uitkomsten en de volgorde van de regels.
4. `../verkenning/index.html` (online: https://edx-rosa.github.io/HoeZitHet/submissions/hoezithet/verkenning/): bevat al een klikbaar stroomschema van het gezagsalgoritme. Kijk wat je kunt hergebruiken voordat je zelf een schema tekent.
5. De Lemma-spec: https://lemmabase.com/@govtechnl/open-algoritme. Lees `beslissing` en `gezag` (tab Source); daar staat welke regel bij welke vraag (1.1 tot en met 3.2) hoort. Download alles via `.../download.zip`.
6. `../../../data/rvig-gezag/README.md` en `scenarios.json`: de 294 testgevallen met feiten en verwachte uitkomst. Hier haal je de gezinnen vandaan. `../verkenning/brainstormkit.md` beschrijft er al vijf.

## Wat nu

1. Rosa beslist eerst twee dingen (in deze sessie nog niet beantwoord):
   - Wie is de eerste gebruiker: Rosa zelf om te leren, de ambtenaar, of de jury in de demo?
   - Rekent de pagina live via de Lemma-API, of eerst op vooraf uitgerekende testgevallen? (Ook open vraag 4 in `PROJECT.md`.)
2. Daarna bouwen, klein: één gezin, een paar schuifjes, het schema met de route. Voorstel voor de techniek: een losse HTML-pagina in deze map, zoals `../verkenning/index.html`. Niet publiceren zonder Rosa.

Het eigenlijke werk zit in de vertaling van de feiten van een gezin (`given` in `scenarios.json`, of de antwoorden in de speeltuin) naar de BRP-velden met een punt die de API verwacht. Die vertaaltabel bestaat nog niet.
3. Rosa bekijkt het resultaat.

Commit en push alleen als Rosa erom vraagt.

## Wat nergens anders staat

**De openbare API werkt (getest op 9-12-2026).**
- Basis: `https://lemmabase.com/api/@govtechnl/open-algoritme`. Openbare repository, geen sleutel nodig.
- `GET /gezag` geeft het schema: per veld het type, de hulptekst en `needed_by_rules`.
- `POST /gezag?rules=type_gezag,toelichting` met een JSON-body van veldnamen met punt, bijvoorbeeld `{"kind.geboortedatum":"2019-05-01","kind.ingezetene":true,"kind.geboren_in_nederland":true,"ouder1.vermeld":true,"ouder2.vermeld":false}`. Antwoord: per regel `result`, of `vetoed` met `veto_reason` en `missing_data`. Er komt ook een `hash` mee, de identiteit van de versie.
- De route per vraag zit vermoedelijk in de regels `antwoord_*` (zoals `antwoord_aantal_ouders`, `antwoord_erkenning`); die namen staan in het schema, de uitkomst ervan is niet getest.
- `OpenAPI`: `GET /openapi.json`. De MCP staat in `.mcp.json` in de root van de repo (`https://lemmabase.com/mcp`); werken met de MCP vraagt een toegangssleutel, de HTTP API niet.

**Bevindingen van Rosa en Claude over LemmaBase zelf.**
- Het formulier in de tab Evaluate wordt automatisch gemaakt uit de `data`-velden en `help`-teksten van de spec. Het volgt de BRP, niet het verhaal van een gezin: Engelse hulpteksten, vragen als "When did the child die?", een huwelijk als twee losse BRP-rijen (voltrekking en ontbinding), en `relaties` die als invoer verschijnt terwijl het een afgeleide koppeling is. Rosa vond het niet prettig werken.
- De Wizard gaf bij "Type gezag" meteen "niet van toepassing" zonder iets te vragen (geen geboortedatum telt als ontbrekend).
- Visualize toont alle regels tegelijk en is in overzicht niet leesbaar.
- Conclusie van het gesprek: LemmaBase is de motor en het archief; wat mensen zien, bouw je erbovenop. De speeltuin vraagt dus in de taal van een gezin en vertaalt dat naar de BRP-velden voordat Lemma rekent.

**Toestemmingen.** Rosa gaf toestemming om in deze map te bouwen. Niet om te committen, te pushen of de spec op LemmaBase te wijzigen.

**Feit.** Indienen op Alkemio: 10 december 2026, 14:00 (zie `../../../EVENT.md`).

## Valkuilen

- `matrix.lemma` is ruim 10.000 regels (het antwoordenmodel van RvIG, rij voor rij). Niet geschikt om te tonen; de leesbare kern is `beslissing` en `gezag`.
- 54 testgevallen hebben de tag `skip-verify` en 46 de tag `to-do` (deels overlappend). Kies voor de demo gezinnen zonder tag.
- De status "in onderzoek" komt in geen enkele spec voor, terwijl 56 uitkomsten in de testgevallen erop leunen. Gebruik die gevallen niet.
- Alleen fictieve personen uit de testgevallen. Geen echte BRP-gegevens.
- "Gezag niet te bepalen" betekent niet dat niemand gezag heeft, alleen dat de BRP het niet kan zeggen. Formuleer het ook zo.

## Eerste stap voor de nieuwe sessie

Lees de bronnen 1 tot en met 6, zoek in `scenarios.json` een gezin "twee gehuwde ouders" zonder tag, doe daarvoor één testaanroep naar de API en kijk wat de regels `antwoord_*` teruggeven. Leg Rosa dan in een paar zinnen een schets van de pagina voor, en stel haar de twee vragen uit "Wat nu".
