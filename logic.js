/* ===== Der Fall Ilvy – Spiellogik (rein, ohne DOM) ===== */

var MERKMALE = [
  { key: 'brille',     name: 'Brille' },
  { key: 'kopf',       name: 'Kopfbedeckung' },
  { key: 'bart',       name: 'Bart' },
  { key: 'haare',      name: 'Lange Haare' },
  { key: 'schmuck',    name: 'Schmuck / Uhr' },
  { key: 'geschlecht', name: 'Geschlecht' },
  { key: 'farbton',    name: 'Farbton' }
];

/* Personen: Nummer = Nummer auf der Personenkarte.
   b=Brille k=Kopfbedeckung a=Bart h=Lange Haare s=Schmuck (1 = ja)
   g: M | W | T (Tier)   f: dunkel | hell | bunt */
var PERSONEN = [
  { id: 1,  key: 'krueger', name: 'F. Krüger', titel: 'Der Feuerwehrmann',     b:0,k:1,a:0,h:0,s:0, g:'M', f:'dunkel' },
  { id: 2,  key: 'ilvy',    name: 'Ilvy',      titel: 'Der Spürhund',          b:0,k:0,a:0,h:0,s:0, g:'T', f:'dunkel' },
  { id: 3,  key: 'lena',    name: 'Lena',      titel: 'Die Ermittlerin',       b:1,k:0,a:0,h:1,s:0, g:'W', f:'hell'   },
  { id: 4,  key: 'oma',     name: 'Oma',       titel: 'Die Seniorin',          b:1,k:0,a:0,h:0,s:1, g:'W', f:'hell'   },
  { id: 5,  key: 'karl',    name: 'Karl',      titel: 'Der Gentleman',         b:1,k:0,a:1,h:0,s:1, g:'M', f:'dunkel' },
  { id: 6,  key: 'pia',     name: 'Pia',       titel: 'Die Reiterin',          b:1,k:0,a:0,h:1,s:1, g:'W', f:'bunt'   },
  { id: 7,  key: 'cecily',  name: 'Cecily',    titel: 'Die Party-Spionin',     b:1,k:1,a:0,h:1,s:1, g:'W', f:'dunkel' },
  { id: 8,  key: 'laura',   name: 'Laura',     titel: 'Die Strandkorb-Denkerin', b:0,k:0,a:0,h:1,s:0, g:'W', f:'dunkel' },
  { id: 9,  key: 'niklas',  name: 'Niklas',    titel: 'Der Athlet',            b:0,k:0,a:1,h:0,s:0, g:'M', f:'dunkel' },
  { id: 10, key: 'julian',  name: 'Julian',    titel: 'Der Analytiker',        b:1,k:0,a:1,h:0,s:1, g:'M', f:'hell'   },
  { id: 11, key: 'maurice', name: 'Maurice',   titel: 'Der Fan',               b:1,k:0,a:0,h:0,s:1, g:'M', f:'hell'   },
  { id: 12, key: 'matti',   name: 'Matti',     titel: 'Der Insider',           b:1,k:1,a:1,h:0,s:1, g:'M', f:'hell'   },
  { id: 13, key: 'louisa',  name: 'Louisa',    titel: 'Die Genießerin',        b:1,k:1,a:0,h:1,s:0, g:'W', f:'bunt'   }
];

/* Felder: Nummer = Nummer auf dem Brett. grp: bremen | treff | reise */
var FELDER = [
  { id: 1,  name: 'Weserstadion & Osterdeich', kurz: 'Weserstadion', item: 'Werder-Trikot',        grp: 'bremen' },
  { id: 2,  name: 'Bremer Innenstadt',         kurz: 'Innenstadt',   item: 'Rollo',                grp: 'bremen' },
  { id: 3,  name: 'Weserpark & L\u2019Osteria', kurz: 'Weserpark',   item: 'Pizza',                grp: 'bremen' },
  { id: 4,  name: 'Dodenhof',                  kurz: 'Dodenhof',     item: 'Einkaufstüte',         grp: 'bremen' },
  { id: 5,  name: 'Paradise',                  kurz: 'Paradise',     item: 'Schlittschuh',         grp: 'treff'  },
  { id: 6,  name: 'Achimer Golfplatz',         kurz: 'Golfplatz',    item: 'Golfball',             grp: 'treff'  },
  { id: 7,  name: 'Reiterhof',                 kurz: 'Reiterhof',    item: 'Möhre',                grp: 'treff'  },
  { id: 8,  name: 'Deck20',                    kurz: 'Deck20',       item: 'Cocktail',             grp: 'treff'  },
  { id: 9,  name: 'MyWellness',                kurz: 'MyWellness',   item: 'Bademantel',           grp: 'treff'  },
  { id: 10, name: 'Kino',                      kurz: 'Kino',         item: 'Popcorn',              grp: 'treff'  },
  { id: 11, name: 'Café auf Sylt',             kurz: 'Sylt',         item: 'Currywurst mit Pommes', grp: 'reise' },
  { id: 12, name: 'Düsseldorf',                kurz: 'Düsseldorf',   item: 'Wein',                 grp: 'reise'  },
  { id: 13, name: 'München',                   kurz: 'München',      item: 'Brezel',               grp: 'reise'  },
  { id: 14, name: 'Hamburg',                   kurz: 'Hamburg',      item: 'Fischbrötchen',        grp: 'reise'  },
  { id: 15, name: 'Amsterdam',                 kurz: 'Amsterdam',    item: 'Tulpe',                grp: 'reise'  }
];

/* Wege: [von, bbis, Schritte, Bahn?, unsicher?]
   Schrittzahl = Wegesteine auf dem Brett (am Bild gezählt). Mit unsicher=true
   bitte am gedruckten Brett nachzählen. */
var WEGE = [
  [1, 2, 1, 0, 0],
  [10, 3, 1, 0, 0],
  [12, 9, 1, 0, 0],
  [2, 5, 1, 0, 1],
  [2, 7, 3, 0, 0],
  [2, 3, 3, 0, 0],
  [2, 8, 3, 0, 1],
  [2, 4, 2, 0, 1],
  [1, 3, 3, 0, 0],
  [1, 7, 3, 0, 0],
  [3, 4, 3, 0, 0],
  [3, 6, 3, 0, 0],
  [4, 6, 3, 0, 0],
  [14, 3, 3, 1, 0],
  [14, 11, 7, 1, 0],
  [7, 11, 5, 1, 0],
  [8, 15, 3, 1, 1],
  [5, 12, 4, 1, 0],
  [4, 13, 3, 1, 1]
];

var HILFE = {
  brille:     ['Der Dieb trägt keine Brille.', 'Der Dieb trägt eine Brille.'],
  kopf:       ['Der Dieb hat nichts auf dem Kopf.', 'Der Dieb trägt etwas auf dem Kopf (Mütze, Hut, Cap oder Helm).'],
  bart:       ['Der Dieb ist glatt rasiert.', 'Der Dieb hat einen Bart oder Stoppeln.'],
  haare:      ['Der Dieb hat keine langen Haare.', 'Der Dieb hat lange Haare (Schulter oder tiefer).'],
  schmuck:    ['Der Dieb trägt weder Schmuck noch eine Uhr.', 'Der Dieb trägt Schmuck oder eine Uhr.']
};

function merkmalWert(p, key) {
  switch (key) {
    case 'brille': return p.b;
    case 'kopf': return p.k;
    case 'bart': return p.a;
    case 'haare': return p.h;
    case 'schmuck': return p.s;
    case 'geschlecht': return p.g;
    case 'farbton': return p.f;
  }
}

function hinweisText(key, p) {
  var v = merkmalWert(p, key);
  if (key === 'geschlecht') {
    return v === 'M' ? 'Der Dieb ist ein Mann.' : v === 'W' ? 'Der Dieb ist eine Frau.' : 'Der Dieb ist ein Tier.';
  }
  if (key === 'farbton') {
    return v === 'dunkel' ? 'Der Dieb trägt überwiegend dunkle Farben.' :
           v === 'hell' ? 'Der Dieb trägt überwiegend helle Farben.' :
           'Der Dieb trägt bunte Kleidung (mehrere kräftige Farben).';
  }
  return HILFE[key][v ? 1 : 0];
}

/* Passt eine Person zu einem Hinweis (Merkmal key hat den Wert des Diebs)? */
function passtZu(p, hint, dieb) {
  return merkmalWert(p, hint.key) === merkmalWert(dieb, hint.key);
}

function feldById(id) { for (var i = 0; i < FELDER.length; i++) if (FELDER[i].id === id) return FELDER[i]; }
function personById(id) { for (var i = 0; i < PERSONEN.length; i++) if (PERSONEN[i].id === id) return PERSONEN[i]; }

/* Kürzeste Wege (Dijkstra / Floyd–Warshall, 15 Knoten) */
function distanzen() {
  var n = 15, INF = 1e9, d = [], i, j, k;
  for (i = 0; i <= n; i++) { d[i] = []; for (j = 0; j <= n; j++) d[i][j] = i === j ? 0 : INF; }
  WEGE.forEach(function (w) { d[w[0]][w[1]] = Math.min(d[w[0]][w[1]], w[2]); d[w[1]][w[0]] = Math.min(d[w[1]][w[0]], w[2]); });
  for (k = 1; k <= n; k++) for (i = 1; i <= n; i++) for (j = 1; j <= n; j++)
    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;
}
var DIST = distanzen();

function shuffle(arr, rnd) {
  var a = arr.slice(), i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

/* Wünsche: Jedes Feld will einen Gegenstand eines anderen Feldes.
   Jeder Gegenstand wird höchstens 2-mal gewünscht, weit entfernte seltener. */
function verteileWuensche(rnd) {
  var tries, f, g, order, uses, w, cand, tot, r, acc, wish, ok, i;
  for (tries = 0; tries < 200; tries++) {
    order = shuffle(FELDER.map(function (x) { return x.id; }), rnd);
    uses = {}; wish = {}; ok = true;
    for (i = 0; i < order.length && ok; i++) {
      f = order[i]; cand = []; tot = 0;
      for (g = 1; g <= 15; g++) {
        if (g === f || (uses[g] || 0) >= 2) continue;
        w = DIST[2][g] <= 4 ? 1 : DIST[2][g] <= 6 ? 0.5 : 0.25;
        if ((uses[g] || 0) === 1) w *= 0.3;
        cand.push([g, w]); tot += w;
      }
      if (!cand.length) { ok = false; break; }
      r = rnd() * tot; acc = 0;
      for (g = 0; g < cand.length; g++) { acc += cand[g][1]; if (r <= acc) break; }
      g = Math.min(g, cand.length - 1);
      wish[f] = cand[g][0]; uses[cand[g][0]] = (uses[cand[g][0]] || 0) + 1;
    }
    if (ok) return wish;
  }
  throw new Error('Wünsche konnten nicht verteilt werden');
}

/* Hinweisarten pro Feld: jedes Merkmal mindestens 2-mal, ein Merkmal 3-mal */
function verteileHinweisarten(rnd) {
  var list = [], i;
  MERKMALE.forEach(function (m) { list.push(m.key, m.key); });
  list.push(MERKMALE[Math.floor(rnd() * MERKMALE.length)].key);
  list = shuffle(list, rnd);
  var res = {};
  for (i = 0; i < 15; i++) res[i + 1] = list[i];
  return res;
}

var STUFEN = {
  leicht: { name: 'Leicht', runden: 16, versuche: 3 },
  mittel: { name: 'Mittel', runden: 12, versuche: 2 },
  schwer: { name: 'Schwer', runden: 8, versuche: 1 }
};

function neuesSpiel(opts, rnd) {
  rnd = rnd || Math.random;
  var n = opts.spieler || 2, names = [], i;
  for (i = 0; i < n; i++) names.push((opts.namen && opts.namen[i] && opts.namen[i].trim()) || ('Spieler ' + (i + 1)));
  var slots = [];
  PERSONEN.forEach(function (p) { slots.push(p.id); });
  slots.push(0, 0);
  slots = shuffle(slots, rnd);
  var pos = {}; // feldId -> personId (0 = leer)
  for (i = 0; i < 15; i++) pos[i + 1] = slots[i];
  var dieb = PERSONEN[Math.floor(rnd() * PERSONEN.length)].id;
  return {
    v: 1,
    namen: names,
    stufe: STUFEN[opts.stufe] ? opts.stufe : 'mittel',
    uhrMax: STUFEN[opts.stufe] ? STUFEN[opts.stufe].runden : 12,
    versuche: STUFEN[opts.stufe] ? STUFEN[opts.stufe].versuche : 2,
    versucheMax: STUFEN[opts.stufe] ? STUFEN[opts.stufe].versuche : 2,
    ilvyKarten: {},
    uhrVerbraucht: 0,
    runde: 1,
    zug: 0,
    dieb: dieb,
    pos: pos,
    wunsch: verteileWuensche(rnd),
    hinweisart: verteileHinweisarten(rnd),
    besucht: {},
    gesucht: {},
    abgegeben: {},
    hinweise: [],
    ilvyUebrig: 2,
    ilvyAktiv: false,
    manuellX: {},
    hilfe: false,
    status: 'spiel',
    fehlversuche: 0,
    log: []
  };
}

function uhrUebrig(s) { return Math.max(0, s.uhrMax - s.uhrVerbraucht); }

function pruefeUhr(s) {
  if (s.status === 'spiel' && s.uhrVerbraucht >= s.uhrMax) s.status = 'verloren'; s.grund = 'uhr';
}

function betreten(s, feldId) {
  if (s.status !== 'spiel') return null;
  s.besucht[feldId] = true;
  return s.pos[feldId];
}

function gefunden(s, feldId) { return !!(s.gesucht && s.gesucht[feldId]); }
function suchen(s, feldId) {
  if (s.status !== 'spiel') return false;
  s.gesucht = s.gesucht || {}; s.gesucht[feldId] = true; return true;
}
function gegenstandAbgeben(s, feldId) {
  if (s.status !== 'spiel' || !s.besucht[feldId] || s.abgegeben[feldId]) return null;
  if (!gefunden(s, s.wunsch[feldId])) return null;
  s.abgegeben[feldId] = true;
  var key = s.hinweisart[feldId];
  var h = { quelle: 'feld', feld: feldId, key: key, text: hinweisText(key, personById(s.dieb)) };
  s.hinweise.push(h);
  return h;
}

function ilvyStarten(s) {
  if (s.status !== 'spiel' || s.ilvyUebrig <= 0 || s.ilvyAktiv) return false;
  s.ilvyUebrig--; s.ilvyAktiv = true; return true;
}
function ilvyKarteBenutzt(s, id) { s.ilvyKarten = s.ilvyKarten || {}; s.ilvyKarten[id] = true; }
function ilvyBeenden(s) { s.ilvyAktiv = false; }

function feineNase(s, key) {
  if (s.status !== 'spiel' || !s.ilvyAktiv) return null;
  s.ilvyAktiv = false; ilvyKarteBenutzt(s, 2);
  var h = { quelle: 'ilvy', feld: 0, key: key, text: hinweisText(key, personById(s.dieb)) };
  s.hinweise.push(h);
  return h;
}

function zeitZurueck(s) {
  if (s.status !== 'spiel' || !s.ilvyAktiv) return false;
  s.ilvyAktiv = false; ilvyKarteBenutzt(s, 4);
  s.uhrVerbraucht = Math.max(0, s.uhrVerbraucht - 1);
  return true;
}

function zugBeenden(s) {
  if (s.status !== 'spiel') return;
  s.zug++;
  if (s.zug >= s.namen.length) {
    s.zug = 0; s.runde++; s.uhrVerbraucht++;
    pruefeUhr(s);
  }
}

/* Anklage: Figur steht auf feldId und klagt personId an. */
function anklagen(s, feldId, personId) {
  if (s.status !== 'spiel') return null;
  if (personId === s.dieb && s.pos[feldId] === personId) {
    s.status = 'gewonnen'; return { richtig: true };
  }
  s.fehlversuche++;
  s.versuche = Math.max(0, s.versuche - 1);
  if (s.versuche <= 0) { s.status = 'verloren'; s.grund = 'versuche'; }
  return { richtig: false };
}

/* Hilfe: welche Personen widersprechen den bisherigen Hinweisen? */
function ausgeschlossen(s) {
  var dieb = personById(s.dieb), out = {};
  PERSONEN.forEach(function (p) {
    for (var i = 0; i < s.hinweise.length; i++) {
      if (!passtZu(p, s.hinweise[i], dieb)) { out[p.id] = true; return; }
    }
  });
  return out;
}

if (typeof module !== 'undefined') {
  module.exports = { STUFEN, ilvyKarteBenutzt, MERKMALE, PERSONEN, FELDER, WEGE, DIST, neuesSpiel, betreten, gegenstandAbgeben, suchen, gefunden, ilvyStarten,
    feineNase, zeitZurueck, zugBeenden, anklagen, ausgeschlossen, uhrUebrig, hinweisText, merkmalWert, personById };
}
