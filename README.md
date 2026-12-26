# OBERSCHENKELMASSAKER

**46 Jahre. Zwei Beine. Keine Gnade.**

Ein 2D-Beat-'em-up für den Browser: Matze, Kickboxer, verteidigt die Ludwigsburger Straße 11.
Fünf Level, fünf Bosse, neun Gegnertypen, Duelle im Stil klassischer Prügelspiele, auch online.

**Spielen:** https://bestzeller1986.github.io/oberschenkelmassaker/

Auf iPhone und iPad: Seite in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Dann läuft das Spiel im Vollbild.

## Installation und Start

Es gibt nichts zu installieren und nichts zu bauen.

1. Projekt herunterladen (grüner Knopf „Code“, dann „Download ZIP“) und entpacken.
2. `index.html` doppelklicken. Fertig.

Für Online-Spiele muss das Spiel von einer Webadresse kommen. Lokal geht das zum Beispiel so:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Steuerung

Am PC reicht eine Taste je Aktion. Sprinten, Decken, Umdrehen und die Kombos macht Matze von selbst.

| | Tastatur | andere Hand | Maus | Gamepad (Xbox) |
|---|---|---|---|---|
| Laufen | A / D | Pfeiltasten | | Stick |
| Schlag (tippen oder halten) | J | X | links | X |
| Tritt (Low Kick, dann High Kick) | K | C | | B |
| Oberschenkelschlag | L | V | rechts | Y |
| Springen (auch doppelt) | Leertaste oder W | Pfeil hoch | | A |

Extras, jeweils eine Taste: **I** Rentner-Rage, **U** Kinnhaken, **E** Rolle, **S** selbst blocken, **Esc** oder **P** Pause, **F** Vollbild.

Auf Handy und iPad gibt es Stick und Knöpfe auf dem Bildschirm, wahlweise nur drei große Knöpfe.

In den Optionen lässt sich auf die Profi-Steuerung mit Tastenkombinationen umschalten. Tasten, Knopfgröße und
Seitenwechsel für Linkshänder sind dort ebenfalls einstellbar. Die Befehlsliste steht unter „Steuerung“ und im Pausenmenü.

## Koop

Die Story geht auch zu zweit mit zwei von drei Figuren (Matze, Micha, Geli Fritz): online per Raumcode (jeder an seinem Gerät) oder an einem Gerät mit Tastatur und Gamepads. Es kommen mehr Gegner und die Bosse halten mehr aus. Wer liegt, steht wieder auf, wenn sich der andere kurz daneben stellt. Bricht online eine Seite ab, spielt die andere allein weiter. Weiter und Nochmal klickt der Gastgeber.

## Duell

- **Online:** Eine Person macht einen Raum auf und schickt den Code (vier Buchstaben) oder den Link. Beide Geräte sind direkt über WebRTC verbunden. Der öffentliche PeerJS-Server vermittelt nur den Kontakt.
- **Gegen Computer:** vier Stärken.
- **Zu zweit an einem Gerät:** eine Tastatur oder Gamepads.
- **Übungsraum:** volle Energie, geduldiger Gegner.

Sehr strenge Netze, etwa in Firmen, können direkte Verbindungen blockieren.

## Aufbau

```
index.html          Einstieg, lädt alle Skripte der Reihe nach
css/                Schriften (eingebettet) und Gestaltung der Menüs
lib/                Phaser 3.90 und PeerJS 1.5.4, Lizenzen
src/core/           Einstellungen, Speicher, Eingabe, Ablauf, Online-Verbindung
src/game/           Spiellogik ohne Darstellung: Angriffe, Kämpfer, Gegner, Level, Duell, Rollback
src/data/           Level, Schwierigkeit, Sprüche und Dialoge
src/art/            Figuren, Animationen und Kulissen, alles per Code gemalt
src/audio/          Musik und Geräusche, alles per Code erzeugt
src/view/           Bühne, Kamera, Licht, Wetter, Effekte, Anzeigen
src/scenes/         Phaser-Szenen
src/ui/             Menüs
tests/              Prüfungen für Node.js
```

Die Logik läuft in festen Schritten von 1/60 Sekunde. Deshalb verhält sich das Spiel auf jedem Gerät gleich,
und beide Seiten eines Online-Spiels rechnen dasselbe.

**Eigenes ändern:** Sprüche stehen in `src/data/quotes.js`, Level und Gegnerwellen in `src/data/levels.js`,
Angriffswerte in `src/game/moves.js`, Gegnerwerte in `src/game/enemies.js`.
Bei Änderungen an der Spiellogik bitte `OM.VERSION` in `src/core/config.js` erhöhen, damit online nur gleiche Versionen zusammenspielen.

## Tests

```
node tests/coop.test.js      # Story zu zweit und Online-Abgleich
node tests/duel.test.js      # Duell und Online-Abgleich mit künstlicher Verzögerung und Paketverlust
node tests/easy.js 1 3       # dasselbe mit der einfachen Steuerung
node tests/bot.js 1 3        # Bot spielt jedes Level dreimal auf mittlerer Schwierigkeit
```

## Gespeicherte Daten

Highscores, Fortschritt, Kostüme und Einstellungen liegen nur im Browser des Geräts (localStorage).

## Fremde Bausteine

Phaser (MIT), PeerJS (MIT), Schriften Bangers und Barlow Semi Condensed (SIL Open Font License 1.1).
Die Lizenztexte liegen in `lib/licenses/`. Grafiken, Musik und Geräusche sind eigens für dieses Spiel erzeugt.

## Neue Fassung veröffentlichen

`node tools/version.js 1.5.0` trägt die Nummer überall ein, danach committen und auf `main` pushen.
