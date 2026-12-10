# Algoritmeregister 2.0: concept, versie 1 (bevroren)

Kopie van 9-12-2026, ongeveer 22:00, gemaakt voordat de pagina werd omgebouwd tot uitvoer van een herhaalbaar proces. Niet meer aanpassen; het werk gaat verder in `../algoritmeregister/`.

Mock-up van een registratie in het Algoritmeregister voor het gezagsalgoritme, als het algoritme als uitvoerbare spec bestaat. Geen echte pagina van het register.

Drie toevoegingen aan de huidige registratie:
1. **Uitvoerbare regels met versie**: een link naar de spec `beslissing` op LemmaBase en de hash van de versie die geldt.
2. **Probeer het zelf**: vragen in de taal van een gezin, berekend met de echte regels via de openbare Lemma-API.
3. **Route per besluit**: een link in een besluit opent de pagina in casusstand, met de route van die casus en de versie van de regels die bij het besluit gold. De link bevat alleen de antwoorden op de vragen, geen persoonsgegevens. Is er sindsdien een nieuwere versie, dan zegt de pagina of die voor deze situatie dezelfde uitkomst geeft.

Daarnaast vult de pagina drie gaten uit `docs/registration-check.md` aan: de mogelijke uitkomsten, de besluiten die de uitkomst gebruiken (R06) en een route voor burgers (R08).

## Stijl

De pagina is gebouwd met het NL Design System: de componenten van de community (`@utrecht/component-library-css`) op het voorbeeldthema (`@nl-design-system-unstable/voorbeeld-design-tokens`). `thema.css` zet het paarse accent van dat thema om naar de blauwe schaal van hetzelfde thema en voegt de lettertypen toe. Er is bewust geen Rijkshuisstijl gebruikt (geen logo, geen lint), zodat de pagina niet voor een echte overheidspagina kan doorgaan. De bestanden staan in `vendor/`, zodat de pagina zonder internet werkt.

## Draaien

```bash
python serve.py        # http://localhost:8791/  (rekent live)
```

De Lemma-API stuurt geen CORS-headers mee. Een pagina in de browser kan de API dus niet zelf aanroepen. `serve.py` serveert de pagina en geeft de aanroep door. Open je `index.html` direct, of staat de pagina op GitHub Pages, dan gebruikt hij de vooraf berekende uitkomsten in `uitkomsten.js`.

```bash
node precompute.cjs    # voegt de uitkomsten van de huidige spec-versie toe aan uitkomsten.js
```

## Bestanden

| Bestand | Wat |
|---|---|
| `index.html` | De mock-up |
| `gezag-vragen.js` | De vragen voor een gezin, de vertaling naar de 33 invoervelden van `beslissing`, en de route. Gedeeld door pagina en precompute |
| `uitkomsten.js` | Vooraf berekende uitkomsten per spec-versie (gegenereerd) |
| `precompute.cjs` | Rekent alle 28 combinaties van antwoorden door via de API |
| `serve.py` | Lokale server die de API-aanroep doorgeeft |
| `thema.css` | Thema en opmaak bovenop het NL Design System |
| `vendor/` | NL Design System-CSS en Noto-lettertypen, ongewijzigd uit npm (zie `vendor/README.md`) |

## Aannames en grenzen

- Ouder 1 is de moeder (geboortemoeder), ouder 2 de vader. Adoptie, RNI, puntouders, een overleden of minderjarige ouder en "recente gebeurtenis" na een uitspraak worden niet gevraagd: daarvoor gebruikt de pagina vaste standaardwaarden.
- De route volgt de volgorde van de regels in `beslissing`. De API geeft zelf geen beslisspoor terug.
- Op 9-12-2026 zijn er twee versies opgehaald (`3ae7ebbb…` en `7d1fc510…`). Op alle 28 combinaties geven ze dezelfde uitkomst. De voorbeeldbesluiten verwijzen naar de eerste versie.
- Of de spec op alle testgevallen gelijk uitkomt met de Java-code van RvIG, is nog niet vastgesteld.
- Alle personen zijn fictief en komen uit de testgevallen van RvIG.
