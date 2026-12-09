# Overdracht pitchdeck (9-12-2026)

Voor de collega die het pitchdeck van team HoeZitHet maakt, met een schone context. Dit document is een wegwijzer en een lijst van wat nergens anders staat. Het mag weg zodra het deck is ingediend.

## Waar je bent

- Map: `submissions/hoezithet/avond-sessie-9-12-rosa/` in de repo HoeZitHet. Werk hier.
- Branch: `main`, lokaal. Niets van deze map is gecommit of gepusht; Rosa doet dat later zelf. Niet committen, pushen of publiceren zonder haar akkoord.
- Er is nog geen deck. Rosa wil dat je haar **eerst vragen stelt** voordat je iets maakt.

## Lees eerst

1. `visie.md` (in deze map): de visie die het deck vertelt.
2. `../../../EVENT.md`, kop "Submission" en "How judging works": de eisen aan de inzending en hoe er gejureerd wordt.
3. `../../../docs/judging-criteria.md`: Must, Should, Should not en Could van deze challenge.
4. `../PROJECT.md`: het teamplan, de keuze voor Lemma, de aandachtspunten (o.a. neutraliteit over Lemma).
5. `../teksten/casussen.md`: drie burgercasussen om teksten voor te schrijven (te vroeg erkend, moeder onder curatele, geboren in Duitsland). Staat in een lokale commit van Rosa die nog niet gepusht is.
6. `../verkenning/brainstormkit.md`: vijf fictieve gezinnen uit de testgevallen, met het algoritme in één plaatje.
7. `overdracht-1-casus-speeltuin.md` en `overdracht-3b-herhaalbaar-proces.md` (in deze map; de mock-up van richting 3 staat in `algoritmeregister/`): twee collega's die tegelijk werken aan materiaal dat in het deck kan.

## Het verhaal dat Rosa voor ogen heeft

In haar eigen volgorde (9-12-2026):

1. **De brede waarom.** De overheid gebruikt steeds meer algoritmes, en dat is handig. Rosa ziet een visualisatie: links iemand die op de ouderwetse manier handmatig heel veel gegevens moet doorgeven en checken, rechts een API-aanroep naar de BRP en dan, woepla, een uitslag van het algoritme.
2. **Maar:** we willen inzicht in onze algoritmes. Zo begrijpen we waarom ze tot een uitslag komen, kunnen we ze controleren en weten we wat de opties zijn voor de burger.
3. **De brug naar het idee:** algoritmes op één uniforme, controleerbare manier vastleggen, zodat instellingen nieuwe algoritmes kunnen toevoegen. Hier komt het werk van de collega van richting 3 (concept voor algoritmes.overheid.nl). Dit is de basis.
4. **Daarop: vertaallagen per belanghebbende.** De cases naar de burger zijn het belangrijkste. Toon voorbeelden van hoe het werkt, ook in onduidelijke situaties, waarin echt de waardevolle informatie naar boven komt: zowel "waarom?" als "wat kan ik doen?".
5. **Bonus** (alleen als er ruimte is): de laag van de ambtenaar die op de case zit, een dashboard over hoe het algoritme wordt gebruikt, of de medewerker van de klantenservice.
6. **Generaliseren:** laten zien dat de aanpak werkt voor diverse overheidsalgoritmes, en voor aanvragen die meerdere algoritmes nodig hebben.

Prioriteit volgens Rosa: de burgervoorbeelden (punt 4) wegen het zwaarst.

## Eisen aan de inzending

Uit `EVENT.md` en `CHALLENGE.md`:
- **Pitchdeck: max. 10 slides**, als PDF of link. **Pitch: max. 3 minuten.**
- Indienen op Alkemio vóór **donderdag 10 december 2026, 14:00**. Daar horen ook bij: een link naar een publieke repository met open source licentie en een README die zegt hoe je het werk draait, en een korte uitleg van aanpak, aannames en beperkingen, inclusief wat gesimuleerd is.
- Eerste ronde 14:00-15:00: pitch voor de jury en de challenge-eigenaren van deze challenge. Jury met expertise in bestuursrecht, algoritmes en AI, en open source.
- Finale 15:45 (vier finalisten): de grote jury scoort 1 tot 5 op impact, haalbaarheid, digitale autonomie, open source potentieel, aansluiting bij de challenge en presentatie ("helder en overtuigend voor een breed publiek").

Hoe het verhaal op de criteria landt (zie `docs/judging-criteria.md`):
- **M1 en M2** (Must): minstens één concreet besluit van casus tot begrijpelijke motivering, zonder juridisch jargon. Punt 4 van het verhaal moet dit laten zien.
- **S1** (beslisspoor en audit trail), **S3** (herbruikbaar sjabloon) en **C4** (tweede algoritme): punt 3 en 6. In `todo.md` staat het idee van een tweede spec `reisdocument-minderjarige`; dat zou punt 6 concreet maken.
- **C3** (heeft bezwaar zin, en wanneer krijgt de burger de uitleg): punt 4.
- **X1 en X2** (Should not): geen juridisch waterdichte tekst die niets uitlegt, en geen technische perfectie boven begrijpelijkheid.

## Wat nergens anders staat

- **Gevoeligheid.** `CHALLENGE.md` vraagt zorg bij het onderwerp: gezag raakt aan scheidingen en rechterlijke uitspraken, ook bij fictieve personen. Alleen fictieve personen uit de testgevallen.
- **Neutraliteit en belang.** Lemma is het voorbeeld van een standaard, niet het enige antwoord. Ben, die de spec schreef, is medeoprichter van LemmaBase; het team zegt dat zelf (`PROJECT.md`).
- **Digitale autonomie** is een criterium in de finale. Voorbeeld van een vraag die de jury kan stellen: hangt de overheid zo niet af van één platform? Dit hulpmiddel heeft gezien dat de Lemma-engine open source is (Apache 2.0) en ook lokaal kan draaien; hoe het team dit in het deck wil brengen, is niet besproken.
- **Wat de laag van LemmaBase zelf is.** Uit het gesprek: LemmaBase is de motor en het archief (te vergelijken met wetten.overheid.nl), niet het scherm voor de burger. Het formulier op LemmaBase volgt de BRP en is niet geschikt om aan burgers te tonen.
- **Toestemmingen.** Rosa gaf toestemming om in deze map te werken. Niet om te committen, te pushen, te publiceren of iets in te dienen.

## Valkuilen

- Tien slides in drie minuten is ongeveer achttien seconden per slide. Rosa's verhaal heeft zes delen plus een bonus; de bonus past waarschijnlijk niet in de pitch zelf. Bespreek met Rosa wat in de pitch komt en wat alleen in de inzending of de demo.
- Richting 1 en 3 zijn in aanbouw bij twee andere collega's, in de submappen `speeltuin/` en `algoritmeregister/` van deze map. Kijk in hun `README.md` wat er staat; hun overdrachten kunnen achterlopen op wat er al gebouwd is. Wijzig niets in die submappen. Afstemmen gaat via Rosa.
- Stap 1 in `PROJECT.md` (de spec testen tegen alle testgevallen van RvIG) staat nog op to do. Noem de spec in het deck dus niet "gelijk aan Java" zolang dat niet getest is.
- "Gezag niet te bepalen" betekent niet dat niemand gezag heeft, alleen dat de BRP het niet kan zeggen. Formuleer het zo.

## Eerste stap voor de nieuwe sessie

Lees de bronnen 1 tot en met 4, het verhaal hierboven en de `README.md` in `speeltuin/` en `algoritmeregister/`. De bronnen 5 tot en met 7 lees je zodra je met de inhoud van de slides bezig bent. Stel Rosa dan je vragen, bij voorkeur als klikbare opties. Open punten die in deze sessie niet besproken zijn:
- de vorm en het gereedschap (PowerPoint, Google Slides, PDF uit HTML);
- de taal van het deck (Nederlands of Engels);
- wie pitcht, en of er binnen de drie minuten een live demo zit;
- welke burgercasussen de hoofdrol krijgen (bijvoorbeeld uit `casussen.md`);
- hoe de visualisatie links/rechts eruit moet zien (tekening, schema, animatie);
- welke bonuslaag, als die er al in komt;
- waar het deck komt te staan (een bestand in deze map, of Google Slides);
- of de korte uitleg van aanpak, aannames en beperkingen voor Alkemio ook bij jouw taak hoort.
