# Overdracht poortvraag: ontwerp van het begin van "Probeer het zelf" (10-12-2026)

Voor de agent die dit oppakt met een schone context. Dit document is een wegwijzer en een
lijst van wat nergens anders staat. Het mag weg zodra Rosa een ontwerp voor de poortvraag
heeft gekozen en dat in de proefversie staat.

## De opdracht

Op de pagina van het algoritmeregister (gezag) staat in de sectie "Probeer het zelf" nu
eerst een **poortvraag**: "Geldt een van deze dingen voor het kind?", met 7 vinkjes
(adoptie, twee moeders of twee vaders, enzovoort). Vinkt iemand er een aan, dan krijgt die
geen berekende uitkomst maar een verwijzing naar het eigen besluit of de gemeente.

Rosa vindt dat een goede toevoeging, omdat de pagina zo inclusiever wordt: wie niet in de
tien vragen past, krijgt niet stellig een verkeerd antwoord. Maar ze vindt het **niet
gebruiksvriendelijk**. Ze wil een scherpe, creatieve UI-blik: denk mee, vergelijk een paar
ontwerpen en kom met advies. Bouwen van de gekozen variant komt pas daarna.

## Waar je bent

- Repo `C:\Users\ratsm\Documents\HoeZitHet`, branch `main`.
- **De proefversie:** `submissions/hoezithet/avond-sessie-9-12-rosa/algoritmeregister-poort/`.
  Die is **niet gecommit**: ze staat alleen op deze computer.
- De proefversie is de eenvoudige versie van de pagina (zie Valkuilen), met de poortvraag
  erbij. Bekijken kan zonder server: open `algoritmeregister-poort/index.html` als bestand.
  De pagina gebruikt dan de vooraf berekende uitkomsten, en alle combinaties werken.
- **Geverifieerd** (Edge via Playwright, alleen 1280 px breed): de poortvraag aan- en
  uitvinken, de verwijzing, het tonen en verbergen van de tien vragen, de tabel met de
  controles, geen fouten in de console. `python bouw.py` geeft voor gezag 84 items, 84 met
  bron, 29/29 invoervelden, ok.
- **Niet geverifieerd:** smal scherm (mobiel), toetsenbord en schermlezer, en hoe echte
  mensen de vinkjes lezen.

## Lees eerst

1. `algoritmeregister-poort/uitleg/gezag.yaml`, het blok `poort:` (staat net boven
   `vragen:`). Daar staan alle teksten: de vraag, de 7 onderdelen, de verwijzing, de
   kanttekening `registratie` (die staat onder elke uitkomst) en `andere_vraag` (alleen een
   bak in de telling, de burger ziet die niet). Elk onderdeel heeft `vangt`: de redenen uit
   controle B die het afvangt.
2. `algoritmeregister-poort/register.js`. Zoek op `PO`, `buckets()`, `const gate` en het
   begin van `update()`. Daar worden de poortvraag getoond, de verwijzing afgehandeld en de
   testgevallen in bakken verdeeld.
3. `algoritmeregister-poort/controles/controle-b.json`, veld `buiten_de_vragen`: de 27
   redenen waarom testgevallen buiten de tien vragen vallen, met aantallen. Daaruit komen
   de 7 onderdelen.
4. `algoritmeregister-poort/stappenplan.md` (voor achtergrond, alleen als het nodig is): het
   proces waar deze pagina het voorbeeld van is.

## Wat nu

1. Kijk zelf als burger naar het begin van "Probeer het zelf", op breed en smal scherm.
2. Stel Rosa eerst minstens 3 vragen, liefst als klikbare opties (zie "Eerste stap").
3. Maak dan 3 ontwerpen die je naast elkaar kunt bekijken, met je advies als eerste, en
   laat Rosa kiezen. De skill `feature-research` is precies voor dit soort werk (online
   onderzoek, zelfkritiek op de huidige stand, drie live opties, dan pas bouwen).
   `frontend-design:frontend-design` kan helpen bij de visuele keuzes.
4. Pas na Rosa's keuze: de gekozen variant in de proefversie bouwen.

Wacht op een go van Rosa: de vragen in stap 2, de keuze in stap 3, en elke commit of push.

## Wat nergens anders staat

**Wat dit hulpmiddel zelf al zag aan zwakke plekken** (een beginpunt, geen conclusie):
- Iedereen leest eerst 7 uitzonderingen voordat de echte vragen beginnen. De gewone burger,
  voor wie niets geldt, krijgt de meeste last.
- Het onderdeel over het huwelijk is lang en juridisch.
- Wie niet weet dat zijn situatie bijzonder is, vinkt niets aan. De poortvraag helpt alleen
  wie zichzelf herkent.
- Een lijst van "uitzonderingen" kan voelen als: u hoort er niet bij.
- De verwijzing is alles-of-niets: één vinkje en alle vragen verdwijnen.

**Vaste grenzen voor elk ontwerp:**
- **De meting moet blijven werken.** Op de pagina staat: "59 berekend, de andere 181 vallen
  buiten deze vragen, en bij elk daarvan staat waarom". In de tabel staat "0 onverklaard".
  Dat werkt doordat elk onderdeel `vangt` heeft. `buckets()` vergelijkt met `startsWith`: een
  reden telt mee als hij begint met een waarde uit `vangt` (zo vangt "onvolledige datum" alle
  redenen "onvolledige datum 2019..." enzovoort). Voeg je onderdelen samen, splits je ze of
  herschrijf je een `vangt`-tekst, controleer dan dat elke reden uit `buiten_de_vragen` nog
  zo gevangen wordt. Anders telt de pagina zelf een geval als onverklaard. Een ontwerp dat
  niet meer alles-of-niets is, vraagt waarschijnlijk ook een andere telling.
- **Alle teksten staan in het vertaalbestand,** met `bron` en `goedgekeurd`. `register.js` is
  algemeen en noemt gezag, ouders, RvIG of de gemeente nergens. Draai na elke wijziging van
  de YAML `python bouw.py` (in de map van de proefversie). Dat maakt `uitleg/gezag.js` en
  doet controle C.
- **NL Design System:** de pagina gebruikt Utrecht-componenten met het voorbeeldthema (map
  `vendor/`) plus `thema.css`. Taal op B1-niveau, voor burgers.
- **Er is niets goedgekeurd.** Alle `goedgekeurd` blijven `null`. Dat is een besluit van Rosa.
- **De teksten mogen meeveranderen.** Formulering hoort bij de gebruiksvriendelijkheid
  (het onderdeel over het huwelijk is een kandidaat). Ze blijven concept.
- **Hoe je de opties naast elkaar zet, kies je zelf:** een kopie per optie of een wisselaar
  in één kopie. Kies wat Rosa het makkelijkst laat vergelijken.

**Toestemmingen en grenzen:**
- Bouwen mag alleen in `algoritmeregister-poort/`, of in nieuwe mappen voor de opties,
  naast die map in `avond-sessie-9-12-rosa/`. Rosa vroeg om een versie om te bekijken,
  niet om een nieuwe standaard.
- Niet committen of pushen zonder dat Rosa erom vraagt. Een push van de map
  `algoritmeregister/` verandert de openbare link
  https://edx-rosa.github.io/HoeZitHet/submissions/hoezithet/avond-sessie-9-12-rosa/algoritmeregister/
  (GitHub Pages publiceert vanaf `main`, en de repo is openbaar).
- `algoritmeregister/` en `algoritmeregister-v1/` niet aanraken.
- API-aanroepen naar LemmaBase zijn voor dit werk niet nodig: de tien vragen veranderen
  niet en alle uitkomsten zijn al berekend.

**Open, en niet voor jou om te beslissen:**
- Of de poortvraag de standaard wordt in `algoritmeregister/` (en daarmee online).
- Wie de eenvoudige versie in `algoritmeregister/` commit (zie Valkuilen).

**Werkwijze met Rosa:** Nederlands; verwijs naar jezelf als "dit hulpmiddel"; bij een keuze
3 opties met je advies voorop; bij ontwerpwerk eerst minstens 3 vragen; kijk zelf naar een
pagina voordat je Rosa de link geeft; geen em-dash; elk eindbericht eindigt met een
vetgedrukte statusregel.

## Valkuilen

- **In `algoritmeregister/` staan wijzigingen die niet gecommit zijn** (vanaf 10-12, 11:17;
  niet gemaakt door de vorige sessie). Rosa noemt die versie "de nieuwe standaard, die
  eenvoudiger is". Van welke sessie ze komen en of ze af zijn, is niet bekend: vraag het
  Rosa als het ertoe doet. Kenmerken: geen voorbeeldbesluiten, geen markeringen van wat nieuw is, de kop
  "Algoritmeregister". De proefversie is daarop gebouwd. Als die map nog verandert, lopen
  de proefversie en de standaard uit elkaar. Vergelijk ze dan eerst met
  `diff -rq --exclude=__pycache__ algoritmeregister algoritmeregister-poort`. Op 10-12
  verschilden precies de 7 bestanden van de poortvraag (yaml, gebouwde js, register.js,
  index.html, thema.css, controle-c). Verschilt er meer, vraag Rosa dan of de proefversie
  moet meebewegen.
- **In de eenvoudige versie zijn de bronregels verborgen** (dat hangt aan de klasse
  `show-new` op `<body>`, die er niet meer op staat). Het onderdeel `bron` van de poortvraag
  zie je dus niet op de pagina, maar controle C controleert het wel.
- **Werk je met `git archive` of kopieën, let dan op de regeleinden:** bestanden kunnen met
  CRLF binnenkomen, en dan matchen bewerkingen die op `\n` zoeken niet meer.
- **Een lokale server** (`python serve.py`, poort 8791) is alleen nodig om live te rekenen.
  Die server werd op 9-12 door het systeem gestopt toen het geheugen bijna op was. Voor dit
  werk volstaat het bestand.
- **Twee wegen die zijn afgewezen:**
  - Losse extra vragen per uitzondering (bijvoorbeeld een adoptievraag): de pagina wordt
    dan steeds langer voor iedereen.
  - Alles afdekken met vragen die alleen verschijnen als ze nodig zijn: dat is volledig,
    maar zwaar om te onderhouden en te controleren.

  Rosa koos een standaard die te begrijpen blijft, met een uitgang voor wie er niet in past.

## Eerste stap voor de nieuwe sessie

Open `algoritmeregister-poort/index.html#probeer` in Edge, eerst op 1280 px breed en dan op
390 px breed. Doorloop de poortvraag als drie burgers: een gewoon gezin, een adoptievader
die niet getrouwd is, en iemand bij wie gegevens "in onderzoek" staan zonder dat die het
weet. Schrijf de knelpunten op, en stel Rosa daarna minstens 3 klikbare vragen voordat je
ontwerpt, bijvoorbeeld:

- voor wie de poortvraag vooral is;
- hoeveel ruimte de poortvraag mag innemen;
- of het alles-of-niets mag blijven.
