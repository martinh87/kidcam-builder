# KidCam Firmware Builder

[English](README.md) · **Deutsch**

Macht eine Kinder-Sofortbildkamera mit Thermodruck ruhiger, einfacher und persönlicher: eigenes Menü, eigene Bilder, eigene Töne, eigene Ausmalbilder.
Du öffnest deine Firmware-Datei im Browser, änderst, was du möchtest, und lädst eine neue Datei herunter. Nichts wird hochgeladen, nichts muss installiert werden.

![Vier Bildschirme der Kamera: Einschalten, Hauptmenü, Einstellungen und Ausschalten](docs/images/screens-de.png)

> [!WARNING]
> Nutzung auf eigenes Risiko. Ein falsches oder abgebrochenes Update kann die Kamera unbrauchbar machen.
> Der Builder nimmt nur die eine Firmware an, die unter [Unterstützte Kamera](#unterstützte-kamera) steht.

## Das geht

**Aussehen**
- Ruhige, kindgerechte Bilder für alle Bildschirme, auf Wunsch mit dem Namen des Kindes
- Figur und Hintergründe in der Farbe der Kamera: Hellblau, Hellgrün, Rosa, Violett, Dunkelgrau oder bunt
- Eigene Bilder beim Ein- und Ausschalten, eine rundere Schrift, eine ruhigere Ladeanzeige

**Bedienung**
- Hauptmenü mit 2, 3, 4 oder 6 Einträgen, in deiner Reihenfolge und mit deinen Beschriftungen
- Der ausgewählte Eintrag hat einen blinkenden Rahmen, oder er ist farbig und die anderen sind grau
- Auswählen, welche Einstellungen im Kameramenü stehen; alle anderen bekommen einen festen Wert
- Einfacher Fotomodus: hoch = Blitz, links/rechts = Zoom, aufgeräumtes Display; bei eingeschaltetem Blitz erscheint ein kleines gelbes Symbol
- Einfache Ansicht in „Meine Bilder“: nur Zähler und Akku, Videos mit großem, rundem Abspielknopf
- Symbol der App oben links bei Foto, Video, Musik, „Meine Bilder“, Ausmalen und im Labyrinth
- Einfacher Videomodus mit Licht, Zeit und Akku; im Expertenmodus zusätzlich Zeitlupe, Zeitraffer und benannte Effekte
- Kindgerechte Musik-Ansicht mit Titel und großen Knöpfen, dazu eine passende Liederliste, die das laufende Lied markiert
- Expertenmodus für Fotos: mitgelieferte oder eigene Bilderrahmen
- Zurück-Taste halten springt vom Fotomodus zum neuesten Bild und wieder zurück, kurzes Drücken führt ins Hauptmenü
- Automatisches Drucken lässt sich nur durch langes Drücken der Druckertaste umschalten, nicht durch kurzes
- Einfache Meldungen beim Drucken, ohne „Jarvis“ und „Prompt“
- Labyrinthe zum Ausdrucken: Die Kamera erfindet sie selbst, in drei Schwierigkeiten und mit acht Bildpaaren wie Hund und Knochen
- Nachfrage „Drucken?“ nach dem Foto, wenn automatisch gedruckt wird

**Inhalt**
- Eigene Ausmalbilder, fest in der Kamera oder auf der SD-Karte, in zufälliger Reihenfolge. 36 Bilder sind dabei
- Sanfte Töne oder eigene WAV-/MP3-Dateien; die Menümusik lässt sich abschalten
- Sprache der Kamera, verständlichere Meldungen auf Deutsch, Englisch, Französisch, Italienisch und Spanisch, jeder Text ist änderbar

**Sicherheit**
- Die Vorschau wird aus der fertigen Firmware-Datei gezeichnet
- Dateien aus dem Builder lassen sich wieder öffnen und weiterbearbeiten
- Unter Einstellungen > Version steht dein eigener Text und darunter die Originalversion

![Die Figur und das Hauptmenü in den sechs Farben](docs/images/colours-de.png)

## Unterstützte Kamera

| Datei | Angezeigte Version |
|---|---|
| `H10.bin` | `SBY-H10-260626_B-V2` |

Du findest die Version unter Einstellungen > Version. Läuft auf der Kamera schon eine Firmware aus dem Builder, steht sie dort in der zweiten Zeile.

**Eine Firmware ist nicht enthalten**, du brauchst deine eigene `H10.bin`. Die unterstützte Datei wurde in der Community r/ThermalPrintCameras geteilt. Die Rechte an der Firmware liegen bei ihren Urhebern, lade hier deshalb bitte keine Firmware-Dateien hoch.

Dies ist ein privates Hobbyprojekt ohne Verbindung zum Hersteller der Kamera.

Der Builder erkennt Dateien an ihrer SHA-256-Prüfsumme. Alles Unbekannte lehnt er ab, um deine Kamera zu schützen.

## So geht es

![Der Builder: links die Bereiche, in der Mitte die Einstellungen eines Bereichs, rechts die Vorschau](docs/images/builder-de.png)

### 1. Datei erstellen

1. Dieses Repository herunterladen (Code > Download ZIP), entpacken und `index.html` im Browser öffnen.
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

- **Mitgeliefert:** 36 Bilder im Ordner `coloring/`. Im Builder bekommst du sie als fertigen Ordner `AUSMAL` für die SD-Karte, oder du wählst Bilder aus, die fest in die Kamera sollen.
- **In der Kamera:** Etwa 45 Bilder passen hinein. Du kannst auch alle entfernen, dann zeigt die Kamera nur die SD-Karte.
- **Auf der SD-Karte:** Die Kamera zeigt alle JPG-Dateien aus dem Ordner `AUSMAL`, egal wie sie heißen.
- **Eigene Bilder:** Am besten im Querformat 16:9 mit kräftigen schwarzen Linien auf Weiß, zum Beispiel 1920 x 1080 mit 12 bis 15 Pixel breiten Linien.

PNG-Dateien kann die Kamera nicht lesen. „SD-Karten-Paket erstellen“ im Builder wandelt deine Bilder um. Wenn du die Dateien selbst erzeugst: Baseline-JPEG, 4:2:0, 640 x 360.

## Datenschutz

Alles läuft auf deinem Gerät. Eine Datei aus dem Builder enthält deine Einstellungen, damit du später weitermachen kannst, auch den Namen des Kindes, falls du ihn eingetragen hast. Denk daran, bevor du sie weitergibst.

## Stand

Auf einer echten Kamera getestet: alle Funktionen bis Version 1.27, außer den folgenden Punkten.

Bisher nur in Vorschau und Simulation geprüft:
- die einfache Bildansicht (1.21) und der kleinere Abstand zwischen Blitz und Drucker (1.23)
- die neu gezeichneten kleinen App-Symbole (1.28)
- ausgedruckte Ausmalbilder ohne das App-Symbol (1.25)
- die französischen, italienischen und spanischen Meldungen

Version 1.29 ändert nur die Seite des Builders. Sie erzeugt bis auf die Versionsnummer dieselbe Firmware wie 1.28.

## Lizenz und Herkunft

Der Builder steht unter der [MIT-Lizenz](LICENSE). Sie gilt nicht für die Kameraschrift (siehe unten) und nicht für die Firmware der Kamera.

- Die Ausmalbilder wurden mit Gemini Helium erstellt.
- Die Kameraschrift ist aus Poppins erzeugt, Copyright 2020 The Poppins Project Authors. Sie bleibt unter der [SIL Open Font License 1.1](src/font-license.txt).
- Der Builder ist mit Hilfe von Claude entstanden.

Hinweise zur Entwicklung stehen in der [englischen Fassung](README.md#development).
