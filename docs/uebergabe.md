# Bodenlos-Website – Übergabe an Claude Code

Stand: 04.12.2026 · Zusammenfassung einer Planungs-Konversation mit Claude (claude.ai, Projekt „Bodenlos“)

**So nutzt Du diese Datei:** Lege sie ins Repo `Website` unter `docs/uebergabe.md` (oder gib sie Claude Code direkt) und starte mit dem Auftrag in Abschnitt 10.

---

## 1. Projektkontext

**Bodenlos** will Eigentümer:innen von Einfamilienhäusern helfen, zusätzliche Wohneinheiten zu schaffen (Haus teilen, ausbauen, aufstocken, nachverdichten) – als One-Stop-Shop statt 12 Schritte mit 12 Beteiligten.

Zielbild für Hausbesitzer: **5 Schritte, 2 Entscheidungen, 1 Ansprechpartner**

1. **Haus-Check** – Pläne/Fotos hochladen, Gespräch → Potenzial und Kostenrahmen
2. **Machbarkeit vor Ort** (Festpreis) → Entscheidung 1: Go/No-Go
3. **Planung & Genehmigung** → Entscheidung 2: Festpreisvertrag
4. **Umbau schlüsselfertig**
5. **Übergabe & Miete**

Die Website hat zwei Zielgruppen mit getrennten Bereichen: **Hausbesitzer** und **Kommunen**.

**Beteiligte:** ich (Website, Inhalte) und Clemens (Umbau-Konfigurator). Wir arbeiten beide mit Claude Code, parallel.

---

## 2. Stand GitHub

| Was | Status |
|---|---|
| Repo `BodenlosCM/Website` – **öffentlich**, mit README, ohne Lizenz, ohne .gitignore-Vorlage, Hash SHA-1 | angelegt |
| Repo `BodenlosCM/Tools` – **privat**, leer | angelegt |
| Ruleset „main schützen“ im Repo Website (Active, Ziel: Default branch, Restrict deletions, Block force pushes, Require a pull request, Required approvals = 0, Bypass-Liste leer) | erklärt – **bitte prüfen, ob aktiv** |
| GitHub Pages für Website (Deploy from a branch → `main` / root) | **offen** |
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
Repo Website (öffentlich) ──GitHub Pages──> <domain>/              Startseite = Weiche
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
/index.html                      Startseite (Weiche: Hausbesitzer / Kommunen)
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
