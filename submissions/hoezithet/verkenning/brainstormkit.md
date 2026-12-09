# Brainstormkit: vijf gezinnen, één vraag

Team HoeZitHet · OneGov #3 · Challenge 4 Open Algoritme

**De vraag:** wat moet deze ouder weten om te kunnen kiezen tussen *het zo laten*, *een gegeven laten verbeteren* of *bezwaar maken*? En wat zou de eigenaar van het algoritme hiervan moeten horen?

Alle personen zijn fictief en komen uit de testgevallen van de Rijksdienst voor Identiteitsgegevens (RvIG). Gezag raakt aan gevoelige gezinssituaties. Ook met fictieve personen gaan we er zorgvuldig mee om.

Overzicht en het klikbare stroomschema: [verkenningspagina](https://edx-rosa.github.io/HoeZitHet/submissions/hoezithet/verkenning/).

## Zo gebruik je de kit (30 tot 45 minuten)

1. **Lezen (5 min).** Elk teamlid neemt een of twee gezinnen.
2. **In de schoenen van de ouder (10 min).** Beantwoord per gezin de drie vragen onderaan de kaart. Schrijf op wat de ouder *voelt* en *wil weten*, niet wat de wet zegt.
3. **Delen (10 min).** Wat valt op? Waar verschillen de gezinnen? Waar is uitleg het hardst nodig?
4. **Kiezen (10 min).** Welke laag pakken we, en welke casus wordt onze demo?

## Het algoritme in één plaatje

```mermaid
flowchart TD
    V([Wie heeft het gezag over dit kind?]) --> S1{1. Woont het kind<br/>in het buitenland?}
    S1 -- ja --> NTB1[Gezag niet te bepalen]
    S1 -- nee --> S2{2. Helemaal geen gezag?<br/>meerderjarig, overleden}
    S2 -- ja --> GZH[Geen gezaghouder]
    S2 -- nee --> S3{3. Heeft een rechter<br/>beslist?}
    S3 -- ja --> UIT[Uitspraak telt,<br/>tenzij later adoptie,<br/>huwelijk of ontkenning]
    UIT -. datum onbekend .-> NTB2[Gezag niet te bepalen]
    S3 -- nee --> S4{4. Hoeveel ouders,<br/>en een relatie?}
    S4 -- twee, gehuwd --> GOG[Gezamenlijk<br/>ouderlijk gezag]
    S4 -- twee, geen relatie --> ERK{Erkend voor<br/>of na 2023?}
    ERK -- voor --> EOG1[Eenhoofdig:<br/>geboortemoeder]
    ERK -- na --> GOG
    ERK -. geboortemoeder onbekend .-> NTB3[Gezag niet te bepalen]
    S4 -- één --> EOG2[Eenhoofdig, of samen<br/>met partner]
    S4 -- geen --> TGG1[Tijdelijk geen gezag]
    GOG --> B{Mag de gezaghouder het<br/>uitoefenen? niet minderjarig,<br/>curatele, overleden}
    EOG1 --> B
    EOG2 --> B
    UIT --> B
    B -- nee --> TGG2[Naar de ander, voogdij,<br/>of tijdelijk geen gezag]

    classDef ntb fill:#fbeee4,stroke:#b4531a,color:#7a3510;
    classDef tgg fill:#f6e4ea,stroke:#a23a5a,color:#6e2039;
    classDef ok fill:#e6f3eb,stroke:#2f7a4f,color:#1d4d31;
    class NTB1,NTB2,NTB3 ntb;
    class TGG1,TGG2 tgg;
    class GOG,EOG1,EOG2 ok;
```

Vereenvoudigd naar de [leeswijzer van RvIG](https://github.com/BRP-API/brp-api-gezag/blob/main/features/specs/README.md#leeswijzer-afleidingsregels). Het algoritme geeft alleen *informatie*. Het *besluit* (bijvoorbeeld over het paspoort) neemt de gemeente.

---

## Gezin 1 · Bert, de gewone situatie

> Gerda en Aart zijn acht jaar geleden getrouwd. Hun zoon Bert is daarna geboren. Gerda vraagt een paspoort voor hem aan.

| | |
|---|---|
| **Uitkomst** | Gezamenlijk ouderlijk gezag: Gerda en Aart samen |
| **Wat telde** | Twee juridische ouders, getrouwd vóór de geboorte |
| **Gevolg paspoort** | Toestemming van allebei nodig |
| **Testgeval** | `twee-ouders-met-relatie:19` |

**Waarom deze casus?** Dit is de nulmeting. Hier gaat alles goed. Hoeveel uitleg wil iemand eigenlijk als er niets aan de hand is? Te veel uitleg kan ook onrust geven.

1. Wat wil Gerda weten, en wat niet?
2. Moet de uitleg hier anders zijn dan bij een probleem?
3. Wat heeft de eigenaar van het algoritme hier nodig?

---

## Gezin 2 · Mees, staat ingeschreven als "woont in het buitenland"

> Mark en Marlies zijn getrouwd. Hun zoon Mees van tien is in Nederland geboren en nooit verhuisd naar het buitenland. Toch staat hij ingeschreven in de RNI, de registratie voor mensen die niet in Nederland wonen. Mark vraagt een paspoort voor hem aan, en de aanvraag loopt vast.

| | |
|---|---|
| **Uitkomst** | Gezag niet te bepalen |
| **Toelichting van het algoritme** | "Gezag kan niet worden bepaald omdat minderjarige niet in Nederland woont." |
| **Wat telde** | Alleen: Mees staat in de RNI, en is minderjarig. Al het andere maakte niet uit. |
| **Huidige vervolgstap** | "Wij vragen u om een uittreksel uit het gezagsregister." |
| **Testgeval** | `gezag-meerderjarige/meerderjarige-rni:18` (de casus uit de challenge) |

**Waarom deze casus?** Mark leest dit en denkt: "maar we wonen gewoon hier." Is dit een fout in een gegeven? Dan is *gegeven laten verbeteren* de snelste weg, niet bezwaar. En helpt een uittreksel uit het gezagsregister überhaupt bij dít probleem?

1. Wat moet Mark als eerste lezen?
2. Welke van de drie keuzes (zo laten, verbeteren, bezwaar) past hier, en hoe weet hij dat?
3. Wat zou RvIG of de gemeente hiervan moeten horen?

---

## Gezin 3 · Bert, de datum ontbreekt

> Bert is geadopteerd door Gerda en Aart. Eerder heeft een rechter een uitspraak over zijn gezag gedaan, maar de datum van die uitspraak staat niet in de BRP. Het algoritme kan daardoor niet zien of de adoptie de uitspraak opzij zet.

| | |
|---|---|
| **Uitkomst** | Gezag niet te bepalen |
| **Toelichting van het algoritme** | "Gezag kan niet worden bepaald omdat relevante gegevens ontbreken. Het gaat om de volgende gegevens: ingangsdatum geldigheid van gezagsverhouding." |
| **Wat telde** | Een uitspraak van de rechter zonder datum, en een latere adoptie |
| **Testgeval** | `gezag-minderjarige/3.1-recente-gebeurtenis-adoptie:136` |

**Waarom deze casus?** Hier weet het algoritme *precies* welk gegeven mist. Dat is goud: de uitleg kan zeggen wat er aangevuld moet worden, en waar. En het is een signaal voor de eigenaar (laag 2).

1. Hoe zeg je "er mist een datum" zonder dat het klinkt als een verwijt?
2. Wie moet het gegeven aanvullen: de ouders, de gemeente, de rechtbank?
3. Hoe wordt dit een herbruikbaar signaal en geen losse klacht?

---

## Gezin 4 · Bert, twee moeders

> Bert is eind 2022 geboren. Ariana en Gerda zijn vanaf zijn geboorte allebei zijn juridische ouder. Ze zijn nooit getrouwd geweest. Voor kinderen die vóór 2023 erkend zijn, heeft de *geboortemoeder* het gezag, maar de BRP legt niet vast wie van de twee Bert gebaard heeft.

| | |
|---|---|
| **Uitkomst** | Gezag niet te bepalen |
| **Toelichting van het algoritme** | "Gezag kan niet worden bepaald omdat niet kan worden vastgesteld welke ouder de geboortemoeder is." |
| **Wat telde** | Twee ouders zonder relatie, geboorte vóór 2023, geen geboortemoeder vast te stellen |
| **Testgeval** | `twee-ouders-geen-relatie:73` |

**Waarom deze casus?** Er is niets fout aan dit gezin of aan de gegevens. Het is een grens van de registratie. Een uitleg die hier "klopt er iets niet?" vraagt, kan pijnlijk zijn. Hier helpt een uittreksel uit het gezagsregister wél.

1. Hoe leg je dit uit zonder dat het voelt als "jullie gezin past niet in het systeem"?
2. Wat is hier de vervolgstap, en is bezwaar ooit zinvol?
3. Is dit iets wat de eigenaar van het algoritme moet weten?

---

## Gezin 5 · Bert, ouders onder curatele

> Gerda en Aart zijn getrouwd en staan allebei onder curatele: een rechter heeft bepaald dat iemand anders hun zaken regelt. Daardoor mogen zij op dit moment het gezag over Bert niet uitoefenen.

| | |
|---|---|
| **Uitkomst** | Tijdelijk geen gezag |
| **Toelichting van het algoritme** | "Tijdelijk geen gezag omdat beide ouders onder curatele staan." |
| **Wat telde** | Twee gehuwde ouders, allebei in het curateleregister |
| **Huidige vervolgstap** | "Er is op dit moment niemand die toestemming kan geven. Wij nemen contact met u op." |
| **Testgeval** | `bevoegdheid-tot-gezag:20:2` |

**Waarom deze casus?** Wie vraagt hier eigenlijk het paspoort aan, en wie leest de uitleg? Een kwetsbare situatie, waar toon en kanaal (brief, MijnOverheid, een mens aan de telefoon) extra tellen. Een sterke casus voor laag 3.

1. Wie is hier de lezer van de uitleg?
2. Welk kanaal en welk moment passen hierbij?
3. Wat mag een chatbot hier wél en níet zeggen?

---

## Na de brainstorm: kies een richting

| Laag | Wat we zouden bouwen | Sterkste casus |
|---|---|---|
| **1 Motivering** | Een uitleg die alleen de bepalende gegevens toont, in gewone taal, met een vervolgstap per *reden* in plaats van per uitkomst | Gezin 2 en 3 |
| **2 Audit trail** | Elke zin herleidbaar, en een signaal aan de eigenaar als de registratie of een gegeven tekortschiet | Gezin 3 |
| **3 Dienstverlening** | Het moment en het kanaal: uitleg vóór het besluit, via MijnOverheid, met een duidelijke route naar verbeteren of bezwaar | Gezin 2 en 5 |

Bekijk een testgeval zelf (na de setup in [START_HERE.md](../../../START_HERE.md)):

```bash
cd tooling
python -m openalgoritme.specs show gezag-meerderjarige/meerderjarige-rni:18
python -m openalgoritme.explain --scenario gezag-meerderjarige/meerderjarige-rni:18
```
