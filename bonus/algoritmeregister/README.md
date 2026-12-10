# Algoritmeregister 2.0: concept

**Bonus, geen onderdeel van onze indiening.** [Bekijk de pagina](https://edx-rosa.github.io/HoeZitHet/submissions/hoezithet/bonus/algoritmeregister/)

Mock-up van een registratie in het Algoritmeregister voor het gezagsalgoritme, als het algoritme als uitvoerbare spec bestaat. Geen echte pagina van het register. De pagina is bewust schoon gehouden, zoals een burger hem zou zien: zonder uitleg over wat er nieuw is.

Drie toevoegingen aan de huidige registratie:
1. **Uitvoerbare regels met versie**: een link naar de spec `gezag` op LemmaBase en de hash van de versie die geldt.
2. **Probeer het zelf**: vragen in de taal van een gezin, berekend met de echte regels via de openbare Lemma-API. De pagina zegt erbij dat het een vereenvoudiging is en hoeveel testgevallen van RvIG de vragen dekken.
3. **Route per besluit**: een link in een besluit opent de pagina in casusstand, met de route van die casus en de versie van de regels die bij het besluit gold. De link bevat alleen de antwoorden op de vragen, geen persoonsgegevens. Is er sindsdien een nieuwere versie, of is de spec vervangen, dan zegt de pagina of die voor deze situatie dezelfde uitkomst geeft.

Daarnaast vult de pagina drie gaten uit `docs/registration-check.md` aan: de mogelijke uitkomsten, de besluiten die de uitkomst gebruiken (R06) en een route voor burgers (R08).

## Hoe de pagina tot stand komt

Volgens het [stappenplan](stappenplan.md). Alles wat de pagina over het algoritme zegt, staat in één **vertaalbestand**, `uitleg/gezag.yaml`: de vragen, de vertaling naar de invoer van de spec, de vaste waarden, de teksten per uitkomst, "wat kunt u doen" en de paginateksten. Elk item heeft een bron en een veld `goedgekeurd`. De paginacode (`register.js`, `vertaling.js`) weet niets over gezag; alleen `index.html` noemt welk vertaalbestand hij toont.

Drie controles:
- **A. Regels gelijk aan de code**: door de beheerder van de spec, aangeleverd als `controles/controle-a.json`. Nu: nog niet bekend.
- **B. Vertaling gelijk aan de testgevallen**: `controle-b.cjs` met de adapter `controles/testgevallen-gezag.cjs`.
- **C. Elk item herleidbaar**: in `bouw.py`.

## Draaien

```bash
python bouw.py              # controle C, en uitleg/*.yaml -> uitleg/*.js
node precompute.cjs gezag   # alle antwoordcombinaties via de API -> uitkomsten.js (ca. 5 min)
node controle-b.cjs         # controle B via de API -> controles/controle-b.js
python serve.py             # http://localhost:8791/  (rekent live)
```

De Lemma-API stuurt geen CORS-headers mee. Een pagina in de browser kan de API dus niet zelf aanroepen. `serve.py` serveert de pagina en geeft de aanroep door. Open je `index.html` direct, of staat de pagina op GitHub Pages, dan gebruikt hij de vooraf berekende uitkomsten in `uitkomsten.js`.

## Bestanden

| Bestand | Wat |
|---|---|
| `stappenplan.md` | Hoe een organisatie met haar LLM van spec naar deze pagina komt |
| `uitleg/gezag.yaml` | Het vertaalbestand voor de spec `gezag` (concept) |
| `uitleg/gezag-beslissing.yaml` | De vorige versie, voor de spec `beslissing` (vervangen op 9-12-2026) |
| `uitleg/*.js` | Gegenereerd door `bouw.py` |
| `vertaling.js` | De motor: antwoorden naar invoer, uitkomst naar tekst, de route. Algemeen |
| `register.js` | De pagina. Algemeen |
| `index.html` | De opmaak van de pagina; kiest het vertaalbestand |
| `bouw.py` | Controle C en het omzetten van de vertaalbestanden |
| `precompute.cjs` | Rekent alle antwoordcombinaties door via de API |
| `controle-b.cjs` | Controle B. Algemeen |
| `controles/testgevallen-gezag.cjs` | Adapter voor controle B: leest de testgevallen van RvIG als gezinsantwoorden |
| `controles/controle-*.json`, `.js` | Uitslagen van de controles |
| `uitkomsten.js` | Vooraf berekende uitkomsten per spec-versie (gegenereerd) |
| `bronnen/` | Het schema van elke gebruikte spec-versie, voor controle C |
| `serve.py` | Lokale server die de API-aanroep doorgeeft |
| `thema.css`, `vendor/` | NL Design System (zie `vendor/README.md`) |

## Stijl

De pagina is gebouwd met het NL Design System: de componenten van de community (`@utrecht/component-library-css`) op het voorbeeldthema (`@nl-design-system-unstable/voorbeeld-design-tokens`). `thema.css` zet het paarse accent van dat thema om naar de blauwe schaal van hetzelfde thema en voegt de lettertypen toe. Er is bewust geen Rijkshuisstijl gebruikt (geen logo, geen lint), zodat de pagina niet voor een echte overheidspagina kan doorgaan.

## Aannames en grenzen

- Ouder 1 is de moeder (geboortemoeder), ouder 2 de vader. Wat niet gevraagd wordt, krijgt een vaste waarde; de pagina noemt ze onder "Vaste waarden" in de controlelaag.
- De route: de vragen en hun volgorde zijn door het team afgeleid uit de regels. De tussenuitkomsten ("volgens de regels") berekent de API.
- Controle B leest de testgevallen met een tweede vertaling (de adapter), geschreven door Claude. Per testgeval staan de antwoorden en de aannames in `controles/controle-b.json`.
- Niets is goedgekeurd door RvIG of een gemeente. Alle teksten zijn concept.
- Alle personen zijn fictief en komen uit de testgevallen van RvIG.

## Versies

Op 9-12-2026 rond 22:00 verving de beheerder van de spec `beslissing` (versies `3ae7ebbb…` en `7d1fc510…`) door een nieuwe spec `gezag` (versie `72050a6d…`) met andere invoer. De vertaling naar `beslissing` is bewaard als `uitleg/gezag-beslissing.yaml`; op alle 2304 antwoordcombinaties geeft die dezelfde invoer als de oorspronkelijke code. Opent iemand de pagina met een link van een besluit dat met `beslissing` is genomen, dan laat de casusstand zien wat `gezag` voor dezelfde situatie zegt.
