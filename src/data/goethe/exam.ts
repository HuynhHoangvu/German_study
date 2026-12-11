export type Question = {
  id?: string;
  prompt: string;
  answer: number;
  optionIds?: string[];
  evidence: string;
  options?: string[];
};

export type ObjectivePart = {
  title: string;
  instruction: string;
  example?: string;
  texts: string[];
  labels: string[];
  questions: Question[];
  plays?: number;
  audioSchedule?: { previewSeconds: number; betweenPlaysSeconds: number; afterSeconds: number }[];
};

const matching = (rows: [string, number, string][]): Question[] =>
  rows.map(([prompt, answer, evidence]) => ({ prompt, answer, evidence }));
const choices = (rows: [string, string[], number, string][]): Question[] =>
  rows.map(([prompt, options, answer, evidence]) => ({ prompt, options, answer, evidence }));

export type ProductiveTask = {
  title: string;
  minutes: number;
  words?: number;
  prompt: string;
  options?: readonly string[];
  roleCards?: { role: string; options: { id: string; title: string; points: string[] }[] }[];
  points: readonly string[];
  hints: readonly string[];
  sample?: string;
};

export type GoetheExam = {
  id: string;
  title: string;
  source: "original";
  themes: readonly string[];
  lesen: readonly ObjectivePart[];
  hoeren: readonly ObjectivePart[];
  schreiben: readonly ProductiveTask[];
  sprechen: readonly ProductiveTask[];
};

export const exam: GoetheExam = {
  id: "bildung-04",
  title: "Bibliotheken, Lernen und Zusammenleben",
  source: "original",
  themes: ["bildung", "freizeit", "stadtland", "technologie", "kultur"],
  lesen: [
    {
      title: "Lesen Teil 1 · Vier Erfahrungsberichte",
      instruction: "Wer äußert sich wie? Ordnen Sie jede Aussage einer Person zu. Personen können mehrfach gewählt werden.",
      labels: ["Aylin", "Ben", "Carla", "David"],
      texts: [
        "Aylin: Als ich neu in der Stadt war, habe ich donnerstags im Sprachcafé Deutsch geübt. Anfangs wollte ich lieber einen Kurs besuchen, aber die lockeren Gespräche haben mir die Angst vor Fehlern genommen. Mittlerweile betreue ich selbst einen Tisch. Die Bücher leihe ich fast nie aus. Für mich ist die Bibliothek vor allem ein Treffpunkt.",
        "Ben: Zu Hause wohnen wir auf engem Raum. Wenn meine Kinder nachmittags spielen, kann ich mich schlecht auf meine Weiterbildung konzentrieren. Deshalb reserviere ich in der Bibliothek einen Arbeitsplatz. Seit die Buchung auch per Telefon möglich ist, klappt das besser. Ich würde allerdings gern länger bleiben, denn dienstags muss ich schon um sechs gehen.",
        "Carla: Ich lebe außerhalb der Stadt. Seit dem Fahrplanwechsel dauert die Fahrt in die Innenstadt fast eine Stunde. Zum Glück kann ich viele Hörbücher digital ausleihen. Für die Einführung musste ich einmal persönlich erscheinen. Heute zeige ich meiner Mutter, wie sie die App bedient. Mir fehlt eigentlich nur eine bessere Auswahl an älteren Titeln.",
        "David: Beim ersten Reparaturtreffen brachte ich eine Lampe mit, die längst im Müll gelandet wäre. Ich wusste nicht, dass man in der Bibliothek auch Werkzeuge ausleihen kann. Inzwischen repariere ich manches selbst. Zwar dauert es bisweilen länger als ein Neukauf, doch gerade der Austausch mit erfahrenen Leuten macht für mich den Reiz aus.",
      ],
      questions: matching([
        ["Wer hat dort gelernt, freier in einer Fremdsprache zu sprechen?",0,"Aylin verlor im Sprachcafé die Angst vor Fehlern."],
        ["Wer wünscht sich längere Öffnungszeiten?",1,"Ben muss dienstags früher gehen, als ihm lieb ist."],
        ["Wer vermeidet dank digitaler Angebote einen langen Weg?",2,"Carla kann Hörbücher zu Hause ausleihen."],
        ["Wer hat einen Gegenstand vor dem Wegwerfen bewahrt?",3,"David hat eine Lampe zum Reparaturtreffen gebracht."],
        ["Wer braucht einen ruhigen Lernplatz außerhalb der Wohnung?",1,"Zu Hause lenken Ben die spielenden Kinder ab."],
        ["Wer findet bestimmte ältere Medien schwer?",2,"Carla wünscht sich mehr ältere Titel."],
        ["Wer ist von der Teilnahme zur Betreuung übergegangen?",0,"Aylin betreut mittlerweile einen Tisch."],
        ["Wer nimmt für eine nachhaltige Lösung gelegentlich mehr Zeit in Kauf?",3,"David repariert auch dann, wenn ein Neukauf schneller wäre."],
        ["Wer profitiert von einer telefonischen Reservierung?",1,"Ben bucht seinen Arbeitsplatz inzwischen auch per Telefon."],
      ]),
    },
    {
      title: "Lesen Teil 2 · Textlücken",
      instruction: "Welche Sätze passen in die Lücken? Zwei Sätze bleiben übrig.",
      labels: ["Allerdings brauchten diese Gruppen deutlich unterschiedliche Bedingungen.", "Die Zahl der gedruckten Bücher ging dagegen seit Jahren zurück.", "Seitdem wird der Raum von beiden Gruppen regelmäßig genutzt.", "Deshalb entschied sich die Leitung für eine Testphase.", "Eine endgültige Entscheidung fiel deshalb erst nach einer weiteren Beobachtungsphase.", "Das Projekt musste noch vor der Eröffnung abgebrochen werden.", "Damit ließ sich die Lärmbelastung im offenen Bereich deutlich verringern.", "Dafür nutzte das Team einen Raum, der bisher als Lager diente."],
      texts: ["Die Zweigstelle am Markt hatte immer mehr Anfragen für Gruppenarbeit und stilles Lernen. Für einen Ausbau fehlte jedoch das Geld. [1] Sechs Wochen lang sollte ein umgebauter Bereich zeigen, wie viel Platz tatsächlich nötig war. [2] Dort konnten die Möbel ohne große Umbauten neu angeordnet werden. In den ersten Tagen kamen sowohl Lerngruppen als auch Menschen, die Ruhe suchten. [3] Deshalb zog die Gruppenarbeit hinter eine Glastür. An der Tür wurde zusätzlich eine Dichtung angebracht. [4] Trotzdem waren wegen der Ferien nur wenige Plätze belegt. [5] Danach zeigte sich, dass die stille Zone besonders vormittags, der Gruppenbereich eher nachmittags gebraucht wurde. Das Team behielt daher beide Bereiche bei. [6]"],
      questions: matching([
        ["Lücke 1",3,"Der anschließende Satz beschreibt die beschlossene Testphase."],
        ["Lücke 2",7,"„Dort“ bezieht sich auf den neu genutzten Raum."],
        ["Lücke 3",0,"Die unterschiedlichen Bedürfnisse erklären die räumliche Trennung."],
        ["Lücke 4",6,"„Damit“ verweist auf die Abtrennung samt Türdichtung."],
        ["Lücke 5",4,"Wegen der Ferien war zunächst wenig zu beobachten."],
        ["Lücke 6",2,"Der Schlusssatz zeigt das Ergebnis nach dem dauerhaften Umbau."],
      ]),
    },
    {
      title: "Lesen Teil 3 · Zeitungsartikel",
      instruction: "Wählen Sie zu jeder Frage die passende Antwort.",
      labels: [],
      texts: ["In Lindenfeld kann man seit einem Jahr Dinge wie Bohrmaschinen, Nähmaschinen und Messgeräte ausleihen. Die Idee entstand, als die Stadt ihre Abfallberatung neu organisierte. Viele Bewohner erklärten damals, sie kauften Geräte für wenige Einsätze, weil in ihrer Nachbarschaft niemand eines verleihen könne. Die Bibliothek übernahm daraufhin die Verwaltung. Finanziert wurden die ersten Geräte aus einem einmaligen städtischen Zuschuss. Für Ersatzteile steht inzwischen ein kleiner Teil des regulären Bibliotheksbudgets bereit. Die Leihe selbst ist kostenlos; bei verspäteter Rückgabe fallen allerdings Gebühren an. Bei der Auswahl ging es vor allem darum, dass das Personal den Zustand der Gegenstände ohne großen Aufwand prüfen kann. Deshalb gibt es beispielsweise einfach zu kontrollierende Handwerkzeuge, aber keine Geräte mit Verbrennungsmotor. Die meisten Ausleihen betreffen Geräte für Reparaturen im Haushalt. Eine Umfrage unter den Nutzern zeigte außerdem, dass manche mit der Ausleihe lediglich testen, ob sich ein eigener Kauf lohnt. Wie viele Neukäufe tatsächlich entfallen, lässt sich aus den Leihzahlen somit nicht ableiten. Im zweiten Jahr soll eine Mobileinheit zwei abgelegene Ortsteile erreichen. Dafür werden die Gegenstände vorab online oder telefonisch bestellt und dann an einem festen Wochentag ausgegeben."],
      questions: choices([
        ["Was war ein Anlass für das Projekt?",["Eine Nachbarstadt stellte Fördermittel bereit.","Bewohner berichteten über selten genutzte Anschaffungen.","Die Bibliothek musste Platz für Bücher schaffen."],1,"Viele Bewohner kauften Geräte für wenige Einsätze."],
        ["Wie wird der laufende Bedarf an Ersatzteilen finanziert?",["Durch Spenden der Nutzer.","Durch den ursprünglichen Zuschuss allein.","Aus dem regulären Budget."],2,"Ein Teil des Bibliotheksbudgets ist für Ersatzteile vorgesehen."],
        ["Was kostet die normale Ausleihe?",["Sie ist kostenlos.","Sie kostet je nach Gerät unterschiedlich viel.","Sie kostet eine feste pauschale Gebühr."],0,"Gebühren entstehen erst bei verspäteter Rückgabe."],
        ["Worauf wurde bei der Geräteauswahl geachtet?",["Auf die Bekanntheit der Marke.","Auf eine einfache Zustandskontrolle.","Auf eine lange maximale Leihdauer."],1,"Die Prüfung soll ohne großen Aufwand möglich sein."],
        ["Welchen Schluss erlaubt die Zahl der Ausleihen allein nicht?",["Ob bestimmte Dinge entliehen wurden.","Wie stark der Service genutzt wurde.","Wie viele Anschaffungen vermieden wurden."],2,"Manche nutzen die Leihe als Test vor dem Kauf."],
        ["Wie soll die Ausgabe in den Ortsteilen funktionieren?",["Durch vorherige Bestellung und wöchentliche Abholung.","Durch tägliche Lieferung nach Hause.","Durch Selbstbedienung ohne Anmeldung."],0,"Nach der Bestellung erfolgt die Ausgabe am festen Wochentag."],
      ]),
    },
    {
      title: "Lesen Teil 4 · Kommentare zuordnen",
      instruction: "Welche Äußerung passt jeweils zur Überschrift? Zwei Kommentare bleiben übrig.",
      labels: ["A","B","C","D","E","F","G","H"],
      texts: [
        "A · Ein elektronischer Ausweis ist praktisch. Am Empfang sollte aber weiterhin jemand sitzen, der bei Anträgen oder technischen Problemen unterstützt.",
        "B · Viele Besucher bedeuten nicht zwingend, dass Menschen dort gut arbeiten können. Auch Wartezeit, Zufriedenheit und Abbruchquote verdienen Beachtung.",
        "C · Bei der letzten Umgestaltung wurden die angrenzenden Straßen erst nach dem Beschluss informiert. Eine frühe Versammlung hätte Probleme bei der Anlieferung sichtbar gemacht.",
        "D · In der Abteilung für Kinderbücher fehlt mir ein Platz, an dem Eltern ihren Kindern etwas vorlesen können, ohne dass ihnen jemand gleich wieder einen Sitzplatz abverlangt.",
        "E · Die Grundversorgung sollte kostenlos bleiben. Wer aber ein größeres Projekt am 3-D-Drucker umsetzt, könnte sich an den Materialkosten beteiligen.",
        "F · Vormittags sind oft Tische frei. Nach Feierabend dagegen müssen Kursteilnehmer manchmal wieder gehen. Der Bedarf um diese Uhrzeit sollte bei der Raumvergabe berücksichtigt werden.",
        "G · Ich finde, die Auswahl fremdsprachiger Bücher muss nicht besonders groß sein. Sie sollte aber regelmäßig wechseln, sodass ein erneuter Besuch sich lohnt.",
        "H · Wer kein Smartphone besitzt, sollte die Hausordnung trotzdem lesen können. Ein gedrucktes Exemplar im Eingangsbereich würde schon helfen.",
      ],
      questions: matching([
        ["Regeln auch auf Papier bereitstellen",7,"Ein gedrucktes Exemplar ergänzt die digitale Information."],
        ["Persönliche Hilfe weiterhin anbieten",0,"Eine Ansprechperson soll bei Problemen helfen."],
        ["Einen Beitrag für besondere Dienstleistungen erheben",4,"Ein Beitrag ist für den zusätzlichen Materialverbrauch denkbar."],
        ["Den Erfolg anhand mehrerer Kriterien prüfen",1,"Neben der Besucherzahl sind weitere Kennzahlen sinnvoll."],
        ["Am Abend mehr Lernplätze öffnen",5,"Besonders nach Feierabend fehlen Plätze."],
        ["Die Planung zuerst mit den Anwohnern besprechen",2,"Die Nachbarschaft soll vor dem Beschluss beteiligt werden."],
      ]),
    },
    {
      title: "Lesen Teil 5 · Hinweise zur Nutzung",
      instruction: "Welcher Abschnitt beantwortet die jeweilige Frage?",
      labels: ["A · Zugang","B · Arbeitsplätze","C · Medien"],
      texts: ["A · Ein neuer Ausweis muss persönlich abgeholt werden. Bringen Sie zur Abholung einen amtlichen Lichtbildausweis mit. Bei Verlust lässt sich der Zugang telefonisch sperren.", "B · Ein reservierter Platz wird nach 20 Minuten freigegeben, falls Sie sich nicht am Empfang gemeldet haben. Am Wochenende sind Einzelplätze von der Reservierung ausgenommen.", "C · Zurückgegebene Medien werden erst nach der Verbuchung aus Ihrem Konto entfernt. Verwenden Sie außerhalb der Öffnungszeiten den Rückgabekasten am Eingang."],
      questions: matching([
        ["Wo steht, welche Unterlagen bei der Abholung nötig sind?",0,"Abschnitt A verlangt einen Lichtbildausweis."],
        ["Wo erfährt man, wann eine Reservierung verfällt?",1,"Abschnitt B nennt die Frist von 20 Minuten."],
        ["Wo wird beschrieben, wie die Rückgabe bei geschlossenem Gebäude funktioniert?",2,"Abschnitt C nennt den Rückgabekasten."],
      ]),
    },
  ] satisfies ObjectivePart[],
  hoeren: [
    {
      title: "Hören Teil 1 · Fünf kurze Gespräche",
      instruction: "Sie hören jedes Gespräch einmal. Entscheiden Sie jeweils zuerst, ob die Aussage richtig ist, und wählen Sie dann die passende Antwort.",
      labels: ["Richtig", "Falsch"],
      plays: 1,
      texts: [
        "Gespräch eins. A: Der Kurs am Samstag findet trotz der Baustelle statt, oder? B: Ja, er wurde nicht abgesagt. Wir treffen uns aber im Jugendhaus gegenüber. A: Muss ich mich noch einmal anmelden? B: Wenn Sie bereits auf der Liste stehen, brauchen Sie nichts zu tun.",
        "Gespräch zwei. A: Ich möchte die Kamera noch drei Tage behalten. B: Das geht leider nicht. Jemand hat sie für morgen bestellt. A: Kann ich wenigstens das Stativ verlängern? B: Ja, dafür gibt es noch keine Vormerkung.",
        "Gespräch drei. A: Entschuldigung, der Drucker zeigt einen Fehler. Hat er kein Papier? B: Papier ist noch da. Sie haben vom Gastkonto aus gedruckt. Melden Sie sich bitte mit Ihrem eigenen Konto an, dann können wir den Auftrag neu senden.",
        "Gespräch vier. A: Der Rückgabekasten ist heute gesperrt. Kann ich die Bücher bei Ihnen abgeben? B: Gerne. Oder Sie nutzen ab morgen wieder den Kasten. A: Dann erledige ich das gleich. Ich bin morgen nicht in der Stadt.",
        "Gespräch fünf. A: Sind die Plätze für die Lesung schon vergeben? B: Nur die Plätze im Saal. Im Nebenraum übertragen wir den Abend live. Dort ist keine Anmeldung nötig. A: Gut, dann komme ich trotzdem.",
      ],
      questions: [
        ...matching([["1 · Der Kurs wurde abgesagt.",1,"Er findet im Jugendhaus statt."]]),
        ...choices([["1 · Was ändert sich?",["Beginn","Teilnahmegebühr","Veranstaltungsort"],2,"Treffpunkt ist jetzt das Jugendhaus."]]),
        ...matching([["2 · Die Kamera wird morgen von jemand anderem benötigt.",0,"Es liegt schon eine Bestellung vor."]]),
        ...choices([["2 · Welchen Gegenstand kann der Nutzer länger behalten?",["Das Stativ","Die Kamera","Keinen von beiden"],0,"Nur das Stativ wurde nicht vorgemerkt."]]),
        ...matching([["3 · Dem Drucker fehlt Papier.",1,"Papier ist vorhanden."]]),
        ...choices([["3 · Was soll der Nutzer tun?",["Papier nachfüllen","Sich mit seinem Konto anmelden","Die Datei neu speichern"],1,"Er soll sein eigenes Konto verwenden."]]),
        ...matching([["4 · Die Rückgabe am Schalter ist möglich.",0,"Die Mitarbeiterin nimmt die Bücher entgegen."]]),
        ...choices([["4 · Wann gibt der Nutzer die Bücher zurück?",["Heute","Morgen","Nächste Woche"],0,"Er erledigt es gleich."]]),
        ...matching([["5 · Die Plätze im Saal sind belegt.",0,"Für den Saal sind alle Plätze vergeben."]]),
        ...choices([["5 · Wie kann die Besucherin die Lesung dennoch verfolgen?",["Im Nebenraum","In der Aufzeichnung","An einem weiteren Termin"],0,"Die Liveübertragung läuft im Nebenraum."]]),
      ],
    },
    {
      title: "Hören Teil 2 · Interview",
      instruction: "Wählen Sie jeweils eine Antwort.",
      labels: [],
      plays: 2,
      texts: ["Moderator: Frau Siemers, warum begann Ihr Lesementorenprojekt? Siemers: Die Schulen suchten freiwillige Helfer. Uns war schnell klar, dass bloßes Vorlesen nicht das Ziel sein sollte. Kinder sollten vielmehr eigene Texte auswählen und über sie sprechen. Moderator: Wie melden sich Freiwillige an? Siemers: Eine kurze Nachricht reicht zunächst. Vor der ersten Begegnung gibt es aber ein Gespräch und einen Einführungskurs. Moderator: Müssen sie pädagogisch ausgebildet sein? Siemers: Nein. Viel wichtiger ist, regelmäßig kommen zu können. Für Kinder sind wechselnde Bezugspersonen schwierig. Moderator: Wie wählen Sie die Zeiten? Siemers: Anfangs fanden die Treffen nachmittags statt. Einige Kinder mussten aber direkt nach Unterrichtsschluss in den Bus. Darum liegen die Treffen inzwischen meistens in der Mittagspause. Moderator: Wollen Sie nächstes Jahr wachsen? Siemers: Erst einmal überprüfen wir, wie gut die Treffen laufen. Neben Zahlen sind uns kurze Rückmeldungen der Kinder wichtig. Erst anschließend entscheiden wir über weitere Schulen."],
      questions: choices([
        ["Was sollen die Kinder tun?",["Eigene Texte schreiben und veröffentlichen.","Texte selbst wählen und besprechen.","So viele Bücher wie möglich lesen."],1,"Eigene Auswahl und Austausch stehen im Mittelpunkt."],
        ["Was genügt zur ersten Kontaktaufnahme?",["Eine kurze Nachricht","Ein Empfehlungsschreiben","Eine persönliche Vorstellung in der Schule"],0,"Eine Nachricht reicht, bevor die Vorbereitung beginnt."],
        ["Was passiert vor dem ersten Treffen mit einem Kind?",["Ein Gespräch und ein Kurs finden statt.","Eine schriftliche Prüfung findet statt.","Die Eltern stellen sich der Gruppe vor."],0,"Siemers nennt beide Vorbereitungsschritte."],
        ["Welche Voraussetzung ist besonders wichtig?",["Ein pädagogischer Abschluss","Ein Nachweis über Fremdsprachen","Regelmäßige Verfügbarkeit"],2,"Eine verlässliche Bezugsperson ist entscheidend."],
        ["Warum änderte man die Uhrzeit?",["Weil Freiwillige abends arbeiten.","Weil einige Kinder nach der Schule zum Bus müssen.","Weil Räume nur morgens frei sind."],1,"Das bisherige Angebot passte nicht zum Busplan."],
        ["Was geschieht vor einer Erweiterung?",["Das Projekt wird ausgewertet.","Ein weiterer Kurs wird gestrichen.","Eine neue Schule wird ausgewählt."],0,"Zahlen und Rückmeldungen werden zuerst geprüft."],
      ]),
    },
    {
      title: "Hören Teil 3 · Gespräch im Radio",
      instruction: "Wer vertritt welche Auffassung?",
      labels: ["Moderatorin", "Amir Klose", "Rita Nguyen"],
      plays: 1,
      texts: ["Moderatorin: Wir sprechen über Unterricht ohne private Handys. Zuerst möchte ich festhalten, dass die Regeln oft nur im Schulgebäude gelten. Schon auf dem Heimweg entscheidet die Familie. Amir Klose: Ich unterrichte eine siebte Klasse. Bei Tests sammeln wir Handys ein. Im normalen Unterricht sind sie manchmal nützlich, etwa als Wörterbuch, sofern die Aufgabe klar begrenzt ist. Rita Nguyen: Ich spreche für eine Elterninitiative. Manche Eltern fürchten, ihre Kinder im Notfall nicht zu erreichen. Ich halte eine zentrale Telefonnummer im Sekretariat für ausreichend. Moderatorin: Andere Schulen haben Schließfächer aufgestellt, aber kaum eine veröffentlicht Zahlen zum Erfolg. Mich würde interessieren, was sich dadurch tatsächlich ändert. Amir Klose: Mir fällt außerdem auf, dass die Diskussion die Geräte der Schule übersieht. Die können ebenso ablenken. Deshalb sollte man die Aufgaben so gestalten, dass ein ständiger Gerätewechsel gar nicht nötig ist. Rita Nguyen: Und die Schüler sollten an den Regeln beteiligt sein. Dann verstehen sie besser, warum man etwas verlangt. Ich würde ein neues Verfahren zunächst in zwei Klassen ausprobieren und anschließend gemeinsam auswerten."],
      questions: matching([
        ["Wer weist darauf hin, dass die Reichweite von Schulregeln begrenzt ist?",0,"Die Moderatorin verweist auf den Heimweg und die Familie."],
        ["Wer hält gezielte Handynutzung im Unterricht für sinnvoll?",1,"Amir nennt das Wörterbuch als begrenzten Einsatz."],
        ["Wer schlägt das Sekretariat als Kontaktstelle vor?",2,"Rita nennt die zentrale Telefonnummer."],
        ["Wer vermisst veröffentlichte Daten zur Wirkung einer Maßnahme?",0,"Die Moderatorin fragt nach Erfolgszahlen zu Schließfächern."],
        ["Wer sieht auch bei schuleigenen Geräten ein Ablenkungsrisiko?",1,"Amir spricht ausdrücklich über schuleigene Geräte."],
        ["Wer schlägt einen Versuch im kleinen Rahmen vor?",2,"Rita empfiehlt zunächst zwei Klassen."],
      ]),
    },
    {
      title: "Hören Teil 4 · Vortrag",
      instruction: "Wählen Sie jeweils eine Antwort.",
      labels: [],
      plays: 2,
      texts: ["Guten Abend. Ich berichte über ein Sommerprojekt, das ein leer stehendes Ladenlokal in einen kostenlosen Lernraum verwandelt hat. Begonnen haben wir in einem Viertel, in dem schon mehrere Einrichtungen Gruppenräume für Vereine anboten. Was fehlte, waren ruhige Orte für Einzelpersonen ohne Konsumzwang. Wir haben zunächst einen Monat lang nur an drei Tagen pro Woche geöffnet. Nicht weil es zu wenig Nachfrage gab, sondern weil zunächst nur wenige Freiwillige einen Schlüssel übernehmen konnten. Der erste Entwurf sah einen einzigen großen Raum vor. Bei der Eröffnung erfuhren wir jedoch, dass sich telefonierende Besucher und Menschen mit Konzentrationsbedarf gegenseitig störten. Wir stellten deshalb zwei kleine Kabinen auf. Zugunsten der Barrierefreiheit wurden alle Arbeitsplätze im Erdgeschoss eingerichtet, obwohl für das Obergeschoss weniger Miete verlangt worden wäre. Im Herbst fragten wir die Besucher nicht nur nach ihrer Zufriedenheit, sondern auch, welche anderen Orte sie sonst genutzt hätten. Viele sagten, sie wären zu Hause geblieben. Interessant war, dass nur wenige Plätze im Voraus reserviert wurden. Die meisten kamen spontan. Wir verzichten daher weiterhin auf eine Buchungspflicht. Für den nächsten Standort suchen wir übrigens nicht einfach das billigste Gebäude. Es sollte vor allem zu Fuß erreichbar sein und in der Nähe einer Haltestelle liegen. Ob wir einen zweiten Standort eröffnen, hängt aber davon ab, ob wir die Betreuung dauerhaft finanzieren können. Einzelne Spenden haben bei den Möbeln geholfen. Für feste Öffnungszeiten benötigen wir eine verlässlichere Einnahmequelle."],
      questions: choices([
        ["Was fehlte im Viertel?",["Ruhige kostenlose Lernplätze für Einzelpersonen","Gruppenräume für Vereine","Private Computerarbeitsplätze in Wohnungen"],0,"Vereinsräume existierten, ruhige Einzelplätze fehlten."],
        ["Warum wurde zunächst nur an drei Tagen geöffnet?",["Die Miete war zu hoch.","Es gab wenige verfügbare Freiwillige.","Die Nachfrage war gering."],1,"Wenige Freiwillige konnten einen Schlüssel übernehmen."],
        ["Wozu dienen die Kabinen?",["Zur Aufbewahrung der Möbel","Zum Abstellen von Fahrrädern","Zur räumlichen Trennung lauter Tätigkeiten"],2,"Telefonierende Besucher hatten Lernende gestört."],
        ["Warum liegen die Arbeitsplätze im Erdgeschoss?",["Sie sollen leichter zugänglich sein.","Die Miete ist dort niedriger.","Dort steht mehr Raum zur Verfügung."],0,"Barrierefreiheit hatte Vorrang vor dem Mietpreis."],
        ["Was wurde außer der Zufriedenheit erfragt?",["Wie lange die Besucher im Raum blieben.","Wo die Besucher andernfalls gelernt hätten.","Mit welchem Verkehrsmittel die Besucher gekommen waren."],1,"Die Befragung erkundigte sich nach Alternativen."],
        ["Warum ist keine Reservierung erforderlich?",["Die Software wurde eingestellt.","Die meisten blieben nur kurz.","Viele kommen ohnehin spontan."],2,"Reservierungen wurden nur selten genutzt."],
        ["Worauf achtet das Team beim nächsten Standort besonders?",["Auf die Erreichbarkeit","Auf die Zahl der Stockwerke","Auf den niedrigsten Preis"],0,"Fußweg und Haltestellennähe sind ausschlaggebend."],
        ["Was entscheidet über die Erweiterung?",["Ein Zuschuss für die Einrichtung","Die langfristige Finanzierung der Betreuung","Die Zahl vorhandener Schließfächer"],1,"Verlässliche Finanzierung ist für feste Öffnungszeiten nötig."],
      ]),
    },
  ] satisfies ObjectivePart[],
  schreiben: [
    { title: "Schreiben Teil 1 · Forumsbeitrag", words: 150, minutes: 50, prompt: "Sie schreiben einen Forumsbeitrag zum Thema „Öffentliche Lernräume für Erwachsene“.", points: ["Äußern Sie Ihre Meinung zu kostenlosen öffentlichen Lernräumen.", "Begründen Sie, warum Erwachsene außerhalb der Wohnung lernen möchten.", "Nennen Sie andere Möglichkeiten, einen Arbeitsplatz zum Lernen zu finden.", "Erläutern Sie die Vor- und Nachteile dieser Möglichkeiten."], hints: ["Position und Zielgruppe nennen", "Ursachen konkret begründen", "Zwei Alternativen vergleichen", "Schlüssiger Schluss, passende Konnektoren"],
      sample: "Öffentliche Lernräume können für Erwachsene sehr wertvoll sein. Ich halte kostenlose Angebote vor allem dann für sinnvoll, wenn sie berufstätigen Menschen und Personen mit kleinen Wohnungen offenstehen. Wer zu Hause ein Zimmer teilt oder abends andere Verpflichtungen hat, findet dort oft keinen geeigneten Platz für längere Aufgaben.\n\nEine Möglichkeit besteht darin, Bibliotheken zu nutzen. Viele bieten ruhige Arbeitsplätze und freien Internetzugang. Allerdings können die Tische vor Prüfungen belegt sein. Eine Alternative ist ein Arbeitsplatz in einem gemeinsam genutzten Büro. Dort lassen sich Plätze normalerweise reservieren und technische Probleme leichter lösen. Der Nachteil sind die laufenden Kosten. Auch Lerngruppen in einem Verein können helfen. Sie geben dem Lernen einen festen Termin, setzen aber voraus, dass die Teilnehmenden zu ähnlichen Zeiten frei sind.\n\nIch würde deshalb kostenlose Plätze mit einem einfachen Reservierungssystem verbinden. Für Menschen, die keinen Termin planen können, sollten einige Plätze frei bleiben. Auf diese Weise ließen sich unterschiedliche Bedürfnisse besser berücksichtigen." },
    { title: "Schreiben Teil 2 · Formelle Nachricht", words: 100, minutes: 25, prompt: "Sie haben für Ihre Arbeitsgruppe einen Raum bei Frau Reuter reserviert. Wegen einer kurzfristigen Änderung können Sie den Raum nicht wie vereinbart nutzen. Schreiben Sie Frau Reuter eine Nachricht.", points: ["Erklären Sie den Grund für die Änderung.", "Entschuldigen Sie sich für die Umstände.", "Machen Sie einen konkreten Vorschlag für einen Ersatztermin.", "Bitten Sie um eine kurze Bestätigung."], hints: ["Anrede und Grußformel", "Ton höflich und professionell", "Datum und Uhrzeit eindeutig", "Alle vier Funktionen erkennbar"],
      sample: "Sehr geehrte Frau Reuter,\n\nfür unsere Arbeitsgruppe habe ich am Dienstag von sechzehn bis achtzehn Uhr einen Raum bei Ihnen reserviert. Leider muss unsere Kursleiterin zu dieser Zeit kurzfristig an einer Sitzung teilnehmen. Ohne sie könnten wir die geplante Aufgabe nicht abschließen. Bitte entschuldigen Sie die Umstände.\n\nWäre es möglich, den Raum stattdessen am Donnerstag von siebzehn bis neunzehn Uhr zu nutzen? Die Gruppengröße bleibt unverändert. Falls dieser Termin schon belegt ist, käme für uns auch Freitag ab sechzehn Uhr in Frage.\n\nIch wäre Ihnen dankbar, wenn Sie mir bis Mittwochmittag kurz bestätigen könnten, welcher Termin möglich ist. Dann informiere ich die Mitglieder rechtzeitig.\n\nMit freundlichen Grüßen\nLan Pham" },
  ],
  sprechen: [
    { title: "Sprechen Teil 1 · Vortrag", minutes: 4, prompt: "Wählen Sie eines der beiden Themen. Bereiten Sie einen Vortrag mit Einleitung, Hauptteil und Schluss vor. Beantworten Sie anschließend eine Rückfrage.", options: ["A · Einen geeigneten Lernort finden", "B · Kulturelle Angebote mit kleinem Budget nutzen"], points: ["Beschreiben Sie mehrere Möglichkeiten.", "Nennen Sie Vor- und Nachteile und bewerten Sie diese.", "Beschreiben Sie eine Möglichkeit genauer."], hints: ["Vortrag klar gliedern", "Mehrere Möglichkeiten vergleichen", "Bewertung begründen", "Auf Rückfragen eingehen"],
      sample: "Ich möchte vorstellen, wie Erwachsene einen geeigneten Lernort finden können. Zu Hause spare ich den Weg, muss aber darauf achten, nicht durch andere Aufgaben abgelenkt zu werden. Ein Kursraum ist meist gut ausgestattet, lässt sich jedoch nur zu festen Zeiten nutzen. Eine weitere Möglichkeit ist die Bibliothek. Dort kann ich einen ruhigen Platz finden und bei Bedarf ein Buch nachschlagen. Besonders sinnvoll finde ich Arbeitsplätze, die man für zwei Stunden reservieren kann. Das hilft bei der Planung und lässt anderen anschließend eine Chance. Für mich wäre eine Mischung aus festen Terminen und frei zugänglichen Plätzen am besten. Auf die Frage nach Gruppenarbeit würde ich antworten, dass dafür ein eigener Raum vorgesehen sein sollte." },
    { title: "Sprechen Teil 2 · Diskussion", minutes: 5, prompt: "Sollten alle Angebote in öffentlichen Bibliotheken kostenlos sein? Diskutieren Sie zu zweit und reagieren Sie auf die Argumente Ihres Gegenübers.", options: [], points: ["Bringen Sie Argumente für und gegen kostenlose Angebote ein.", "Reagieren Sie auf Argumente Ihres Gegenübers.", "Fassen Sie am Ende zusammen, ob Sie sich einigen konnten."], hints: ["Konkretes Beispiel oder Gegenargument", "Begründete Reaktion statt Wiederholung", "Redeanteile verteilen", "Ergebnis zusammenfassen"],
      sample: "A: Den Zugang zu Büchern und Lernplätzen würde ich kostenlos halten.\nB: Das sehe ich auch so. Bei besonderen Geräten entstehen aber Materialkosten.\nA: Dann könnte es für Zusatzmaterial eine kleine Gebühr geben, bei Bedarf mit einer Ermäßigung.\nB: Damit wäre ich einverstanden. Wir unterscheiden also zwischen Grundangebot und freiwilligen Zusatzleistungen." },
  ],
} as const;
