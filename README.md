# MENZO – Die zehn Tempel | Beta 0.1

Eigenständiges deutsches 2D-Action-RPG im Aethera-Universum. Alle Pixelgrafiken werden im Canvas mit eigenen geometrischen Sprites und Kacheln gezeichnet, keine externen Assets oder Bibliotheken. Synthesizer-Soundeffekte über Web Audio.

## Starten
- ZIP entpacken. `index.html` in einem aktuellen Browser öffnen (alternativ die separat bereitgestellte Einzeldatei).
- Für iPhone/Android: Projektdateien auf einen statischen Webhost laden und dessen HTTPS-Adresse im Browser öffnen. Auf GitHub Pages die drei Dateien `index.html`, `style.css`, `game.js` in den Repository-Hauptordner hochladen und in Settings → Pages die Veröffentlichung aus dem Hauptbranch aktivieren. Kein Build, kein Servercode, keine Installation nötig.
- Für lokale Entwicklung optional `python -m http.server 8000` im Projektordner ausführen und `http://localhost:8000` öffnen.

## Steuerung
WASD/Pfeiltasten = laufen, Leertaste = Angriff, E = Interagieren, Shift = Ausweichen, Q = Heiltrank, I = Inventar, Escape = Menü. Auf Handy Bildschirmtasten verwenden. Nahe an NPC, Truhe oder Tor heranlaufen und interagieren. Angriffe erfolgen in Blickrichtung. Rote Kreise zeigen bevorstehende Gegnerangriffe an.

## Weg zum Finale
1. Meister Ren in Lian ansprechen. Beim Händler kaufen/verkaufen oder bei Mei kostenlos heilen.
2. Östliches Tor zum Bambuswald benutzen; sechs Gegner besiegen. Truhen öffnen und Waffen im Inventar aktivieren.
3. Östliches Tor zum Gebirgspfad benutzen; fünf Gegner besiegen, Erdsiegel in der südöstlichen Truhe öffnen.
4. Östliches Tor zum Erdtempel benutzen; vier Wächter besiegen und Goran herausfordern.
5. Goran besiegen: ein vollständiges Beta-Ende, Gorans Klinge und Erdtechnik.

## Umfang / Grenzen
Vier Karten, fünf Waffen inklusive Fäuste, fünf Truhen, vier normale Gegnertypen, ein Boss, Level 1–5, LP abhängig vom Level, Handel, Tränke, ein Ende. Keine Rüstung. Die anderen neun Tempel und acht Stunden Vollversion sind nicht enthalten. Die tatsächliche Spielzeit hängt vom Spielstil ab und ist noch nicht mit Spielern gemessen. Keine Online-Konten. Speicherung lokal im Browser über localStorage; beim Wechsel von Browser, Gerät oder URL wird der Spielstand nicht übertragen. Bei privaten Browserfenstern oder lokalem Dateizugriff kann Speicherung eingeschränkt sein. Audio beginnt erst nach einer Interaktion.
