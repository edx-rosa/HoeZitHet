# Visie: uitlegbare algoritmes bij overheidsbesluiten

**Versie 0.1** · 9-12-2026
- 0.1: eerste vastlegging van de visie, na denksessie van Rosa met Claude.

Context: hackathon OneGov #3, challenge *Open Algoritme* (zie `../../../CHALLENGE.md`). Use case: het gezagsalgoritme in de BRP API, gebruikt bij de aanvraag van een reisdocument voor een kind.

## Het probleem in één alinea

De overheid beantwoordt aanvragen van burgers met hulp van algoritmes. Bij een aanvraag kunnen nul, één of meerdere algoritmes een rol spelen. Dat bespaart tijd en is betrouwbaar, maar het moet transparant zijn: de burger moet begrijpen waarop een beslissing rust, welke vervolgstappen er zijn en of bezwaar zin heeft. Binnen de overheid moeten algoritmes te begrijpen en te controleren zijn, en moet de klantenservice een beslissing kunnen toelichten.

## 1. Een deterministische, deelbare basis

**Keuze.** Onder alles ligt één systeem waarin deterministische algoritmes op een uniforme manier worden vastgelegd. Het is deelbaar tussen overheidsinstellingen en nieuwe algoritmes kunnen worden toegevoegd.

**Waarom.** Zo ontstaat een algoritme dat alle belanghebbenden kunnen begrijpen, en is er één bron van waarheid waarop de uitleglagen bouwen.

## 2. De basis levert meer dan een uitkomst

**Keuze.** Per beslissing geeft de basis:
- de **uitkomst**;
- het **beslisspoor**: welke regels geraakt zijn, welke gegevens zijn gebruikt en uit welke bron;
- een **contrafactische uitleg**: wat er anders had moeten zijn voor een andere uitkomst. Deze wordt deterministisch berekend.

**Waarom.** Het contrafactische deel geeft precies de handelingsopties van de burger. De LLM hoeft die dan niet te verzinnen, alleen te kiezen en te verwoorden.

## 3. Eerst de invoer, dan de logica

**Keuze.** De uitleg maakt zichtbaar op welke geregistreerde gegevens de uitkomst rust, zodat de burger kan nagaan of die kloppen.

**Waarom.** Voor de burger is "klopt wat er over mij geregistreerd staat?" vaak de meest bruikbare vervolgstap, eerder dan de redenering van het algoritme zelf.

## 4. Vertaallagen per belanghebbende

**Keuze.** Bovenop de basis komen lagen die de uitkomst vertalen:
- **Burger, getrapt.** Eerst een paar zinnen (in de brief of direct na het formulier), met doorklikken naar meer: hoe het algoritme werkt, hoe over jou is beslist en welke handelingsopties je hebt.
  - **WIL weten**: wat je nodig hebt om snel verder te kunnen.
  - **MAG weten**: waar je juridisch recht op hebt, bijvoorbeeld als je bezwaar of beroep overweegt.
- **Ambtenaar en klantenservice**: wat zij willen weten om de brief goed te versturen en de burger verder te helpen.
- **Controle**: algoritmes moeten binnen de overheid begrepen en gecontroleerd kunnen worden.

**Waarom.** Welke factoren je in één of enkele zinnen noemt, vraagt inleving in de situatie en de handelingsopties van een persoon. Dat is meer dan logica.

## 5. De rol van de LLM

**Keuze.** De LLM zit in de vertaallaag, vooral voor de WIL-laag en de klantenservice. De MAG-laag blijft zo deterministisch mogelijk: sjablonen plus het beslisspoor.

**Waarom.** De keuze welke factoren je noemt heeft zelf juridisch gewicht: laat de LLM een factor weg die de burger had kunnen corrigeren, dan is dat schade. De juridisch relevante tekst blijft zo controleerbaar, de empathie zit waar die het meest oplevert. Relevant kader: motiveringsplicht (art. 3:46 en 3:47 Awb), art. 22 AVG, het Algoritmeregister.

**Tradeoff.** Minder vrijheid voor de LLM in de MAG-laag, in ruil voor controleerbaarheid.

## Open vragen

- Laten we de burger iets weten over het algoritme als de uitkomst niet blokkerend is (bijvoorbeeld: het paspoort kan gewoon worden uitgegeven)? Of alleen op verzoek?
- Wordt de deelbare basis een technische standaard, of vooral een werkwijze?
- Wat wil een ambtenaar of klantenservicemedewerker concreet weten? Nog niet uitgewerkt.
- Hoe controleren we dat de LLM in de WIL-laag geen relevante factor weglaat?
- Op welke laag van de challenge (motivering, audit trail, service) leggen we de focus, of laten we zien hoe ze samenhangen?
