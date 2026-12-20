/* ===== Jadro tamagoči hry =====
   Zvieratká sa načítajú zo súborov zvierata/*.js do objektu ZVIERATA.
   Povinné polia zvieratka: id, nazov, ikona, typ ('svg' | 'emoji' | 'png')
   a podľa typu: svg (reťazec so SVG, prvky s data-v), emoji {nálada: znak}, png {nálada: cesta}.
   Voliteľné: rychlost {food,happy,clean,energy}, mozn {jedlo,hra,umyt}, hlasky {nálada: text}. */

// ===== Nastavenia a pomocné premenné =====
const KLUC = 'tamagoci_v2';
const STATY = ['food', 'happy', 'energy', 'clean'];
const NAZVY = { food: 'sýtosť', happy: 'šťastie', energy: 'energia', clean: 'čistota', health: 'zdravie' };
let s = null;            // aktuálny stav hry
let zamok = false;       // true počas animácie akcie
let spravaDo = 0, spravaText = '';
let vybrane = null;      // zvieratko vybrané na úvodnej obrazovke
let aktKat = null;       // kategória práve otvoreného menu
const $ = id => document.getElementById(id);
const clamp = v => Math.max(0, Math.min(100, v));
const Z = () => ZVIERATA[s.zviera];   // definícia zvieratka aktuálnej hry

// ===== Predvolené možnosti akcií =====
// e = zmeny ukazovateľov, cd = čakanie v minútach (0 = dostupné stále), min = minimálna hodnota na vykonanie
const KATEGORIE = {
  jedlo: { nadpis: 'Čím nakŕmiť?', anim: 'jedlo', mozn: [
    { id: 'granule', n: 'Granule', i: '🥣', e: { food: 20 }, cd: 0, t: 'Chrúmka granule.' },
    { id: 'konzerva', n: 'Konzerva', i: '🥫', e: { food: 40, happy: 5 }, cd: 60, t: 'Konzerva zmizla za chvíľu!' },
    { id: 'pochutka', n: 'Pochúťka', i: '🍖', e: { food: 15, happy: 20 }, cd: 60, t: 'Pochúťky má najradšej.' },
    { id: 'mlieko', n: 'Mlieko', i: '🥛', e: { food: 10, happy: 5, health: -3 }, cd: 0, t: 'Vylízala misku.' }] },
  hra: { nadpis: 'Čo sa bude hrať?', anim: 'hra', mozn: [
    { id: 'loptecka', n: 'Loptička', i: '⚽', e: { happy: 25, energy: -15, food: -8, clean: -5 }, cd: 0, min: { energy: 15 }, t: 'Naháňa loptičku!' },
    { id: 'myska', n: 'Myška na šnúrke', i: '🐭', e: { happy: 35, energy: -22, food: -10, clean: -6 }, cd: 60, min: { energy: 22 }, t: 'Chytila myšku!' },
    { id: 'skrabadlo', n: 'Škrabadlo', i: '🪵', e: { happy: 12, energy: -5 }, cd: 0, min: { energy: 5 }, t: 'Dôkladne si naostrila pazúriky.' },
    { id: 'laser', n: 'Laserový bod', i: '🔴', e: { happy: 40, energy: -30, food: -12 }, cd: 60, min: { energy: 30 }, t: 'Naháňa červený bod!' },
    { id: 'hladkanie', n: 'Hladkanie', i: '❤️', e: { happy: 8 }, cd: 0, anim: 'mazlenie', t: 'Priadne od radosti.' }] },
  umyt: { nadpis: 'Ako umyť?', anim: 'umyt', mozn: [
    { id: 'spongia', n: 'Špongia', i: '🧽', e: { clean: 40, happy: -5 }, cd: 0, ef: '🫧', t: 'Je čistá, ale nie je nadšená.' },
    { id: 'kefa', n: 'Kefovanie', i: '🪮', e: { clean: 25, happy: 10 }, cd: 60, ef: '✨', t: 'Kefovanie si užíva.' },
    { id: 'kupel', n: 'Voňavý kúpeľ', i: '🛁', e: { clean: 60, happy: 15 }, cd: 1440, ef: '🫧', t: 'Vonia ako kvetinová lúka.' }] }
};
// Veterinár: raz za deň vylieči chorobu naraz a doplní zdravie
const VET = { id: 'vet', n: 'Veterinár', i: '🩺', e: { health: 40 }, cd: 1440, lieci: true, anim: 'vet', ef: '💊', t: 'Veterinár ju vyšetril a vyliečil.' };

// Predvolené nálady: ktoré časti SVG (data-v) sú viditeľné a hlášky
const VIDITELNE = {
  happy: ['e-open', 'm-smile', 'heart'], neutral: ['e-open', 'm-flat'], hungry: ['e-open', 'm-open', 'fish'],
  tired: ['e-closed', 'm-flat'], dirty: ['e-open', 'm-sad'], sad: ['e-open', 'm-sad'],
  sleep: ['e-closed', 'm-flat', 'zzz'], sick: ['e-sick', 'm-sick', 'bandage']
};
const HLASKY = {
  happy: 'Je jej fajn!', neutral: 'Pokojne oddychuje.', hungry: 'Škvŕka jej v bruchu.', tired: 'Je unavená, chce spať.',
  dirty: 'Potrebuje sa umyť.', sad: 'Nudí sa, zahraj sa s ňou.', sleep: 'Spí. Pssst.', sick: 'Je chorá. Podaj liek alebo zavolaj veterinára.'
};

// ===== Stav a ukladanie =====

// Vytvorí nový stav hry pre vybrané zvieratko a meno.
function novyStav(meno, zviera) {
  const t = Date.now();
  return { meno, zviera, born: t, last: t, food: 80, happy: 80, energy: 80, clean: 80,
           health: 100, sleeping: false, sick: false, cure: 0, cd: {} };
}

// Načíta uloženú hru; ak nie je alebo je poškodená, vráti null.
function nacitaj() {
  try { const r = localStorage.getItem(KLUC); return r ? JSON.parse(r) : null; } catch (e) { return null; }
}

// Uloží stav do localStorage (chyby ticho ignoruje).
function uloz() { try { localStorage.setItem(KLUC, JSON.stringify(s)); } catch (e) {} }

// ===== Herná logika =====

// Jeden časový krok (m minút): klesanie ukazovateľov podľa druhu zvieratka, spánok a zdravie.
function krok(m) {
  if (s.sick) return; // choré zvieratko je "zmrazené", kým ho nevyliečiš
  const r = Z().rychlost || {}, f = k => r[k] || 1; // násobiteľ rýchlosti pre daný druh
  if (s.sleeping) { s.energy += 3 * m; s.food -= 0.4 * f('food') * m; s.happy -= 0.2 * f('happy') * m; s.clean -= 0.3 * f('clean') * m; }
  else { s.food -= 1.2 * f('food') * m; s.happy -= 0.8 * f('happy') * m; s.clean -= 0.7 * f('clean') * m; s.energy -= 0.6 * f('energy') * m; }
  STATY.forEach(k => s[k] = clamp(s[k]));
  if (s.sleeping && s.energy >= 100) s.sleeping = false;  // samo sa zobudí
  if (!s.sleeping && s.energy <= 0) s.sleeping = true;    // vyčerpané zaspí
  const min = Math.min(s.food, s.happy, s.energy, s.clean);
  // zdravie padá pri zanedbaní a pomaly sa lieči, keď je všetko v poriadku
  if (min < 15) s.health -= 1.5 * m; else if (min > 40) s.health += 0.5 * m;
  s.health = clamp(s.health);
  if (s.health <= 0) { s.sick = true; s.sleeping = false; s.cure = 0; }
}

// Dopočíta čas od poslednej kontroly (aj keď bola hra zavretá) a vráti počet minút.
function prepocitaj() {
  const teraz = Date.now();
  let zost = Math.min(Math.max((teraz - s.last) / 60000, 0), 43200); // ochrana pred zmenou hodín, strop 30 dní
  const celkom = zost;
  while (zost > 0) { const d = Math.min(zost, 1); krok(d); zost -= d; }
  s.last = teraz;
  return celkom;
}

// Zistí aktuálnu náladu podľa stavu.
function nalada() {
  if (s.sick) return 'sick';
  if (s.sleeping) return 'sleep';
  const m = Math.min(...STATY.map(k => s[k]));
  if (m < 25) return s.food === m ? 'hungry' : s.energy === m ? 'tired' : s.clean === m ? 'dirty' : 'sad';
  return STATY.reduce((a, k) => a + s[k], 0) / 4 > 70 ? 'happy' : 'neutral';
}

// Určí vývojové štádium podľa veku (v hodinách).
function stadium() {
  const h = (Date.now() - s.born) / 3600000;
  if (h < 12) return { nazov: 'Mláďa', mierka: 0.78 };
  if (h < 72) return { nazov: 'Dospievajúce', mierka: 0.9 };
  return { nazov: 'Dospelé', mierka: 1 };
}

// Formát trvania: minúty, hodiny alebo dni.
function trvanie(ms) {
  const m = Math.floor(ms / 60000);
  if (m < 1) return '<1 min';
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60);
  return h < 48 ? h + ' h ' + (m % 60) + ' min' : Math.floor(h / 24) + ' d ' + (h % 24) + ' h';
}

// Koľko milisekúnd zostáva do odomknutia možnosti (0 = dostupná).
function zostava(o) {
  if (!o.cd) return 0;
  return Math.max(0, (s.cd[o.id] || 0) + o.cd * 60000 - Date.now());
}

// ===== Vykresľovanie =====

// Vykreslí zvieratko (SVG, emoji alebo PNG) podľa nálady.
function kresli(n) {
  const z = Z(), el = $('zviera');
  const kluc = s.zviera + (z.typ === 'svg' ? '' : n);
  if (el.dataset.k !== kluc) { // prestavba len pri zmene zvieratka alebo nálady (nie každú sekundu)
    el.dataset.k = kluc;
    el.innerHTML = z.typ === 'svg' ? z.svg
      : z.typ === 'png' ? '<img alt="' + z.nazov + '" src="' + z.png[n] + '">'
      : '<div class="emoji">' + z.emoji[n] + '</div>';
  }
  if (z.typ === 'svg') {
    const svg = el.firstElementChild; svg.dataset.mood = n;
    svg.querySelectorAll('[data-v]').forEach(p => {
      const v = p.dataset.v;
      p.style.display = (VIDITELNE[n].includes(v) || (v === 'dirt' && s.clean < 35)) ? '' : 'none';
    });
  }
}

// Prekreslí celé rozhranie podľa aktuálneho stavu.
function vykresli() {
  const n = nalada(), st = stadium(), z = Z();
  kresli(n);
  $('zobal').style.transform = 'scale(' + st.mierka + ')';
  $('hMeno').textContent = z.ikona + ' ' + s.meno;
  $('hVek').textContent = z.nazov + ' · ' + st.nazov + ' · ' + trvanie(Date.now() - s.born);
  $('hlaska').textContent = Date.now() < spravaDo ? spravaText : ((z.hlasky || {})[n] || HLASKY[n]);
  [...STATY, 'health'].forEach(k => $('b-' + k).style.width = Math.round(s[k]) + '%');
  const blok = s.sick || s.sleeping || zamok;
  ['bFeed', 'bPlay', 'bWash'].forEach(id => $(id).disabled = blok);
  $('bSleep').disabled = s.sick || zamok;
  $('bSleep').textContent = s.sleeping ? 'Zobudiť' : 'Uspať';
  $('bMed').hidden = !s.sick;
  const zv = zostava(VET);
  $('bVet').disabled = zv > 0 || zamok;
  $('bVet').textContent = zv > 0 ? 'Veterinár (o ' + trvanie(zv) + ')' : 'Veterinár';
  $('nInfo').textContent = z.ikona + ' ' + s.meno + ' (' + z.nazov + ')';
  menuObnov();
}

// Ukáže krátku hlášku po akcii (3 s).
function povedz(t) { spravaText = t; spravaDo = Date.now() + 3000; vykresli(); }

// ===== Animácie akcií =====

// Spustí animáciu akcie a nechá vyplávať ikony; počas nej sú tlačidlá zamknuté.
function animuj(typ, ikona) {
  zamok = true; $('scena').dataset.anim = typ;
  const ef = $('efekty'); ef.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const e = document.createElement('span');
    e.textContent = ikona; e.style.left = (15 + Math.random() * 70) + '%'; e.style.animationDelay = (i * 0.2) + 's';
    ef.appendChild(e);
  }
  setTimeout(() => { zamok = false; $('scena').dataset.anim = ''; ef.innerHTML = ''; vykresli(); }, 1900);
}

// ===== Akcie a menu možností =====

// Zoznam možností kategórie (zvieratko ich môže prepísať vlastnými).
const mozn = kat => (Z().mozn && Z().mozn[kat]) || KATEGORIE[kat].mozn;

// Vykoná vybranú možnosť: kontroly, zmena ukazovateľov, cooldown, animácia.
function pouzi(kat, o) {
  if (zamok || zostava(o) > 0) return;
  if (o.min) for (const k in o.min) if (s[k] < o.min[k]) return povedz('Na to teraz nemá silu.');
  if (o.e.food > 0 && s.food >= 95) return povedz('Je plné, už nechce.');
  for (const k in o.e) s[k] = clamp(s[k] + o.e[k]);
  if (o.lieci) { s.sick = false; s.cure = 0; s.health = Math.max(s.health, 60); STATY.forEach(k => s[k] = Math.max(s[k], 30)); }
  if (o.cd) s.cd[o.id] = Date.now();
  $('menu').hidden = true;
  spravaText = o.t; spravaDo = Date.now() + 3000;
  animuj(o.anim || (KATEGORIE[kat] ? KATEGORIE[kat].anim : 'vet'), o.ef || o.i);
  uloz();
}

// Otvorí menu s možnosťami danej kategórie (tlačidlá sa vytvoria raz, potom sa len aktualizujú).
function otvorMenu(kat) {
  aktKat = kat; $('mNadpis').textContent = KATEGORIE[kat].nadpis;
  const box = $('mZoznam'); box.innerHTML = '';
  mozn(kat).forEach(o => {
    const b = document.createElement('button'); b.className = 'moz';
    const ucinky = Object.entries(o.e).map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + NAZVY[k]).join(', ');
    b.innerHTML = '<span class="ik">' + o.i + '</span><span>' + o.n + '<small>' + ucinky + '</small><small class="cdt"></small></span>';
    b.onclick = () => pouzi(kat, o);
    box.appendChild(b);
  });
  $('menu').hidden = false; menuObnov();
}

// Aktualizuje zamknuté možnosti a odpočty v otvorenom menu.
function menuObnov() {
  if ($('menu').hidden || !aktKat) return;
  mozn(aktKat).forEach((o, i) => {
    const b = $('mZoznam').children[i], z = zostava(o);
    b.disabled = z > 0 || s.sick || s.sleeping || zamok;
    b.querySelector('.cdt').textContent = z > 0 ? 'Dostupné o ' + trvanie(z) : (o.cd ? 'Obmedzenie: raz za ' + (o.cd >= 1440 ? 'deň' : 'hodinu') : '');
  });
}

$('bFeed').onclick = () => otvorMenu('jedlo');
$('bPlay').onclick = () => otvorMenu('hra');
$('bWash').onclick = () => otvorMenu('umyt');
$('bVet').onclick = () => pouzi('vet', VET);
$('mZavri').onclick = () => { $('menu').hidden = true; };
$('bSleep').onclick = () => { s.sleeping = !s.sleeping; povedz(s.sleeping ? 'Zvinulo sa do klbka.' : 'Preťahuje sa.'); uloz(); };
// Liek: tri dávky vyliečia zvieratko (veterinár to urobí naraz).
$('bMed').onclick = () => {
  s.cure += 34;
  if (s.cure >= 100) {
    s.sick = false; s.cure = 0; s.health = 50; STATY.forEach(k => s[k] = Math.max(s[k], 30));
    povedz('Je vyliečené!');
  } else povedz('Liek zaberá, treba ešte ' + Math.ceil((100 - s.cure) / 34) + ' dávky.');
  uloz();
};

// ===== Nastavenia a reset =====

// Zobrazí daný krok nastavení (1–4).
function ukazKrok(n) {
  document.querySelectorAll('.krok').forEach(k => k.hidden = k.dataset.krok !== String(n));
  if (n === 4) { $('resetTxt').value = ''; $('resetBtn').disabled = true; }
}
document.querySelectorAll('[data-ide]').forEach(b => b.onclick = () => ukazKrok(b.dataset.ide));
$('ozub').onclick = () => { ukazKrok(1); $('nast').hidden = false; };
$('nZavri').onclick = () => { $('nast').hidden = true; };
$('resetTxt').oninput = e => { $('resetBtn').disabled = e.target.value.trim().toUpperCase() !== 'RESET'; };
// Úplný reset: zmaže uloženú hru a vráti sa na výber zvieratka.
$('resetBtn').onclick = () => {
  try { localStorage.removeItem(KLUC); } catch (e) {}
  s = null; $('nast').hidden = true; $('menu').hidden = true; $('zviera').dataset.k = ''; ukazUvod();
};

// ===== Úvod, štart a životný cyklus =====

// Zobrazí úvod s kartami zvieratiek podľa súborov, ktoré sú načítané.
function ukazUvod() {
  $('hra').hidden = true; $('uvod').hidden = false; $('meno').value = '';
  const box = $('vyber'); box.innerHTML = ''; vybrane = null; $('startBtn').disabled = true;
  const zoznam = Object.values(ZVIERATA);
  $('prazdne').hidden = zoznam.length > 0;
  zoznam.forEach(z => {
    const b = document.createElement('button'); b.className = 'karta'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="ik">' + z.ikona + '</span><span>' + z.nazov + '</span>';
    b.onclick = () => {
      vybrane = z.id; $('startBtn').disabled = false;
      box.querySelectorAll('.karta').forEach(k => k.setAttribute('aria-pressed', String(k === b)));
    };
    box.appendChild(b);
  });
  if (zoznam.length === 1) box.firstChild.click(); // jediné zvieratko sa vyberie samo
}

// Zobrazí hru a ak bol hráč preč viac ako 10 minút, ukáže ako dlho.
function ukazHru(prestavka) {
  $('uvod').hidden = true; $('hra').hidden = false;
  if (prestavka > 10) povedz('Vitaj späť! Bol si preč ' + trvanie(prestavka * 60000) + '.'); else vykresli();
}

$('startBtn').onclick = () => {
  if (!vybrane) return;
  s = novyStav($('meno').value.trim() || ZVIERATA[vybrane].nazov, vybrane); uloz(); ukazHru(0);
};

// Pri návrate na kartu dopočíta zmeškaný čas; pri odchode uloží stav.
document.addEventListener('visibilitychange', () => {
  if (!s) return;
  if (document.hidden) { uloz(); return; }
  const p = prepocitaj(); uloz(); ukazHru(p);
});
window.addEventListener('pagehide', () => { if (s) uloz(); });

// Hlavný tik každú sekundu: dopočíta čas, prekreslí a občas uloží.
let tik = 0;
setInterval(() => { if (!s) return; prepocitaj(); vykresli(); if (++tik % 5 === 0) uloz(); }, 1000);

// Inicializácia: načíta uloženú hru (ak jej zvieratko existuje) alebo ukáže úvod.
s = nacitaj();
if (s && !ZVIERATA[s.zviera]) s = null;
if (s) { const p = prepocitaj(); uloz(); ukazHru(p); } else ukazUvod();
