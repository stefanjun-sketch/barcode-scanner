# Barcode-Scanner

Scannt Lebensmittel-Barcodes mit der Handykamera, holt die Nährwerte von Open Food Facts und schickt den Scan an ein Google Apps Script. Das Script speichert ihn in `tta-scans.json` im eigenen Google Drive. Der Trainingscoach liest die Datei.

- `index.html`: Scanner-Seite (GitHub Pages)
- `apps-script.gs`: Empfänger, wird in script.google.com eingefügt und als Web-App bereitgestellt
- Apps-Script-URL und Secret werden nur am Handy eingegeben (localStorage), nicht hier gespeichert.
