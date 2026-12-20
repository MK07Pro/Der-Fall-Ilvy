# Der Fall Ilvy

Handy-App zum Koop-Brettspiel "Der Fall Ilvy". Läuft komplett im Browser, ohne Server.

## Auf GitHub Pages veröffentlichen
1. Neues Repository auf github.com anlegen (z. B. `der-fall-ilvy`).
2. Alle Dateien aus diesem Ordner hochladen (`index.html` muss im Hauptverzeichnis liegen).
3. Settings → Pages → Source: "Deploy from a branch", Branch `main`, Ordner `/ (root)` → Save.
4. Nach 1–2 Minuten erreichbar unter `https://DEINNAME.github.io/der-fall-ilvy/`.

## Dateien
- `index.html`: die fertige App (alles eingebettet: Logik, Design, Porträts). Nur diese Datei wird für die Webseite gebraucht.
- `quellen/`: lesbarer Quellcode (`logic.js` Spiellogik und Daten, `ui.js` Oberfläche und Sätze, `style.css` Design). Die Webseite nutzt ihn nicht. Änderungen werden erst nach einem neuen Build in `index.html` sichtbar.
