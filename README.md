# Der Fall Ilvy

Die App ist eine einzige Seite (`index.html`). Der Ordner `audio/` enthält die Sprachaufnahmen.

## Auf GitHub veröffentlichen
1. Neues Repository anlegen (z. B. `der-fall-ilvy`), öffentlich.
2. `index.html`, `.nojekyll`, `README.md` und den Ordner `audio` hochladen (Add file → Upload files).
3. Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.
4. Nach ein bis zwei Minuten läuft die Seite unter `https://DEINNAME.github.io/der-fall-ilvy/`.

## Sprachdateien
- Alle MP3s liegen direkt in `audio/`. Namen exakt wie in `audio/DATEILISTE.csv`, alles klein geschrieben.
- Beispiele: `lena_wunsch_pizza.mp3`, `lena_danke.mp3`, `hinweis_brille_ja.mp3`.
- Beim Hochladen im Browser gibt es meines Wissens ein Limit von 100 Dateien pro Vorgang. Dann in zwei Schritten hochladen.
- Fehlt eine Datei, spricht die App den Satz mit der Browser-Stimme. Das Spiel läuft also auch mit unvollständigem Ordner.
- Nach dem Hochladen die Seite einmal neu laden (am Handy ggf. Cache leeren), sonst kommen alte Dateien.

## Aufbau
`quellen/` enthält die lesbaren Quelldateien (Logik, Oberfläche, Design). Zum Spielen werden sie nicht gebraucht.
