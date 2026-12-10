# Overdracht richting 3, deel 2: Algoritmeregister 2.0 als herhaalbaar proces (9-12-2026)

Voor de agent die dit oppakt met een schone context. Dit document is een wegwijzer en een lijst van wat nergens anders staat. Het mag weg zodra het stappenplan, het vertaalbestand en de controles er staan en Rosa de vernieuwde pagina heeft gezien.

## Waar je bent

- Repo `C:\Users\ratsm\Documents\HoeZitHet`, branch `main`. Map: `submissions/hoezithet/avond-sessie-9-12-rosa/`.
- Git: in `avond-sessie-9-12-rosa/` is alleen `pitchdeck/` gecommit (door een andere sessie). De rest van de map is **niet gecommit**, net als `.mcp.json` en `.playwright-mcp/` in de root. `main` loopt twee commits voor op origin (`3083865` en `a682d64`, niet gepusht). Commit en push alleen als Rosa erom vraagt.
- `algoritmeregister/`: de werkende mock-up, met het NL Design System als stijl. Hier ga je verder.
- `algoritmeregister-v1/`: een bevroren kopie van diezelfde mock-up. Alleen de README verschilt (kop "bevroren"). Niet aanpassen.
- Geverifieerd op 9-12-2026 rond 22:00, met Edge via Python Playwright (`channel="msedge"`): de pagina rekent live via `serve.py`; de drie voorbeeldbesluiten openen de casusstand met de verwachte uitkomst uit `../teksten/casussen.md`; geopend als `file://` valt hij terug op `uitkomsten.js`; geen fouten in de browser.
- Niet geverifieerd: of de spec gelijk uitkomt met de Java-code van RvIG, en of de route die de pagina toont klopt (die is afgeleid, zie hieronder).
- Er draait geen server meer.

## Lees eerst

1. `algoritmeregister/README.md`: wat de mock-up doet, hoe je hem draait, bestanden, aannames en grenzen.
2. `visie.md`: vooral blok 2 (beslisspoor), 3 (eerst de invoer) en 5 (rol van de LLM).
3. `../PROJECT.md`: het teamplan. Het templatesysteem (paragraaf 5), de aandachtspunten (6) en open vraag 1 (wie beslist wat een burger kan veranderen).
4. `../../../docs/registration-check.md`: de elf vragen aan een registratie en de gaten (R06, R08, "what no field asks for yet").
5. `../../../docs/judging-criteria.md`: de criteria. S3 (herbruikbaar sjabloon), S4 (redenering herleidbaar vastgelegd) en de valkuil "hardcoded motiveringen" gaan precies over dit werk.
6. `../../../data/uitleg/gezag.yaml`: bestaande uitlegteksten; mogelijk startpunt voor het vertaalbestand.
7. `../../../data/rvig-gezag/README.md` en `scenarios.json`: de 294 testgevallen van RvIG, met BRP-feiten als Gherkin-zinnen (`given`) en verwachte uitkomsten (`outcomes`).
8. De spec `beslissing` op https://lemmabase.com/@govtechnl/open-algoritme (tab Source). Elke regel is één vraag uit het stroomschema van RvIG; de invoer zijn de antwoorden op die vragen. De spec `gezag` begint bij BRP-gegevens. Let op: `PROJECT.md` (geschreven voordat `beslissing` bestond) schrijft de opbouw per vraag nog toe aan `gezag`; de beschrijving in de spec zelf is leidend.

## Wat nu

Rosa koos op 9-12-2026 (deze keuzes staan nergens anders):
- **Omvang voor de inzending:** het stappenplan, plus de gezagspagina opnieuw opgebouwd als uitvoer van dat stappenplan, met controles in de controlelaag.
- **Teksten:** in een bestand in de repo, niet als Lemma-spec. In het stappenplan mag staan dat Lemma op termijn de plek is.
- **Interview:** de eigenaar van het algoritme (RvIG) en de besluitnemer (de gemeente, voor het reisdocument).
- **LLM:** alleen bij het ontwerp (interviewen, concepten maken). Een mens keurt goed, daarna ligt alles vast. Geen LLM terwijl de burger kijkt.

Stappen, in deze volgorde:
1. **Stappenplan** `algoritmeregister/stappenplan.md`: een briefing die een overheidsorganisatie met haar LLM doorloopt. Bronnen inlezen (spec, registratie, testgevallen), interview met eigenaar en besluitnemer, concepten, menselijke goedkeuring, controles, pagina genereren. Leg uit wat "reproduceerbaar" hier betekent: wat goedgekeurd is ligt vast, en opnieuw genereren geeft een nieuwe versie die opnieuw goedgekeurd moet worden. Een LLM zegt niet elke keer hetzelfde.
2. **Vertaalbestand** (bijvoorbeeld `algoritmeregister/uitleg/gezag.yaml`): de gezinsvragen met hun vertaling naar de invoer van `beslissing`, de vaste waarden voor wat niet gevraagd wordt, B1-teksten per uitkomst, en "wat kunt u doen". Per item de bron (regel of uitkomst in de spec) en een veld "goedgekeurd door / op". Daarna leest de pagina alles hieruit. Nu staan de vragen en de vertaling in `gezag-vragen.js` en staan teksten vast in `index.html` (functie `actions()` en de array `LETTERS`). Die moeten verdwijnen.
3. **Controle B** als script: voor elk testgeval van RvIG dat binnen de gezinsvragen valt, de vragen beantwoorden en via de API nagaan of dezelfde uitkomst eruit komt. De pagina toont daarna hoeveel testgevallen de vertaling dekt, bijvoorbeeld "dekt N van 294". Verwacht een laag getal: Rosa en Claude spraken af dat dat in de pitch juist sterk is, als het eerlijk op de pagina staat.
4. **Controle A** (de spec gelijk aan Java op alle testgevallen) is stap 1 van Ben in `PROJECT.md`. Bouw die niet zelf. Zet in het stappenplan en de controlelaag een plek voor de uitslag: een regel "gelijk aan Java: X van Y testgevallen, versie <hash>, datum", nu met "nog niet bekend". Hoe Ben de uitslag aanlevert, spreekt Rosa morgen met hem af.
5. **Pagina eerlijk maken:** bij "Probeer het zelf" komt een regel dat het een vereenvoudigde situatie is en hoeveel testgevallen de vertaling dekt. De route krijgt de vermelding dat hij is afgeleid uit de regels.

Keuzes die nog open staan (leg ze Rosa voor bij de opzet, met je advies):
- **Noemer van de dekking:** advies "dekt N van M bruikbare testgevallen (M = 294 min de gevallen met `skip-verify` of `to-do`)", en noem 294 erbij.
- **Versie voor controle B:** advies de nieuwste versie (`latest` in `uitkomsten.js`), met de hash in de uitslag.
- **Goedkeurder:** er is voor de inzending geen echt interview met RvIG of de gemeente. Advies: Rosa keurt voorlopig goed namens het team, en elk item zegt dat ("voorlopig goedgekeurd door team HoeZitHet, nog niet door RvIG of gemeente").
- **Verhouding tot `data/uitleg/gezag.yaml`:** dat bestand hoort bij de starter-repo en heeft eigen tests. Advies: niet wijzigen. Het nieuwe vertaalbestand staat los in `algoritmeregister/uitleg/`, mag teksten overnemen en verwijst ernaar.
- **Hoe herbruikbaar (S3):** advies: één vertaalbestand per algoritme, en paginacode die niets over gezag weet. Een tweede algoritme hoort niet bij deze stap.

Controle B mag de openbare API aanroepen (dat is in deze sessie steeds gedaan; ongeveer 200 aanroepen, een paar minuten bij 1,1 seconde per verzoek).

Wacht op Rosa: haar go op het stappenplan voordat je stap 2 tot en met 5 bouwt, en haar oordeel over de vernieuwde pagina.

## Wat nergens anders staat

**Wat "Probeer het zelf" wel en niet is.** De keten heeft drie schakels:
1. Vragen naar invoer: gemaakt door Claude in `gezag-vragen.js`. Ruim 20 invoervelden krijgen een vaste waarde (geen RNI, geen puntouder, niemand overleden of minderjarig, geen adoptie, geen recente gebeurtenis). Alleen getoetst op de 3 casussen. Daardoor zijn maar 28 situaties mogelijk, en uitkomsten als "tijdelijk geen gezag omdat beide ouders overleden zijn" komen nooit voor.
2. Invoer naar uitkomst: echt uitgerekend door de spec `beslissing` op LemmaBase, met een vaste versie. Er staat geen kopie in de pagina. Nog niet getoetst tegen Java.
3. De route ("Zo kwam het algoritme hier"): door Claude afgeleid uit het lezen van de regels (`relevant()` en `route()` in `gezag-vragen.js`). De API geeft geen beslisspoor terug.

Bovendien begint `beslissing` bij de antwoorden op het stroomschema. De afleiding uit BRP-gegevens (datums, akten), waar RvIG mee begint, slaat de pagina over. Dat zit in de spec `gezag`.

**De Lemma-API (getest op 9-12-2026).**
- `POST https://lemmabase.com/api/@govtechnl/open-algoritme/beslissing?rules=gezag` met een JSON-body van de 33 invoervelden (namen met punt, zoals `ouder1.onder_curatele`). Antwoord: `hash`, `as_of` en `results.gezag` (`result`, of `vetoed` met `veto_reason`). Zonder sleutel.
- Met `&hash=<64 tekens>` rekent de API met precies die versie. Een onbekende hash geeft `{"error":"Not found"}`.
- `GET` op dezelfde URL geeft het schema (velden, opties, `needed_by_rules`).
- De API stuurt **geen CORS-headers**. Een pagina in de browser kan hem daarom niet direct aanroepen. `serve.py` geeft de aanroep door (poort 8791). Online, en bij `file://`, valt de pagina terug op `uitkomsten.js`.
- Gratis tarief: 60 verzoeken per minuut. `precompute.cjs` wacht 1,1 seconde per verzoek. Houd dat ook aan bij controle B.
- Er is geen endpoint voor de lijst met versies (`/publications` en dergelijke bestaan niet). Versies staan op de LemmaBase-pagina onder het tabblad Publications.

**Versies.** Tijdens het bouwen veranderde de spec van `3ae7ebbb…` naar `7d1fc510…` (waarschijnlijk publiceerde Ben een nieuwe versie). Op alle 28 combinaties geven beide dezelfde uitkomst. `uitkomsten.js` bewaart beide. De voorbeeldbesluiten verwijzen bewust naar de oude versie (`DECISION_HASH` in `index.html`), zodat de casusstand laat zien: "er is een nieuwere versie, voor deze situatie dezelfde uitkomst". Rosa vond dit sterk.

**Voor morgen met Ben (Rosa vraagt het, niet jij):** een CORS-header op de API (`Access-Control-Allow-Origin: *`), een beslisspoor in de uitvoer van de API, en of hij controle A al heeft.

**Stijl.** NL Design System: de Utrecht-componenten op het voorbeeldthema, met het paarse accent omgezet naar de blauwe schaal (`thema.css`). Bewust geen `@rijkshuisstijl-community`: dat is een nabouw van de huisstijl van het Rijk en kan voor echt doorgaan. Anja uit het team gaat de stijl morgen verbeteren. Haar ontwerpen zijn niet op GitHub gevonden; Rosa vraagt haar waar ze staan.

**Toestemmingen.** Rosa gaf toestemming om in deze map te bouwen. Niet om te committen, te pushen, iets te publiceren of iets aan Ben te vragen. Vraag die opnieuw.

**Overige feiten.**
- Poort 8765 wordt gebruikt door een andere sessie (vermoedelijk richting 1). Daarom 8791.
- De Playwright-MCP-browser is vaak bezet door een andere sessie. Python Playwright met `p.chromium.launch(channel="msedge")` werkt wel. Zonder `channel` mist de Chromium-download.
- Indienen op Alkemio: 10 december 2026, 14:00 (`../../../EVENT.md`).

## Valkuilen

- **Niets vast in de pagina zetten.** Elke zin voor de burger komt uit het vertaalbestand, met een bron in de spec. Anders is het precies de valkuil uit de criteria.
- **Geen verwarring tussen "wat het gezin zegt" en "wat de BRP zegt".** De gezinsvragen zijn een vereenvoudiging. Zeg dat op de pagina.
- **Controle B leunt op Gherkin-zinnen.** De `given` in `scenarios.json` is tekst. Als het vertalen naar gezinsantwoorden rommelig wordt, kies dan een duidelijke deelverzameling en zeg welke.
- **Geen tijdelijk-geen-gezag- of in-onderzoek-gevallen in de demo.** De status "in onderzoek" komt in geen enkele spec voor. Gebruik testgevallen zonder de tags `skip-verify` of `to-do`.
- Alleen fictieve personen uit de testgevallen.
- Afgewezen: de vertaling als Lemma-spec `gezag-uitleg`. Inhoudelijk sterk (dezelfde hash voor regels en uitleg), maar het vraagt Ben. Rosa koos voor een bestand in de repo. Noem Lemma in het stappenplan als plek voor later.

## Eerste stap voor de nieuwe sessie

Lees bron 1 tot en met 5 en de functies `relevant()`, `toLemma()` en `route()` in `algoritmeregister/gezag-vragen.js`. Schrijf dan een opzet van `algoritmeregister/stappenplan.md`: alleen de koppen per stap, met per stap wie wat doet (organisatie, LLM, mens die goedkeurt) en wat eruit komt. Leg die aan Rosa voor, met minstens drie vragen als klikbare opties, voordat je de stappen uitschrijft of iets bouwt.
