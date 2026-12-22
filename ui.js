/* ===== Der Fall Ilvy – Oberfläche ===== */
(function () {
  var SAVE_KEY = 'ilvy-save-v1';
  var S = null;
  var ui = { ilvyKarte: null, tab: 'felder', modal: null, setup: { n: 2, stufe: 'mittel', namen: ['', '', '', ''] }, anFeld: 1, anPerson: 1, regeln: false };
  var memSave = null;

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel) { return document.querySelector(sel); }

  /* ---------- Speichern ---------- */
  function save() {
    try {
      var raw = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      try { localStorage.setItem(SAVE_KEY, raw); } catch (e) { memSave = raw; }
    } catch (e) {}
  }
  function readSave() {
    var raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
    raw = raw || memSave;
    if (!raw) return null;
    try { var s = JSON.parse(decodeURIComponent(escape(atob(raw)))); return s && s.v === 1 ? s : null; } catch (e) { return null; }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} memSave = null; }

  /* ---------- Hilfsfunktionen ---------- */
  function portrait(key, cls) { return '<img class="pf ' + (cls || '') + '" src="' + PORTRAITS[key] + '" alt="">'; }
  function feldChip(f) { return '<span class="chip g-' + f.grp + '">' + esc(f.kurz) + '</span>'; }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.className = 'show';
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = ''; }, 2600);
  }

  /* ---------- Sprachausgabe (Browser-Stimme, kostenlos) ---------- */
  // Entwurf der Sätze: {item} wird durch den Gegenstand ersetzt. Pitch/Rate unterscheiden die Figuren.
  var SAETZE = {
    krueger: { bitte: 'Alarm! Ich brauche dringend etwas: {item}. Ohne das geht hier gar nichts.', danke: 'Einsatz erfolgreich. Danke! Merk dir Folgendes:', pitch: 0.7, rate: 0.95 },
    ilvy:    { bitte: 'Wuff! Wuff! Ilvy will unbedingt: {item}!', danke: 'Wuff! Gut gemacht! Meine Nase sagt:', pitch: 1.5, rate: 1.1 },
    lena:    { bitte: 'Interessant. Ich ermittle gerade, und mir fehlt noch etwas: {item}.', danke: 'Sehr gut. Das hilft mir weiter. Ich habe etwas bemerkt:', pitch: 1.15, rate: 1.0 },
    oma:     { bitte: 'Ach, mein Kind. Ich bräuchte da etwas, und zwar: {item}. Bringst du es mir?', danke: 'Das ist aber lieb von dir. Weißt du, ich habe da etwas gesehen:', pitch: 0.9, rate: 0.85 },
    karl:    { bitte: 'Eine Bitte unter Gentlemen: {item}. Ich wäre dir sehr verbunden.', danke: 'Vielen Dank, sehr aufmerksam. Hier ist, was ich beobachtet habe:', pitch: 0.8, rate: 0.95 },
    pia:     { bitte: 'Hüa! Ich habe es eilig. Bring mir bitte: {item}.', danke: 'Prima, das war schnell! Also, ich habe gesehen:', pitch: 1.2, rate: 1.1 },
    cecily:  { bitte: 'Hey! Party-Notfall! Mir fehlt: {item}. Bitte, bitte!', danke: 'Du bist der Beste! Okay, hör zu:', pitch: 1.35, rate: 1.15 },
    laura:   { bitte: 'Ganz entspannt, aber ich brauche noch etwas: {item}.', danke: 'Danke dir. Dann will ich nicht so sein:', pitch: 1.0, rate: 0.9 },
    niklas:  { bitte: 'Kurz und knapp. Ich brauche: {item}. Los, los!', danke: 'Stark. Hier die Info:', pitch: 0.75, rate: 1.1 },
    julian:  { bitte: 'Rein logisch betrachtet fehlt mir genau eines: {item}.', danke: 'Das war folgerichtig. Meine Beobachtung lautet:', pitch: 0.95, rate: 1.0 },
    maurice: { bitte: 'Moment mal. Mir fehlt noch etwas, und zwar: {item}.', danke: 'Super, danke dir! Pass auf:', pitch: 0.85, rate: 1.0 },
    matti:   { bitte: 'Psst, unter uns. Ich brauche etwas: {item}.', danke: 'Gut. Aber du hast das nicht von mir:', pitch: 0.9, rate: 1.0 },
    louisa:  { bitte: 'Ich hätte so gern etwas: {item}. Meinst du, du findest es für mich?', danke: 'Oh, wie schön! Danke! Ich habe gesehen:', pitch: 1.25, rate: 1.0 }
  };
  var tonAn = true, voices = [];
  var hasTTS = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  try { tonAn = localStorage.getItem('ilvy-ton') !== '0'; } catch (e) {}
  function loadVoices() { if (hasTTS) voices = speechSynthesis.getVoices().filter(function (v) { return /^de/i.test(v.lang); }); }
  if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  /* Audiodateien: audio/<figur>_wunsch_<gegenstand>.mp3, audio/<figur>_danke.mp3, audio/hinweis_<merkmal>_<wert>.mp3.
     Fehlt eine Datei, spricht die Browser-Stimme den Satz (Ersatz). */
  var AUDIO_DIR = 'audio/';
  var ITEM_SLUG = { 1: 'werdertrikot', 2: 'rollo', 3: 'pizza', 4: 'einkaufstuete', 5: 'schlittschuh', 6: 'golfball', 7: 'moehre', 8: 'cocktail', 9: 'bademantel', 10: 'popcorn', 11: 'currywurst', 12: 'wein', 13: 'brezel', 14: 'fischbroetchen', 15: 'tulpe' };
  var GESCHLECHT_SLUG = { M: 'mann', W: 'frau', T: 'tier' };
  var player = null, kette = 0;
  function hinweisDatei(h) {
    var v = merkmalWert(personById(S.dieb), h.key), w;
    if (h.key === 'geschlecht') w = GESCHLECHT_SLUG[v]; else if (h.key === 'farbton') w = v; else w = v ? 'ja' : 'nein';
    return 'hinweis_' + h.key + '_' + w + '.mp3';
  }
  function stopAudio() {
    kette++;
    if (player) { try { player.pause(); } catch (e) {} player.onended = player.onerror = null; }
    if (hasTTS) speechSynthesis.cancel();
  }
  function sprichTTS(person, text, weiter) {
    if (!hasTTS || !text) { weiter(); return; }
    var cfg = SAETZE[person.key] || {}, u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.pitch = cfg.pitch || 1; u.rate = cfg.rate || 1;
    if (voices.length) u.voice = voices[person.id % voices.length];
    u.onend = u.onerror = weiter;
    speechSynthesis.speak(u);
  }
  /* segmente: [{datei, text, person}] werden nacheinander abgespielt */
  function spiele(segmente) {
    if (!tonAn) return;
    stopAudio();
    var meine = kette, i = 0;
    if (!player) player = new Audio();
    function naechstes() {
      if (meine !== kette || i >= segmente.length) return;
      var seg = segmente[i++], fertig = false;
      function weiter() { if (!fertig) { fertig = true; naechstes(); } }
      function ersatz() { if (fertig || meine !== kette) return; fertig = true; sprichTTS(seg.person, seg.text, naechstes); }
      player.onended = weiter; player.onerror = ersatz;
      player.src = AUDIO_DIR + seg.datei;
      var pr = player.play();
      if (pr && pr.catch) pr.catch(ersatz);
    }
    naechstes();
  }
  function wunschSegmente(person, feldId) {
    return [{ datei: person.key + '_wunsch_' + ITEM_SLUG[S.wunsch[feldId]] + '.mp3', text: bitteText(person, feldId), person: person }];
  }
  function dankSegmente(person, h) {
    return [
      { datei: person.key + '_danke.mp3', text: (SAETZE[person.key] || {}).danke || '', person: person },
      { datei: hinweisDatei(h), text: hinweisGesprochen(h), person: person }
    ];
  }
  function bitteText(person, feldId) {
    var cfg = SAETZE[person.key]; if (!cfg) return '';
    return cfg.bitte.replace('{item}', feldById(S.wunsch[feldId]).item);
  }
  function hinweisGesprochen(h) { return h.text.replace(/\s*\([^)]*\)/g, ''); }

  /* ---------- Startbildschirm ---------- */
  function viewStart() {
    var st = ui.setup, i, namen = '', has = !!readSave();
    for (i = 0; i < st.n; i++) {
      namen += '<input class="inp" data-name="' + i + '" placeholder="Spieler ' + (i + 1) + '" maxlength="14" value="' + esc(st.namen[i]) + '">';
    }
    return '<div class="start">' +
      '<div class="banner"><span>Der Fall Ilvy</span></div><div class="medal"></div>' +
      '<p class="sub">Wer hat das Lego-Set von Maurice und Louisa gestohlen?</p>' +
      (has ? '<button class="btn big" data-act="fortsetzen">Spiel fortsetzen</button><div class="or">oder</div>' : '') +
      '<div class="panel"><h3>Neues Spiel</h3>' +
      '<label class="lbl">Spieler</label><div class="seg">' +
      [2, 3, 4].map(function (n) { return '<button class="' + (st.n === n ? 'on' : '') + '" data-act="spieler" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<label class="lbl">Namen (optional)</label>' + namen +
      '<label class="lbl">Schwierigkeit</label><div class="seg">' +
      ['leicht', 'mittel', 'schwer'].map(function (k) { return '<button class="' + (st.stufe === k ? 'on' : '') + '" data-act="stufe" data-k="' + k + '">' + STUFEN[k].name + '</button>'; }).join('') + '</div>' +
      '<div class="note">' + STUFEN[st.stufe].runden + ' Runden Zeit, ' + STUFEN[st.stufe].versuche + (STUFEN[st.stufe].versuche === 1 ? ' Versuch' : ' Versuche') + ' bei der Anklage. Eine Runde = alle Spieler waren einmal dran.</div>' +
      '<button class="btn big" data-act="start">Spiel starten</button></div>' +
      '<button class="link" data-act="regeln">Kurzregeln lesen</button></div>';
  }

  /* ---------- Spielansicht ---------- */
  function viewClock() {
    var dots = '', i, rest = uhrUebrig(S);
    for (i = 0; i < S.uhrMax; i++) dots += '<i class="' + (i < S.uhrVerbraucht ? 'used' : '') + '"></i>';
    return '<div class="clock"><div class="ct">Spurenuhr <b class="' + (rest <= 3 ? 'warn' : '') + '">' + rest + '</b> von ' + S.uhrMax + '</div><div class="ct">Anklagen <b class="' + (S.versuche <= 1 ? 'warn' : '') + '">' + S.versuche + '</b> von ' + S.versucheMax + '</div><div class="dots">' + dots + '</div></div>';
  }
  function viewHeader() {
    var who = S.namen[S.zug];
    return '<header>' + viewClock() +
      '<div class="turn"><div><div class="small">Runde ' + S.runde + '</div><div class="who">' + esc(who) + ' ist dran</div></div>' +
      '<button class="btn sm ghost" data-act="ton">' + (tonAn ? 'Ton an' : 'Ton aus') + '</button>' + '</div>' +
      '<button class="btn" data-act="zugende">Zug beenden</button></header>';
  }
  function viewNav() {
    var tabs = [['felder', 'Felder'], ['hinweise', 'Hinweise'], ['verdaechtige', 'Verdächtige'], ['ilvy', 'Ilvy'], ['anklage', 'Anklage']];
    return '<nav>' + tabs.map(function (t) {
      var badge = t[0] === 'hinweise' && S.hinweise.length ? '<em>' + S.hinweise.length + '</em>' : '';
      return '<button class="' + (ui.tab === t[0] ? 'on' : '') + '" data-act="tab" data-t="' + t[0] + '">' + t[1] + badge + '</button>';
    }).join('') + '</nav>';
  }

  function tabFelder() {
    var out = '<p class="note">Auf jedem Feld könnt ihr <b>suchen</b> (den Gegenstand finden), <b>reden</b> (die Person fragt nach einem Gegenstand) und <b>geben</b> (den gewünschten Gegenstand abliefern, dafür gibt es einen Hinweis).</p>';
    var gs = S.gesucht || {};
    var fund = FELDER.filter(function (f) { return gs[f.id]; });
    out += '<div class="panel mini"><h3>Gefundene Gegenstände (' + fund.length + ' von 15)</h3>' +
      (fund.length ? '<div class="chips">' + fund.map(function (f) { return '<span class="chip g-' + f.grp + '">' + esc(f.item) + '</span>'; }).join('') + '</div>' : '<div class="small">Noch nichts gefunden.</div>') + '</div>';
    FELDER.forEach(function (f) {
      var geredet = S.besucht[f.id], p = geredet ? S.pos[f.id] : null, body = '';
      body += '<div class="hl"><span class="nr">' + f.id + '</span><div><div class="fn">' + esc(f.name) + '</div></div></div>';
      // Suchen
      if (gs[f.id]) body += '<div class="act-row done"><span class="al">Gefunden</span> <b>' + esc(f.item) + '</b> <span class="small">(Karte nehmen)</span></div>';
      else body += '<div class="act-row"><button class="btn sm" data-act="suchen" data-f="' + f.id + '">Suchen</button></div>';
      // Reden
      if (!geredet) {
        body += '<div class="act-row"><button class="btn sm" data-act="reden" data-f="' + f.id + '">Reden</button></div>';
      } else {
        if (p) { var pe = personById(p); body += '<div class="who2">' + portrait(pe.key) + '<div><div class="small">Hier ist</div><b>' + esc(pe.name) + '</b><div class="small">' + esc(pe.titel) + '</div></div></div>' + (tonAn ? '<div class="act-row"><button class="btn sm ghost" data-act="nochmal" data-f="' + f.id + '">Nochmal anhören</button></div>' : ''); }
        else body += '<div class="small">Hier ist niemand.</div>';
        var w = feldById(S.wunsch[f.id]);
        body += '<div class="wish">Wünscht sich: <b>' + esc(w.item) + '</b> <span class="small">(zu finden auf ' + esc(w.kurz) + ')</span></div>';
        // Geben
        if (!S.abgegeben[f.id]) {
          if (gs[w.id]) body += '<div class="act-row"><button class="btn sm" data-act="geben" data-f="' + f.id + '">Geben</button></div>';
          else body += '<div class="act-row"><button class="btn sm" disabled>Geben</button> <span class="small">Erst ' + esc(w.item) + ' finden (' + esc(w.kurz) + ').</span></div>';
        } else {
          var hh = S.hinweise.filter(function (h) { return h.quelle === 'feld' && h.feld === f.id; })[0];
          body += '<div class="hint">' + esc(hh.text) + '</div>';
        }
      }
      out += '<div class="card g-' + f.grp + (geredet ? ' seen' : '') + '">' + body + '</div>';
    });
    return out;
  }

  function tabHinweise() {
    if (!S.hinweise.length) return '<p class="empty">Noch keine Hinweise. Redet mit den Personen und bringt ihnen die gewünschten Gegenstände.</p>';
    var out = '<p class="note">Alle Hinweise beziehen sich auf den Dieb.</p>';
    S.hinweise.slice().reverse().forEach(function (h) {
      var src = h.quelle === 'ilvy' ? 'Ilvys Nase' : feldById(h.feld).kurz;
      out += '<div class="hint big"><div>' + esc(h.text) + '</div><div class="small">' + esc(src) + '</div></div>';
    });
    var rest = PERSONEN.filter(function (p) { return !ausgeschlossen(S)[p.id]; }).length;
    return out + '<div class="note">Zu den Hinweisen passen noch <b>' + rest + '</b> von 13 Verdächtigen (Details im Reiter Verdächtige).</div>';
  }

  function tabVerdaechtige() {
    var ex = S.hilfe ? ausgeschlossen(S) : {}, out = '';
    out += '<label class="switch"><input type="checkbox" data-act="hilfe"' + (S.hilfe ? ' checked' : '') + '> Hilfe: Unpassende Personen abdunkeln</label>' +
      '<p class="note">Tippe auf eine Person, um sie selbst abzuhaken. Die Karten auf dem Tisch bleiben die Hauptsache.</p><div class="grid">';
    PERSONEN.forEach(function (p) {
      var feld = null, f;
      for (f = 1; f <= 15; f++) if (S.besucht[f] && S.pos[f] === p.id) feld = feldById(f);
      var cls = (S.manuellX[p.id] ? ' x' : '') + (ex[p.id] ? ' aus' : '');
      out += '<button class="pc' + cls + '" data-act="x" data-p="' + p.id + '">' + portrait(p.key) +
        '<div class="pn">' + p.id + ' · ' + esc(p.name) + '</div>' +
        (feld ? '<div class="pf2">' + esc(feld.kurz) + '</div>' : '') + '</button>';
    });
    return out + '</div>';
  }

  var KARTEN = [
    [1, 'Zweiter Wurf', 'Deine Figur darf in diesem Zug ein zweites Mal würfeln.'],
    [2, 'Feine Nase', 'Die App beantwortet eine Ja-Nein-Frage zu einem Merkmal.'],
    [3, 'Spurt', 'Deine Figur darf sofort bis zu 4 Schritte extra laufen.'],
    [4, 'Zeit zurück', 'Die Spurenuhr springt einen Schritt zurück.'],
    [5, 'Schnelle Pfote', 'Nimm dir einen beliebigen Gegenstand, ohne hinzugehen.'],
    [6, 'Bellen', 'Ziehe zwei Karten vom Stapel und nutze eine davon.']
  ];
  function tabIlvy() {
    var used = S.ilvyKarten || {}, k = ui.ilvyKarte;
    var out = '<div class="panel"><h3>Ilvys Einsätze</h3><div class="big2">' + S.ilvyUebrig + ' von 2 übrig</div>';
    if (!S.ilvyAktiv) {
      out += '<p class="note">Setzt Ilvy ein, zieht dann eine Fähigkeitskarte vom verdeckten Stapel und tippt auf „Einsatz starten“. Danach wählt ihr hier die Karte, die ihr gezogen habt.</p>' +
        '<button class="btn" data-act="ilvystart"' + (S.ilvyUebrig <= 0 ? ' disabled' : '') + '>Einsatz starten</button>';
    } else if (!k) {
      out += '<p class="note">Welche Karte hast du gezogen?</p><div class="tools">' +
        KARTEN.filter(function (c) { return !used[c[0]]; }).map(function (c) {
          return '<button class="tool pick" data-act="karte" data-k="' + c[0] + '"><b>' + c[1] + '</b><span class="small">' + c[2] + '</span></button>';
        }).join('') + '</div><button class="btn sm ghost" data-act="ilvyende">Einsatz abbrechen</button>';
    } else {
      var c = KARTEN[k - 1];
      out += '<div class="tools"><div class="tool"><b>' + c[1] + '</b><div class="small">' + c[2] + '</div>';
      if (k === 2) out += '<div class="mgrid">' + MERKMALE.map(function (m) { return '<button class="btn sm" data-act="nase" data-k="' + m.key + '">' + esc(m.name) + '</button>'; }).join('') + '</div>';
      else if (k === 5) out += '<select data-act="pfotesel">' + FELDER.filter(function (f) { return !gefunden(S, f.id); }).map(function (f) { return '<option value="' + f.id + '">' + esc(f.item) + '</option>'; }).join('') + '</select> <button class="btn sm" data-act="pfote">Nehmen</button>';
      else out += '<button class="btn sm" data-act="karteok">Erledigt</button>';
      out += '</div><button class="btn sm ghost" data-act="karteweg">Andere Karte wählen</button></div>';
    }
    out += '</div><div class="panel mini"><h3>Die sechs Karten</h3><ol class="small">' +
      KARTEN.map(function (c) { return '<li' + (used[c[0]] ? ' class="usedc"' : '') + '><b>' + c[1] + ':</b> ' + c[2] + (used[c[0]] ? ' (benutzt)' : '') + '</li>'; }).join('') + '</ol></div>';
    return out;
  }

  function tabAnklage() {
    var fopt = FELDER.map(function (f) { return '<option value="' + f.id + '"' + (f.id === ui.anFeld ? ' selected' : '') + '>' + esc(f.kurz) + '</option>'; }).join('');
    var popt = PERSONEN.map(function (p) { return '<option value="' + p.id + '"' + (p.id === ui.anPerson ? ' selected' : '') + '>' + p.id + ' · ' + esc(p.name) + '</option>'; }).join('');
    return '<div class="panel"><h3>Anklage erheben</h3>' +
      '<p class="note">Die Figur muss auf dem Feld stehen, auf dem die Person steht. Eine falsche Anklage kostet einen Versuch (noch ' + S.versuche + ' von ' + S.versucheMax + '). Die App sagt nur „falsch“.</p>' +
      '<label class="lbl">Ich stehe auf</label><select data-act="anfeld">' + fopt + '</select>' +
      '<label class="lbl">Ich klage an</label><select data-act="anperson">' + popt + '</select>' +
      '<button class="btn big danger" data-act="anklagen">Anklage erheben</button></div>' +
      (S.fehlversuche ? '<p class="note">Bisher falsche Anklagen: ' + S.fehlversuche + '</p>' : '');
  }

  function viewEnd() {
    var win = S.status === 'gewonnen', dieb = personById(S.dieb), df = 0, f, rows = '';
    for (f = 1; f <= 15; f++) { if (S.pos[f] === S.dieb) df = f; }
    for (f = 1; f <= 15; f++) {
      var pe = S.pos[f] ? personById(S.pos[f]) : null;
      rows += '<div class="er' + (pe && pe.id === S.dieb ? ' dieb' : '') + '"><span>' + esc(feldById(f).kurz) + '</span><b>' + (pe ? esc(pe.name) : '–') + '</b></div>';
    }
    return '<div class="overlay end"><div class="sheet">' +
      '<div class="banner"><span style="font-size:clamp(.8rem,4vw,1.1rem)">' + (win ? 'Fall gelöst!' : 'Dieb entkommen') + '</span></div>' +
      '<p>' + (win ? 'Ihr habt den Dieb gestellt und das Lego-Set zurückgeholt.' : (S.grund === 'versuche' ? 'Ihr habt keine Anklage mehr übrig.' : 'Die Spurenuhr ist abgelaufen.')) + '</p>' +
      '<div class="who2 big">' + portrait(dieb.key) + '<div><div class="small">Der Dieb war</div><b>' + esc(dieb.name) + '</b><div class="small">' + esc(dieb.titel) + '<br>zuletzt auf: ' + esc(feldById(df).name) + '</div></div></div>' +
      '<div class="small">Runde ' + S.runde + ' · Hinweise: ' + S.hinweise.length + ' · falsche Anklagen: ' + S.fehlversuche + '</div>' +
      '<details><summary>Wer stand wo?</summary><div class="elist">' + rows + '</div></details>' +
      '<button class="btn big" data-act="neu">Neues Spiel</button></div></div>';
  }

  function viewModal() {
    if (!ui.modal) return '';
    var m = ui.modal;
    return '<div class="overlay"><div class="sheet small-sheet"><h3>' + esc(m.title) + '</h3><p>' + m.html + '</p><div class="btns">' + m.buttons.map(function (b) {
      return '<button class="btn ' + (b.cls || '') + '" data-act="' + b.act + '"' + (b.data ? ' data-d="' + esc(b.data) + '"' : '') + '>' + esc(b.label) + '</button>';
    }).join('') + '</div></div></div>';
  }

  function viewRegeln() {
    return '<div class="overlay"><div class="sheet"><h2>Kurzregeln</h2><ol class="rules">' +
      '<li><b>Ziel:</b> Findet gemeinsam heraus, wer der Dieb ist, und klagt die Person auf ihrem Feld an, bevor die Spurenuhr abläuft.</li>' +
      '<li><b>Zug:</b> Wer dran ist, würfelt am Tisch und läuft bis zu so viele Schritte. Wegesteine und Bahnhaltepunkte zählen je einen Schritt. Die App merkt sich nicht, wo ihr steht.</li>' +
      '<li><b>Suchen:</b> Auf einem Feld tippt ihr in der App auf „Suchen“ und nehmt die Gegenstandskarte des Feldes (höchstens 2 pro Figur, jede nur einmal).</li>' +
      '<li><b>Reden:</b> Mit „Reden“ seht ihr, wer auf dem Feld ist und welchen Gegenstand die Person will.</li>' +
      '<li><b>Geben:</b> Habt ihr den gewünschten Gegenstand dabei, tippt auf „Geben“. Dafür gibt es einen Hinweis zum Dieb.</li>' +
      '<li><b>Ermitteln:</b> Legt die 13 Personenkarten offen auf den Tisch und dreht aus, wer nicht zu den Hinweisen passt. Die Legendenkarten erklären die Symbole.</li>' +
      '<li><b>Ilvy:</b> Zweimal pro Partie dürft ihr Ilvy einsetzen: eine Fähigkeitskarte ziehen und ausführen.</li>' +
      '<li><b>Spurenuhr:</b> Nach jeder Runde tickt sie einen Schritt. Läuft sie ab, flieht der Dieb.</li>' +
      '<li><b>Anklage:</b> Steht ihr auf dem Feld des Verdächtigen, erhebt ihr die Anklage in der App und gebt das Feld an. Falsch heißt: ein Versuch weniger. Sind alle weg, ist das Spiel verloren.</li></ol>' +
      '<button class="btn big" data-act="regelnzu">Verstanden</button></div></div>';
  }

  /* ---------- Render ---------- */
  function render() {
    var app = $('#app'), h;
    if (!S) { h = viewStart(); }
    else {
      var body = { felder: tabFelder, hinweise: tabHinweise, verdaechtige: tabVerdaechtige, ilvy: tabIlvy, anklage: tabAnklage }[ui.tab]();
      h = viewHeader() + '<main>' + body + '</main>' + viewNav() + (S.status !== 'spiel' ? viewEnd() : '');
    }
    h += viewModal() + (ui.regeln ? viewRegeln() : '');
    var y = window.scrollY;
    app.innerHTML = h;
    window.scrollTo(0, y);
  }

  function infoModal(title, html, btn) { ui.modal = { title: title, html: html, buttons: [{ label: btn || 'OK', act: 'modalzu' }] }; }

  /* ---------- Aktionen ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (el.tagName === 'SELECT' || el.tagName === 'OPTION' || el.type === 'range' || el.type === 'checkbox') return;
    var A = actions[act];
    if (A) { A(el); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'anfeld') { ui.anFeld = +el.value; }
    else if (act === 'anperson') { ui.anPerson = +el.value; }
    else if (act === 'hilfe') { S.hilfe = el.checked; save(); render(); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-name')) { ui.setup.namen[+el.getAttribute('data-name')] = el.value; }
  });

  var actions = {
    stufe: function (el) { ui.setup.stufe = el.getAttribute('data-k'); render(); },
    spieler: function (el) { ui.setup.n = +el.getAttribute('data-n'); render(); },
    start: function () {
      S = neuesSpiel({ spieler: ui.setup.n, stufe: ui.setup.stufe, namen: ui.setup.namen }); ui.tab = 'felder'; save(); render(); window.scrollTo(0, 0);
    },
    fortsetzen: function () { var s = readSave(); if (s) { S = s; ui.tab = 'felder'; render(); } },
    regeln: function () { ui.regeln = true; render(); },
    regelnzu: function () { ui.regeln = false; render(); },
    tab: function (el) { ui.tab = el.getAttribute('data-t'); render(); window.scrollTo(0, 0); },
    zugende: function () {
      var vorher = S.runde; zugBeenden(S); save(); render();
      if (S.status === 'spiel' && S.runde > vorher) toast('Neue Runde. Die Spurenuhr tickt: noch ' + uhrUebrig(S) + '.');
    },
    suchen: function (el) {
      var f = +el.getAttribute('data-f'); suchen(S, f); save(); render();
      toast(feldById(f).kurz + ': Ihr findet ' + feldById(f).item + '.');
    },
    ton: function () { tonAn = !tonAn; try { localStorage.setItem('ilvy-ton', tonAn ? '1' : '0'); } catch (e) {} if (!tonAn) stopAudio(); render(); },
    nochmal: function (el) { var f = +el.getAttribute('data-f'), p = S.pos[f]; if (p) spiele(wunschSegmente(personById(p), f)); },
    reden: function (el) {
      var f = +el.getAttribute('data-f'), p = betreten(S, f); save(); render();
      if (p) spiele(wunschSegmente(personById(p), f));
      toast(p ? feldById(f).kurz + ': ' + personById(p).name + ' wünscht sich etwas.' : feldById(f).kurz + ': Hier ist niemand.');
    },
    geben: function (el) {
      var f = +el.getAttribute('data-f'), w = feldById(S.wunsch[f]);
      if (!gefunden(S, w.id)) return;
      ui.modal = { title: 'Gegenstand geben?', html: 'Ihr gebt <b>' + esc(w.item) + '</b> (von ' + esc(w.kurz) + ') ab.', buttons: [{ label: 'Ja, geben', act: 'gebenok', data: String(f), cls: '' }, { label: 'Abbrechen', act: 'modalzu', cls: 'ghost' }] };
      render();
    },
    gebenok: function (el) {
      var f = +el.getAttribute('data-d'), h = gegenstandAbgeben(S, f); ui.modal = null; save();
      if (h) {
        ui.tab = 'hinweise'; infoModal('Neuer Hinweis', esc(h.text));
        var gp = S.pos[f] ? personById(S.pos[f]) : null;
        if (gp) spiele(dankSegmente(gp, h));
      }
      render();
    },
    x: function (el) { var id = +el.getAttribute('data-p'); S.manuellX[id] = !S.manuellX[id]; save(); render(); },
    ilvystart: function () { ui.ilvyKarte = null; if (ilvyStarten(S)) { save(); render(); } },
    ilvyende: function () { ilvyBeenden(S); ui.ilvyKarte = null; save(); render(); },
    karte: function (el) {
      var id = +el.getAttribute('data-k');
      if (id === 4) { if (zeitZurueck(S)) { ui.ilvyKarte = null; save(); infoModal('Zeit zurück', 'Die Spurenuhr springt einen Schritt zurück. Noch ' + uhrUebrig(S) + ' Runden.'); } }
      else if (id === 6) { ilvyKarteBenutzt(S, 6); ui.ilvyKarte = null; save(); infoModal('Bellen', 'Ziehe zwei Karten vom Stapel und nutze eine davon. Tippe danach hier die Karte an, die du nutzt. Die andere kommt zurück in den Stapel.'); }
      else { ui.ilvyKarte = id; }
      render();
    },
    karteweg: function () { ui.ilvyKarte = null; render(); },
    karteok: function () { ilvyKarteBenutzt(S, ui.ilvyKarte); ilvyBeenden(S); ui.ilvyKarte = null; save(); render(); },
    nase: function (el) { var h = feineNase(S, el.getAttribute('data-k')); if (h) { ui.ilvyKarte = null; save(); infoModal('Ilvys Feine Nase', esc(h.text)); render(); } },
    pfote: function () {
      var sel = document.querySelector('[data-act=pfotesel]'); if (!sel || !sel.value) return;
      suchen(S, +sel.value); ilvyKarteBenutzt(S, 5); ilvyBeenden(S); ui.ilvyKarte = null; save(); render(); toast('Gegenstand genommen.');
    },
    anklagen: function () {
      var f = feldById(ui.anFeld), p = personById(ui.anPerson);
      ui.modal = { title: 'Anklage erheben?', html: 'Steht eure Figur auf <b>' + esc(f.name) + '</b>, und klagt ihr <b>' + esc(p.name) + '</b> an?', buttons: [{ label: 'Ja, anklagen', act: 'anklageok', cls: 'danger' }, { label: 'Abbrechen', act: 'modalzu', cls: 'ghost' }] };
      render();
    },
    anklageok: function () {
      var r = anklagen(S, ui.anFeld, ui.anPerson); ui.modal = null; save();
      if (r && !r.richtig && S.status === 'spiel') infoModal('Falsch', 'Das war nicht der Dieb oder nicht das richtige Feld. Ihr habt noch ' + S.versuche + ' von ' + S.versucheMax + ' Versuchen.');
      render();
    },
    modalzu: function () { ui.modal = null; render(); },
    neu: function () {
      ui.modal = { title: 'Neues Spiel starten?', html: 'Der aktuelle Spielstand geht verloren.', buttons: [{ label: 'Ja, neu starten', act: 'neuok', cls: 'danger' }, { label: 'Abbrechen', act: 'modalzu', cls: 'ghost' }] };
      render();
    },
    neuok: function () { S = null; ui.modal = null; clearSave(); render(); window.scrollTo(0, 0); }
  };

  S = null; // Startbildschirm; „Spiel fortsetzen“ lädt den Speicherstand
  render();
})();
