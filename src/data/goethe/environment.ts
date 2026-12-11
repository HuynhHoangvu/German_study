import type { GoetheExam, ObjectivePart, Question } from "./exam";

const match = (items: [string, number, string][]): Question[] =>
  items.map(([prompt, answer, evidence]) => ({ prompt, answer, evidence }));
const pick = (items: [string, string, string, string, number, string][]): Question[] =>
  items.map(([prompt, a, b, c, answer, evidence]) => ({ prompt, options: [a, b, c], answer, evidence }));

const lesen: ObjectivePart[] = [
  {
    title: "Lesen Teil 1 · Erfahrungsberichte",
    instruction: "Welche Person passt zur Aussage? Eine Person kann mehrfach gewählt werden.",
    labels: ["Mara", "Nils", "Eva", "Sven"],
    texts: [
      "Mara: Früher blieb am Freitag oft frisches Gemüse in unserem Laden übrig. Ein einfaches Rabattangebot kurz vor Ladenschluss half wenig, weil viele Kunden dann schon zu Hause waren. Seit wir die Kisten vorab online reservieren lassen, wissen die Leute, dass sich der Weg lohnt. Ich wollte eigentlich schon länger mit einer sozialen Einrichtung zusammenarbeiten. Für die tägliche Abholung fehlt ihr aber bisher eine Kühlmöglichkeit.",
      "Nils: Ich besaß lange kein Auto. Als meine Mutter Unterstützung brauchte, war ich versucht, eines zu kaufen. Zum Glück fand ich eine Station mit Gemeinschaftsautos in ihrer Nähe. Ich zahle mehr pro Stunde als früher für den Bus, spare aber die festen Kosten eines eigenen Wagens. Das Modell funktioniert für mich vor allem, weil ich die Besuche gut planen kann.",
      "Eva: Unser Haus wird bei Hitze schnell warm. Der Vermieter wollte zuerst Kühlgeräte einbauen. Wir schlugen stattdessen außen liegende Markisen vor. In einer Wohnung wurde die Lösung zunächst ausprobiert, bevor das ganze Haus ausgestattet wurde. Seitdem finde ich es leichter, andere Mieter für weitere Vorschläge zu gewinnen.",
      "Sven: Wir haben in der Nachbarschaft eine Kleidertauschbörse eröffnet. Beim ersten Termin brachten viele Leute beschädigte Kleidung, die niemand mitnehmen wollte. Daraufhin ergänzten wir den Tausch um einen Reparaturtisch. Ich kann kaum nähen, helfe aber beim Sortieren und habe dort Menschen kennengelernt, die ich trotz der kurzen Entfernung vorher nie getroffen hatte.",
    ],
    questions: match([
      ["Wer entschied sich für eine Lösung ohne laufende Fixkosten eines eigenen Fahrzeugs?",1,"Nils vermeidet die festen Kosten eines privaten Wagens."],
      ["Wer berichtet über einen erfolgreichen Versuch vor einer größeren Anschaffung?",2,"Eva beschreibt zuerst den Test in einer Wohnung."],
      ["Wessen ursprüngliches Verkaufsangebot hatte wenig Erfolg?",0,"Der Rabatt am Abend half Mara vor der Reservierung kaum."],
      ["Wer verbindet ein Angebot inzwischen mit praktischer Hilfe beim Ausbessern?",3,"Sven nennt den ergänzten Reparaturtisch."],
      ["Wer würde gern mit einer Organisation zusammenarbeiten, die zurzeit nicht entsprechend ausgestattet ist?",0,"Der Einrichtung fehlt bislang eine Kühlmöglichkeit."],
      ["Wer kann andere seit einer guten Erfahrung leichter überzeugen?",2,"Eva gewinnt andere Mieter leichter für Vorschläge."],
      ["Wer benötigt für seine Lösung planbare Termine?",1,"Nils kann die Besuche vorab planen."],
      ["Wer lernte durch das Projekt erstmals Menschen aus der unmittelbaren Umgebung kennen?",3,"Sven begegnete Nachbarn, die er vorher nie getroffen hatte."],
      ["Wer bietet an, Produkte vor einem Besuch zurücklegen zu lassen?",0,"Maras Kundschaft reserviert die Gemüsekisten online."],
    ]),
  },
  {
    title: "Lesen Teil 2 · Lückentext",
    instruction: "Ordnen Sie jeder Lücke einen Satz zu. Zwei Sätze passen nicht.",
    labels: [
      "Dieser Kontakt hätte ansonsten in jeder Straße einzeln aufgebaut werden müssen.",
      "Der Verein behielt sich deshalb eine Entscheidung bis zum Herbst vor.",
      "Für sie war eine Abholung am Vormittag kaum möglich.",
      "Das Problem lag vor allem an den unterschiedlichen Rückgabestellen.",
      "Damit war die nächste Änderung schon vor dem Winter finanziert.",
      "Dazu wurden die Becher mit einem einheitlichen Zeichen versehen.",
      "Die Zahl der Besucher war im Vorjahr erheblich gestiegen.",
      "Deshalb wurde zusätzlich ein später Termin eingerichtet.",
    ],
    texts: ["Mehrere Cafés wollten ihre Einwegbecher durch Mehrweg ersetzen. Bei den ersten Gesprächen stellte sich heraus, dass längst alle ähnliche Becher kauften, die Kunden sie aber nur im jeweiligen Geschäft zurückgeben konnten. [1] Die Cafés vereinbarten daher, Rückgaben unabhängig vom Kaufort anzunehmen. [2] Die Stadt vermittelte außerdem den Kontakt zum örtlichen Abholdienst. [3] Für die Abholung der gefüllten Sammelkisten wurden zunächst zwei feste Vormittage festgelegt. An diesen Tagen verkaufte ein Teil der Cafés jedoch erst ab Mittag. [4] Die Diskussion drehte sich nun nicht mehr um verschiedene Becher, sondern um Arbeitszeiten. [5] Nach dieser Anpassung kamen die meisten Betriebe mit dem Ablauf zurecht. Eine Firma übernahm schließlich die Kosten für zusätzliche Sammelboxen. [6]"],
    questions: match([
      ["Lücke 1",3,"Die Rückgabe war zuvor auf das jeweilige Geschäft beschränkt."],
      ["Lücke 2",5,"Das Zeichen macht Becher aus dem gemeinsamen System erkennbar."],
      ["Lücke 3",0,"Dieser Kontakt verweist auf den von der Stadt vermittelten Abholdienst."],
      ["Lücke 4",2,"Für sie steht für die Cafés, die erst am Mittag öffnen."],
      ["Lücke 5",7,"Der spätere Termin löst das unmittelbar zuvor genannte Problem."],
      ["Lücke 6",4,"Die finanzierte Änderung sind die zusätzlichen Sammelboxen."],
    ]),
  },
  {
    title: "Lesen Teil 3 · Reportage",
    instruction: "Wählen Sie die richtige Antwort.",
    labels: [],
    texts: ["Als der Schulgarten von Eichenried umgestaltet wurde, bestand der ursprüngliche Plan darin, neue Pflanzen für den Sachunterricht anzuschaffen. Ein Gespräch mit dem Hausmeister änderte jedoch die Richtung: Er erklärte, dass in trockenen Sommern viel Trinkwasser für die Beete verbraucht wurde. Die Schule baute deshalb einen Regenwasserspeicher ein. Seine Größe wurde anhand der verfügbaren Dachfläche berechnet, denn nur dort konnte das Wasser gesammelt werden. Damit auch jüngere Schülerinnen und Schüler mitmachen konnten, stellte man kleine Gießkannen bereit und beschriftete die Pflanzen mit gut lesbaren Symbolen. In den ersten Wochen bemerkte die Projektgruppe, dass manche Beete zu viel Wasser bekamen. Die Verantwortlichen hängten einen Wochenplan aus, in dem jede Gruppe ihre Arbeit einträgt. Seither kommt es seltener vor, dass zwei Gruppen dieselbe Stelle am selben Tag gießen. Einige Eltern wollten wissen, wie viel Geld die Schule spart. Verlässliche Zahlen gibt es noch nicht, da der Wasserverbrauch vor dem Projekt nur für das gesamte Gebäude erfasst wurde. Einen weiteren Nutzen sieht die Projektleitung darin, dass die Kinder jetzt mehr über Wetter und Boden lernen. Im nächsten Jahr soll ein Teil des Gartens auch Familien aus der Nachbarschaft offenstehen. Dazu ist eine Aufsicht nötig, die an den freien Nachmittagen von einem Verein organisiert werden könnte."],
    questions: pick([
      ["Was änderte den ursprünglichen Plan?","Ein Hinweis zum Verbrauch von Trinkwasser","Eine Vorschrift für Hausmeister","Die Absage der Pflanzenlieferung",0,"Der Hausmeister lenkte die Aufmerksamkeit auf das Gießwasser."],
      ["Wovon hing die Größe des Speichers ab?","Von der Anzahl der Beete","Von der Anzahl der Gruppen","Von der nutzbaren Dachfläche",2,"Die Dachfläche bestimmt, wie viel Regen aufgefangen werden kann."],
      ["Was erleichtert den jüngeren Kindern die Teilnahme?","Ein zusätzlicher Betreuungstag","Leichte Gießkannen und Symbole","Eine digitale Lernplattform",1,"Kleine Kannen und Symbole machen die Arbeit zugänglich."],
      ["Welchen Zweck hat der Wochenplan?","Er verhindert unnötiges mehrfaches Gießen.","Er berechnet automatisch den Wasserpreis.","Er reserviert Räume für die Eltern.",0,"Die Einträge zeigen, was bereits gegossen wurde."],
      ["Warum lässt sich die Ersparnis noch schwer bestimmen?","Der Wasserpreis ist unbekannt.","Das Projekt misst nur Regen.","Es fehlen frühere Messwerte speziell für den Garten.",2,"Früher wurde nur der Gesamtverbrauch erfasst."],
      ["Was muss vor einer Öffnung für Familien geklärt werden?","Wer die Aufsicht übernimmt","Wo das Wasser verkauft wird","Wer die Hausaufgaben betreut",0,"Der Verein könnte die notwendige Aufsicht organisieren."],
    ]),
  },
  {
    title: "Lesen Teil 4 · Kommentare",
    instruction: "Ordnen Sie jeder Überschrift einen Kommentar zu. Zwei Kommentare bleiben übrig.",
    labels: ["A","B","C","D","E","F","G","H"],
    texts: [
      "A · Die Sortierregeln hängen nur auf Deutsch im Hausflur. Bilder wären für Zugezogene und Kinder leichter zu verstehen.",
      "B · Der Baumarkt bietet zwar Workshops an, aber sie beginnen meist vormittags. Ein Abend pro Monat würde mehr Berufstätigen helfen.",
      "C · Warum sollen alle dieselbe Biotonne erhalten? Ein großer Haushalt braucht mehr Platz als jemand, der allein wohnt.",
      "D · Ich möchte wissen, ob der Müll nach der Abholung wirklich getrennt bleibt. Die Stadt könnte regelmäßig zeigen, wohin er gebracht wird.",
      "E · Ein neues Gerät verbraucht möglicherweise weniger Strom. Trotzdem sollte man vor dem Ersatz auch die Herstellung des neuen Geräts berücksichtigen.",
      "F · Jetzt findet jede Schule für sich Helfer für ihren Garten. Gemeinsam könnten die Schulen Material bestellen und die Ausgaben senken.",
      "G · Im Park fehlt ein sonniger Platz, an dem Eltern mit kleinen Kindern bequem sitzen können.",
      "H · Ich kaufe Saatgut gern auf dem Markt, weil mir die Verkäuferinnen sagen können, wann es ausgesät werden sollte.",
    ],
    questions: match([
      ["Beschaffung gemeinsam organisieren",5,"Gemeinsame Bestellungen könnten Kosten senken."],
      ["Größen an tatsächlichen Bedarf anpassen",2,"Der Kommentar schlägt unterschiedliche Tonnengrößen vor."],
      ["Den Weg der Abfälle nachvollziehbar machen",3,"Der Verbleib nach der Abholung soll offengelegt werden."],
      ["Reparaturkurse für Berufstätige zugänglich machen",1,"Ein Abendtermin wäre für Berufstätige erreichbar."],
      ["Auch den Aufwand der Produktion berücksichtigen",4,"Der Text weist auf die Herstellung des neuen Geräts hin."],
      ["Hinweise ohne Sprachbarriere anbieten",0,"Bilder sollen die schriftlichen Regeln ergänzen."],
    ]),
  },
  {
    title: "Lesen Teil 5 · Hinweise zum Leihgarten",
    instruction: "In welchem Abschnitt finden Sie die Information?",
    labels: ["A · Zugang", "B · Wasser", "C · Geräte"],
    texts: [
      "A · Gäste tragen sich beim ersten Besuch in die Liste am Eingang ein. Kinder unter zwölf Jahren benötigen die Begleitung einer erwachsenen Person.",
      "B · Zum Gießen steht der Regenwasserspeicher zur Verfügung. Wenn er leer ist, muss die zuständige Person am Eingang informiert werden.",
      "C · Gartengeräte können während der Öffnungszeiten genutzt werden. Vor dem Zurückstellen müssen Erde und Pflanzenreste entfernt werden.",
    ],
    questions: match([
      ["Was ist vor der Rückgabe von Werkzeug zu beachten?",2,"Geräte müssen von Erde und Pflanzenresten befreit werden."],
      ["Wer muss mit jüngeren Kindern kommen?",0,"Unter zwölf Jahren ist eine erwachsene Begleitperson nötig."],
      ["Was macht man, wenn kein Regenwasser mehr vorhanden ist?",1,"Die zuständige Person am Eingang wird informiert."],
    ]),
  },
];

const hoeren: ObjectivePart[] = [
  {
    title: "Hören Teil 1 · Fünf Situationen", instruction: "Sie hören jeden Abschnitt einmal. Pro Abschnitt gibt es zwei Aufgaben.",
    labels: ["Richtig", "Falsch"], plays: 1,
    texts: [
      "A: Kann ich mein altes Handy im Rathaus abgeben? B: Heute leider nicht. Der Sammelwagen steht bis fünf auf dem Marktplatz. A: Muss ich vorher einen Termin machen? B: Nein, kommen Sie einfach vorbei.",
      "A: Verkauft ihr die übrig gebliebenen Brote morgen günstiger? B: Normalerweise ja, aber heute sind alle schon für die Nachbarschaftsküche reserviert. Morgen backen wir erst ab zehn. A: Dann komme ich nach der Arbeit wegen eines frischen Brots.",
      "A: Die Müllabfuhr kommt wegen des Feiertags später, richtig? B: Ja, statt am Freitag am Samstag. Die Glascontainer werden wie gewohnt geleert. A: Gut, dann stelle ich die Tonne am Freitagabend raus.",
      "A: Unser Reparaturkurs ist voll. Möchten Sie auf die Warteliste? B: Wann gäbe es sonst einen Platz? A: In zwei Wochen am Mittwoch, der Termin ist noch frei. B: Dann nehme ich den Mittwoch statt der Warteliste.",
      "A: Der Spaziergang beginnt am Westtor. B: Aber die Bushaltestelle dort wird umgebaut. A: Stimmt, steigen Sie deshalb eine Station früher am Hallenbad aus. Von dort sind es fünf Minuten zu Fuß.",
    ],
    questions: [
      ...match([["1 · Das Handy kann heute direkt im Rathaus abgegeben werden.",1,"Das Rathaus nimmt es heute nicht an."]]),
      ...pick([["1 · Was muss man für den Sammelwagen tun?","Vorher anrufen.","Ohne Termin zum Marktplatz gehen.","Eine Gebühr überweisen.",1,"Man kann ohne Termin vorbeikommen."]]),
      ...match([["2 · Die Restbrote gehen heute an die Nachbarschaftsküche.",0,"Die Brote sind bereits für die Küche reserviert."]]),
      ...pick([["2 · Was will die Kundin kaufen?","Ein frisches Brot","Eine Kuchenbestellung","Ein vergünstigtes Restbrot",0,"Sie plant nach der Arbeit ein frisches Brot zu kaufen."]]),
      ...match([["3 · Die Müllabfuhr verschiebt sich auf Samstag.",0,"Statt Freitag wird am Samstag abgeholt."]]),
      ...pick([["3 · Was bleibt gleich?","Der Feiertag","Der Termin für die Mülltonne","Die Leerung der Glascontainer",2,"Die Glascontainer werden wie gewohnt geleert."]]),
      ...match([["4 · Am Mittwoch in zwei Wochen gibt es noch einen Platz.",0,"Für diesen Termin ist noch Platz."]]),
      ...pick([["4 · Was entscheidet der Interessent?","Er lässt sich auf die Warteliste setzen.","Er bucht den freien Mittwoch.","Er sucht einen anderen Anbieter.",1,"Er wählt den Mittwoch statt der Warteliste."]]),
      ...match([["5 · Der Spaziergang beginnt am Hallenbad.",1,"Der Treffpunkt bleibt das Westtor."]]),
      ...pick([["5 · Warum soll man eine Station früher aussteigen?","Die übliche Haltestelle wird umgebaut.","Der Spaziergang beginnt früher.","Die Buslinie fährt nicht bis zum Hallenbad.",0,"Die Haltestelle am Westtor wird umgebaut."]]),
    ],
  },
  {
    title: "Hören Teil 2 · Interview", instruction: "Sie hören das Interview zweimal. Wählen Sie zu jeder Frage eine Antwort.", labels: [], plays: 2,
    texts: ["Moderator: Frau Weber, Sie haben eine Werkstatt für gebrauchte Fahrräder aufgebaut. Wie kam es dazu? Weber: Ein Schrotthändler erzählte mir, dass er jeden Monat Dutzende reparierbare Fahrräder bekommt. Das war der Ausgangspunkt. Wir sammeln die Räder inzwischen an zwei festen Orten. Allerdings nehmen wir nur solche an, die sich noch sicher instand setzen lassen. Wer sie abgibt, erhält dafür kein Geld. Dafür ist der Dienst unkompliziert. Moderator: Wer repariert die Räder? Weber: Freiwillige arbeiten mit einer ausgebildeten Mechanikerin zusammen. Bevor ein Rad verliehen wird, prüft die Fachkraft Bremsen und Beleuchtung. Moderator: Leihen nur Schüler aus? Weber: Nein. Wir haben zwar mit Schulklassen begonnen, aber jetzt können auch Erwachsene Räder ausleihen, etwa um einen neuen Arbeitsweg zu testen. Moderator: Wollen Sie eine zweite Filiale eröffnen? Weber: Vorerst nicht. Wir möchten zuerst die Öffnungszeiten am Abend erproben, darunter einen Termin am Donnerstag. Danach sehen wir, ob es dafür regelmäßigen Bedarf gibt. Unsere größte Ausgabe ist übrigens nicht der Raum. Am meisten kosten die passenden Ersatzteile, vor allem wenn das alte Modell nicht mehr hergestellt wird."],
    questions: pick([
      ["Was gab den Anstoß zur Werkstatt?","Ein Bericht über reparierbare Schrotträder","Ein Kaufangebot einer Schule","Eine gesetzliche Änderung",0,"Der Schrotthändler berichtete über reparierbare Räder."],
      ["Welche Räder werden angenommen?","Alle Räder unabhängig vom Zustand","Räder, die sicher instand zu setzen sind","Ausschließlich neue Fahrräder",1,"Nicht sicher reparierbare Räder werden ausgeschlossen."],
      ["Wer führt die Sicherheitsprüfung durch?","Die erste Person, die das Rad leiht","Eine freiwillige Gruppe allein","Eine ausgebildete Mechanikerin",2,"Bremsen und Licht prüft die Fachkraft."],
      ["Was änderte sich bei der Zielgruppe?","Erwachsene können ebenfalls ausleihen.","Schüler können keine Räder mehr leihen.","Nur Berufspendler sind zugelassen.",0,"Das Angebot wurde von Schulklassen auf weitere Nutzer ausgeweitet."],
      ["Was wird zuerst getestet?","Eine Filiale auf dem Land","Abendliche Öffnungszeiten","Ein neuer Preis für die Leihe",1,"Abendtermine werden vor einer weiteren Filiale erprobt."],
      ["Was verursacht die größten Ausgaben?","Der Raum","Die Werbung","Die Beschaffung geeigneter Ersatzteile",2,"Für manche älteren Räder sind Teile teuer."],
    ]),
  },
  {
    title: "Hören Teil 3 · Diskussion", instruction: "Hören Sie das Gespräch einmal. Wer vertritt welche Meinung?", labels: ["Moderator", "Daria", "Mehmet"], plays: 1,
    texts: ["Moderator: Im Neubauviertel soll eine gemeinsame Paketstation entstehen. Bisher halten Lieferwagen an mehreren Eingängen. Wir sollten allerdings bedenken, dass nicht jede Sendung in ein Fach passt. Daria: Ich bin dafür. Viele Menschen sind tagsüber nicht zu Hause. Eine Paketstation im Viertel ermöglicht die Abholung nach Feierabend. Wichtig wäre mir dabei, dass man kein eigenes Smartphone braucht. Mehmet: Ich sehe vor allem ein Problem mit dem Standort. Wenn er nur über die steile Treppe erreichbar ist, nützt die Station älteren Menschen wenig. Ich würde einen Platz in der Nähe der Bushaltestelle wählen. Moderator: Mich interessiert auch, ob die Bewohner verschiedener Häuser die Station tatsächlich ähnlich oft nutzen. Die Ergebnisse sollten getrennt nach Wohnblock ausgewertet werden. Daria: Außerdem sollte man Verpackungen in der Nähe abgeben können. Dazu wäre ein Behälter für Karton sinnvoll. Mehmet: Wir sollten erst eine kleine Anlage erproben. Je nachdem, wie voll die Fächer an verschiedenen Wochentagen werden, können wir später weitere Module kaufen."],
    questions: match([
      ["Wer verweist darauf, dass manche Pakete zu groß sein könnten?",0,"Der Moderator spricht die begrenzte Fachgröße an."],
      ["Wer spricht sich gegen eine Pflicht zur Nutzung eines Smartphones aus?",1,"Daria möchte eine Möglichkeit ohne eigenes Smartphone."],
      ["Wer warnt vor einem schlecht zugänglichen Standort?",2,"Mehmet nennt die steile Treppe."],
      ["Wer will Daten nach den einzelnen Gebäuden vergleichen?",0,"Der Moderator schlägt die Auswertung nach Wohnblock vor."],
      ["Wer regt an, Kartons direkt vor Ort zu sammeln?",1,"Daria schlägt einen Behälter für Karton vor."],
      ["Wer möchte die erforderliche Größe erst im Betrieb feststellen?",2,"Mehmet empfiehlt eine kleine Anlage zum Erproben."],
    ]),
  },
  {
    title: "Hören Teil 4 · Vortrag", instruction: "Hören Sie den Vortrag zweimal. Wählen Sie die jeweils passende Antwort.", labels: [], plays: 2,
    texts: ["Guten Abend. Unser Projekt zur Begrünung von Haltestellen begann mit einem einfachen Problem: Auf manchen Strecken sind die Wartezeiten besonders lang, und an sonnigen Tagen fehlte an den Haltestellen Schatten. Zunächst überlegten wir, überall dieselben Pflanzengefäße aufzustellen. Die Idee wurde verworfen, weil an einigen Orten unterirdische Leitungen liegen und der Platz unterschiedlich groß ist. Stattdessen untersuchten wir zuerst die Bedingungen an jeder Haltestelle. Bei der Auswahl der Pflanzen achteten wir auf geringen Wasserbedarf. Größere Bäume hätten zwar mehr Schatten gespendet, hätten aber tiefe Wurzeln entwickeln müssen. Wir entschieden uns darum teilweise für Kletterpflanzen an flachen Gestellen. Für die ersten drei Standorte stellte die Stadt das Material bereit. Die Arbeit übernahmen Beschäftigte eines lokalen Betriebs in ihrer bezahlten Arbeitszeit. Eine Initiative aus dem Viertel gießt im Sommer zusätzlich. Nach der ersten Saison baten wir Fahrgäste um Rückmeldungen. Viele begrüßten die grüne Umgebung, doch einige kritisierten, dass ein Gefäß den Blick auf die Fahrplananzeige teilweise verdeckte. Vor der nächsten Saison wird es deshalb versetzt. Wir messen außerdem die Temperatur nicht nur direkt an den Pflanzen, sondern auch an vergleichbaren Haltestellen ohne Begrünung. Erst dann können wir einschätzen, ob der Unterschied auf das Projekt zurückgeht. Für weitere Standorte liegt die Priorität bei Haltestellen mit vielen Umsteigern, denn dort warten Menschen häufiger länger. Die Erweiterung erfolgt schrittweise, damit die Pflege mitwachsen kann."],
    questions: pick([
      ["Welches Problem gab den Anstoß?","An Haltestellen fehlte Schatten.","Busse hielten an falschen Orten.","Die Fahrpreise waren zu hoch.",0,"Lange Wartezeit bei Sonne war das Problem."],
      ["Warum wurden standardisierte Gefäße verworfen?","Lieferanten verlangten zu hohe Preise.","Die Standorte unterschieden sich.","Die Pflanzen blühten zu selten.",1,"Leitungen und Platzbedarf variieren nach Standort."],
      ["Welches Kriterium war bei den Pflanzen wichtig?","Möglichst kräftige Wurzeln","Blüten im Winter","Geringer Wasserbedarf",2,"Die Auswahl sollte den Pflegeaufwand begrenzen."],
      ["Wer stellte Material für die Teststandorte bereit?","Die Stadt","Der lokale Betrieb","Die Initiative aus dem Viertel",0,"Die anderen Beteiligten halfen bei der Arbeit oder Bewässerung."],
      ["Warum wird ein Gefäß versetzt?","Um Reparaturen an einer Leitung zu ermöglichen.","Um die Fahrplananzeige sichtbar zu machen.","Um einen größeren Baum zu pflanzen.",1,"Das Gefäß verdeckte teilweise die Anzeige."],
      ["Wozu dienen Messungen an unbegrünten Haltestellen?","Zur Berechnung der Buspreise.","Zur Bewertung der Anzeige.","Als Vergleich für den Effekt der Begrünung.",2,"Der Vergleich hilft bei der Beurteilung des Projektbeitrags."],
      ["Wo sollen weitere Standorte bevorzugt entstehen?","An wichtigen Umsteigepunkten","In Straßen mit vielen Gärten","An den kleinsten Haltestellen",0,"Umsteiger warten dort häufiger länger."],
      ["Warum wird das Projekt schrittweise erweitert?","Damit das Personal neue Fahrpläne lernen kann.","Damit die Pflegekapazität ausreicht.","Damit alle Gefäße dieselbe Größe haben.",1,"Die Pflege soll mit der Zahl der Standorte wachsen."],
    ]),
  },
];

export const environment: GoetheExam = {
  id: "umwelt-01", title: "Umwelt und Nachhaltigkeit", source: "original",
  themes: ["umwelt", "konsum", "verkehr", "stadtland", "bildung"], lesen, hoeren,
  schreiben: [
    { title: "Schreiben Teil 1 · Forumsbeitrag", words: 150, minutes: 50, prompt: "Schreiben Sie einen Forumsbeitrag zum Thema „Reparieren statt neu kaufen“.",
      points: ["Äußern Sie Ihre Meinung zum Reparieren von Alltagsgegenständen.", "Begründen Sie, warum viele Menschen trotzdem neue Geräte kaufen.", "Nennen Sie Alternativen zum Neukauf.", "Erläutern Sie Vor- und Nachteile dieser Alternativen."],
      hints: ["Eigene Position mit Bedingung formulieren", "Zwei verschiedene Alternativen vergleichen", "Ein konkretes Beispiel nennen"],
      sample: "Meiner Ansicht nach sollte man defekte Alltagsgeräte häufiger reparieren lassen. Wenn bei einer Lampe lediglich der Schalter kaputt ist, wäre es schade, das ganze Gerät wegzuwerfen. Eine Reparatur spart in solchen Fällen Material und verlängert die Nutzungsdauer.\n\nDass trotzdem oft neu gekauft wird, hat nachvollziehbare Gründe. Viele Geschäfte liefern innerhalb eines Tages, während eine Werkstatt erst nach einer Woche einen Termin anbieten kann. Außerdem befürchten manche Käufer, dass die Reparatur fast genauso teuer wird wie ein neues Gerät.\n\nEine Möglichkeit wäre, zunächst einen Kostenvoranschlag einzuholen. Man kann so anhand konkreter Zahlen entscheiden, muss aber unter Umständen bereits für die Prüfung bezahlen. Eine zweite Möglichkeit besteht darin, ein Gerät auszuleihen oder gebraucht zu kaufen. Wer eine Bohrmaschine nur gelegentlich benötigt, spart dadurch Platz und Anschaffungskosten. Der Nachteil ist, dass das gewünschte Modell nicht immer verfügbar ist.\n\nFür mich hängt die Entscheidung deshalb davon ab, wie stark das Gerät beschädigt ist und wie oft ich es brauche. Ein Netz gut erreichbarer Werkstätten würde Reparaturen jedenfalls erleichtern." },
    { title: "Schreiben Teil 2 · Formelle Nachricht", words: 100, minutes: 25, prompt: "Sie haben einen Raum für eine Tauschbörse reserviert. Die Räumlichkeiten reichen nach der Anmeldung deutlich mehrerer Gruppen nicht aus. Schreiben Sie an den zuständigen Herrn König.",
      points: ["Erklären Sie die Situation.", "Beschreiben Sie den benötigten Platz.", "Schlagen Sie eine Änderung vor.", "Bitten Sie um eine zeitnahe Rückmeldung."],
      hints: ["Adressat und Betreff im Text erkennbar", "Konkrete Anforderungen und Frist nennen"],
      sample: "Sehr geehrter Herr König,\n\nfür unsere Tauschbörse am kommenden Samstag habe ich den kleinen Raum im Erdgeschoss reserviert. Inzwischen haben sich jedoch drei weitere Gruppen angemeldet, sodass wir mit ungefähr vierzig Personen rechnen. Wir benötigen daher Platz für mindestens acht Tische sowie einen freien Durchgang neben der Tür.\n\nWäre es möglich, stattdessen den Veranstaltungssaal zu nutzen? Sollte dieser bereits vergeben sein, könnten wir auch zwei benachbarte Räume belegen und die Annahme der Gegenstände vom eigentlichen Tausch trennen. Wir würden unsere Helfer entsprechend einteilen.\n\nKönnten Sie mir bitte bis Donnerstagmittag mitteilen, welche Lösung möglich ist? Dann kann ich alle Teilnehmenden rechtzeitig informieren.\n\nMit freundlichen Grüßen\nMai Nguyen" },
  ],
  sprechen: [
    { title: "Sprechen Teil 1 · Kurzvortrag", minutes: 4, prompt: "Wählen Sie eines der Themen und halten Sie einen Kurzvortrag. Beantworten Sie anschließend eine Rückfrage.",
      options: ["A · Verpackungen im Alltag vermeiden", "B · Auf dem Arbeitsweg Ressourcen sparen"],
      points: ["Beschreiben Sie mehrere Möglichkeiten.", "Bewerten Sie die Vor- und Nachteile.", "Erläutern Sie eine Möglichkeit genauer."],
      hints: ["Kriterien für den Vergleich wählen", "Eine Rückfrage mit Beispiel beantworten"],
      sample: "Ich möchte über Verpackungen im Alltag sprechen. Wer einen eigenen Beutel mitnimmt oder Obst lose kauft, kann einfache Veränderungen sofort umsetzen. Der Aufwand ist gering, aber lose Produkte sind nicht überall verfügbar. Eine weitere Möglichkeit ist Mehrweg mit Pfand. Besonders sinnvoll finde ich ein gemeinsames System für verschiedene Cafés. Dann muss man den Becher nicht dorthin zurückbringen, wo man ihn gekauft hat. Dafür braucht es jedoch verlässliche Sammelstellen und klare Hygieneabläufe. Schließlich kann man Waren in größeren Packungen kaufen. Das verringert Verpackung pro Portion, lohnt sich aber nur, wenn der Inhalt rechtzeitig verbraucht wird. Insgesamt würde ich Mehrweg dort fördern, wo Rückgaben leicht in den Alltag passen." },
    { title: "Sprechen Teil 2 · Diskussion", minutes: 5, prompt: "Sollten Geschäfte für Einwegverpackungen einen Aufpreis verlangen?",
      points: ["Nennen Sie Argumente auf beiden Seiten.", "Reagieren Sie auf Einwände.", "Fassen Sie den gemeinsamen Stand am Ende zusammen."],
      hints: ["Preis und Zugänglichkeit abwägen", "Einen Einwand aufgreifen und weiterführen"],
      sample: "A: Ein Aufpreis könnte dazu führen, dass mehr Menschen einen Mehrwegbecher verwenden.\nB: Das kann funktionieren, aber nur wenn es eine verfügbare Alternative gibt. In kleinen Orten ist die Rückgabe oft schwierig.\nA: Dann sollte der Aufpreis mit einem gemeinsamen Rückgabenetz verbunden sein.\nB: Damit könnte ich einverstanden sein, wenn die Regel zunächst an wenigen Orten erprobt wird.\nA: Wir einigen uns also auf einen Versuch mit gut erreichbaren Rückgabestellen." },
  ],
};
