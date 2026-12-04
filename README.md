# Bodenlos – Website

Statische Website (HTML, CSS, JS), veröffentlicht über GitHub Pages: <https://bodenloscm.github.io/Website/>

| Pfad | Inhalt |
|---|---|
| `/` | leitet auf `/hausbesitzer/` weiter (keine gemeinsame Startseite) |
| `/hausbesitzer/` | Infoseite (5 Schritte) |
| `/hausbesitzer/konfigurator/` | Umbau-Konfigurator (rechnet im Browser) |
| `/hausbesitzer/haus-check/` | Anfrageformular mit Upload (Server: Repo `BodenlosCM/Tools`) |
| `/kommunen/` | Bereich für Kommunen – nur direkt erreichbar, kein Link aus dem Hausbesitzer-Bereich |
| `/impressum/`, `/datenschutz/` | Rechtliches (noch Platzhalter) |

Lokal ansehen: `python3 -m http.server` im Repo-Ordner, dann <http://localhost:8000/>.

Regeln: [CLAUDE.md](CLAUDE.md) · Kontext und Protokoll: [docs/uebergabe.md](docs/uebergabe.md)

Schrift Inter: SIL Open Font License (`assets/fonts/`). Chart.js: MIT-Lizenz (`assets/js/vendor/`).
