# Bodenlos-Website – Übergabe an Claude Code

Stand: 04.12.2026 · Zusammenfassung einer Planungs-Konversation mit Claude (claude.ai, Projekt „Bodenlos“)

**So nutzt Du diese Datei:** Sie liegt im Repo `Website` unter `docs/uebergabe.md`. Abschnitte 1–10 sind die ursprüngliche Planung, **Abschnitt 11 ist das laufende Protokoll** – neueste Einträge oben.

---

## 1. Projektkontext

**Bodenlos** will Eigentümer:innen von Einfamilienhäusern helfen, zusätzliche Wohneinheiten zu schaffen (Haus teilen, ausbauen, aufstocken, nachverdichten) – als One-Stop-Shop statt 12 Schritte mit 12 Beteiligten.

Zielbild für Hausbesitzer: **5 Schritte, 2 Entscheidungen, 1 Ansprechpartner**

1. **Haus-Check** – Pläne/Fotos hochladen, Gespräch → Potenzial und Kostenrahmen
2. **Machbarkeit vor Ort** (Festpreis) → Entscheidung 1: Go/No-Go
3. **Planung & Genehmigung** → Entscheidung 2: Festpreisvertrag
4. **Umbau schlüsselfertig**
5. **Übergabe & Miete**

Die Website hat zwei Zielgruppen mit getrennten Bereichen: **Hausbesitzer** und **Kommunen**. Die Bereiche wissen nichts voneinander (Entscheidung 04.12.2026, siehe Protokoll).

**Beteiligte:** ich (Website, Inhalte) und Clemens (Umbau-Konfigurator). Wir arbeiten beide mit Claude Code, parallel.

---

## 2. Stand GitHub

| Was | Status |
|---|---|
| Repo `BodenlosCM/Website` – **öffentlich**, mit README, ohne Lizenz, ohne .gitignore-Vorlage, Hash SHA-1 | angelegt |
| Repo `BodenlosCM/Tools` – **privat**, leer | angelegt |
| Ruleset „main schützen“ im Repo Website (Active, Ziel: Default branch, Restrict deletions, Block force pushes, Require a pull request, Required approvals = 0, Bypass-Liste leer) | erklärt – **bitte prüfen, ob aktiv** |
| GitHub Pages für Website (Deploy from a branch → `main` / root) | **offen** |
| Claude GitHub App für `BodenlosCM` (nötig, damit Claude Code pushen und auf `Tools` zugreifen kann) | für `Website` erledigt (04.12.2026), `Tools` siehe Protokoll |
| Clemens Zugriff auf beide Repos | **offen** |
| Zwei-Faktor-Anmeldung für beide Konten | **offen** |
| Klären: Ist `BodenlosCM` eine Organisation oder ein persönliches Konto? (Repo-Settings → Access: „Collaborators and teams“ = Organisation, nur „Collaborators“ = persönlich) | **offen** |
| Eigene Domain | **offen** (noch keine bekannt) |

**Wichtige Rahmenbedingungen des kostenlosen GitHub-Plans:**
- GitHub Pages und Branch-Schutz (Rulesets) gibt es gratis **nur für öffentliche Repos**. Deshalb ist `Website` öffentlich.
- Private Repos sind gratis, aber ohne Pages und ohne technischen Branch-Schutz. Im Repo `Tools` ersetzt die Regel in `CLAUDE.md` den technischen Schutz.
- Alternative: GitHub Team (4 USD pro Person/Monat) schaltet beides auch für private Repos frei.
- SHA-256-Repos sind seit 03.12.2026 nur Public Preview und nicht nachträglich änderbar → bewusst SHA-1 gewählt.

**Website-Adresse bis zur eigenen Domain:** `https://bodenloscm.github.io/Website/` (Pfad mit großem W).
→ Solange die Seite unter diesem Unterpfad läuft, **brechen absolute Links wie `/kommunen/`**. Links relativ setzen (`../kommunen/`) oder einen Basis-Pfad konfigurieren.

---

## 3. Architekturentscheidungen

```
Repo Website (öffentlich) ──GitHub Pages──> <domain>/              leitet auf /hausbesitzer/ weiter
                                            <domain>/hausbesitzer/ Infoseite + Konfigurator
                                            <domain>/kommunen/
                                                  │  Anfrage (HTTPS, JSON/multipart)
                                                  ▼
Repo Tools (privat) ──Deploy──> api.<domain>/v1/…  Server-Funktionen, EU-Hosting
```

1. **Website statisch** (HTML, CSS, JS), veröffentlicht über GitHub Pages. Eine Domain, zwei Bereiche, gemeinsames Impressum/Datenschutz.
2. **Der Konfigurator (v7) rechnet komplett im Browser** und braucht keinen Server. Er gehört ins Repo `Website` unter `hausbesitzer/konfigurator/index.html`. Seine Rechenlogik ist für Besucher ohnehin einsehbar, ein öffentliches Repo ändert daran nichts.
3. **Alles, was Daten empfängt oder speichert** (Upload, Anfrageformular), braucht einen Server. Das kommt ins Repo `Tools`, läuft auf eigenem Hosting **in der EU** unter einer Subdomain wie `api.<domain>`. GitHub Pages kann keine Daten annehmen.
4. **Schnittstelle als Vertrag:** Datei `API.md` im Repo `Tools` beschreibt jeden Endpunkt (Adresse, Eingaben, Rückgaben, Fehler). Versioniert im Pfad (`/v1/…`). Änderungen nur per Pull Request, den beide abnicken.
5. **Robustheitsregeln:**
   - Keine Geheimnisse im Website-Code – alles im Browser ist öffentlich. Schlüssel nur als Umgebungsvariablen auf dem Server.
   - Server prüft jede Eingabe selbst (Pflichtfelder, Formate, Dateityp und -größe).
   - CORS auf die eigene Domain beschränken (schützt nur gegen Einbindung in fremde Websites, nicht gegen direkte Anfragen) – deshalb zusätzlich Rate-Limit und Spam-Schutz.
   - Website fällt nicht mit: Ist der Server nicht erreichbar, zeigt das Formular eine verständliche Meldung und eine E-Mail-Adresse als Ausweg. Keine Anfrage darf verloren gehen.
   - Erst Test, dann live: Testinstanz (z. B. `test-api.<domain>`).
   - Datenschutz von Anfang an (siehe Abschnitt 6).

---

## 4. Befund Konfigurator v7 (`konfigurator-v7.html`)

Einzelne HTML-Datei (~1.200 Zeilen): Start (4 Varianten: Kooperatives Wohnen, Haus teilen, Erweitern/Aufstocken, Nachverdichten) → Konfiguration → Zusammenfassung mit Kosten (DIN 276 / BKI), Förderung, Finanzierung, Monatsbilanz, Diagramm (Chart.js). Zustand im Objekt `S` (Z. 598), Berechnung in `calc()` (Z. 933), `calcFoerder()` (Z. 1036), `update()` (Z. 1064).

### Muss vor Veröffentlichung
- [ ] **Google Fonts lokal einbinden** (Z. 7–8 laden „Inter“ von Google-Servern → IP-Übertragung ohne Einwilligung; LG München 2022 wertete das als DSGVO-Verstoß, danach Abmahnwelle). Schrift-Dateien ins Repo, `@font-face` lokal.
- [ ] **Chart.js lokal einbinden** (Z. 595 lädt von cdnjs/Cloudflare) – Datei ins Repo legen.
- [ ] **Buttons am Ende funktionslos** (Z. 584–585): „Beratungstermin vereinbaren“ braucht ein Ziel (vorerst E-Mail-Link, später Anfrageformular). „Voll-Konfigurator“ ausblenden, solange es ihn nicht gibt.
- [ ] **Impressum und Datenschutz verlinken** (Fußzeile).

### Sollte
- [ ] **Lesbarkeit für ältere Zielgruppe (55+):** viele Texte 10–12,5 px; Grau `--ink3` #8e8d87 auf Weiß ≈ 3,3:1 Kontrast (Ziel ≥ 4,5:1); `--ink4` #c2c1ba (Überzeile Z. 33, 312) deutlich schwächer. Der Hinweistext am Ende ist wichtig und schwer lesbar.
- [ ] **Tastaturbedienung:** Startkacheln sind `div` mit `onclick` (Z. 317, 328, 339, 350) → als `button` umsetzen.
- [ ] **Einbindung in die Website:** Bodenlos-Name, Weg zurück zur Startseite, gemeinsame Fußzeile; `<title>` und Meta-Beschreibung.
- [ ] Kleinigkeit: Variable `bkYear` (Z. 1096) wird nicht verwendet.

### Inhaltlich (Clemens)
- [ ] **Zinssätze und Förderbedingungen fest im Code** (z. B. KfW 159 mit 1,15 % in Z. 547, 1042, 1140; BEG 15 %; KfW 261/296/297/298; Pflegekasse 4.180 €). Vor Livegang prüfen und „Stand: …“ auf der Seite anzeigen. Idealerweise in ein zentrales Konfigurationsobjekt auslagern.
- [ ] **Preisbasis** „2025 · Bayern / Süddeutschland“ (Z. 444, 1075), PLZ-Eingabe aber bundesweit → Regionalfaktor oder klarer Hinweis.

### Arbeitsweise
- Ab jetzt keine Dateiversionen („v7“, „v8“) mehr – Git speichert jede Version. Clemens arbeitet direkt im Repo `Website` (Branch + Pull Request), nicht mehr mit lokalen Kopien.

---

## 5. Nächste Entwicklung: Daten hochladen

### Ziel
Aus dem Konfigurator heraus soll eine Anfrage an Bodenlos gehen können – mit Kontaktdaten, der Konfiguration und **hochgeladenen Unterlagen (Pläne, Fotos)**. Das entspricht Schritt 1 des Zielbilds („Haus-Check“).

### Vorgeschlagener Ablauf (Vorschlag, zu bestätigen)
1. Nutzer:in konfiguriert wie bisher und sieht die Zusammenfassung.
2. Button „Haus-Check anfragen“ / „Beratungstermin vereinbaren“ öffnet ein Formular:
   - Name, E-Mail (Pflicht), Telefon (optional), PLZ/Ort, Nachricht
   - Upload: Grundrisse/Pläne, Fotos (mehrere Dateien)
   - Konfiguration wird automatisch mitgeschickt (`S` + Ergebnisse aus `calc()`/`calcFoerder()` als JSON)
   - Pflicht-Häkchen: Einwilligung in die Datenverarbeitung mit Link zur Datenschutzerklärung
3. Bestätigungsseite + Bestätigungs-E-Mail an die Person.
4. Benachrichtigung an Bodenlos (ohne Anhänge, nur mit Hinweis/Link auf den geschützten Zugang).

### Was dafür technisch nötig ist
Ein **Server-Endpunkt** (Repo `Tools`), weil GitHub Pages keine Daten annehmen kann. Optionen zur Entscheidung:

| Option | Vorteil | Nachteil |
|---|---|---|
| A. Formular-Dienst eines Drittanbieters (EU) | kaum Code, schnell | Daten bei Dritten, laufende Kosten, wenig Kontrolle, AVV nötig |
| B. Eigener kleiner Server (EU) mit privatem Dateispeicher | volle Kontrolle, passt zur Architektur | Betrieb, Updates, Sicherheit selbst |
| C. Serverlose Funktion + Objektspeicher (EU) mit signierten Upload-Links | wenig Betrieb, skaliert | etwas komplexer einzurichten |

### Entwurf Schnittstelle (für `API.md`, zu bestätigen)
```
POST /v1/anfragen        (multipart/form-data)
  name            string, Pflicht
  email           string, Pflicht, gültige Adresse
  telefon         string, optional
  plz             string, 5 Ziffern
  nachricht       string, optional, max. 2.000 Zeichen
  konfiguration   JSON-String (Variante, Zustand S, Kostenspanne, Förderung)
  einwilligung    "true", Pflicht
  dateien[]       0–10 Dateien; PDF, JPG, PNG, HEIC; je max. 20 MB (Annahme)
  website         Honeypot-Feld, muss leer sein

→ 201 { "id": "…", "eingang": "2026-…" }
→ 400 { "fehler": "…", "feld": "…" }     Validierungsfehler
→ 413                                     Datei zu groß
→ 429                                     zu viele Anfragen
```

### Anforderungen Sicherheit & Datenschutz
- Hosting und Speicher **in der EU**, Auftragsverarbeitungsvertrag (AVV) mit dem Anbieter.
- Dateien in **privatem** Speicher, keine öffentlichen Links, verschlüsselt gespeichert.
- Dateityp am Inhalt prüfen (nicht nur an der Endung), Dateien beim Speichern umbenennen, Größenlimits auch serverseitig.
- Handyfotos kommen oft als HEIC – annehmen oder im Browser umwandeln.
- Spam-Schutz: Honeypot, Rate-Limit, ggf. datenschutzfreundliches Captcha.
- Nur HTTPS; Logs ohne personenbezogene Daten.
- **Löschfristen** festlegen (z. B. Anfragen ohne Auftrag nach X Monaten löschen).
- Datenschutzerklärung ergänzen (Zweck, Rechtsgrundlage, Speicherdauer, Empfänger).
- Vor Livegang juristisch prüfen lassen.

### Phasen
- **Phase 0:** Konfigurator v7 ins Repo `Website` (`hausbesitzer/konfigurator/index.html`), Muss-Punkte aus Abschnitt 4 beheben, GitHub Pages aktiv.
- **Phase 1:** Hosting-Entscheidung (A/B/C), `API.md` festschreiben, Endpunkt ohne Dateien (nur Kontakt + Konfiguration) inkl. Test-Instanz.
- **Phase 2:** Datei-Upload ergänzen.
- **Phase 3:** Fehlerfälle, Barrierefreiheit, Datenschutztexte, Livegang.

---

## 6. Ziel-Struktur Repo `Website`

```
/index.html                      Weiterleitung auf /hausbesitzer/ (keine gemeinsame Startseite)
/hausbesitzer/index.html         Infoseite (Zielbild 5 Schritte) → Button zum Konfigurator
/hausbesitzer/konfigurator/      Konfigurator (aus v7)
/kommunen/index.html
/impressum/index.html
/datenschutz/index.html
/assets/css/  /assets/fonts/  /assets/js/  /assets/img/
/docs/uebergabe.md               dieses Dokument
/CLAUDE.md
/.gitignore                      .env, .DS_Store, node_modules/
```

---

## 7. `CLAUDE.md` für das Repo `Website` (Entwurf)

```markdown
# Regeln für dieses Repo
- Arbeite nie direkt auf main. Lege für jede Aufgabe einen Branch an und öffne am Ende einen Pull Request.
- Hole vor Arbeitsbeginn den neuesten Stand (git pull).
- Kontext und Entscheidungen: docs/uebergabe.md
- Struktur: /index.html, /hausbesitzer/, /hausbesitzer/konfigurator/, /kommunen/, /impressum/, /datenschutz/, /assets/.
- Die Seite läuft vorerst unter bodenloscm.github.io/Website/ – Links relativ setzen, keine absoluten Pfade wie /kommunen/.
- Keine externen Schriften, CDNs, Tracker oder Skripte – alles lokal einbinden (Datenschutz).
- Aufrufe an Server-Funktionen nur gemäß API.md im Repo BodenlosCM/Tools.
- Keine Schlüssel, Passwörter, Interview- oder Kundendaten committen – dieses Repo ist öffentlich.
- Zielgruppe oft 55+: Schrift ≥ 16 px für Fließtext, Kontrast ≥ 4,5:1, alles per Tastatur bedienbar.
```

## 8. `CLAUDE.md` für das Repo `Tools` (Entwurf)

```markdown
# Regeln für dieses Repo
- Arbeite nie direkt auf main (kein technischer Schutz im Gratisplan – diese Regel ersetzt ihn). Branch + Pull Request.
- Hole vor Arbeitsbeginn den neuesten Stand (git pull).
- Die Schnittstelle ist in API.md festgelegt. Änderungen daran nur per eigenem Pull Request, den beide freigeben. Versionen im Pfad (/v1/).
- Keine Schlüssel oder Zugangsdaten im Code – nur Umgebungsvariablen; .env steht in .gitignore.
- Keine echten personenbezogenen Daten in Tests oder Beispielen.
- Jede Eingabe serverseitig prüfen; Dateien nur in privatem EU-Speicher ablegen.
```

---

## 9. Offene Fragen

1. Haben wir eine Domain? Welche?
2. Ist `BodenlosCM` eine Organisation oder ein persönliches Konto? (Davon hängt ab, wie Clemens Zugriff bekommt.)
3. Hosting für Server-Funktionen: Option A, B oder C (Abschnitt 5)?
4. Wer empfängt Anfragen bei Bodenlos (E-Mail-Adresse), und wie lange werden Unterlagen aufbewahrt?
5. Welche Dateitypen und -größen wollen wir wirklich annehmen?
6. Gibt es auch ein Tool für Kommunen, oder ist der Bereich zunächst reine Information?
7. Ist Bodenlos schon eine eingetragene Firma (für Impressum, AVV, GitHub-Organisation)?

---

## 10. Erster Auftrag an Claude Code (zum Kopieren)

> Lies docs/uebergabe.md. Wir sind in Phase 0. Lege einen Branch an und
> 1. übernimm konfigurator-v7.html als hausbesitzer/konfigurator/index.html,
> 2. binde die Schrift Inter und Chart.js lokal ein (keine externen Server mehr),
> 3. verlinke „Beratungstermin vereinbaren“ vorerst per E-Mail-Link und blende „Voll-Konfigurator“ aus,
> 4. ergänze eine Fußzeile mit Links zu Impressum und Datenschutz (Platzhalterseiten anlegen),
> 5. lege CLAUDE.md und .gitignore gemäß Abschnitt 7 an.
> Öffne danach einen Pull Request mit einer kurzen Liste der Änderungen. Frag mich vorher, falls etwas unklar ist.
>
> Danach planen wir Phase 1: Schlag mir für den Upload eine konkrete Hosting-Lösung (Option A, B oder C) mit Kosten, EU-Standort und AVV vor, bevor Du Code schreibst.

---

## 11. Protokoll

### 04.12.2026 – Gemeinsame Landing-Page entfernt, Bereiche getrennt

Branch: `bereiche-trennen` (Claude Code)

**Entscheidung:** Hausbesitzer und Kommunen sollen nichts voneinander wissen. Die gemeinsame Startseite (Weiche) entfällt. Der Kommunen-Bereich bleibt unter `<domain>/kommunen/`.

**Umgesetzt**
- `/index.html` ist keine Weiche mehr. Die Seite leitet sofort auf `/hausbesitzer/` weiter (Meta-Refresh + JavaScript + sichtbarer Link als Rückfall).
- Hausbesitzer-Seiten: Der Link „Für Kommunen“ ist entfernt. Die Navigation zeigt nur noch „Konfigurator“ und „Haus-Check“, das Logo führt zu `/hausbesitzer/`. Die Überzeile heißt jetzt „Mehr Wohnraum im eigenen Haus“ statt „Für Hausbesitzer“.
- Kommunen-Seite: Der Link „Für Hausbesitzer“ ist entfernt, das Logo führt zu `/kommunen/`.
- Impressum/Datenschutz (gemeinsam): Das Logo ist kein Link mehr, die Navigation in die Bereiche ist entfernt. Stattdessen gibt es „⟵ Zurück“ (Browser-Verlauf), damit niemand im anderen Bereich landet.
- Nicht mehr benötigtes CSS der Weiche ist entfernt. `CLAUDE.md` hat eine neue Regel „Bereiche wissen nichts voneinander“, dazu sind README und Abschnitte 1, 3, 6 dieses Dokuments angepasst.

**Folgen / zu bedenken**
- Wer nur `<domain>` aufruft, landet bei den Hausbesitzern. Kommunen brauchen den direkten Link `<domain>/kommunen/`, z. B. in Anschreiben, E-Mail-Signatur oder Präsentationen.
- Suchmaschinen finden `/kommunen/` ohne internen Link nur schwer. Falls Kommunen über Google kommen sollen, später eine `sitemap.xml` ergänzen (die ist für Besucher unsichtbar).
- Impressum und Datenschutzerklärung bleiben gemeinsam und gelten für beide Bereiche.

**Getestet:** siehe Pull Request (alle Seiten unter `/Website/`, keine Links zwischen den Bereichen, keine externen Anfragen).

### 04.12.2026 – Phase 0: Landing-Page, Hausbesitzer-Bereich, Konfigurator, Haus-Check-Formular

Branch: `phase-0/landing-und-konfigurator` (Claude Code)

**Auftrag:** übergeordnete Landing-Page für Hausbesitzer und Kommunen; von dort zu den beiden Tools. Das Hausbesitzer-Tool soll Daten (Grundrisse, Adresse usw.) verarbeiten und speichern können. Das Kommunen-Tool liefert Clemens nach.

**Umgesetzt**

| Pfad | Inhalt |
|---|---|
| `/index.html` | Landing-Page = Weiche: zwei große Karten „Ich besitze ein Haus“ / „Ich vertrete eine Kommune“, darunter „5 Schritte · 2 Entscheidungen · 1 Ansprechpartner“ |
| `/hausbesitzer/index.html` | Infoseite mit den 5 Schritten und 2 Entscheidungen, Einstieg in Konfigurator und Haus-Check |
| `/hausbesitzer/konfigurator/index.html` | Konfigurator aus v7 (erster Commit = unveränderte v7, damit die Änderungen im Diff sichtbar sind) |
| `/hausbesitzer/haus-check/index.html` | **Neues Anfrageformular** mit Kontakt, Adresse, Nachricht, Datei-Upload, Einwilligung, Honeypot |
| `/kommunen/index.html` | Infoseite mit Platzhalter „Werkzeug in Vorbereitung“ und E-Mail-Kontakt |
| `/impressum/`, `/datenschutz/` | Platzhalterseiten (gelb markierte To-dos), `noindex` |
| `/assets/css/site.css`, `/assets/css/fonts.css` | gemeinsame Gestaltung, Inter lokal (`/assets/fonts/`, OFL-Lizenz liegt bei) |
| `/assets/js/config.js` | **zentrale Einstellungen:** Kontakt-E-Mail, API-Adresse, Upload-Grenzen |
| `/assets/js/haus-check.js` | Formularlogik |
| `/assets/js/vendor/chart-4.4.1.umd.js` | Chart.js lokal (MIT-Lizenz liegt bei) |
| `CLAUDE.md`, `.gitignore`, `README.md` | gemäß Abschnitt 7, ergänzt um neue Pfade und Protokollpflicht |

**Konfigurator – erledigt aus Abschnitt 4**
- [x] Google Fonts entfernt, Inter lokal eingebunden
- [x] Chart.js lokal eingebunden
- [x] „Beratungstermin vereinbaren“ → E-Mail-Link; neuer Haupt-Button **„Haus-Check anfragen“** übergibt die Konfiguration an das Formular; „Voll-Konfigurator“ ausgeblendet
- [x] Fußzeile mit Impressum/Datenschutz; Kopfzeile mit „Bodenlos“ (Link zur Startseite) und „Für Hausbesitzer“; `<title>` und Meta-Beschreibung
- [x] Kontrast: `--ink3` und `--ink4` auf #6b6a64 abgedunkelt (≥ 4,5:1); Hinweistext am Ende 15 px statt 12,5 px; einige kleine Texte vergrößert
- [x] Startkacheln und Grundriss-Karten sind jetzt `button` (Tastatur), sichtbarer Fokusrahmen
- [x] Unbenutzte Variable `bkYear` entfernt
- [ ] Offen: viele Texte im Konfigurator sind weiterhin < 16 px (Design-Entscheidung, bewusst nicht pauschal geändert)
- [ ] Offen (Clemens): Zinssätze/Förderbedingungen zentral auslagern und „Stand: …“ anzeigen; Preisbasis „Bayern“ vs. bundesweite PLZ

**Wie die Datenübergabe funktioniert**
1. Konfigurator → Klick auf „Haus-Check anfragen“ → Konfiguration (Variante, Zustand `S`, Kostenpositionen, Förderung, Finanzparameter) wird als JSON im `sessionStorage` des Browsers abgelegt. Es geht dabei **nichts** an einen Server.
2. Formular zeigt die übernommene Konfiguration an (abwählbar), prüft Pflichtfelder, PLZ, E-Mail, Dateityp (PDF/JPG/PNG/HEIC), Größe (≤ 20 MB) und Anzahl (≤ 10).
3. Absenden:
   - **Solange `apiBase` in `assets/js/config.js` `null` ist** (heute): Das Formular sendet nichts, sondern öffnet eine vorausgefüllte E-Mail an `kontaktEmail` mit der Bitte, Unterlagen anzuhängen.
   - **Sobald der Server steht:** `POST {apiBase}/anfragen` als `multipart/form-data` gemäß Entwurf in Abschnitt 5. Bei 400 wird das betroffene Feld markiert; bei 413, 429, Serverfehler oder fehlender Verbindung wird der E-Mail-Ausweg angeboten → **keine Anfrage geht verloren**.
4. **Speichern der Daten ist damit noch nicht umgesetzt** – das geht nur mit dem Server im Repo `Tools` (Phase 1/2). Die Website-Seite ist dafür fertig vorbereitet.

**Abweichungen vom API-Entwurf (Abschnitt 5) – bitte in `API.md` übernehmen**
- zusätzliche optionale Felder `strasse` und `ort` (Adresse des Hauses, wie gewünscht)
- `plz` ist im Formular Pflicht
- `konfiguration` hat das Format `{ version: 1, erstellt, variante, titel, zustand, kosten{min,max,nebenkostenAnteil,positionen[]}, foerderung{kfw159,beg,positionen[]}, finanzen|null }`

**Getestet** (Chromium, Seite unter Unterpfad `/Website/` wie bei GitHub Pages):
- alle Links auf allen Seiten erreichbar, keine absoluten Pfade
- **keine einzige Anfrage an fremde Server**, keine JavaScript-Fehler, Inter und Chart.js laden lokal
- Konfigurator per Tastatur erreichbar; Durchlauf „Haus teilen“ → Zusammenfassung → Haus-Check mit übernommener Konfiguration
- Formular: Pflichtfeld-Meldungen, `.exe` wird abgewiesen, E-Mail-Ausweg ohne Server, Versand an simulierten Server (multipart mit allen Feldern + Datei) → Bestätigung

**Platzhalter, die vor Livegang ersetzt werden müssen**
- `kontaktEmail: 'kontakt@bodenlos.example'` in `assets/js/config.js` (offene Frage 4)
- Impressum und Datenschutzerklärung (offene Frage 7; juristische Prüfung)

**Zugriff / Blocker**
- Repo `Website`: Push war zunächst blockiert (Claude GitHub App fehlte für `BodenlosCM`). **Gelöst am 04.12.2026** – App installiert, Branch gepusht, Pull Request geöffnet.
- Repo `Tools`: kein Zugriff (privat, gleiche Ursache). `API.md` und der Server können erst danach angelegt werden.
- GitHub Pages ist noch nicht aktiviert (Settings → Pages → Deploy from a branch → `main` / root).

**Vorschlag Phase 1 – Hosting für den Upload (zur Entscheidung, noch kein Code)**

Empfehlung: **Option B, schlank, bei Hetzner (Deutschland)**
- 1 kleiner Cloud-Server in Nürnberg/Falkenstein (Größenordnung 4–6 €/Monat) mit einer kleinen Server-Anwendung (z. B. Node.js oder Python), die nur `POST /v1/anfragen` anbietet; Dateien verschlüsselt im privaten Hetzner Object Storage (Größenordnung ab ca. 5 €/Monat) oder zunächst auf dem verschlüsselten Server-Volume. Testinstanz `test-api.<domain>` auf demselben Server.
- AVV: bei Hetzner in der Cloud Console direkt abschließbar; Rechenzentren in DE/FI.
- Benachrichtigung an Bodenlos per E-Mail über einen EU-Mailversand (z. B. SMTP des eigenen Mail-Anbieters), nur mit Hinweis, ohne Anhänge.
- Warum B statt A/C: volle Kontrolle über die Daten, sehr geringe Fixkosten, keine Abhängigkeit von einem Formular-Anbieter; Upload bis 10 × 20 MB ist auf einem eigenen Server einfacher als bei serverlosen Funktionen (dort meist Request-Limits → signierte Upload-Links nötig).
- Nachteil: Updates und Sicherheit selbst (automatische Sicherheitsupdates, Firewall, Backups einplanen).
- Alternative, wenn kein Serverbetrieb gewünscht: **Option C bei Scaleway (Paris)** – Serverless Functions + Object Storage mit signierten Upload-Links, AVV verfügbar; mehr Einrichtungsaufwand, kaum Betrieb.
- **Preise und Konditionen vor Buchung auf den Anbieter-Seiten prüfen** – hier nur Größenordnungen, nicht recherchiert.

Voraussetzungen für Phase 1: Domain (für `api.<domain>`), Empfänger-E-Mail, Löschfrist, Zugriff auf Repo `Tools`.
