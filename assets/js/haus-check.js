/* Haus-Check-Formular.
   - Übernimmt die Konfiguration aus dem Konfigurator (sessionStorage, bleibt im Browser bis zum Absenden).
   - Prüft Eingaben und Dateien im Browser (der Server prüft zusätzlich selbst).
   - Sendet an POST {apiBase}/anfragen (multipart/form-data) gemäß API.md im Repo BodenlosCM/Tools.
   - Ist kein Server eingestellt oder nicht erreichbar, geht nichts verloren: Die Anfrage wird als
     vorausgefüllte E-Mail angeboten. */
(function () {
  'use strict';
  const CFG = window.BODENLOS;
  const KEY = 'bodenlos.konfiguration';
  const $ = (id) => document.getElementById(id);
  const form = $('anfrage');
  let dateien = [];
  let konfiguration = null;

  /* ── Konfiguration aus dem Konfigurator übernehmen ── */
  try { konfiguration = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { konfiguration = null; }
  function zeigeKonfiguration() {
    const box = $('cfg-box'), dl = $('cfg-dl');
    dl.textContent = '';
    if (!konfiguration) { box.hidden = true; $('cfg-none').hidden = false; return; }
    const zeilen = [
      ['Vorhaben', konfiguration.titel],
      ['Fläche', konfiguration.zustand && konfiguration.zustand.flaeche + ' m²'],
      ['Kostenschätzung', konfiguration.kosten && fmt(konfiguration.kosten.min) + ' – ' + fmt(konfiguration.kosten.max)],
    ];
    zeilen.forEach(([k, v]) => {
      if (!v) return;
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      dl.append(dt, dd);
    });
    box.hidden = false; $('cfg-none').hidden = true;
  }
  const fmt = (n) => (Math.round(n / 500) * 500).toLocaleString('de-DE') + ' €'; // wie im Konfigurator
  $('cfg-remove').addEventListener('click', () => {
    konfiguration = null; sessionStorage.removeItem(KEY); zeigeKonfiguration();
  });
  zeigeKonfiguration();

  /* ── Dateien ── */
  const groesse = (b) => b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
  function dateiFehler(f) {
    const endung = (f.name.split('.').pop() || '').toLowerCase();
    const typOk = CFG.upload.erlaubteEndungen.includes(endung) &&
      (!f.type || CFG.upload.erlaubteTypen.includes(f.type)); // HEIC hat oft keinen MIME-Typ
    if (!typOk) return '„' + f.name + '“: Dieses Dateiformat können wir nicht annehmen (erlaubt: PDF, JPG, PNG, HEIC).';
    if (f.size > CFG.upload.maxBytesProDatei) return '„' + f.name + '“ ist größer als ' + groesse(CFG.upload.maxBytesProDatei) + '.';
    if (f.size === 0) return '„' + f.name + '“ ist leer.';
    return null;
  }
  function dateienHinzu(liste) {
    const fehler = [];
    Array.from(liste).forEach((f) => {
      const e = dateiFehler(f);
      if (e) { fehler.push(e); return; }
      if (dateien.length >= CFG.upload.maxDateien) { fehler.push('Höchstens ' + CFG.upload.maxDateien + ' Dateien – „' + f.name + '“ wurde nicht hinzugefügt.'); return; }
      if (dateien.some((d) => d.name === f.name && d.size === f.size)) return;
      dateien.push(f);
    });
    zeigeDateien();
    $('form-err').textContent = fehler.join(' ');
  }
  function zeigeDateien() {
    const ul = $('file-list'); ul.textContent = '';
    dateien.forEach((f, i) => {
      const li = document.createElement('li');
      const s = document.createElement('span'); s.textContent = f.name + ' (' + groesse(f.size) + ')';
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Entfernen';
      b.setAttribute('aria-label', f.name + ' entfernen');
      b.addEventListener('click', () => { dateien.splice(i, 1); zeigeDateien(); });
      li.append(s, b); ul.append(li);
    });
  }
  const input = $('f-dateien'), drop = $('drop');
  input.addEventListener('change', () => { dateienHinzu(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => dateienHinzu(e.dataTransfer.files));

  /* ── Prüfung ── */
  function setzeFehler(id, text) {
    const el = $(id), field = el.closest('.field');
    let msg = field.querySelector('.err');
    if (!text) { field.classList.remove('invalid'); el.removeAttribute('aria-invalid'); if (msg) msg.remove(); return; }
    if (!msg) { msg = document.createElement('div'); msg.className = 'err'; msg.id = id + '-err'; field.append(msg); }
    msg.textContent = text; field.classList.add('invalid');
    el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', msg.id);
  }
  function pruefe() {
    const v = (id) => $(id).value.trim();
    const regeln = [
      ['f-name', v('f-name') ? null : 'Bitte geben Sie Ihren Namen an.'],
      ['f-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('f-email')) ? null : 'Bitte geben Sie eine gültige E-Mail-Adresse an.'],
      ['f-plz', /^\d{5}$/.test(v('f-plz')) ? null : 'Bitte geben Sie eine fünfstellige Postleitzahl an.'],
      ['f-nachricht', v('f-nachricht').length <= 2000 ? null : 'Bitte höchstens 2.000 Zeichen.'],
      ['f-einwilligung', $('f-einwilligung').checked ? null : 'Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.'],
    ];
    let erstes = null;
    regeln.forEach(([id, fehler]) => { setzeFehler(id, fehler); if (fehler && !erstes) erstes = id; });
    if (erstes) $(erstes).focus();
    return !erstes;
  }

  /* ── E-Mail-Ausweg ── */
  function mailtoLink() {
    const z = [
      'Name: ' + $('f-name').value.trim(),
      'E-Mail: ' + $('f-email').value.trim(),
      'Telefon: ' + $('f-telefon').value.trim(),
      'Adresse: ' + [$('f-strasse').value.trim(), $('f-plz').value.trim(), $('f-ort').value.trim()].filter(Boolean).join(', '),
      '',
      $('f-nachricht').value.trim(),
    ];
    if (konfiguration) {
      z.push('', '— Konfiguration —', konfiguration.titel + ', ' + konfiguration.zustand.flaeche + ' m²',
        'Kostenschätzung: ' + fmt(konfiguration.kosten.min) + ' – ' + fmt(konfiguration.kosten.max));
    }
    if (dateien.length) z.push('', 'Bitte hängen Sie Ihre Unterlagen an diese E-Mail an: ' + dateien.map((f) => f.name).join(', '));
    return 'mailto:' + CFG.kontaktEmail + '?subject=' + encodeURIComponent('Haus-Check-Anfrage') + '&body=' + encodeURIComponent(z.join('\n'));
  }
  function zeigeStatus(art, titel, text, mitMail) {
    const box = $('status'); box.textContent = '';
    const d = document.createElement('div'); d.className = 'status ' + art; d.setAttribute('role', art === 'ok' ? 'status' : 'alert');
    const h = document.createElement('h3'); h.textContent = titel;
    const p = document.createElement('p'); p.textContent = text;
    d.append(h, p);
    if (mitMail) {
      const a = document.createElement('a'); a.className = 'btn'; a.style.marginTop = '16px';
      a.href = mailtoLink(); a.textContent = 'Anfrage per E-Mail senden';
      const p2 = document.createElement('p'); p2.style.marginTop = '12px';
      p2.textContent = 'Oder schreiben Sie direkt an ' + CFG.kontaktEmail + '.' + (dateien.length ? ' Bitte hängen Sie Ihre Unterlagen an die E-Mail an.' : '');
      d.append(a, p2);
    }
    box.append(d); d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ── Absenden ── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('form-err').textContent = '';
    if (!pruefe()) return;
    if ($('f-website').value) return; // Honeypot ausgefüllt → still verwerfen

    if (!CFG.apiBase) {
      zeigeStatus('warn', 'Bitte per E-Mail senden',
        'Die Online-Übermittlung ist noch nicht freigeschaltet. Ihre Angaben sind in einer E-Mail vorbereitet – Sie müssen sie nur noch absenden.', true);
      return;
    }

    const fd = new FormData();
    ['name', 'email', 'telefon', 'strasse', 'plz', 'ort', 'nachricht', 'website'].forEach((n) => fd.append(n, form.elements[n].value.trim()));
    fd.append('einwilligung', 'true');
    if (konfiguration) fd.append('konfiguration', JSON.stringify(konfiguration));
    dateien.forEach((f) => fd.append('dateien[]', f, f.name));

    const btn = $('submit'); btn.disabled = true; btn.firstChild.textContent = 'Wird gesendet … ';
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 120000);
      const res = await fetch(CFG.apiBase.replace(/\/$/, '') + '/anfragen', { method: 'POST', body: fd, signal: ctrl.signal });
      clearTimeout(t);
      if (res.status === 201) {
        sessionStorage.removeItem(KEY);
        form.querySelectorAll('input,textarea,button').forEach((el) => { el.disabled = true; });
        zeigeStatus('ok', 'Vielen Dank – Ihre Anfrage ist bei uns angekommen.',
          'Sie erhalten in Kürze eine Bestätigung per E-Mail. Wir melden uns bei Ihnen.', false);
        return;
      }
      let info = {}; try { info = await res.json(); } catch (_) { /* leer */ }
      if (res.status === 400 && info.feld && $('f-' + info.feld)) { setzeFehler('f-' + info.feld, info.fehler || 'Bitte prüfen Sie diese Angabe.'); $('f-' + info.feld).focus(); }
      else if (res.status === 413) zeigeStatus('warn', 'Die Dateien sind zu groß.', 'Bitte entfernen Sie einzelne Dateien oder senden Sie sie per E-Mail.', true);
      else if (res.status === 429) zeigeStatus('warn', 'Gerade gehen sehr viele Anfragen ein.', 'Bitte versuchen Sie es in einigen Minuten erneut – oder senden Sie Ihre Anfrage per E-Mail.', true);
      else zeigeStatus('warn', 'Das hat leider nicht geklappt.', 'Ihre Anfrage konnte nicht übermittelt werden. Bitte senden Sie sie per E-Mail – Ihre Angaben sind schon vorbereitet.', true);
    } catch (err) {
      zeigeStatus('warn', 'Keine Verbindung zum Server.', 'Ihre Anfrage konnte nicht übermittelt werden. Bitte senden Sie sie per E-Mail – Ihre Angaben sind schon vorbereitet.', true);
    } finally {
      if (!btn.disabled || !form.querySelector('.status.ok')) { btn.disabled = false; btn.firstChild.textContent = 'Haus-Check anfragen '; }
    }
  });
})();
