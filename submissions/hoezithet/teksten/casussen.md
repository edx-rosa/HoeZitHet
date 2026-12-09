# Burgerteksten: drie casussen om zelf te schrijven

Team HoeZitHet · 9 december 2026

We schrijven eerst zelf teksten voor wat een burger te zien krijgt na een aanvraag waarbij het gezag telt. Pas daarna bouwen we een templatesysteem dat zulke teksten vanuit Lemma maakt. Deze drie casussen zijn de oefenstof.

## Afspraken

- **Context:** een ouder vraagt bij de gemeente een paspoort aan voor een kind. Daarvoor is toestemming nodig van iedereen met gezag (Paspoortwet, artikel 34).
- **Twee versies per casus:** wat de aanvrager direct op de website ziet, en de brief die later komt. Zo kan de overheid kiezen.
- **Lezer:** de aanvrager.
- **Opbouw:** uitkomst, waarom, wat kun je doen.
- **Taal:** B1.
- **Wat we terugbrengen:** de teksten, plus een paar regels over wat we lastig vonden.
- **Schrijfpagina:** de teksten noteren we op de artifactpagina, waar ze bewaard worden en Claude ze kan lezen.

De casussen komen letterlijk uit de testgevallen van RvIG ([data/rvig-gezag/scenarios.json](../../../data/rvig-gezag/scenarios.json), EUPL-1.2). De namen zijn de fictieve namen van RvIG.

## Casus 1: Twee dagen te vroeg erkend

Testgeval `twee-ouders-geen-relatie:50`

- **Situatie:** Aart en Gerda wonen samen. Ze zijn nooit getrouwd geweest en hebben nooit een geregistreerd partnerschap gehad. Hun zoon Bert is geboren op 29-11-2022. Aart heeft Bert op 30-12-2022 erkend. **Aart** vraagt een paspoort aan voor Bert.
- **Uitkomst:** Gerda heeft alleen het gezag (eenhoofdig ouderlijk gezag). Aart heeft geen gezag.
- **Waarom:** Bij een erkenning vóór 1 januari 2023 krijgt de vader niet vanzelf gezag. Bij een erkenning na die datum wel.
- **Opdracht:** Schrijf de tekst voor Aart. Hij is waarschijnlijk verrast. Er is wel iets aan te doen: de ouders kunnen samen gezamenlijk gezag laten registreren.

## Casus 2: Moeder staat onder curatele

Testgeval `bevoegdheid-tot-gezag:11`

- **Situatie:** Gerda en Aart zijn getrouwd en hebben een zoon, Bert. Gerda staat onder curatele. **Aart** vraagt een paspoort aan voor Bert.
- **Uitkomst:** Aart heeft alleen het gezag (eenhoofdig ouderlijk gezag).
- **Waarom:** Iemand die onder curatele staat, mag geen gezag hebben.
- **Opdracht:** Schrijf de tekst voor Aart. Voor de aanvraag is dit goed nieuws, want alleen Aart hoeft toestemming te geven. Toch is het een gevoelig onderwerp. Hoeveel zeg je over Gerda, en hoe?

## Casus 3: Geboren in Duitsland

Testgeval `immigrant:53`

- **Situatie:** Gerda en Aart zijn nooit getrouwd geweest. Bert is geboren op 14-10-2019 in Duitsland. Aart heeft hem op 30-11-2019 erkend. Op 6-1-2023 is het gezin naar Nederland verhuisd. **Gerda** vraagt een paspoort aan voor Bert.
- **Uitkomst:** Het gezag is niet te bepalen.
- **Waarom:** Bert heeft in het buitenland gewoond. Volgens de Nederlandse gegevens zou Gerda alleen het gezag hebben. Maar Aart kan in Duitsland ook gezag hebben gekregen, en dat staat niet in de Nederlandse registratie.
- **Opdracht:** Schrijf de tekst voor Gerda. De uitkomst is "we weten het niet", en dat ligt niet aan haar. Wat moet ze nu doen?

## Waarom deze drie

Ze geven samen drie soorten uitkomsten:

1. een "nee" waar de burger iets aan kan doen (casus 1);
2. een "ja" met een gevoelige reden erachter (casus 2);
3. een "we weten het niet" waarbij de overheid het probleem bij de burger legt (casus 3).

## Open punt

In [data/besluiten/reisdocument-minderjarige.yaml](../../../data/besluiten/reisdocument-minderjarige.yaml) staat bij "niet te bepalen": vraag een uittreksel uit het gezagsregister aan. In casus 3 helpt dat waarschijnlijk niet, want gezag dat in Duitsland is geregeld, staat niet in het Nederlandse gezagsregister. Dit moet nog juridisch worden nagekeken.
