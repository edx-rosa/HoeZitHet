# Stappenplan: van uitvoerbare regels naar een uitleg voor burgers

**Versie 0.2** · 9-12-2026
- 0.1: opzet met koppen, goedgekeurd door Rosa.
- 0.2: uitgeschreven.

Dit stappenplan is een briefing voor een overheidsorganisatie die haar algoritme al als uitvoerbare regels heeft vastgelegd (hier: een Lemma-spec op LemmaBase), en die burgers wil laten zien hoe het werkt. De organisatie doorloopt het met haar eigen LLM. Aan het eind staat er een registratiepagina waarop een burger het algoritme kan proberen, met teksten die een mens heeft goedgekeurd en controles die laten zien hoe ver je erop kunt vertrouwen.

Het voorbeeld in deze map is het gezagsalgoritme van RvIG, gebruikt bij de aanvraag van een reisdocument voor een kind.

## Rollen

| Rol | Wie | Doet |
|---|---|---|
| **Eigenaar** | De organisatie die het algoritme beheert (hier RvIG) | Levert de regels en de testgevallen, en weet wat de regels bedoelen |
| **Besluitnemer** | De organisatie die de uitkomst gebruikt (hier de gemeente, voor het reisdocument) | Weet welke besluiten erop rusten en wat een burger daarna kan doen |
| **LLM** | Het taalmodel van de organisatie | Leest, interviewt en schrijft concepten. Alleen tijdens het ontwerp, nooit terwijl de burger kijkt |
| **Goedkeurder** | Een mens van de eigenaar of de besluitnemer, met naam | Keurt elk item goed of stuurt het terug. Wat goedgekeurd is, ligt vast |
| **Beheerder van de spec** | Wie de uitvoerbare regels schrijft (hier op LemmaBase) | Toont aan dat de spec hetzelfde doet als de oorspronkelijke code |

## 0. Wat "reproduceerbaar" hier betekent

Een LLM zegt niet elke keer hetzelfde. Twee keer dezelfde vraag geeft twee iets andere concepten. Daarom zit de LLM alleen vóór de goedkeuring:

- **Wat goedgekeurd is, ligt vast** in één bestand, het vertaalbestand. De pagina leest alleen dat bestand. Bij dezelfde antwoorden en dezelfde versie van de regels ziet elke burger dus precies dezelfde tekst.
- **Opnieuw genereren geeft een nieuwe versie.** Die versie is pas bruikbaar als een goedkeurder hem opnieuw heeft goedgekeurd. De oude versie blijft bestaan, zodat een oud besluit naar de tekst van toen kan verwijzen.
- **De uitkomst komt niet van de LLM.** Die rekenen de regels uit, met een vaste versie (hash).

## 1. Bronnen verzamelen

**Wie:** de eigenaar levert, de LLM leest in.

De eigenaar geeft drie dingen:
1. de uitvoerbare regels, met de versie die nu geldt (hier: spec `gezag` in `@govtechnl/open-algoritme`, met de hash van de versie);
2. de registratie in het Algoritmeregister;
3. de testgevallen van de oorspronkelijke code (hier: 294 scenario's van RvIG in `data/rvig-gezag/scenarios.json`).

De LLM leest ze en noteert per bron de versie en de datum. Bij de regels haalt hij het schema op: de invoervelden met hun mogelijke waarden, en de mogelijke uitkomsten.

**Uit:** een bronnenlijst met versies en datum, bovenaan het vertaalbestand.

## 2. De invoer in kaart brengen

**Wie:** de LLM.

Een burger kan geen 29 invoervelden invullen. De LLM zet alle invoervelden op een rij en doet per veld een voorstel:
- **vraag aan de burger**, in de taal van een gezin ("Zijn de ouders met elkaar getrouwd?");
- **vaste waarde**, omdat de situatie zeldzaam is of de burger het antwoord niet kent ("niemand staat in de RNI");
- **buiten bereik**: met dit veld kan de pagina geen uitspraak doen.

Hier wordt de belangrijkste keuze gemaakt: hoe ver de vereenvoudiging gaat. Elke vaste waarde sluit situaties uit. De LLM schrijft per vaste waarde op welke uitkomsten daardoor nooit op de pagina komen.

**Uit:** een concept-invoerlijst, met per veld het voorstel en de reden.

## 3. Interview met de eigenaar

**Wie:** de LLM stelt de vragen, de eigenaar antwoordt.

De LLM bereidt de vragen voor uit stap 1 en 2 en stelt ze één voor één. Vragen voor het gezagsalgoritme:
1. Kloppen de vaste waarden uit stap 2? Welke situatie mist u het meest?
2. Wat betekent elke uitkomst, in een zin die u aan een ouder zou zeggen?
3. Welke uitkomsten vragen een extra waarschuwing (bijvoorbeeld "niet te bepalen" of "tijdelijk geen gezag")?
4. Welk verschil tussen "wat het gezin zegt" en "wat de registratie zegt" moet de burger kennen?
5. Welke versie van de regels hoort bij welke periode?

**Uit:** een interviewverslag. Elk antwoord krijgt een nummer, zodat een tekst in het vertaalbestand ernaar kan verwijzen.

## 4. Interview met de besluitnemer

**Wie:** de LLM stelt de vragen, de besluitnemer antwoordt.

Vragen voor de gemeente bij het reisdocument:
1. Welke besluiten gebruiken de uitkomst, en wat gebeurt er per uitkomst met de aanvraag? (Dit gat heet R06 in de registratiecheck.)
2. Wat kan een burger doen als de uitkomst niet klopt, of als de gegevens niet kloppen? Waar kan de burger terecht? (Gat R08.)
3. Welke gegevens kan een burger zelf veranderen, bijvoorbeeld door het kind te erkennen of naar de rechter te gaan? En welke niet?
4. Welke woorden gebruikt de balie, en welke woorden begrijpen ouders verkeerd?

**Uit:** een interviewverslag, genummerd zoals in stap 3.

## 5. Concepten schrijven

**Wie:** de LLM.

De LLM schrijft het **vertaalbestand**, één per algoritme. Daarin staan:
- **de gezinsvragen**, met hun antwoorden en de volgorde;
- **de vertaling** van elk antwoord naar de invoervelden van de regels;
- **de vaste waarden** voor de velden die niet gevraagd worden;
- **per uitkomst een tekst in B1**: wat de uitkomst is, wat hij betekent, en wie toestemming moet geven;
- **"wat kunt u doen"** per uitkomst, alleen met mogelijkheden die de besluitnemer in stap 4 heeft genoemd;
- **de route**: welke vraag de regels wanneer stellen.

Elk item heeft twee vaste velden:
- `bron`: een regel of uitkomst in de spec, of een antwoord uit het interview (bijvoorbeeld "interview gemeente, vraag 2");
- `goedgekeurd`: wie en wanneer. Bij een concept is dit leeg.

Een item zonder bron wordt niet geschreven. Weet de LLM het niet, dan schrijft hij een vraag voor de goedkeurder in plaats van een tekst.

**Uit:** een concept-vertaalbestand.

## 6. Controles

**Wie:** de beheerder van de spec (A) en twee scripts (B en C).

| Controle | Vraag | Uitslag |
|---|---|---|
| **A. Regels gelijk aan de code** | Geeft de spec op alle testgevallen dezelfde uitkomst als de oorspronkelijke code? | "Gelijk aan Java: X van Y testgevallen, versie <hash>, datum" |
| **B. Vertaling gelijk aan de testgevallen** | Neem elk testgeval dat binnen de gezinsvragen valt, beantwoord de vragen zoals dat gezin zou doen, reken uit via de API. Komt dezelfde uitkomst eruit als in het testgeval? | "Dekt N van M bruikbare testgevallen" (M = alle testgevallen min die met `skip-verify` of `to-do`; hier 240 van de 294) |
| **C. Elk item herleidbaar** | Heeft elk item in het vertaalbestand een bron die bestaat, en een goedkeuring? | "N van N items met bron, K van N goedgekeurd" |

Een laag getal bij B is geen fout. Het zegt eerlijk hoeveel van de werkelijkheid de vereenvoudiging dekt. Een verschil bij B is wel een fout: dan geeft de vertaling een andere uitkomst dan de regels zouden geven. Die gaat terug naar stap 5.

Elke uitslag noemt de versie van de regels en de datum.

**Uit:** een controle-uitslag, in een bestand naast het vertaalbestand.

## 7. Goedkeuren

**Wie:** de goedkeurder.

De goedkeurder leest per item het concept, de bron en de controle-uitslag. Per item zijn er twee keuzes:
- **goedkeuren**: naam en de datum komen in het veld `goedgekeurd`;
- **terugsturen**: met een opmerking, terug naar stap 5.

Teksten voor de burger keurt de besluitnemer goed. De vertaling naar invoervelden en de vaste waarden keurt de eigenaar goed.

**Uit:** het vastgelegde vertaalbestand. Daarna verandert het alleen nog via een nieuwe versie (stap 9).

## 8. Pagina genereren

**Wie:** een vast stuk code. Geen LLM.

De code leest het vertaalbestand en de controle-uitslag en maakt de registratiepagina:
- **Probeer het zelf**, met de gezinsvragen en de uitkomst, uitgerekend door de regels via de API. Erbij staat dat het een vereenvoudigde situatie is en hoeveel testgevallen de vertaling dekt.
- **De route**, met de vermelding dat hij is afgeleid uit de regels en niet door de API wordt teruggegeven.
- **De controlelaag**, met de uitslagen van A, B en C.

Een item dat nog niet is goedgekeurd, toont de pagina met het label "concept". De code weet niets over het onderwerp: voor een ander algoritme is alleen een ander vertaalbestand nodig.

**Uit:** de registratiepagina.

## 9. Bij een nieuwe versie

Verandert de spec, of verandert een tekst:
1. Draai de controles van stap 6 opnieuw, met de nieuwe versie.
2. Laat de items die geraakt zijn opnieuw goedkeuren (stap 7).
3. Bewaar de oude versie. Een besluit verwijst naar de versie die toen gold. De pagina zegt dan of de nieuwe versie voor die situatie dezelfde uitkomst geeft.

Op termijn kan het vertaalbestand zelf op LemmaBase staan, naast de regels. Dan hebben regels en uitleg één versie, en kan iedereen ze samen hergebruiken.

## Hoe wij dit stappenplan zelf hebben doorlopen

Voor de hackathon (OneGov #3, december 2026) heeft team HoeZitHet het stappenplan op het gezagsalgoritme toegepast. Niet alles is echt gedaan:

| Stap | Wat wij deden |
|---|---|
| 1. Bronnen | Gedaan: spec `gezag` op LemmaBase (eerst `beslissing`, zie stap 9), de registratie van RvIG, de 294 testgevallen. Schema per versie in `bronnen/` |
| 2. Invoer | Gedaan door Claude: 10 gezinsvragen; de overige velden krijgen een vaste waarde, met per waarde wat die uitsluit |
| 3. Interview eigenaar | **Niet gedaan.** Vervangen door het lezen van de spec, de registratie en de testgevallen. De vragen hierboven liggen klaar voor RvIG |
| 4. Interview besluitnemer | **Niet gedaan.** Vervangen door het lezen van de registratiecheck en `data/uitleg/gezag.yaml`. De vragen liggen klaar voor een gemeente |
| 5. Concepten | Gedaan door Claude: `uitleg/gezag.yaml`, met een bron per item |
| 6. Controles | A: nog niet bekend (wordt gedaan door de beheerder van de spec). B en C: gedaan, uitslag in `controles/` en op de pagina |
| 7. Goedkeuren | **Niet gedaan.** Niemand van RvIG of een gemeente heeft goedgekeurd. Alle items staan als concept |
| 8. Pagina | Gedaan: `index.html` met `register.js`, die niets over gezag weet |
| 9. Nieuwe versie | Twee keer meegemaakt. Eerst een nieuwe versie van `beslissing` (zelfde uitkomst op alle situaties). Daarna verving de beheerder `beslissing` door een nieuwe spec `gezag` met andere invoer. Toen zijn stap 2, 5 en 6 opnieuw gedaan; de vorige vertaling is bewaard (`uitleg/gezag-beslissing.yaml`), zodat oude besluiten blijven werken |
