# JustFood

Privates Ernährungstagebuch mit Fasten, 85 Rezepten (Abneigungen lassen sich ausblenden), Wochenplan und Auswertungen.

**Auf dem iPhone:** https://xjustsmileee.github.io/JustFood/ in Safari öffnen, „Teilen“, dann „Zum Home-Bildschirm“.

- `docs/`: fertige Web-App. Jede Änderung auf `main` wird veröffentlicht, die App aktualisiert sich selbst.
- `src/`: Quelltext. `python src/build.py` baut `docs/` und `JustFood.html` neu.
- `JustFood-App/`: Android-Projekt. Die App liest `docs/android.json` und lädt neue Versionen aus den GitHub-Releases. Nach dem Bauen der APK: `python src/android-release.py "Was ist neu"`.

Produktdaten: Open Food Facts (ODbL).

Foto-Erkennung: läuft komplett auf dem Gerät. Modell SigLIP 2 (Google, Apache-2.0) und onnxruntime-web (MIT), siehe `docs/ki/LIZENZ.txt`.

Neue Gerichte: in `src/gerichte.txt` eintragen (letztes Feld: englischer Name), dann mit den Skripten in `src/ki/` die Datei `namen.json` neu berechnen. Dafür braucht man `text_model_int8.onnx` und `tokenizer.json` aus onnx-community/siglip2-base-patch16-224-ONNX im Unterordner `modell`.

Mengen- und Kalorienschätzung: `src/ki/menge.json`, trainiert mit Nutrition5k (Google Research, CC BY 4.0) und Food Portion Benchmark (ISSAI, CC BY-NC 4.0, also nur nicht kommerziell). Skripte 3 bis 7 in `src/ki/`. Kalorienfehler auf ungesehenen Gerichten: rund 46 % bei Handyfotos (vorher 72 %), rund 32 % bei Kantinentellern. Die Kalorien der Handyfotos sind aus Gewicht mal Richtwert berechnet.

Deutsche Gerichte: `namen.json` wurde mit 264 freien Fotos von Wikimedia Commons angepasst (Skript 8, Urheber in `src/ki/bildnachweis.txt`). Nach einer Neuberechnung mit Skript 1 und 2 muss Skript 8 noch einmal laufen.

Jedes Gerät lernt zusätzlich aus den eigenen Einträgen (Feld `ki` im Speicher, nur Zahlen, keine Fotos). Mengen lernt es getrennt für Teller, Schüssel, ohne Teller, Becher und Verpackung. Ohne Teller zählt die übliche Portion stärker als das Bild. Geprüft mit `src/ki/9-ohne-teller-messen.py` an ECUSTFD (CC BY 4.0), SNAPMe (USDA, CC BY-SA 4.0, nur Test) und SimpleFood45 (CC BY-NC-ND 4.0, nur Test): Kalorienfehler bei losem Essen im Alltag 35 % statt 75 %, über alle Alltagsfotos rund 55 %.
