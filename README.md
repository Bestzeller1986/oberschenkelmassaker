# OBERSCHENKELMASSAKER

**45 Jahre. Zwei Beine. Keine Gnade.**

Ein 2D-Beat-'em-up für den Browser: Matze, Kickboxer, verteidigt die Ludwigsburger Straße 11.
Fünf Level, fünf Bosse, neun Gegnertypen, Duelle im Stil klassischer Prügelspiele, auch online.

**Spielen:** https://bestzeller1986.github.io/oberschenkelmassaker/

Auf iPhone und iPad: Seite in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Dann läuft das Spiel im Vollbild.

## Installation und Start

Es gibt nichts zu installieren und nichts zu bauen.

1. Projekt herunterladen (grüner Knopf „Code“, dann „Download ZIP“) und entpacken.
2. `index.html` doppelklicken. Fertig.

Für Online-Duelle muss das Spiel von einer Webadresse kommen. Lokal geht das zum Beispiel so:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Steuerung

| | Tastatur | Touch | Gamepad (Xbox) |
|---|---|---|---|
| Laufen | A / D oder Pfeile | Stick | Stick, Kreuz |
| Springen (auch doppelt) | Leertaste | SPRUNG | A |
| Schlagen | J | SCHLAG | X |
| Treten | K | TRITT | B |
| Spezialattacke | L | SPEZIAL | Y |
| Sprinten | Shift oder doppelt tippen | Stick weit ziehen | RB |
| Blocken | S | BLOCK | LT |
| Ausweichen | I oder E | ROLLE | LB |
| Pause | Esc oder P | Pausenknopf | Start |

Spezialattacken: **L** Oberschenkelschläger, **Shift + L** 45er-Kniehammer, **W + L** Rentner-Rage,
**S + L** Doppel-Oberschenkel, **in der Luft L** Rücken ist egal.

Die vollständige Befehlsliste mit allen Kombos steht im Spiel unter „Steuerung“ und im Pausenmenü.
Tasten, Knopfgröße und Seitenwechsel für Linkshänder lassen sich in den Optionen ändern.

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
und beide Seiten eines Online-Duells rechnen dasselbe.

**Eigenes ändern:** Sprüche stehen in `src/data/quotes.js`, Level und Gegnerwellen in `src/data/levels.js`,
Angriffswerte in `src/game/moves.js`, Gegnerwerte in `src/game/enemies.js`.
Bei Änderungen an der Spiellogik bitte `OM.VERSION` in `src/core/config.js` erhöhen, damit online nur gleiche Versionen zusammenspielen.

## Tests

```
node tests/duel.test.js      # Duell und Online-Abgleich mit künstlicher Verzögerung und Paketverlust
node tests/bot.js 1 3        # Bot spielt jedes Level dreimal auf mittlerer Schwierigkeit
```

## Gespeicherte Daten

Highscores, Fortschritt, Kostüme und Einstellungen liegen nur im Browser des Geräts (localStorage).

## Fremde Bausteine

Phaser (MIT), PeerJS (MIT), Schriften Bangers und Barlow Semi Condensed (SIL Open Font License 1.1).
Die Lizenztexte liegen in `lib/licenses/`. Grafiken, Musik und Geräusche sind eigens für dieses Spiel erzeugt.
