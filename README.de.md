# KidCam Firmware Builder

[English](README.md) · **Deutsch**

Macht aus einer Kinder-Sofortbildkamera mit Thermodruck eine freundliche, einfache Kamera für Kinder. Mit Ausmalbildern, Labyrinthen und einer Taschenlampe.
Du entscheidest, wie viel sie kann: nur das Nötigste oder Expertenmodi mit Effekten, Bilderrahmen und mehr.
Du öffnest deine Firmware-Datei im Browser, änderst, was du möchtest, und lädst eine neue Datei herunter. Nichts wird hochgeladen, nichts muss installiert werden.

**[KidCam Firmware Builder öffnen](https://martinh87.github.io/kidcam-builder/)**

![Vier Bildschirme der Kamera: Einschalten, Hauptmenü, Einstellungen und Ausschalten](docs/images/screens-de.png)

> [!WARNING]
> Nutzung auf eigenes Risiko. Ein falsches oder abgebrochenes Update kann die Kamera unbrauchbar machen.
> Der Builder nimmt nur die eine Firmware an, die unter [Unterstützte Kamera](#unterstützte-kamera) steht.

## Das geht

### So einfach oder so umfangreich, wie du willst

Im Mittelpunkt steht eine freundliche, einfache Kamera, mit der Kinder allein zurechtkommen: wenige Tasten, klare Bilder, nichts, was sich aus Versehen verstellt.
Viele Funktionen lassen sich einzeln ab- oder zuschalten, so wächst die Kamera mit:

| | Einfach | Expertenmodus oder alles |
|---|---|---|
| Foto | nur Blitz und Zoom | dazu Bilderrahmen und Fotoeffekte, oder alle ursprünglichen Funktionen |
| Video | nur Licht, Zeit und Akku | dazu Zeitlupe, Zeitraffer und Effekte, oder alle ursprünglichen Funktionen |
| Hauptmenü | nur die Apps, die du auswählst, 2 bis 6 | bis zu 6 Apps |
| Einstellungen | nur die Punkte, die du auswählst, der Rest behält einen festen Wert | alle Punkte |
| Drucken | fragt vor dem Drucken | druckt sofort nach dem Foto |

### Die Apps

![Neun Bildschirme: Foto mit Bilderrahmen, Meine Bilder, Video, Musik, Liederliste, Ausmalen, Labyrinth, Taschenlampe und Hauptmenü](docs/images/apps-de.png)

- **Foto:** aufgeräumtes Display, Blitz und Zoom auf den Richtungstasten. Im Expertenmodus Bilderrahmen im Live-Bild, im Foto und auf dem Ausdruck, mitgeliefert oder eigene.
- **Meine Bilder:** nur Zähler und Akku, Videos mit großem, rundem Abspielknopf. Zurück-Taste halten springt vom Fotomodus zum neuesten Bild und wieder zurück. Wer dort den Auslöser drückt, kommt sofort zur Kamera; erst der nächste Druck macht ein Foto.
- **Video:** einfache Ansicht mit Licht, Zeit und Akku. Im Expertenmodus Zeitlupe, Zeitraffer und Effekte mit Namen.
- **Musik:** spielt MP3-Dateien von der SD-Karte. Große Knöpfe, Titel, Lautstärke und Zeit, dazu eine Liederliste, die das laufende Lied markiert.
- **Ausmalen:** Bilder zum Ausdrucken und Ausmalen, fest in der Kamera oder auf der SD-Karte, in zufälliger Reihenfolge. 36 Bilder sind dabei.
- **Labyrinth:** Die Kamera erfindet immer neue Labyrinthe zum Ausdrucken. Drei Stufen, als Sterne angezeigt, und acht Bildpaare wie Hund und Knochen.
- **Taschenlampe:** macht aus dem weißen Licht der Kamera eine kleine Lampe.

Ein kleines Symbol oben links zeigt, welche App offen ist. Nur die Taschenlampe zeigt keines.

### Taschenlampe

![Die Taschenlampe in den fünf Designs, oben schlafend mit ausgeschaltetem Licht, unten wach mit eingeschaltetem Licht](docs/images/torch-de.png)

- OK schaltet das Licht ein und aus. Die Figur auf dem Bildschirm schläft, solange es aus ist.
- Der Bildschirm ist auf die niedrigste Helligkeit gedimmt und blendet nicht. Nach dem Verlassen gilt wieder die eingestellte Helligkeit.
- Nach fünf Minuten geht das Licht von selbst aus, ebenso beim Verlassen. Solange es leuchtet, schaltet sich die Kamera nicht ab.
- Die Zurück-Taste führt ins Hauptmenü, der Auslöser direkt zur Kamera.

Das Licht ist nicht sehr hell, hilft aber in dunklen Räumen. Du nimmst die Taschenlampe im Bereich „Hauptmenü“ auf.

### Fünf Designs

![Hauptmenü und Startbild in den fünf Designs Ruhig, Tierbande, Klecks-Monster, Bastelpapier und Pixel-Spiel](docs/images/designs-de.png)

Menü, Startbild und die anderen Bildschirme gibt es in fünf Designs, jedes in der Farbe deiner Kamera. In die Kamera kommt nur das ausgewählte.

Das Startbild begrüßt dein Kind mit Namen oder zeigt als „Lost & Found“ einen Kontakt, falls die Kamera verloren geht. Damit man ihn in Ruhe lesen kann, bleibt es auf Wunsch 2, 3 oder 5 Sekunden länger stehen.

Auf Wunsch startet die Kamera nach dem Startbild gleich im Fotomodus statt im Hauptmenü. In den Einstellungen blättert man mit den Tasten links und rechts.

### Aussehen, Töne und Sprache

- Ruhige, kindgerechte Bilder für alle Bildschirme, auf Wunsch mit dem Namen des Kindes
- Figur und Hintergründe in der Farbe der Kamera: Hellblau, Hellgrün, Rosa, Violett, Dunkelgrau oder bunt
- Der ausgewählte Eintrag im Menü hat einen blinkenden Rahmen, oder er ist farbig und die anderen sind grau
- Eigene Bilder beim Ein- und Ausschalten, eine rundere Schrift, eine ruhigere Ladeanzeige
- Sanfte Töne oder eigene WAV-/MP3-Dateien; die Menümusik lässt sich abschalten
- Verständlichere Meldungen auf Deutsch, Englisch, Französisch, Italienisch und Spanisch, jeder Text ist änderbar

### Drucken

- Nachfrage „Drucken?“ nach dem Foto, wenn automatisch gedruckt wird
- Automatisches Drucken lässt sich nur durch langes Drücken der Druckertaste umschalten, nicht durch kurzes
- Einfache Meldungen ohne „Jarvis“ und „Prompt“

### Sicherheit

- Die Vorschau wird aus der fertigen Firmware-Datei gezeichnet
- Dateien aus dem Builder lassen sich wieder öffnen und weiterbearbeiten
- Unter Einstellungen > Version steht dein eigener Text und darunter die Originalversion

### Für Größere: KidCam Pro

[KidCam Pro](https://martinh87.github.io/kidcam-pro/) ist ein eigenes Projekt für dieselbe Kamera, mit allen Foto-, Video- und Musikfunktionen und drei eigenen Designs. Beide Programme haben seit 2.0 dieselbe Versionsnummer.

## Unterstützte Kamera

| Datei | Angezeigte Version |
|---|---|
| `H10.bin` | `SBY-H10-260626_B-V2` |

Du findest die Version unter Einstellungen > Version. Läuft auf der Kamera schon eine Firmware aus dem Builder, steht sie dort in der zweiten Zeile.

**Eine Firmware ist nicht enthalten**, du brauchst deine eigene `H10.bin`. Die unterstützte Datei hat [u/level27geek](https://www.reddit.com/user/level27geek/) in der Community r/ThermalPrintCameras geteilt: [Beitrag mit dem Download](https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/comment/19szile6pvssj/), [ganze Diskussion](https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/my_overview_of_greenkinder_compact_camera/). Vielen Dank für das Auslesen und Teilen, ohne diese Arbeit gäbe es das Projekt nicht! Die Rechte an der Firmware liegen bei ihren Urhebern, lade hier deshalb bitte keine Firmware-Dateien hoch.

Dies ist ein privates Hobbyprojekt ohne Verbindung zum Hersteller der Kamera.

Der Builder erkennt Dateien an ihrer SHA-256-Prüfsumme. Alles Unbekannte lehnt er ab, um deine Kamera zu schützen.

## So geht es

![Der Builder: links die Bereiche, in der Mitte die Einstellungen eines Bereichs, rechts die Vorschau](docs/images/builder-de.png)

### 1. Datei erstellen

1. Den [Builder](https://martinh87.github.io/kidcam-builder/) öffnen. Ohne Internet geht es auch: dieses Repository herunterladen (Code > Download ZIP), entpacken und `index.html` im Browser öffnen.
2. Deine `H10.bin` öffnen. Links einen Bereich wählen oder in der Vorschau auf eine App klicken und ändern, was du möchtest. Das Suchfeld findet jede Einstellung.
3. Auf „Fertigstellen“ klicken und die neue `H10.bin` herunterladen.

### 2. Auf die Kamera spielen

1. Fotos sichern, Akku voll laden und die Ausgangsdatei aufheben.
2. Die neue `H10.bin` direkt auf die SD-Karte (FAT32) kopieren, nicht in einen Ordner. Der Name muss genau so bleiben.
3. Kamera ausschalten, USB-Kabel abziehen, Karte einstecken und Kamera einschalten.
4. Nichts drücken, bis das Update fertig ist. Danach die Datei von der Karte löschen.

### Zurück zum alten Stand

Solange die Kamera noch startet, spielst du deine Ausgangsdatei genauso auf.
Startet sie nicht mehr, brauchst du ein SPI-Programmiergerät mit 3,3 V (zum Beispiel CH341A) und die Ausgangsdatei oder besser eine vorher gemachte vollständige Kopie des Speichers.

## Ausmalbilder

- **Mitgeliefert:** 36 Bilder im Ordner `coloring/`. Im Builder bekommst du sie als fertigen Ordner `COLORS` für die SD-Karte, oder du wählst Bilder aus, die fest in die Kamera sollen.
- **In der Kamera:** Etwa 45 Bilder passen hinein. Du kannst auch alle entfernen, dann zeigt die Kamera nur die SD-Karte.
- **Auf der SD-Karte:** Die Kamera zeigt alle JPG-Dateien aus dem Ordner `COLORS`, egal wie sie heißen. Bis Version 1.29 hieß der Ordner `AUSMAL`. Benenne ihn beim Umstieg auf der Karte um.
- **Eigene Bilder:** Am besten im Querformat 16:9 mit kräftigen schwarzen Linien auf Weiß, zum Beispiel 1920 x 1080 mit 12 bis 15 Pixel breiten Linien.

PNG-Dateien kann die Kamera nicht lesen. „SD-Karten-Paket erstellen“ im Builder wandelt deine Bilder um. Wenn du die Dateien selbst erzeugst: Baseline-JPEG, 4:2:0, 640 x 360.

## Datenschutz

Alles läuft auf deinem Gerät. Eine Datei aus dem Builder enthält deine Einstellungen, damit du später weitermachen kannst, auch den Namen des Kindes, falls du ihn eingetragen hast. Denk daran, bevor du sie weitergibst.

## Stand

Auf einer echten Kamera getestet: alle Funktionen bis Version 1.32, die fünf Designs, fünf Einträge im Hauptmenü, das länger angezeigte Startbild (1.38), die Taschenlampe im ruhigen Design und der Wechsel zur Kamera mit dem Auslöser (2.1).

Noch nicht von Muttersprachlern geprüft: die französischen, italienischen und spanischen Meldungen.

## Lizenz und Herkunft

Der Builder steht unter der [MIT-Lizenz](LICENSE). Sie gilt nicht für die Kameraschrift (siehe unten) und nicht für die Firmware der Kamera.

- Die Ausmalbilder wurden mit Gemini Helium erstellt.
- Die Kameraschrift ist aus Poppins erzeugt, Copyright 2020 The Poppins Project Authors. Sie bleibt unter der [SIL Open Font License 1.1](src/font-license.txt).
- Der Builder ist mit Hilfe von Claude entstanden.

Hinweise zur Entwicklung stehen in der [englischen Fassung](README.md#development).
