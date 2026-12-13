# AETHERA – Studio / Produktionsbasis
Diese Werkstatt ist KEINE neue freigegebene Spielversion. Das bisherige Spiel unter /aethera/ bleibt unverändert. Ziel ist eine echte Asset-Pipeline, bevor das finale Spiel veröffentlicht wird.

## Implementiert
- Three.js r170 und GLTFLoader lokal im Repository, ohne externe CDN-Abhängigkeit.
- Dreidimensionales, texturiertes und beleuchtetes Testgelände; Gras per Instancing, Schatten und Nebel.
- GLB-2.0-Import lokal vom Gerät, ohne Datei-Upload; Modellstatistik mit Meshes, Bones, Materialien, Texturen, Clips und Dreiecken.
- Automatische Zuordnung von Idle/Walk/Run anhand der Clipnamen, AnimationMixer und Crossfades; Touch- und Tastatursteuerung; Bodenprüfung für die Kamera.
- Separates animiertes Testtier (Fox); kein Ersatzmodell für Menzo.
- Fehleranzeige bei WebGL-/Importfehlern.

## Produktionsreihenfolge
1. Freigegebenes Menzo-Design in ein texturiertes Mesh überführen. Front/Seite/Rückseite auf konsistente Anatomie prüfen. Retopologie, UVs, PBR-Materialien, Haar/Umhang. Game-ready GLB und editierbare Quelldatei.
2. Skelett, Skinning, animierte Finger und Gesicht. In-place Idle, Walk, Run, Sprint, Start/Stop, Turn, Jump, Land, Dodge, Block, Spear attacks and reactions; Root Motion für Angriffe gesondert abstimmen.
3. Kleiner Abschnitt Varkesh: organisches Gelände, eigenständige Architektur mit Innenräumen, reale Texturen, Pflanzen, Wasser, Kollisionsmeshes. Keine flachen Bildhintergründe.
4. Integration von Kamera, Körperbewegung, Kampf, Interaktionen. Mobile Leistung, Touch-Eingaben und Ladezeiten auf echtem iPhone prüfen.
5. Erst nach Freigabe dieser vertikalen Demo weitere Gebiete und die 25 Kapitel integrieren. Menzo bleibt einzig spielbare Figur. Der Roman bleibt unverändert.

## Abnahmekriterien (noch nicht erfüllt)
- Vergleich mit freigegebenem Menzo-Referenzdesign; erkennbare Übereinstimmung von Gesicht, Proportionen, Haar, blau-goldener Kleidung.
- Kein sichtbares Fußgleiten, saubere Übergänge und korrektes Skinning; Kamera ohne Durchdringen der Umgebung.
- Visuell konsistente Materialien und organische Landschaften. Keine geometrischen Ersatzcharaktere als Endprodukt.
- 60 FPS Ziel auf geeigneter Hardware, stabile Framezeiten, Messung auf Zielgeräten. Bei Smartphone-Problemen Qualitätsstufen.
- Für finale Produktion: native Engine und professionelles Rigging prüfen. Three.js ist die Browser-Testbasis, keine Behauptung über Unreal Engine.
- Der Testcode ist noch nicht auf einem echten iPhone oder mit einem finalen Menzo-Modell validiert. Die Dateigröße- und Geometriechecks sind Hinweise, keine Zertifizierung der Studioqualität.
