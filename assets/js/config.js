/* Zentrale Einstellungen der Website. Hier stehen KEINE Geheimnisse –
   alles in diesem Repo ist öffentlich (siehe CLAUDE.md). */
window.BODENLOS = {
  // Kontaktadresse für Anfragen. PLATZHALTER – vor Livegang ersetzen (offene Frage 4 in docs/uebergabe.md).
  kontaktEmail: 'kontakt@bodenlos.example',

  // Adresse der Server-Schnittstelle gemäß API.md im Repo BodenlosCM/Tools, z. B. 'https://test-api.<domain>/v1'.
  // Solange hier null steht, schickt das Haus-Check-Formular nichts ab, sondern bietet den Versand per E-Mail an.
  apiBase: null,

  // Grenzen für Uploads – müssen mit API.md übereinstimmen; der Server prüft sie zusätzlich selbst.
  upload: {
    maxDateien: 10,
    maxBytesProDatei: 20 * 1024 * 1024,
    erlaubteEndungen: ['pdf', 'jpg', 'jpeg', 'png', 'heic', 'heif'],
    erlaubteTypen: ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'],
  },
};
