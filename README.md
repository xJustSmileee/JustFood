# JustFood

Privates Ernährungstagebuch mit Fasten, Rezepten, Wochenplan und Auswertungen.

**Auf dem iPhone:** https://xjustsmileee.github.io/JustFood/ in Safari öffnen, „Teilen“, dann „Zum Home-Bildschirm“.

- `docs/`: fertige Web-App. Jede Änderung auf `main` wird veröffentlicht, die App aktualisiert sich selbst.
- `src/`: Quelltext. `python src/build.py` baut `docs/` und `JustFood.html` neu.
- `JustFood-App/`: Android-Projekt.

Produktdaten: Open Food Facts (ODbL).

Foto-Erkennung: läuft komplett auf dem Gerät. Modell SigLIP 2 (Google, Apache-2.0) und onnxruntime-web (MIT), siehe `docs/ki/LIZENZ.txt`.

Neue Gerichte: in `src/gerichte.txt` eintragen (letztes Feld: englischer Name), dann mit den Skripten in `src/ki/` die Datei `namen.json` neu berechnen. Dafür braucht man `text_model_int8.onnx` und `tokenizer.json` aus onnx-community/siglip2-base-patch16-224-ONNX im Unterordner `modell`.

Mengen- und Kalorienschätzung: `src/ki/menge.json`, trainiert mit 2.704 gewogenen Tellern aus Nutrition5k (Google Research, CC BY 4.0) mit den Skripten 3 bis 5 in `src/ki/`. Auf 490 nicht trainierten Tellern liegt der Kalorienfehler bei rund einem Drittel. Jedes Gerät lernt zusätzlich aus den eigenen Einträgen (Feld `ki` im Speicher, nur Zahlen, keine Fotos).
