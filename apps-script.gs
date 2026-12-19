// TTA Scanner-Empfänger (Google Apps Script)
// Nimmt Scans der Scanner-Seite an und schreibt sie nach Google Drive in "tta-scans.json".
// Einrichtung: Projekteinstellungen > Skripteigenschaften > SECRET = langes Zufallswort.

const FILE_NAME = 'tta-scans.json';
const MAX_ENTRIES = 100;

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || body.secret !== secret) return out_({ ok: false, error: 'secret' });

    if (body.ping) return out_({ ok: true, ping: true });
    const entry = body.entry || {};
    if (!entry.code) return out_({ ok: false, error: 'code fehlt' });
    entry.id = Utilities.getUuid();
    entry.savedAt = new Date().toISOString();

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const file = getFile_();
      let data;
      try { data = JSON.parse(file.getBlob().getDataAsString()); } catch (_) { data = { scans: [] }; }
      if (!Array.isArray(data.scans)) data.scans = [];
      data.scans.push(entry);
      data.scans = data.scans.slice(-MAX_ENTRIES);
      data.updatedAt = entry.savedAt;
      file.setContent(JSON.stringify(data, null, 1));
    } finally {
      lock.releaseLock();
    }
    return out_({ ok: true, id: entry.id });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return out_({ ok: true, info: 'TTA Scanner-Empfänger läuft' });
}

function getFile_() {
  const it = DriveApp.getFilesByName(FILE_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFile(FILE_NAME, JSON.stringify({ scans: [] }), 'application/json');
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
