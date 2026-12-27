'use strict';
/* Τα Πάντα Όλα — standalone PWA. All data lives in localStorage on this device. */
const LS_KEY = 'ta-panta-ola-state-v1';
const APP_VERSION = 54;
const BRAND = 'made by George Bourneles';
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const dstr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayStr = () => dstr(new Date());
const parseD = (s) => { const p = String(s || '').split('-').map(Number); if(p.length!==3||p.some((x)=>!isFinite(x))) return null; const d=new Date(p[0],p[1]-1,p[2]); return (d.getFullYear()===p[0]&&d.getMonth()===p[1]-1&&d.getDate()===p[2])?d:null; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const MONTHS = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος'];
const MONTHS_GEN = ['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου','Δεκεμβρίου'];
const DAYS = ['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'];
const fmtDate = (s) => { const d = parseD(s); return d ? d.getDate() + ' ' + MONTHS_GEN[d.getMonth()] + ' ' + d.getFullYear() : ''; };
const fmtDateShort = (s) => { const d = parseD(s); return d ? DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + '/' + (d.getMonth() + 1) : ''; };
const money = (n) => (Number(n) || 0).toLocaleString('el-GR', { style: 'currency', currency: 'EUR' });
const numFmt = (n) => (Number(n) || 0).toLocaleString('el-GR', { maximumFractionDigits: 2 });
// Parse an amount typed Greek-style: "1.250,50", "250", "49,9" all work.
const parseAmount = (str) => {
  let t = String(str == null ? '' : str).replace(/[\s€]/g, '');
  if (!t) return NaN;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = Number(t);
  return isFinite(n) ? n : NaN;
};
// A goal's unit: explicit g.unit wins; otherwise guess from the title
// (money -> €, followers, κιλά, χλμ, βιβλία, προπονήσεις, σελίδες...).
const goalUnit = (g) => {
  if (g.unit) return g.unit;
  const t = g.title || '';
  if (/€|ευρ|αποταμ|χρήμ|χρημ|λεφτ/i.test(t)) return '€';
  if (/follower|ακόλουθ|ακολουθ/i.test(t)) return 'followers';
  if (/κιλ/i.test(t)) return 'κιλά';
  if (/χλμ|χιλιόμετρ|χιλιομετρ|τρέξ|τρεξ|running/i.test(t)) return 'χλμ';
  if (/βιβλί|βιβλι/i.test(t)) return 'βιβλία';
  if (/προπον/i.test(t)) return 'προπονήσεις';
  if (/σελίδ|σελιδ/i.test(t)) return 'σελίδες';
  return '';
};
const goalFmt = (g, n) => { const u = goalUnit(g); return u === '€' ? '€' + numFmt(n) : numFmt(n) + (u ? ' ' + u : ''); };
const goalIsMoney = (g) => goalUnit(g) === '€';
// Quick-add chips sized to the target: small goals get small steps.
const goalChips = (g) => {
  const t = Number(g.target) || 0;
  if (t <= 20) return [1, 2, 5, 10];
  if (t <= 100) return [1, 5, 10, 25];
  if (t <= 1000) return [5, 10, 25, 50, 100];
  if (t <= 10000) return [10, 20, 50, 100, 200];
  return [50, 100, 500, 1000];
};
const relDay = (s) => {
  const n = daysBetween(todayStr(), s);
  if (n === 0) return 'σήμερα'; if (n === 1) return 'αύριο'; if (n === -1) return 'χθες';
  return n > 0 ? 'σε ' + n + ' μέρες' : 'πριν ' + (-n) + ' μέρες';
};

/* Birthday entry (v9): easy day/month/year fields instead of the native
   iOS date picker, which George could not use. Year is optional; when
   omitted we store 2000 with noYear so no fake age is shown. */
function birthdayDate(day, month, year) {
  const d = Number(day), m = Number(month);
  const y = year === '' || year == null ? 2000 : Number(year);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > new Date().getFullYear()) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return y + '-' + pad(m) + '-' + pad(d);
}
function addBirthday(name, day, month, year) {
  name = String(name || '').trim();
  if (!name) { toast('Γράψε πρώτα το όνομα.'); return false; }
  const date = birthdayDate(day, month, year);
  if (!date) { toast('Έλεγξε τη μέρα, τον μήνα και το έτος γέννησης.'); return false; }
  const dup = S.birthdays.some((b) => b.name.trim().toLowerCase() === name.toLowerCase() && b.date.slice(5) === date.slice(5));
  if (dup) { toast('Αυτά τα γενέθλια υπάρχουν ήδη.'); return false; }
  const entry = { id: uid(), name, date };
  if (year === '' || year == null) entry.noYear = true;
  S.birthdays.push(entry); save();
  toast('🎂 Τα γενέθλια του/της ' + name + ' προστέθηκαν!');
  render(); return true;
}
const bdayDayOptions = (sel) => Array.from({ length: 31 }, (_, i) =>
  '<option value="' + (i + 1) + '"' + (i + 1 === sel ? ' selected' : '') + '>' + (i + 1) + '</option>').join('');
const bdayMonthOptions = (sel) => MONTHS.map((mn, i) =>
  '<option value="' + (i + 1) + '"' + (i + 1 === sel ? ' selected' : '') + '>' + mn + '</option>').join('');

const agoText = (ts) => {
  if (!ts) return '';
  const mins = Math.round((Date.now() - ts) / 60000);
  if (mins < 1) return 'ενημερώθηκε μόλις τώρα';
  if (mins < 60) return 'ενημερώθηκε πριν ' + mins + (mins === 1 ? ' λεπτό' : ' λεπτά');
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return 'ενημερώθηκε πριν ' + hrs + (hrs === 1 ? ' ώρα' : ' ώρες');
  const days = Math.round(hrs / 24);
  return 'ενημερώθηκε πριν ' + days + (days === 1 ? ' μέρα' : ' μέρες');
};
const updatedLine = (ts) => ts ? '<p class="muted small">🕐 ' + agoText(ts) + '</p>' : '';
const compassText = (deg) => {
  if (deg == null || !isFinite(Number(deg))) return '';
  return ['Β','ΒΑ','Α','ΝΑ','Ν','ΝΔ','Δ','ΒΔ'][Math.round(Number(deg) / 45) % 8];
};
function celebrate(msg) {
  if (msg) toast(msg);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#0b6e2f','#14b8a6','#f59e0b','#f43f5e','#3b82f6','#a855f7'];
  const box = document.createElement('div'); box.className = 'confetti-box'; box.setAttribute('aria-hidden','true');
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('span');
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = (Math.random() * 0.35) + 's';
    piece.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    box.appendChild(piece);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}

const DEFAULT_STATE = {
  version: 1,
  items: [], habits: [], habitLogs: {}, goals: [], expenses: [], shopping: [],
  birthdays: [], journal: {}, photos: {}, countdowns: [], bills: [], docs: [],
  tickets: [], customPhrases: [], savedPhrases: [], phraseIndex: null,
  newsTopics: [], usage: {}, instagram: [], games: { memoryBest: null, reflexBest: null, plays: 0 }, family: { code: '', name: '', msgs: [], lastSeen: 0 }, feed: { liked: {}, catScore: {}, hidden: [], quiz: { score: 0, answered: {} }, polls: {}, interests: [], interestsSet: false, interestSeed: {} },
  feedProfiles: {}, feedProfileKey: '',
  settings: {
    pinHash: '', budget: 0, lat: 37.9838, lon: 23.7275, place: 'Αθήνα', team: '', avatarColor: '', setupDone: false, songPref: 'όλα',
    notif: { tasks: true, birthdays: true, nameDays: false, bills: true, matches: false, news: false, messages: true, sos: true },
    birthdayLeadDays: 3, changelogSeen: 0, lastBackup: 0, welcomeSeen: false, igHandle: '', mpantiVoice: false, mpantiVoiceName: ''
  },
  cache: { weather: null, marine: null, air: null, matches: null, standings: null, news: {}, ts: {} }
};
let S = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    const merged = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
    merged.settings = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE.settings)), parsed.settings || {});
    merged.settings.notif = Object.assign({}, DEFAULT_STATE.settings.notif, (parsed.settings || {}).notif || {});
    if (!merged.settings.nameDaysDefaultOffV47) { merged.settings.notif.nameDays = false; merged.settings.nameDaysDefaultOffV47 = true; }
    // v49: never assume Panathinaikos. No team chosen -> no match/news notifications.
    if (!merged.settings.matchNotifV49) { merged.settings.matchNotifV49 = true;
      if (!String(merged.settings.team || '').trim()) { merged.settings.notif.matches = false; merged.settings.notif.news = false; } }
    // v51 neutral: a previously picked Panathinaikos interest = that member's
    // own choice, so keep it as their team; nobody else inherits it.
    if (!merged.settings.neutralV51) { merged.settings.neutralV51 = true;
      const ints = (merged.feed && merged.feed.interests) || [];
      if (!String(merged.settings.team || '').trim() && merged.feed && merged.feed.interestsSet && ints.includes('παναθηναϊκός'))
        merged.settings.team = 'Παναθηναϊκός';
      if (merged.feed) merged.feed.interests = ints.filter((x) => x !== 'παναθηναϊκός');
    }
    if (merged.settings.notif.messages == null) merged.settings.notif.messages = true;
    if (merged.settings.notif.sos == null) merged.settings.notif.sos = true;
    merged.cache = Object.assign({ weather: null, marine: null, air: null, matches: null, standings: null, news: {}, ts: {} }, parsed.cache || {});
    if (!merged.usage || typeof merged.usage !== 'object') merged.usage = {};
    if (!Array.isArray(merged.instagram)) merged.instagram = [];
    if (!merged.games || typeof merged.games !== 'object') merged.games = { memoryBest: null, reflexBest: null, plays: 0 };
    if (!merged.family || typeof merged.family !== 'object') merged.family = { code: '', name: '', msgs: [], lastSeen: 0 };
    if (!Array.isArray(merged.family.msgs)) merged.family.msgs = [];
    if (!merged.feed || typeof merged.feed !== 'object') merged.feed = { liked: {}, catScore: {}, hidden: [] };
    if (!merged.feed.liked || typeof merged.feed.liked !== 'object') merged.feed.liked = {};
    if (!merged.feed.catScore || typeof merged.feed.catScore !== 'object') merged.feed.catScore = {};
    if (!Array.isArray(merged.feed.hidden)) merged.feed.hidden = [];
    if (!merged.feed.quiz || typeof merged.feed.quiz !== 'object') merged.feed.quiz = { score: 0, answered: {} };
    if (!merged.feed.quiz.answered || typeof merged.feed.quiz.answered !== 'object') merged.feed.quiz.answered = {};
    if (!merged.feed.polls || typeof merged.feed.polls !== 'object') merged.feed.polls = {};
    if (!Array.isArray(merged.feed.interests)) merged.feed.interests = [];
    if (!merged.feed.interestSeed || typeof merged.feed.interestSeed !== 'object') merged.feed.interestSeed = {};
    if (!merged.feedProfiles || typeof merged.feedProfiles !== 'object') merged.feedProfiles = {};
    // v18 privacy: Instagram handle is per-person/device. Only a device that
    // already has tracker entries (George's) keeps his handle; new members start empty.
    // v45: no hardcoded personal defaults for any member.
    // v19 personalization: existing devices keep their settings/data;
    // only brand-new installs get neutral defaults + setup wizard.
    const hasExisting = (merged.items||[]).length || (merged.instagram||[]).length ||
      (merged.family && merged.family.name) || merged.settings.welcomeSeen;
    if (hasExisting && !merged.settings.setupDone) {
      merged.settings.setupDone = true;
      // team stays as the member chose it (may be empty)
    }
    ['items','habits','goals','expenses','shopping','birthdays','countdowns','bills','docs','tickets','customPhrases','savedPhrases','newsTopics'].forEach((k)=>{ if(!Array.isArray(merged[k])) merged[k]=[]; });
    if(!merged.journal||typeof merged.journal!=='object'||Array.isArray(merged.journal)) merged.journal={};
    if(!merged.photos||typeof merged.photos!=='object'||Array.isArray(merged.photos)) merged.photos={};
    if(!merged.habitLogs||typeof merged.habitLogs!=='object') merged.habitLogs={};
    return merged;
  } catch (e) { try{ const raw=localStorage.getItem(LS_KEY); if(raw) localStorage.setItem(LS_KEY+'-corrupt-backup',raw); }catch(_){} return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}
let _saveT=null;
function saveNow(){ clearTimeout(_saveT); _saveT=null; try { localStorage.setItem(LS_KEY, JSON.stringify(S)); return true; } catch (e) { toast('Δεν χωράει άλλο στο κινητό — κάνε αντίγραφο ασφαλείας.'); return false; } }
function save() { if(_saveT) return; _saveT=setTimeout(saveNow,250); }
window.addEventListener('scroll',()=>{ window._scrolling=true; clearTimeout(window._scrollT); window._scrollT=setTimeout(()=>{window._scrolling=false;},180); },{passive:true});
window.addEventListener('pagehide',()=>{ if(_saveT) saveNow(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden && _saveT) saveNow(); });

let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}

/* ---------- Greek holidays + Orthodox Easter ---------- */
function orthodoxEaster(year) {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return addDays(new Date(year, month - 1, day), 13); // Julian -> Gregorian
}
function holidaysOfYear(year) {
  const easter = orthodoxEaster(year);
  const list = [
    [year + '-01-01', 'Πρωτοχρονιά'], [year + '-01-06', 'Θεοφάνια'],
    [year + '-03-25', 'Εικοστή Πέμπτη Μαρτίου'], [year + '-05-01', 'Πρωτομαγιά'],
    [year + '-08-15', 'Κοίμηση της Θεοτόκου'], [year + '-10-28', 'Ημέρα του Όχι'],
    [year + '-12-25', 'Χριστούγεννα'], [year + '-12-26', 'Σύναξη Θεοτόκου']
  ];
  const movable = [
    [-48, 'Καθαρά Δευτέρα'], [-2, 'Μεγάλη Παρασκευή'], [-1, 'Μεγάλο Σάββατο'],
    [0, 'Κυριακή του Πάσχα'], [1, 'Δευτέρα του Πάσχα'], [49, 'Πεντηκοστή'], [50, 'Αγίου Πνεύματος']
  ];
  movable.forEach(([off, name]) => list.push([dstr(addDays(easter, off)), name]));
  const map = {};
  list.forEach(([d, n]) => { map[d] = map[d] ? map[d] + ' · ' + n : n; });
  return map;
}
let holidayCache = {};
const holidayOn = (dateStr) => {
  const y = Number(dateStr.slice(0, 4));
  if (!holidayCache[y]) holidayCache[y] = holidaysOfYear(y);
  return holidayCache[y][dateStr] || '';
};

/* ---------- Greek name days (fixed + movable) ---------- */
const NAME_DAYS = {
'01-01':'Βασίλης, Βασιλική','01-02':'Σεραφείμ','01-05':'Θεόπεμπτος, Συγκλητική','01-06':'Φώτης, Φωτεινή, Ιορδάνης, Θεοφάνης',
'01-07':'Γιάννης, Ιωάννης, Ιωάννα, Πρόδρομος','01-11':'Θεοδόσιος','01-12':'Τατιανή','01-14':'Νίνα','01-17':'Αντώνης, Αντωνία',
'01-18':'Αθανάσιος, Κύριλλος','01-19':'Μακάριος','01-20':'Ευθύμιος, Ευθυμία','01-21':'Μάξιμος, Νεόφυτος','01-22':'Αναστάσιος, Αναστασία, Τιμόθεος',
'01-23':'Αγαθάγγελος','01-24':'Ξένη','01-25':'Γρηγόρης, Γρηγορία','01-26':'Ξενοφών','01-27':'Χρυσόστομος','01-28':'Παλλάδιος, Χάρις',
'01-30':'Τρεις Ιεράρχες','01-31':'Ευδοξία, Κύρος','02-01':'Τρύφων','02-02':'Υπαπαντή','02-03':'Συμεών, Άννα','02-04':'Ισίδωρος',
'02-05':'Αγάθη','02-06':'Φώτιος','02-07':'Παρθένιος','02-08':'Ζαχαρίας','02-09':'Νικηφόρος','02-10':'Χαράλαμπος, Χαραλαμπία',
'02-11':'Βλάσης, Βλασία','02-12':'Μελέτιος','02-13':'Πρίσκιλλα','02-14':'Βαλεντίνος','02-16':'Πάμφιλος','02-17':'Θεόδωρος, Θεοδώρα',
'02-19':'Φιλοθέη','02-20':'Λέων','02-22':'Ανθούσα','02-23':'Πολύκαρπος','02-24':'Ιωάννης Πρόδρομος','02-26':'Φωτεινή (Σαμαρείτιδα)',
'02-28':'Μαριάννα','03-01':'Ευδοκία','03-02':'Ευθαλία','03-03':'Κλεόνικος','03-04':'Γεράσιμος','03-07':'Ευγένιος','03-08':'Θεοφύλακτος',
'03-09':'Σαράντα Μάρτυρες','03-11':'Σωφρόνιος','03-12':'Θεοφάνης','03-13':'Λέανδρος','03-15':'Αγάπιος','03-17':'Αλέξιος',
'03-19':'Χρυσάνθη, Δαρεία','03-20':'Κλαυδία','03-21':'Βήσσα','03-23':'Λουκάς','03-24':'Αρτέμων','03-25':'Ευάγγελος, Ευαγγελία, Άγγελος, Αγγελική',
'03-26':'Πούλιος','03-27':'Λυδία, Ματρώνα','03-31':'Υπάτιος','04-01':'Μαρία η Αιγυπτία','04-03':'Νικήτας','04-04':'Θεόδουλος',
'04-05':'Κλαύδιος','04-06':'Ευτύχιος','04-07':'Καλλιόπη','04-08':'Ηρωδίων','04-09':'Ευψύχιος','04-10':'Ηρακλής, Μιλτιάδης',
'04-12':'Ακάκιος','04-13':'Γερόντιος','04-14':'Αριστάρχος','04-15':'Λεωνίδας','04-16':'Γαληνή, Χιονία','04-17':'Μακάριος',
'04-19':'Αγαθάγγελος','04-20':'Ζακχαίος','04-22':'Νέαρχος, Ναθαναήλ','04-23':'Γιώργος, Γεώργιος, Γεωργία','04-24':'Ελισάβετ',
'04-25':'Μάρκος, Νίκη','04-26':'Βασιλεύς','04-27':'Συμεών','04-28':'Μέμνων','04-29':'Ιάσων, Σωσίπατρος','04-30':'Ιάκωβος',
'05-01':'Ιερεμίας, Τάμαρα','05-02':'Αθανάσιος','05-03':'Τιμόθεος, Μαύρα','05-04':'Πελαγία','05-05':'Ειρήνη, Ειρηναίος, Εφραίμ',
'05-06':'Σεραφείμ','05-07':'Ακάκιος','05-08':'Ιωάννης Θεολόγος','05-09':'Χριστόφορος, Ησαΐας','05-10':'Σίμων','05-11':'Μεθόδιος, Κύριλλος',
'05-12':'Επιφάνιος','05-13':'Γλυκερία','05-14':'Θεράπων, Ισίδωρος','05-15':'Αχίλλειος, Παχώμιος','05-16':'Θεόδωρος','05-17':'Ανδρόνικος, Ιουνία',
'05-18':'Ιουλία','05-19':'Πατρίκιος','05-20':'Λυδία','05-21':'Κωνσταντίνος, Κωνσταντίνα, Ελένη, Έλενα','05-22':'Αιμίλιος',
'05-23':'Μιχαήλ','05-24':'Συμεών','05-25':'Ιωάννης Πρόδρομος','05-26':'Αλφαίος','05-27':'Ιωάννης ο Ρώσος','05-28':'Ευτυχία',
'05-29':'Θεοδοσία','05-30':'Εμμέλεια','05-31':'Ερμείας','06-01':'Ιουστίνος','06-02':'Νικηφόρος','06-03':'Ιερίας','06-04':'Μάρθα',
'06-05':'Δωρόθεος','06-06':'Ιλαρίων','06-07':'Παναγής','06-08':'Καλλιόπη','06-09':'Ροδάνθη','06-11':'Βαρθολομαίος, Βαρνάβας',
'06-12':'Ονούφριος','06-13':'Ακυλίνα','06-14':'Ελισαίος','06-15':'Αυγουστίνος, Μόνικα','06-16':'Τύχων','06-17':'Ισαύρος',
'06-18':'Λεόντιος','06-19':'Ζώσιμος, Παΐσιος','06-20':'Μεθόδιος','06-21':'Ιουλιανός','06-22':'Ευσέβιος','06-23':'Αριστοκλής',
'06-24':'Ιωάννης Πρόδρομος','06-25':'Φεβρωνία','06-26':'Δαβίδ','06-27':'Σαμψών','06-28':'Κύρος','06-29':'Πέτρος, Παύλος, Πετρούλα, Παυλίνα',
'06-30':'Απόστολος, Αποστολία','07-01':'Κοσμάς, Δαμιανός, Ανάργυρος','07-02':'Βλαχέρνα','07-03':'Υάκινθος','07-04':'Ανδρέας Κρήτης',
'07-05':'Λαμπαδός','07-06':'Σισώης','07-07':'Κυριακή','07-08':'Προκόπης','07-09':'Παγκράτιος','07-11':'Ευφημία, Όλγα',
'07-12':'Βερονίκη','07-13':'Σάρα','07-14':'Νικόδημος','07-15':'Κήρυκος, Ιουλίττα, Βλαδίμηρος','07-16':'Αθηνογένης',
'07-17':'Μαρίνα, Μαργαρίτα','07-18':'Αιμιλιανός','07-19':'Μακρίνα','07-20':'Ηλίας, Ηλιάνα','07-22':'Μαγδαληνή, Μαριλένα',
'07-23':'Φωκάς','07-24':'Χριστίνα','07-25':'Άννα, Ευπραξία','07-26':'Παρασκευή, Ερμόλαος','07-27':'Παντελής, Παντελεήμων',
'07-28':'Ειρήνη Χρυσοβαλάντου, Ακάκιος','07-29':'Καλλίνικος, Θεοδώρα','07-30':'Σίλας, Σιλουανός','07-31':'Ευδόκιμος, Ιωσήφ',
'08-01':'Ελέσσα, Σολομονή','08-02':'Ιουστινιανός','08-03':'Σαλώμη','08-04':'Εξακουστοδιανός','08-05':'Ευσίγνιος','08-06':'Σωτήρης, Σωτηρία, Σωτήριος',
'08-07':'Δομέτιος','08-08':'Τριαντάφυλλος, Τριανταφυλλιά','08-09':'Ματθίας','08-10':'Λαυρέντιος, Ιππόλυτος','08-11':'Εύπλους',
'08-12':'Φώτιος','08-13':'Μάξιμος','08-14':'Μαρκέλλα','08-15':'Μαρία, Μαριάννα, Μάριος, Δέσποινα, Παναγιώτης, Παναγιώτα',
'08-16':'Σταμάτης, Σταματία, Σαράντης','08-17':'Λευκοθέα, Μύρων','08-18':'Αρσένιος, Φλώρος, Λαύρος','08-19':'Ανδρέας Στρατηλάτης',
'08-20':'Σαμουήλ, Ηλιόδωρος','08-21':'Θαδδαίος, Βάσσα','08-22':'Αγαθόνικος','08-23':'Ειρηναίος','08-24':'Ευτύχιος, Κοσμάς Αιτωλός',
'08-25':'Βαρθολομαίος, Τίτος','08-26':'Ναταλία, Αδριανός','08-27':'Φανούριος, Φανή','08-28':'Δάμων','08-29':'Ιωάννης Πρόδρομος',
'08-30':'Αλέξανδρος, Αλεξάνδρα','08-31':'Τίμη Ζώνη Θεοτόκου','09-01':'Αθηνά, Αδαμάντιος, Ελπινίκη, Θεανώ, Κλεοπάτρα, Μαργαρίτα, Μελπομένη, Σαπφώ, Συμεών',
'09-02':'Μάμας','09-03':'Άνθιμος, Αρίστη, Αριστείδης, Πολύδωρος','09-04':'Ερμιόνη, Μωυσής, Ροζαλία','09-05':'Ζαχαρίας, Ελισάβετ',
'09-06':'Ευδόξιος','09-07':'Σώζων','09-08':'Δέσποινα, Μαρία, Μαριάννα, Παναγιώτης, Παναγιώτα, Τσαμπίκος','09-09':'Ιωακείμ, Άννα',
'09-10':'Κλήμης, Μηνοδώρα, Μητροδώρα, Νυμφοδώρα','09-11':'Ευανθία, Θεοδώρα','09-12':'Αυτόνομος','09-13':'Αριστείδης, Κορνήλιος',
'09-14':'Σταύρος, Σταυρούλα, Θεοκλής','09-15':'Βησσαρίων, Νικήτας','09-16':'Ευφημία, Λουντμίλα','09-17':'Σοφία, Πίστη, Ελπίδα, Αγάπη',
'09-18':'Αριάδνη, Κάστωρ','09-19':'Σάββατος','09-20':'Ευστάθιος, Θεοπίστη','09-21':'Ιωνάς','09-22':'Φωκάς, Λουίζα',
'09-23':'Ξανθίππη, Πολυξένη, Ραΐς','09-24':'Θέκλα, Μυρσίνη, Μυρτώ, Περσεφόνη','09-25':'Ευφροσύνη, Φροσύνη','09-26':'Ιωάννης Θεολόγος',
'09-27':'Ακυλίνα, Καλλίστρατος','09-28':'Χαρίτων','09-29':'Κυριάκος','09-30':'Στρατόνικος','10-01':'Ανανίας, Ρωμανός, Θηρεσία',
'10-02':'Κυπριανός, Ιουστίνη','10-03':'Διονύσιος Αρεοπαγίτης','10-04':'Ιερόθεος, Βερίνα','10-05':'Χαριτίνη, Μεθοδία',
'10-06':'Θωμάς','10-07':'Σέργιος, Βάκχος, Πολυχρόνης','10-08':'Πελαγία','10-09':'Ιάκωβος Αλφαίου','10-10':'Ευλάμπιος, Ευλαμπία',
'10-11':'Φίλιππος, Θεοφάνης','10-12':'Ανδρόμαχος, Συμεών','10-13':'Χρυσή, Αγαθονίκη','10-14':'Γερβάσιος, Ναζάριος',
'10-15':'Λουκιανός','10-16':'Λογγίνος','10-17':'Αντίγονος, Ωσηέ','10-18':'Λουκάς, Μαρίνος','10-19':'Κλεοπάτρα, Φήλιξ',
'10-20':'Αρτέμιος, Γεράσιμος, Κερασία','10-21':'Ορσαλία, Σωκράτης, Χριστόδουλος','10-22':'Αβέρκιος','10-23':'Ιάκωβος Αδελφόθεος',
'10-24':'Σεβαστιανή','10-25':'Χρυσάνθη, Ταβιθά','10-26':'Δημήτρης, Δημητρία, Δήμητρα','10-27':'Νέστορας','10-28':'Ευνίκη',
'10-29':'Αβραάμ, Μελχισεδέκ','10-30':'Ζηνοβία, Ζηνόβιος, Αστέριος, Κλεόπας','10-31':'Αμπλία, Στάχης','11-01':'Κοσμάς, Δαμιανός, Ανάργυρος, Δαβίδ',
'11-02':'Ακίνδυνος, Ελπιδοφόρος','11-03':'Ακεψιμάς, Ιωσήφ','11-04':'Ιωαννίκιος','11-05':'Γαλακτίων, Επιστήμη','11-06':'Λεονάρδος',
'11-07':'Θεμέλη, Θεόδοτος','11-08':'Μιχάλης, Μιχαήλ, Μιχαέλα, Γαβριήλ, Γαβριέλα, Ραφαήλ, Ραφαέλα, Άγγελος, Αγγελική, Στέλιος, Σταμάτης, Σταματία, Σεραφείμ, Ταξιάρχης',
'11-09':'Νεκτάριος, Θεοκτίστη, Μαύρα','11-10':'Αρσένιος, Ηρωδίων, Μίλος, Ορέστης, Ροδίων, Σωσίπατρος','11-11':'Βίκτωρ, Βικτώρια, Μηνάς, Δράκων',
'11-12':'Νείλος','11-13':'Χρυσόστομος, Δαμασκηνός','11-14':'Γρηγόρης Παλαμάς, Φίλιππος','11-15':'Ελπίδιος, Λεοπόλδος',
'11-16':'Ματθαίος, Ιφιγένεια','11-17':'Γεννάδιος','11-18':'Πλάτων, Ρωμανός','11-19':'Αβδιού','11-20':'Δεναχίς, Γρηγόρης Δεκαπολίτης',
'11-21':'Μαρία, Μαριάννα, Μάριος, Δέσποινα, Παναγιώτης, Παναγιώτα, Σουλτάνα, Βιργινία','11-22':'Βαλέρια, Κικιλία, Φιλήμων',
'11-23':'Αμφιλόχιος, Έλενος','11-24':'Κλήμης, Ερσογένης','11-25':'Αικατερίνη, Κατερίνα, Μερκούριος','11-26':'Νίκων, Στυλιανός, Στέλιος, Στέλλα',
'11-27':'Ιάκωβος Πέρσης','11-28':'Ειρήναρχος','11-29':'Φαίδρα, Φιλομένη','11-30':'Ανδρέας, Ανδριανή, Ανδρονίκη',
'12-01':'Αρετή, Θεόκλητος, Ναούμ, Φιλάρετος','12-02':'Μερόπη, Σολομών, Πορφύριος','12-03':'Γλυκέριος','12-04':'Βαρβάρα, Σεραφείμ',
'12-05':'Σάββας, Διογένης','12-06':'Νίκος, Νικόλαος, Νικολέτα','12-07':'Αμβρόσιος','12-08':'Πατάπιος','12-09':'Άννα, Σωσθένης',
'12-10':'Μηνάς, Ερμογένης','12-11':'Δανιήλ, Λεόντιος','12-12':'Σπύρος, Σπυρίδων, Σπυριδούλα','12-13':'Ευστράτιος, Ευγενία, Λουκία',
'12-14':'Αρριανός, Λεύκιος','12-15':'Ελευθέριος, Ελευθερία, Ανθή, Σωσσάνα','12-16':'Θεοφανώ, Μόδεστος','12-17':'Δανιήλ, Διονύσιος, Ιακώς',
'12-18':'Σεβαστιανός, Φλώρος','12-19':'Αγλαΐα','12-20':'Ιγνάτιος','12-21':'Θεμιστοκλής, Ιουλιανή','12-22':'Αναστασία, Νατάσα, Ζωήλος',
'12-23':'Νήφων','12-24':'Ευγενία','12-25':'Χρήστος, Χριστίνα, Χριστόφορος, Εμμανουήλ, Μανώλης','12-26':'Εμμανουήλ, Μανώλης, Παναγιώτης, Παναγιώτα',
'12-27':'Στέφανος, Στεφανία','12-28':'Δόμνα, Μυγδόνιος','12-29':'Θαδδαίος','12-30':'Ανύσιος, Φιλέταιρος','12-31':'Μελανία'
};
function nameDaysOn(dateStr) {
  const out = [];
  const fixed = NAME_DAYS[dateStr.slice(5)];
  if (fixed) out.push(fixed);
  const d = parseD(dateStr);
  const easter = orthodoxEaster(d.getFullYear());
  const off = Math.round((d - easter) / 86400000);
  const movable = { '-8': 'Λάζαρος', '-7': 'Βάιος, Βαΐα, Δάφνη', '1': 'Αναστάσιος, Αναστασία, Λάμπρος, Λαμπρινή, Πασχάλης, Πασχαλία', '5': 'Ζωή, Ζωής, Πηγή', '39': 'Αναλήψεως', '50': 'Τριάδα, Κορίνα' };
  if (movable[off]) out.push(movable[off]);
  // St George moves to Easter Monday when 23/4 falls in Lent/Holy Week
  if (dateStr.slice(5) === '04-23' && d <= easter) out.length = 0;
  if (off === 1 && parseD(d.getFullYear() + '-04-23') <= easter) out.push('Γιώργος, Γεώργιος, Γεωργία');
  return out.join(' · ');
}

/* ---------- Phrases & songs ---------- */
const PHRASES = [
  'Η μέρα σου ξεκινάει τώρα. Κάν’ την να αξίζει.',
  'Μικρά βήματα κάθε μέρα, μεγάλα αποτελέσματα στο τέλος.',
  'Δεν χρειάζεται να είσαι τέλειος. Χρειάζεται να συνεχίζεις.',
  'Ό,τι κι αν γίνει σήμερα, εσύ αποφασίζεις πώς θα αντιδράσεις.',
  'Η πειθαρχία είναι να κάνεις αυτό που πρέπει, ακόμα κι όταν δεν έχεις όρεξη.',
  'Ξεκίνα πριν νιώσεις έτοιμος. Η ετοιμότητα έρχεται στην πορεία.',
  'Ένα πράγμα τη φορά. Έτσι χτίζονται όλα.',
  'Η καλή μέρα φαίνεται από το πρωί — φτιάξ’ την εσύ.',
  'Μην συγκρίνεσαι με τους άλλους. Συγκρίσου με τον χθεσινό εαυτό σου.',
  'Όσο δύσκολο κι αν φαίνεται, έχεις περάσει και χειρότερα.',
  'Η συνέπεια κερδίζει το ταλέντο όταν το ταλέντο δεν δουλεύει.',
  'Κάνε σήμερα αυτό που ο αυριανός εαυτός σου θα σε ευχαριστήσει.',
  'Δεν υπάρχει αποτυχία, μόνο μαθήματα.',
  'Πίστεψε στη διαδικασία, ακόμα κι όταν δεν βλέπεις αποτέλεσμα.',
  'Η ενέργειά σου είναι πολύτιμη. Δώσ’ την σε ό,τι αξίζει.',
  'Σήμερα είναι μια καλή μέρα για να ξεκινήσεις.',
  'Ό,τι δεν σε σκοτώνει, σε κάνει πιο δυνατό.',
  'Η υπομονή είναι δύναμη.',
  'Μην περιμένεις την τέλεια στιγμή. Πάρε τη στιγμή και κάν’ την τέλεια.',
  'Το μυστικό είναι να μην τα παρατάς.',
  'Κάθε πρωί είναι μια δεύτερη ευκαιρία.',
  'Δούλεψε σιωπηλά, άσε την επιτυχία να κάνει θόρυβο.',
  'Είσαι πιο δυνατός απ’ όσο νομίζεις.',
  'Η ζωή είναι 10% τι σου συμβαίνει και 90% πώς αντιδράς.',
  'Στόχευσε ψηλά, ακόμα κι αν αστοχήσεις θα πέσεις ανάμεσα στ’ αστέρια.',
  'Ένα χαμόγελο αλλάζει τη μέρα — και τη δική σου και των άλλων.',
  'Προχώρα, ακόμα κι αν είναι με μικρά βήματα.',
  'Η ευγνωμοσύνη μετατρέπει ό,τι έχουμε σε αρκετό.',
  'Μην αφήνεις το χθες να σου κλέψει το σήμερα.',
  'Κάνε το καλό και ρίξ’ το στον γιαλό.',
  'Όποιος θέλει, βρίσκει τρόπο. Όποιος δεν θέλει, βρίσκει δικαιολογία.'
];
const SONGS = [
  ['Άξιον Εστί','Μίκης Θεοδωράκης'],['Ζεϊμπέκικο της Ευδοκίας','Μάνος Λοΐζος'],['Το παλιό μου παλτό','Χάρις Αλεξίου'],
  ['Μη μου μιλάς για καλοκαίρια','Σωκράτης Μάλαμας'],['Θα πιω απόψε το φεγγάρι','Μάνος Λοΐζος'],['Όλα σε θυμίζουν','Χάρις Αλεξίου'],
  ['Τα παιδιά του Πειραιά','Μελίνα Μερκούρη'],['Συννεφιασμένη Κυριακή','Βασίλης Τσιτσάνης'],['Φραγκοσυριανή','Μάρκος Βαμβακάρης'],
  ['Άντρα μου πάει','Στέλιος Καζαντζίδης'],['Υπάρχω','Στέλιος Καζαντζίδης'],['Μη μου θυμώνεις μάτια μου','Γιώργος Νταλάρας'],
  ['Το μέλλον','Νίκος Πορτοκάλογλου'],['Θάλασσα','Σωκράτης Μάλαμας'],['Πρωινό τσιγάρο','Νότης Σφακιανάκης'],
  ['Ένα γράμμα','Μίλτος Πασχαλίδης'],['Σαν τον μετανάστη','Δημήτρης Μητροπάνος'],['Ρόζα','Δημήτρης Μητροπάνος'],
  ['Bohemian Rhapsody','Queen'],['Hotel California','Eagles'],['Imagine','John Lennon'],['Hey Jude','The Beatles'],
  ['Sweet Child O Mine','Guns N Roses'],['Billie Jean','Michael Jackson'],['One','U2'],['Wonderwall','Oasis'],
  ['Hallelujah','Leonard Cohen'],['Perfect','Ed Sheeran'],['Levitating','Dua Lipa'],['Blinding Lights','The Weeknd']
];
const dayOfYear = (d) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
function phraseOfDay() {
  const all = PHRASES.concat(S.customPhrases);
  if (S.phraseIndex != null && S.phraseDate === todayStr() && all[S.phraseIndex]) return all[S.phraseIndex];
  return all[dayOfYear(new Date()) % all.length];
}
let songOverride = null;
function songOfDay() {
  if (songOverride != null && SONGS[songOverride]) return SONGS[songOverride];
  return SONGS[dayOfYear(new Date()) % SONGS.length];
}

/* ---------- Navigation ---------- */
let route = 'home';
let routeArg = null;
const TITLES = {
  home: ['Τα Πάντα Όλα', ''], calendar: ['Ημερολόγιο', 'Μήνας · Εβδομάδα · Χρονιά'],
  lists: ['Υπενθυμίσεις & λίστες', 'Ό,τι δεν πρέπει να ξεχάσεις'], reminder: ['🔔 Υπενθύμιση', 'Γράψε το και θα σου το θυμίσω'], matches: ['Αγώνες', 'Αγώνες και πρωταθλήματα'],
  more: ['Περισσότερα', 'Όλες οι ενότητες'], briefing: ['Πρωινή σύνοψη', 'Η μέρα σου με μια ματιά'],
  weather: ['Καιρός', 'Σήμερα και αύριο'], news: ['Ειδήσεις', 'Ελλάδα · κόσμος · θέματα σου'],
  goals: ['Στόχοι', 'Πρόοδος και προθεσμίες'], money: ['Χρήματα', 'Έξοδα · προϋπολογισμός · λογαριασμοί'],
  shopping: ['Ψώνια', 'Λίστα αγορών'], people: ['Γενέθλια και γιορτές', 'Μην ξεχάσεις κανέναν'],
  habits: ['Συνήθειες', 'Σερί και καθημερινή πρόοδος'], journal: ['Σημείωση & φωτογραφία ημέρας', 'Η μέρα σου, με λόγια και εικόνα'],
  countdowns: ['Αντίστροφες μετρήσεις', 'Πόσες μέρες μένουν'], docs: ['Έγγραφα', 'Λήξεις σημαντικών εγγράφων'],
  tickets: ['Εισιτήρια και εκδρομές', 'Υπενθυμίσεις για αγώνες και ταξίδια'],
  review: ['Ανασκόπηση', 'Μήνας και χρονιά σε αριθμούς'], search: ['Αναζήτηση', 'Σε όλα όσα έχεις γράψει'],
  settings: ['Ρυθμίσεις', 'Ειδοποιήσεις · PIN · αντίγραφο'], sync: ['Συγχρονισμός με τον Μπάντι', 'Αντιγραφή και εισαγωγή δεδομένων'], install: ['Εγκατάσταση στο κινητό', 'iPhone & Android, σαν κανονική εφαρμογή'],
  instagram: ['📸 Instagram', 'Το δικό σου Instagram · followers και stories'],
  feed: ['✨ Για σένα', 'Το προσωπικό σου feed'],
  family: ['👨‍👩‍👦‍👦 Οικογένεια', 'Κοινή πτέρυγα · κωδικός · μέλη'],
  chat: ['💬 Τσατ', 'Η οικογένεια'],
  games: ['🎮 Παιχνίδια', 'Μνήμη, αντίδραση και οικογενειακό σκορ'],
  about: ['ℹ️ Σχετικά', 'Τα Πάντα Όλα · made by George Bourneles'],
  thread: ['💬 Σχόλια', 'Συζήτηση οικογένειας'], mpanti: ['🤖 Μπάντι', 'Ρώτα με ό,τι χρειάζεσαι']
};
const SECTIONS = {
  family: ['👨‍👩‍👦‍👦','Οικογένεια','Κοινό ημερολόγιο, κοινά ψώνια, κωδικός και μέλη','c-pink'],
  chat: ['💬','Τσατ','Οικογενειακό τσατ με φωνητικά, φωτογραφίες και SOS','c-pink'],
  mpanti: ['🤖','Μπάντι','Ρώτα με για καιρό, αγώνες, γενέθλια και βοήθεια','c-teal'],
  games: ['🎮','Παιχνίδια','Μνήμη και αντίδραση — ποιος της οικογένειας είναι ο καλύτερος;','c-purple'],
  about: ['ℹ️','Σχετικά','Τα Πάντα Όλα · made by George Bourneles','c-slate'],
  feed: ['✨','Για σένα','Fun facts, φράσεις βιβλίων, νέα και ό,τι αγαπάς','c-purple'],
  reminder: ['🔔','Υπενθύμιση','Γράψε τι και πότε, και θα σου το θυμίσω','c-teal'],
  briefing: ['☀','Πρωινή σύνοψη','Η μέρα σου με μια ματιά','c-amber'],
  weather: ['🌦','Καιρός','Καιρός και θάλασσα στην πόλη σου','c-sky'],
  instagram: ['📸','Instagram','Followers και views των stories σου, με γράφημα','c-pink'],
  news: ['▤','Ειδήσεις','Ελλάδα, κόσμος και θέματα σου','c-purple'],
  goals: ['◎','Στόχοι','Πρόοδος με αριθμούς, για κάθε μονάδα','c-coral'],
  money: ['€','Χρήματα','Έξοδα, προϋπολογισμός και λογαριασμοί','c-amber'],
  shopping: ['🛒','Ψώνια','Η λίστα αγορών σου','c-teal'],
  people: ['🎂','Γενέθλια & γιορτές','Γενέθλια και εορτολόγιο, μην ξεχάσεις κανέναν','c-pink'],
  habits: ['↻','Συνήθειες','Καθημερινά τσεκ και σερί','c-green'],
  journal: ['✎','Σημείωση & φωτογραφία ημέρας','Η μέρα σου, με λόγια και εικόνα','c-blue'],
  countdowns: ['⏳','Αντίστροφες μετρήσεις','Πόσες μέρες μένουν για ό,τι περιμένεις','c-purple'],
  docs: ['🪪','Έγγραφα','Λήξεις ταυτότητας, διπλώματος κ.λπ.','c-slate'],
  tickets: ['🎟','Εισιτήρια & εκδρομές','Υπενθυμίσεις για αγώνες και ταξίδια','c-green'],
  review: ['▥','Ανασκόπηση','Μήνας και χρονιά σε αριθμούς','c-teal'],
  search: ['⌕','Αναζήτηση','Σε όλα όσα έχεις γράψει','c-slate'],
  sync: ['🤖','Συγχρονισμός με τον Μπάντι','Στείλε τα δεδομένα σου στον Μπάντι ή φέρε ό,τι σου ετοιμάσει','c-blue'],
  settings: ['⚙','Ρυθμίσεις','Ειδοποιήσεις, PIN και αντίγραφο ασφαλείας','c-slate'],
  install: ['📱','Εγκατάσταση στο κινητό','iPhone & Android, χωρίς App Store','c-blue'],
  calendar: ['▦','Ημερολόγιο','Μήνας, εβδομάδα, χρονιά, αργίες','c-blue'],
  lists: ['🔔','Υπενθυμίσεις & λίστες','Ό,τι δεν πρέπει να ξεχάσεις','c-teal'],
  matches: ['●','Αγώνες','Αγώνες, EuroLeague, βαθμολογίες','c-green']
};
const HOME_ESSENTIALS = ['matches','calendar','goals','lists','news'];
function trackUsage(r) {
  if (!r || r === 'home' || r === 'more' || !SECTIONS[r]) return;
  if (!S.usage || typeof S.usage !== 'object') S.usage = {};
  const u = S.usage[r] || { count: 0, last: 0 };
  u.count = (u.count || 0) + 1; u.last = Date.now();
  S.usage[r] = u; save();
}
function go(r, arg) {
  route = r; routeArg = arg || null;
  try { trackUsage(r); } catch (e) {}
  const _v = $('#view'); if (_v) _v._lastHTML = null; // v54: navigation always re-renders
  const t = TITLES[r] || TITLES.home;
  $('#pageTitle').textContent = t[0]; $('#pageSub').textContent = t[1];
  $('#backBtn').classList.toggle('hidden', ['home','chat','calendar','feed','more'].includes(r));
  $$('#tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.nav === r));
  window.scrollTo(0, 0);
  render(true);
}
function render(animate) {
  const v = $('#view');
  const fn = VIEWS[route] || VIEWS.home;
  // v22: never lose keyboard focus/value when background updates re-render
  const ae = document.activeElement;
  const keep = (ae && ae.id && /INPUT|TEXTAREA/.test(ae.tagName) && v.contains(ae))
    ? { id: ae.id, value: ae.value, start: ae.selectionStart, end: ae.selectionEnd } : null;
  let _html;
  try { _html = fn(); } catch (e) { // v54: a broken section must never trap George
    _html = '<div class="card"><h3>⚠️ Κάτι κόλλησε σε αυτή την ενότητα</h3>' +
      '<p class="muted">Πάτα ξανά το κουμπί κάτω ή γύρνα στην Αρχική. Τα δεδομένα σου είναι ασφαλή.</p>' +
      '<button class="btn primary big" data-nav-go="home">⌂ Αρχική</button></div>';
  }
  if (v._lastHTML === _html && !keep) return;
  const _sy = window.scrollY || 0;
  const _scrolledUp = ['chat','family'].includes(route) &&
    (document.documentElement.scrollHeight - window.innerHeight - _sy > 500);
  v._lastHTML = _html;
  v.innerHTML = _html;
  document.body.dataset.route = route;
  if (AFTER[route]) AFTER[route]();
  if (_scrolledUp && !keep) window.scrollTo(0, _sy);
  try { const cb = document.querySelector('#tabbar [data-nav="chat"] .tab-badge');
    if (cb) { const u = (typeof famUnread === 'function' && fam().code) ? famUnread() : 0;
      cb.textContent = u || ''; cb.style.display = u ? '' : 'none'; } } catch (e) {}
  if (keep) {
    const el = document.getElementById(keep.id);
    if (el && document.activeElement !== el) {
      if (el.value !== keep.value && keep.value) el.value = keep.value;
      el.focus({ preventScroll: true });
      try { el.setSelectionRange(keep.start, keep.end); } catch (e) {}
    }
  }
}
const VIEWS = {};
const AFTER = {};

/* ---------- Shared bits ---------- */
const TYPE_LABEL = { todo: 'Να μην ξεχάσω', reply: 'Να απαντήσω', note: 'Σημείωση', interest: 'Με ενδιαφέρει' };
const pendingItems = () => S.items.filter((i) => !i.done);
const dueToday = () => pendingItems().filter((i) => i.date && i.date <= todayStr());
function itemHTML(i) {
  const overdue = i.date && i.date < todayStr() && !i.done;
  return '<div class="item' + (i.done ? ' done' : '') + '">' +
    '<button class="check' + (i.done ? ' done' : '') + '" data-act="toggle-item" data-id="' + i.id + '" aria-label="Ολοκλήρωση: ' + esc(i.title) + '">' + (i.done ? '✓' : '') + '</button>' +
    '<div class="grow"><div class="title">' + (i.pinned ? '📌 ' : '') + esc(i.title) + '</div>' +
    '<div>' + (i.important ? '<span class="pill red">Σημαντικό</span>' : '') +
    '<span class="pill grey">' + esc(TYPE_LABEL[i.type] || 'Σημείωση') + '</span>' +
    (i.date ? '<span class="pill' + (overdue ? ' red' : '') + '">' + fmtDateShort(i.date) + (i.time ? ' ' + esc(i.time) : '') + ' · ' + relDay(i.date) + '</span>' : '') + '</div>' +
    (i.note ? '<div class="muted small">' + esc(i.note) + '</div>' : '') +
    '<div class="actions">' +
    '<button class="btn small-btn" data-act="pin-item" data-id="' + i.id + '">' + (i.pinned ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα') + '</button>' +
    '<button class="btn small-btn" data-act="postpone-item" data-id="' + i.id + '">Αύριο</button>' +
    '<button class="btn small-btn danger" data-act="del-item" data-id="' + i.id + '">Διαγραφή</button>' +
    (i.remind && !i.done && i.date
      ? '<button class="btn small-btn ics-btn" data-act="rem-ics" data-id="' + i.id + '">📅 Βάλε την στο ημερολόγιο του iPhone</button>' : '') +
    '</div></div></div>';
}
function sortItems(list) {
  return list.slice().sort((a, b) =>
    (b.pinned - a.pinned) || (b.important - a.important) ||
    String(a.date || '9999').localeCompare(String(b.date || '9999')) ||
    String(a.time || '').localeCompare(String(b.time || '')));
}
function nextBirthday(b) {
  const t = todayStr(); let y = new Date().getFullYear();
  const mk=(yy)=>{ let md=b.date.slice(5); if(md==='02-29' && !((yy%4===0&&yy%100!==0)||yy%400===0)) md='02-28'; return yy+'-'+md; };
  let cand = mk(y); if (cand < t) cand = mk(y+1); return cand;
}
/* Sea conditions (Open-Meteo Marine): water temperature + waves for the
   current hour. Returns null when there is no usable cached data. */
let marineState = { loading: false, error: '' };
function seaNow() {
  const m = S.cache.marine;
  if (!m || !m.hourly || !Array.isArray(m.hourly.time)) return null;
  const now = new Date();
  const nowKey = dstr(now) + 'T' + pad(now.getHours()) + ':00';
  let idx = -1;
  m.hourly.time.forEach((t, i) => { if (String(t) <= nowKey) idx = i; });
  if (idx < 0) idx = 0;
  const temp = (m.hourly.sea_surface_temperature || [])[idx];
  const wave = (m.hourly.wave_height || [])[idx];
  if (temp == null && wave == null) return null;
  return { temp: temp != null ? Number(temp) : null, wave: wave != null ? Number(wave) : null, time: m.hourly.time[idx] };
}
const seaText = (sea) => sea
  ? '🌊 Θάλασσα ' + (sea.temp != null ? numFmt(Math.round(sea.temp * 10) / 10) + '°C' : '—') +
    (sea.wave != null ? ' · κύματα ' + numFmt(Math.round(sea.wave * 100) / 100) + ' μ.' : '')
  : '';
function weatherSummaryHTML() {
  const w = S.cache.weather;
  const sea = seaNow();
  if (!w || !w.current) return '<span class="muted">Ο καιρός δεν φορτώθηκε ακόμα.</span>' +
    (sea ? '<br><span class="small">' + seaText(sea) + ' · ' + esc(S.settings.place) + '</span>' : '');
  const c = w.current;
  const sunset = w.daily && w.daily.sunset && w.daily.sunset[0] ? String(w.daily.sunset[0]).slice(11, 16) : '';
  return '<strong>' + Math.round(c.temperature_2m) + '°C</strong> ' + esc(weatherText(c.weather_code)) +
    ' · ' + esc(S.settings.place) +
    (w.daily && w.daily.temperature_2m_max ? ' · έως ' + Math.round(w.daily.temperature_2m_max[0]) + '°C' : '') +
    (c.wind_speed_10m != null ? '<br><span class="small">💨 Άνεμος ' + Math.round(c.wind_speed_10m) + ' km/h ' + compassText(c.wind_direction_10m) +
      (sunset ? ' · 🌅 Δύση ' + sunset : '') + '</span>' : '') +
    (sea ? '<br><span class="small">' + seaText(sea) + '</span>' : '');
}
function weatherText(code) {
  const map = {0:'Αίθριος',1:'Σχεδόν αίθριος',2:'Λίγα σύννεφα',3:'Συννεφιά',45:'Ομίχλη',48:'Ομίχλη',51:'Ψιχάλα',53:'Ψιχάλα',55:'Ψιχάλα',61:'Βροχή',63:'Βροχή',65:'Δυνατή βροχή',66:'Παγωμένη βροχή',67:'Παγωμένη βροχή',71:'Χιόνι',73:'Χιόνι',75:'Πυκνό χιόνι',77:'Χιονόκοκκοι',80:'Μπόρες',81:'Μπόρες',82:'Δυνατές μπόρες',85:'Χιονομπόρες',86:'Χιονομπόρες',95:'Καταιγίδα',96:'Καταιγίδα με χαλάζι',99:'Καταιγίδα με χαλάζι'};
  return map[code] || '—';
}
function nextMatch() {
  const m = S.cache.matches;
  if (!m) return null;
  const seen = {};
  const all = [].concat(m.footballNext || [], m.basketNext || [], m.euroNext || [], m.volleyNext || [], m.poloNext || [])
    .filter((e) => { const k = e.idEvent || (e.dateEvent + e.strHomeTeam + e.strAwayTeam); if (seen[k]) return false; seen[k] = 1; return true; });
  all.sort((a, b) => String(a.strTimestamp||a.dateEvent).localeCompare(String(b.strTimestamp||b.dateEvent)));
  return all.find((e) => { const t=eventTime(e); return t && t.getTime() > Date.now()-3*3600000 && !/finished|ft|aet/i.test(String(e.strStatus||'')); }) || null;
}
function eventTime(e){ if(!e) return null; if(e.strTimestamp){ const d=new Date(String(e.strTimestamp).replace(' ','T')+'Z'); if(isFinite(d)) return d; } if(e.dateEvent){ const d=parseD(e.dateEvent); if(d){ const p=String(e.strTime||'').split(':').map(Number); d.setHours(isFinite(p[0])?p[0]:12,isFinite(p[1])?p[1]:0); return d; } } return null; }
function eventLocal(e){ const d=eventTime(e); if(!d) return {date:e?e.dateEvent:'',time:''}; return {date:dstr(d),time:pad(d.getHours())+':'+pad(d.getMinutes())}; }
function matchLine(e) {
  if (!e) return '<span class="muted">Δεν φορτώθηκαν αγώνες ακόμα.</span>';
  const score = (e.intHomeScore != null && e.intHomeScore !== '') ? ' <strong>' + esc(e.intHomeScore) + '–' + esc(e.intAwayScore) + '</strong>' : '';
  const loc=eventLocal(e);
  return esc(e.strHomeTeam) + ' – ' + esc(e.strAwayTeam) + score +
    '<div class="muted small">' + esc(e.strLeague || '') + ' · ' + fmtDateShort(loc.date) + (loc.time ? ' ' + loc.time : '') + ' · ' + relDay(loc.date) + '</div>';
}

const badgeImg = (url, cls) => url ? '<img class="badge-img' + (cls ? ' ' + cls : '') + '" src="' + esc(url) + '" alt="" loading="lazy" onerror="this.remove()">' : '';
function countdownChip(e) {
  if (!e || !e.dateEvent) return '';
  const n = daysBetween(todayStr(), e.dateEvent);
  const label = n === 0 ? 'Σήμερα!' : n === 1 ? 'Αύριο' : n > 1 ? 'σε ' + n + ' μέρες' : '';
  return label ? '<span class="countdown-chip">⏳ ' + label + '</span>' : '';
}
function formDotsHTML(events, label) {
  const scored = (events || []).filter((e) => e.intHomeScore != null && e.intHomeScore !== '' && isMyTeamEvent(e));
  if (!scored.length) return '';
  const dots = scored.slice(0, 5).reverse().map((e) => {
    const home = isMyTeamName(e.strHomeTeam);
    const pf = Number(home ? e.intHomeScore : e.intAwayScore);
    const pa = Number(home ? e.intAwayScore : e.intHomeScore);
    const r = pf > pa ? 'w' : pf === pa ? 'd' : 'l';
    const t = r === 'w' ? 'Νίκη' : r === 'd' ? 'Ισοπαλία' : 'Ήττα';
    return '<span class="form-dot ' + r + '" title="' + t + '" aria-label="' + t + '">' + (r === 'w' ? 'Ν' : r === 'd' ? 'Ι' : 'Η') + '</span>';
  }).join('');
  return '<div class="form-row"><span class="muted small">' + esc(label || ('Φόρμα ' + (myTeam() || 'ομάδας'))) + '</span><span class="form-dots">' + dots + '</span></div>';
}
const skeletonHTML = (lines) => '<div class="skeleton" aria-hidden="true">' +
  Array.from({ length: lines || 3 }, (_, i) => '<div class="sk-line" style="width:' + (92 - i * 14) + '%"></div>').join('') + '</div>';

function songCardHTML() {
  const song = songOfDay();
  return '<div class="card song-card">' +
    '<div class="song-eyebrow">♪ ΤΡΑΓΟΥΔΙ ΤΗΣ ΗΜΕΡΑΣ</div>' +
    '<div class="song-title">' + esc(song[0]) + '</div>' +
    '<div class="song-artist">' + esc(song[1]) + '</div>' +
    '<div class="row wrap song-actions"><a class="btn song-play" target="_blank" rel="noopener" href="https://open.spotify.com/search/' +
    encodeURIComponent(song[0] + ' ' + song[1]) + '">▶ Άκουσέ το στο Spotify</a>' +
    '<button class="btn song-shuffle" data-act="song-next" aria-label="Άλλο τραγούδι">↻ Άλλο τραγούδι</button></div></div>';
}

/* ---------- Home ---------- */
let homeRefreshing = false;
function todayChipsHTML() {
  const t = todayStr();
  const habitsDone = S.habits.filter((h) => (S.habitLogs[h.id] || []).includes(t)).length;
  const billsSoon = S.bills.filter((b) => !b.paid && b.due && daysBetween(t, b.due) <= 7 && daysBetween(t, b.due) >= -30).length;
  const nextCd = S.countdowns.filter((c) => c.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
  const chips = [];
  const namesToday = nameDaysOn(t);
  if (namesToday) chips.push(['people', '🎉 Γιορτάζουν: ' + esc(namesToday.split(',').slice(0, 2).join(', '))]);
  const bestStreak = S.habits.reduce((mx, h) => Math.max(mx, habitStreak(h.id)), 0);
  if (bestStreak >= 2) chips.push(['habits', '🔥 Σερί ' + bestStreak + ' μέρες']);
  if (S.habits.length) chips.push(['habits', '↻ Συνήθειες ' + habitsDone + '/' + S.habits.length]);
  if (billsSoon) chips.push(['money', '€ ' + billsSoon + (billsSoon === 1 ? ' λογαριασμός' : ' λογαριασμοί') + ' σύντομα']);
  if (nextCd) chips.push(['countdowns', '⏳ ' + esc(nextCd.title) + ' · ' + relDay(nextCd.date)]);
  if (!chips.length) return '';
  return '<div class="today-chips">' + chips.map((c) =>
    '<button class="today-chip" data-nav-go="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>';
}
/* Smart "today" priority card (v10): only what needs George now.
   Shown only when something is actually due; phrase/song/basics stay front. */
function priorityCardHTML() {
  const t = todayStr(); const rows = [];
  sortItems(dueToday()).slice(0, 3).forEach((i) => {
    const overdue = i.date < t;
    rows.push('<div class="prio-row"><span class="prio-ic">' + (overdue ? '⏰' : '🔔') + '</span>' +
      '<span class="grow"><strong>' + esc(i.title) + '</strong><br><span class="muted small">' +
      (overdue ? 'Έληξε ' + relDay(i.date) : 'Σήμερα' + (i.time ? ' στις ' + esc(i.time) : '')) + '</span></span>' +
      '<button class="btn small-btn prio-done" data-act="toggle-item" data-id="' + i.id + '">✓ Έγινε</button>' +
      '<button class="btn small-btn" data-act="postpone-item" data-id="' + i.id + '">Αύριο</button></div>');
  });
  S.birthdays.map((b) => ({ b, next: nextBirthday(b) }))
    .filter((x) => daysBetween(t, x.next) <= S.settings.birthdayLeadDays)
    .sort((a, b) => a.next.localeCompare(b.next)).slice(0, 2)
    .forEach((x) => rows.push('<button class="prio-row prio-link" data-nav-go="people"><span class="prio-ic">🎂</span>' +
      '<span class="grow"><strong>Γενέθλια: ' + esc(x.b.name) + '</strong><br><span class="muted small">' +
      relDay(x.next) + ' · ' + fmtDateShort(x.next) + '</span></span><span class="chev">›</span></button>'));
  const nm = nextMatch();
  if (nm && nm.dateEvent === t && myTeam()) {
    rows.push('<button class="prio-row prio-link" data-nav-go="matches"><span class="prio-ic">' + teamIcon() + '</span>' +
      '<span class="grow"><strong>Αγώνας ' + esc(myTeam()) + ' σήμερα!</strong><br><span class="muted small">' +
      esc(nm.strHomeTeam) + ' – ' + esc(nm.strAwayTeam) + (nm.strTime ? ' · ' + esc(String(nm.strTime).slice(0, 5)) : '') +
      '</span></span><span class="chev">›</span></button>');
  }
  S.bills.filter((b) => !b.paid && b.due && daysBetween(t, b.due) <= 7)
    .sort((a, b) => a.due.localeCompare(b.due)).slice(0, 2)
    .forEach((b) => rows.push('<button class="prio-row prio-link" data-nav-go="money"><span class="prio-ic">€</span>' +
      '<span class="grow"><strong>' + esc(b.name || b.title || 'Λογαριασμός') + '</strong><br><span class="muted small">Λήγει ' +
      relDay(b.due) + (b.amount ? ' · ' + money(b.amount) : '') + '</span></span><span class="chev">›</span></button>'));
  if (!rows.length) return '';
  return '<div class="card priority-card"><h3>⚡ Για σήμερα' + (myName() ? ', ' + esc(myName()) : '') + '</h3>' + rows.join('') + '</div>';
}
function backupCardHTML() {
  const hasData = S.items.length || S.birthdays.length || Object.keys(S.journal).length ||
    Object.keys(S.photos).length || S.goals.length || S.habits.length;
  const last = Number(S.settings.lastBackup) || 0;
  if (!hasData || (last && Date.now() - last < 30 * 86400000)) return '';
  return '<div class="card backup-card"><h3>💾 Αντίγραφο ασφαλείας</h3>' +
    '<p class="small" style="margin:4px 0">' + (last
      ? 'Το τελευταίο αντίγραφο ήταν πριν ' + Math.floor((Date.now() - last) / 86400000) + ' μέρες. '
      : 'Δεν έχεις κατεβάσει αντίγραφο ακόμα. ') +
    'Τα δεδομένα σου ζουν μόνο σε αυτό το κινητό — κράτα ένα αντίγραφο για σιγουριά.</p>' +
    '<button class="btn primary big" data-act="backup-export">💾 Κατέβασε αντίγραφο τώρα</button></div>';
}
VIEWS.home = () => {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Καλημέρα' : hour < 17 ? 'Καλό μεσημέρι' : hour < 22 ? 'Καλησπέρα' : 'Καληνύχτα';
  const nm = nextMatch();
  const menu = HOME_ESSENTIALS.map((r) => [r, SECTIONS[r][0], SECTIONS[r][1], SECTIONS[r][3],
    r === 'lists' ? pendingItems().length : 0])
    .concat([['more','•••','Περισσότερα','c-slate',0]]);
  const matchBody = nm ? matchLine(nm)
    : matchesState.loading ? '<span class="muted">Φορτώνονται οι αγώνες…</span>'
    : '<span class="muted">' + esc(matchesState.error || 'Δεν φορτώθηκαν αγώνες ακόμα.') + '</span>' +
      '<div class="actions"><button class="btn small-btn" data-act="matches-refresh">Δοκίμασε ξανά</button></div>';
  const changelog = (S.settings.changelogSeen || 0) < APP_VERSION ?
    '<div class="card changelog-card"><div class="row"><h3 class="grow">✨ Τι νέο στην έκδοση 54</h3>' +
    '<button class="btn small-btn" data-act="changelog-dismiss" aria-label="Κλείσιμο">✕</button></div>' +
     '<p class="small" style="margin:4px 0">🛠️ <strong>Διορθώσεις</strong> — η αρχική καθαρίστηκε, το «Για σένα» ανοίγει κανονικά και οι φωτογραφίες/βίντεο της οικογένειας φαίνονται και κατεβαίνουν ξανά (κρυπτογραφημένα όπως πριν). Όλοι κλείστε τελείως την εφαρμογή και ανοίξτε την ξανά για την έκδοση 54.</p></div>' : '';
  return '' + changelog +
  '<div class="card hero">' +
     '<div class="hero-date">' + greeting + (myName() ? ', ' + esc(myName()) : '') + ' · ' + DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + MONTHS_GEN[now.getMonth()] +
    (holidayOn(todayStr()) ? ' · ' + esc(holidayOn(todayStr())) : '') + '</div>' +
    '<div class="made-by-badge">✦ made by <strong>George Bourneles</strong></div>' +
    '<div class="hero-label">ΦΡΑΣΗ ΤΗΣ ΗΜΕΡΑΣ</div>' +
    '<div class="phrase">«' + esc(phraseOfDay()) + '»</div>' +
    '<div class="row wrap"><button class="btn hero-btn" data-act="phrase-next">Άλλη φράση</button>' +
    '<button class="btn hero-btn" data-act="phrase-save">Αποθήκευση</button>' +
    '<button class="btn hero-btn" data-act="phrase-add">Δική μου</button>' +
    '<button class="btn hero-btn" data-act="phrase-share" aria-label="Κοινοποίηση φράσης">↗ Κοινοποίηση</button></div>' +
  '</div>' +
  songCardHTML() +
  basicsHTML() +
  priorityCardHTML() +
  backupCardHTML() +
  '<button class="weather-strip" data-nav-go="weather"><span class="weather-ic">☀</span><span class="grow">' + weatherSummaryHTML() + '</span><span class="chev">›</span></button>' +
  ((nm && myTeam()) ? '<div class="card next-match" data-nav-go="matches" role="button" tabindex="0" style="cursor:pointer"><h3>' + teamIcon() + ' Επόμενος αγώνας ' + esc(myTeam()) + '</h3>' + matchBody + '</div>' : '') +
  (S.savedPhrases.length ? '<div class="card"><h3>💾 Αποθηκευμένες φράσεις</h3>' + S.savedPhrases.slice(-5).reverse().map((x)=>'<p class="small">«'+esc(x)+'»</p>').join('') + '</div>' : '') +
  '<p class="brand-footer">Τα Πάντα Όλα · made by George Bourneles · έκδοση ' + APP_VERSION + '</p>';
};


/* ---------- Reminder -> iPhone Calendar (.ics with VALARM) ----------
   Free real notifications: the .ics goes into Apple Calendar, which
   notifies at the set time even when this app is closed. */
const icsEscape = (t) => String(t == null ? '' : t)
  .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsStamp = (d) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
  'T' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
function reminderWhen(i) {
  const d = parseD(i.date);
  if (!d) return null;
  const parts = String(i.time || '09:00').split(':').map(Number);
  d.setHours(isFinite(parts[0]) ? parts[0] : 9, isFinite(parts[1]) ? parts[1] : 0, 0, 0);
  return d;
}
function reminderICS(i) {
  const start = reminderWhen(i);
  if (!start) return '';
  const end = new Date(start.getTime() + 30 * 60000);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ta Panta Ola//EL', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:reminder-' + i.id + '@ta-panta-ola',
    'DTSTAMP:' + icsStamp(new Date()),
    'DTSTART:' + icsStamp(start),
    'DTEND:' + icsStamp(end),
    'SUMMARY:' + icsEscape('🔔 ' + i.title)];
  if (i.note) lines.push('DESCRIPTION:' + icsEscape(i.note));
  lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(i.title),
    'TRIGGER;RELATED=START:-PT0M', 'END:VALARM');
  if (i.important) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY',
    'DESCRIPTION:' + icsEscape('Σε 15 λεπτά: ' + i.title),
    'TRIGGER;RELATED=START:-PT15M', 'END:VALARM');
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}
async function downloadReminderICS(i) {
  const ics = reminderICS(i);
  if (!ics) { toast('Η υπενθύμιση δεν έχει ημερομηνία.'); return; }
  const file = new File([ics], 'ypenthymisi.ics', { type: 'text/calendar' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: i.title }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'ypenthymisi.ics';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('📅 Άνοιξε το αρχείο και πάτα «Προσθήκη» για να μπει στο ημερολόγιο του iPhone.');
}
async function downloadICS(ics, filename, title) {
  const file = new File([ics], filename, { type: 'text/calendar' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = filename;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('📅 Άνοιξε το αρχείο και πάτα «Προσθήκη» για να μπει στο ημερολόγιο του iPhone.');
}
function birthdayICS(b) {
  const start = parseD(nextBirthday(b)); start.setHours(9, 0, 0, 0);
  const end = new Date(start.getTime() + 30 * 60000);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ta Panta Ola//EL', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:birthday-' + b.id + '@ta-panta-ola',
    'DTSTAMP:' + icsStamp(new Date()),
    'DTSTART:' + icsStamp(start),
    'DTEND:' + icsStamp(end),
    'RRULE:FREQ=YEARLY',
    'SUMMARY:' + icsEscape('🎂 Γενέθλια: ' + b.name),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape('Αύριο γενέθλια: ' + b.name),
    'TRIGGER;RELATED=START:-P1D', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape('Σήμερα γενέθλια: ' + b.name),
    'TRIGGER;RELATED=START:-PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
let lastSavedReminderId = null;

/* ---------- Basics: reminder / note / photo (find them immediately) ---------- */
function basicsHTML() {
  const photo = S.photos[todayStr()];
  const note = S.journal[todayStr()];
  return '<div class="basics"><div class="basics-label">ΒΑΣΙΚΑ</div><div class="basics-row">' +
    '<button class="basic-btn b-reminder" data-act="open-reminder"><span class="basic-ic">🔔</span>Υπενθύμιση</button>' +
    '<button class="basic-btn b-note" data-act="open-note"><span class="basic-ic">✎</span>Σημείωση ημέρας' +
      (note && note.text ? '<span class="basic-done">✓ γράφτηκε</span>' : '') + '</button>' +
    '<button class="basic-btn b-photo" data-act="open-photo">' +
      (photo ? '<img class="basic-thumb" src="' + esc(photo.data) + '" alt="">' : '<span class="basic-ic">📷</span>') +
      'Φωτογραφία ημέρας' + (photo ? '<span class="basic-done">✓ μπήκε</span>' : '') + '</button>' +
    '</div></div>';
}
function openJournal(focus) {
  journalDate = todayStr();
  journalFocus = focus || null;
  go('journal');
}
function defaultReminderWhen() {
  const d = new Date(Date.now() + 60 * 60000);
  d.setSeconds(0, 0);
  return { date: dstr(d), time: pad(d.getHours()) + ':' + pad(d.getMinutes()) };
}
VIEWS.reminder = () => {
  const def = defaultReminderWhen();
  const upcoming = sortItems(pendingItems().filter((i) => i.date))
    .sort((a, b) => String(a.date + (a.time || '23:59')).localeCompare(String(b.date + (b.time || '23:59'))));
  const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
  const saved = lastSavedReminderId ? S.items.find((i) => i.id === lastSavedReminderId && !i.done) : null;
  const savedCard = saved ?
    '<div class="card saved-reminder-card"><h3>✅ Η υπενθύμιση μπήκε!</h3>' +
    '<p style="margin:4px 0"><strong>' + esc(saved.title) + '</strong><br>' +
    '<span class="muted small">' + fmtDateShort(saved.date) + ' · ' + relDay(saved.date) +
    (saved.time ? ' στις ' + esc(saved.time) : '') + (saved.important ? ' · ⭐ σημαντικό' : '') + '</span></p>' +
    '<button class="btn primary big" data-act="rem-ics" data-id="' + saved.id + '">📅 Βάλε την στο ημερολόγιο του iPhone</button>' +
    '<p class="muted small">Έτσι θα σε ειδοποιήσει το iPhone στην ώρα της, ακόμα κι αν η εφαρμογή είναι κλειστή' +
    (saved.important ? ' — και 15 λεπτά νωρίτερα, επειδή είναι σημαντική' : '') + '.</p></div>' : '';
  return savedCard + '<div class="card reminder-card"><h3>🔔 Νέα υπενθύμιση</h3>' +
    '<label>Τι να σου θυμίσω;</label>' +
    '<input id="remTitle" placeholder="π.χ. Να πάρω τηλέφωνο τον Γιάννη" autocomplete="off">' +
    '<label>Πότε να σε υπενθυμίσω;</label>' +
    '<div class="row"><input type="date" id="remDate" class="grow" value="' + def.date + '">' +
    '<input type="time" id="remTime" style="width:130px" value="' + def.time + '"></div>' +
    '<div class="chips" style="margin-top:10px">' +
    '<button class="chip" data-act="rem-preset" data-preset="hour">Σε 1 ώρα</button>' +
    '<button class="chip" data-act="rem-preset" data-preset="evening">Σήμερα το βράδυ 20:00</button>' +
    '<button class="chip" data-act="rem-preset" data-preset="tomorrow">Αύριο 09:00</button>' +
    '<button class="chip" data-act="rem-preset" data-preset="week">Σε 1 εβδομάδα 09:00</button></div>' +
    '<label><input type="checkbox" id="remImportant" style="width:auto"> ⭐ Σημαντικό</label>' +
    '<button class="btn primary big" data-act="rem-add" style="margin-top:10px">🔔 Βάλε υπενθύμιση</button>' +
    '<p class="muted small">📅 Μετά την αποθήκευση, πάτα «Βάλε την στο ημερολόγιο του iPhone» — έτσι το iPhone θα σε ειδοποιήσει στην ώρα της ακόμα κι αν η εφαρμογή είναι κλειστή.</p>' +
    (perm === 'granted'
      ? '<p class="muted small">✅ Οι ειδοποιήσεις είναι ενεργές — θα σου έρθει ειδοποίηση όταν φτάσει η ώρα, όσο η εφαρμογή είναι ανοιχτή ή την ανοίξεις μετά.</p>'
      : '<p class="muted small">Για να σου έρχεται ειδοποίηση στην ώρα της, δώσε άδεια ειδοποιήσεων:</p>' +
        '<button class="btn big" data-act="notif-permission">Ενεργοποίηση ειδοποιήσεων</button>') +
    '</div>' +
    '<div class="card"><h3>Επόμενες υπενθυμίσεις (' + upcoming.length + ')</h3>' +
    (upcoming.length ? upcoming.map(itemHTML).join('')
      : '<p class="muted">Δεν έχεις προγραμματισμένη υπενθύμιση. Γράψε την πρώτη σου από πάνω! 👆</p>') +
    '</div>';
};
AFTER.reminder = () => { const t = $('#remTitle'); if (t) setTimeout(() => t.focus(), 60); };
function reminderCheck() {
  const now = new Date();
  let changed = false;
  S.items.forEach((i) => {
    if (!i.remind || i.done || i.notifiedAt || notifFired()['rem-' + i.id] || !i.date) return;
    const when = parseD(i.date);
    if (!when) return;
    const parts = String(i.time || '09:00').split(':').map(Number);
    when.setHours(isFinite(parts[0]) ? parts[0] : 9, isFinite(parts[1]) ? parts[1] : 0, 0, 0);
    if (when <= now) {
      i.notifiedAt = Date.now(); changed = true; notifMarkFired('rem-' + i.id, todayStr());
      if ('Notification' in window && Notification.permission === 'granted') notify('🔔 Υπενθύμιση', i.title);
      else toast('🔔 Υπενθύμιση: ' + i.title);
    }
  });
  if (changed) { save(); if (['home', 'reminder', 'lists'].includes(route)) render(); }
}

/* ---------- Morning briefing ---------- */
VIEWS.briefing = () => {
  const t = todayStr(); const tomorrow = dstr(addDays(new Date(), 1));
  const tasks = sortItems(dueToday());
  const bdays = S.birthdays.map((b) => ({ b, next: nextBirthday(b) }))
    .filter((x) => daysBetween(t, x.next) <= S.settings.birthdayLeadDays)
    .sort((a, b) => a.next.localeCompare(b.next));
  const bills = S.bills.filter((b) => !b.paid && b.due && daysBetween(t, b.due) <= 3)
    .sort((a, b) => a.due.localeCompare(b.due));
  const nm = nextMatch();
  const matchToday = nm && nm.dateEvent === t;
  const newsTopicBrief = myTeam() || 'Ελλάδα'; const news = (S.cache.news[newsTopicBrief] || []).slice(0, 3);
  const song = songOfDay();
  const section = (title, body) => '<div class="card"><h3>' + title + '</h3>' + body + '</div>';
  return '<div class="card hero"><h2>Καλημέρα' + (myName() ? ', ' + esc(myName()) : '') + '</h2><div class="phrase">«' + esc(phraseOfDay()) + '»</div>' +
    '<div class="muted">' + DAYS[new Date().getDay()] + ' ' + fmtDate(t) + (holidayOn(t) ? ' · ' + esc(holidayOn(t)) : '') + '</div></div>' +
    section('Καιρός', '<div>' + weatherSummaryHTML() + '</div><div class="actions"><button class="btn small-btn" data-nav-go="weather">Αναλυτικά</button></div>') +
    section('Εκκρεμότητες (' + tasks.length + ')', tasks.length ? tasks.map(itemHTML).join('') : '<p class="muted">Τίποτα εκκρεμές για σήμερα. Καθαρή μέρα!</p>') +
    section('Γιορτάζουν σήμερα', '<p>' + esc(nameDaysOn(t) || '—') + '</p><p class="muted small">Αύριο: ' + esc(nameDaysOn(tomorrow) || '—') + '</p>') +
    section('Γενέθλια', bdays.length ? bdays.map((x) => '<div class="item"><div class="grow"><div class="title">' + esc(x.b.name) + '</div><div class="muted small">' + fmtDateShort(x.next) + ' · ' + relDay(x.next) + '</div></div></div>').join('') : '<p class="muted">Κανένα γενέθλιο τις επόμενες μέρες.</p>') +
    section('Λογαριασμοί', bills.length ? bills.map((b) => '<div class="item"><div class="grow"><div class="title">' + esc(b.name) + ' — ' + money(b.amount) + '</div><div class="muted small">Λήγει ' + fmtDateShort(b.due) + ' · ' + relDay(b.due) + '</div></div></div>').join('') : '<p class="muted">Κανένας λογαριασμός δεν λήγει άμεσα.</p>') +
    (myTeam() ? section(matchToday ? 'Αγώνας σήμερα!' : 'Επόμενος αγώνας ' + esc(myTeam()), '<div>' + matchLine(nm) + '</div>') : '') +
    section('Κορυφαίες ειδήσεις' + (myTeam() ? ' ' + esc(myTeam()) : ''), news.length ? news.map((n) => '<div class="news-item"><a target="_blank" rel="noopener" href="' + esc(n.link) + '">' + esc(n.title) + '</a><div class="muted small">' + esc(n.source || '') + '</div></div>').join('') : '<p class="muted">Οι ειδήσεις δεν φορτώθηκαν ακόμα.</p>') +
    songCardHTML();
};

/* ---------- Lists ---------- */
let listFilter = 'pending';
VIEWS.lists = () => {
  const groups = { overdue: [], today: [], tomorrow: [], later: [], nodate: [] };
  const t = todayStr(); const tom = dstr(addDays(new Date(), 1));
  sortItems(pendingItems()).forEach((i) => {
    if (!i.date) groups.nodate.push(i);
    else if (i.date < t) groups.overdue.push(i);
    else if (i.date === t) groups.today.push(i);
    else if (i.date === tom) groups.tomorrow.push(i);
    else groups.later.push(i);
  });
  const done = S.items.filter((i) => i.done).sort((a, b) => String(b.doneDate).localeCompare(String(a.doneDate)));
  const chips = [['pending','Εκκρεμούν'],['reply','Να απαντήσω'],['note','Σημειώσεις'],['interest','Με ενδιαφέρει'],['done','Ολοκληρωμένα']]
    .map((c) => '<button class="chip' + (listFilter === c[0] ? ' on' : '') + '" data-list-filter="' + c[0] + '">' + c[1] + '</button>').join('');
  let body = '';
  if (listFilter === 'pending') {
    const secs = [['overdue','Εκπρόθεσμα'],['today','Σήμερα'],['tomorrow','Αύριο'],['later','Αργότερα'],['nodate','Χωρίς ημερομηνία']];
    body = secs.filter((s) => groups[s[0]].length).map((s) =>
      '<div class="card"><h3>' + s[1] + ' (' + groups[s[0]].length + ')</h3>' + groups[s[0]].map(itemHTML).join('') + '</div>').join('') ||
      '<div class="card"><p class="muted">Δεν έχεις εκκρεμότητες. Όλα καθαρά!</p></div>';
  } else if (listFilter === 'done') {
    body = '<div class="card">' + (done.length ? done.map(itemHTML).join('') : '<p class="muted">Τίποτα ολοκληρωμένο ακόμα.</p>') + '</div>';
  } else {
    const list = sortItems(S.items.filter((i) => i.type === listFilter && !i.done));
    body = '<div class="card">' + (list.length ? list.map(itemHTML).join('') : '<p class="muted">Κενή λίστα.</p>') + '</div>';
  }
  return '<div class="card"><h3>Νέα εγγραφή</h3>' +
    '<div class="chips" id="listTypes">' + Object.keys(TYPE_LABEL).map((k, idx) =>
      '<button class="chip' + (idx === 0 ? ' on' : '') + '" data-qtype="' + k + '">' + TYPE_LABEL[k] + '</button>').join('') + '</div>' +
    '<input id="quickTitle" placeholder="Τίτλος" autocomplete="off">' +
    '<textarea id="quickNote" placeholder="Σημείωση (προαιρετικά)" style="margin-top:8px"></textarea>' +
    voiceBtnHTML('quickNote') +
    '<div class="row" style="margin-top:8px"><input type="date" id="quickDate" class="grow"><input type="time" id="quickTime" style="width:130px"></div>' +
    '<label><input type="checkbox" id="quickImportant" style="width:auto"> Σημαντικό</label>' +
    '<button class="btn primary big" data-act="quick-add">Προσθήκη</button></div>' +
    '<div class="chips">' + chips + '</div>' + body;
};
AFTER.lists = () => {
  $$('#listTypes .chip').forEach((c) => c.onclick = () => {
    $$('#listTypes .chip').forEach((x) => x.classList.remove('on')); c.classList.add('on');
  });
  $$('[data-list-filter]').forEach((c) => c.onclick = () => { listFilter = c.dataset.listFilter; render(); });
};

/* ---------- Calendar ---------- */
let calMode = 'month';
let calCursor = new Date(); calCursor.setDate(1);
let calSelected = todayStr();
function dayDots(dateStr) {
  const dots = [];
  if (S.items.some((i) => !i.done && i.date === dateStr)) dots.push('<span class="dot"></span>');
  if (S.birthdays.some((b) => b.date.slice(5) === dateStr.slice(5))) dots.push('<span class="dot red"></span>');
  if (S.journal[dateStr]) dots.push('<span class="dot gold"></span>');
  if (S.habits.some((h) => (S.habitLogs[h.id] || []).includes(dateStr))) dots.push('<span class="dot blue"></span>');
  return dots.length ? '<span class="dots">' + dots.join('') + '</span>' : '';
}
function monthGrid(year, month, compact) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday first
  const start = addDays(first, -startOffset);
  let html = '<div class="cal-grid">' + ['Δε','Τρ','Τε','Πε','Πα','Σά','Κυ'].map((d) => '<div class="cal-dow">' + d + '</div>').join('');
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i); const ds = dstr(d);
    const other = d.getMonth() !== month;
    if (compact && other && i >= 35) continue;
    const hol = holidayOn(ds);
    html += '<button class="cal-day' + (other ? ' other' : '') + (ds === todayStr() ? ' today' : '') + (ds === calSelected ? ' sel' : '') +
      '" data-cal-day="' + ds + '">' + d.getDate() +
      (!compact && hol ? '<span class="hol">' + esc(hol) + '</span>' : '') + dayDots(ds) + '</button>';
  }
  return html + '</div>';
}
VIEWS.calendar = () => {
  const y = calCursor.getFullYear(); const m = calCursor.getMonth();
  let head = '<div class="chips">' + [['month','Μήνας'],['week','Εβδομάδα'],['year','Χρονιά']].map((c) =>
    '<button class="chip' + (calMode === c[0] ? ' on' : '') + '" data-cal-mode="' + c[0] + '">' + c[1] + '</button>').join('') +
    '<button class="chip" data-act="cal-today">Σήμερα</button></div>';
  let body = '';
  if (calMode === 'month') {
    body = '<div class="card"><div class="cal-head"><button class="btn small-btn" data-cal-nav="-1">‹</button>' +
      '<h2>' + MONTHS[m] + ' ' + y + '</h2><button class="btn small-btn" data-cal-nav="1">›</button></div>' +
      monthGrid(y, m, false) +
      '<div class="row" style="margin-top:10px"><select id="calMonthSel" class="grow">' +
      MONTHS.map((mn, i) => '<option value="' + i + '"' + (i === m ? ' selected' : '') + '>' + mn + '</option>').join('') + '</select>' +
      '<input type="number" id="calYearSel" value="' + y + '" style="width:110px">' +
      '<button class="btn" data-act="cal-jump">Μετάβαση</button></div>' +
      '<p class="muted small">Τελείες: πράσινη εκκρεμότητα · κόκκινη γενέθλια · χρυσή ημερολόγιο · μπλε συνήθεια</p></div>';
  } else if (calMode === 'week') {
    const sel = parseD(calSelected);
    const monday = addDays(sel, -((sel.getDay() + 6) % 7));
    body = '<div class="card"><div class="cal-head"><button class="btn small-btn" data-cal-week="-7">‹</button>' +
      '<h2>' + fmtDateShort(dstr(monday)) + ' – ' + fmtDateShort(dstr(addDays(monday, 6))) + '</h2>' +
      '<button class="btn small-btn" data-cal-week="7">›</button></div>' +
      Array.from({ length: 7 }, (_, i) => {
        const d = addDays(monday, i); const ds = dstr(d);
        const items = S.items.filter((x) => !x.done && x.date === ds);
        return '<div class="item"><div class="grow"><div class="title">' + DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) +
          (ds === todayStr() ? ' <span class="pill">Σήμερα</span>' : '') + '</div>' +
          (holidayOn(ds) ? '<div class="small" style="color:var(--red)">' + esc(holidayOn(ds)) + '</div>' : '') +
          (nameDaysOn(ds) ? '<div class="muted small">Γιορτάζουν: ' + esc(nameDaysOn(ds)) + '</div>' : '') +
          items.map((x) => '<div class="small">• ' + esc(x.title) + (x.time ? ' (' + esc(x.time) + ')' : '') + '</div>').join('') +
          '</div><button class="btn small-btn" data-cal-day="' + ds + '">Άνοιγμα</button></div>';
      }).join('') + '</div>';
  } else {
    body = '<div class="card"><div class="cal-head"><button class="btn small-btn" data-cal-year="-1">‹</button>' +
      '<h2>' + y + '</h2><button class="btn small-btn" data-cal-year="1">›</button></div>' +
      '<p class="muted small">Πάσχα: ' + fmtDate(dstr(orthodoxEaster(y))) + '</p><div class="year-grid">' +
      MONTHS.map((mn, i) => '<button class="menu-btn" data-cal-month="' + i + '">' + mn + '</button>').join('') + '</div></div>';
  }
  const selItems = sortItems(S.items.filter((i) => i.date === calSelected));
  const selBdays = S.birthdays.filter((b) => b.date.slice(5) === calSelected.slice(5));
  const detail = '<div class="card"><h3>' + DAYS[parseD(calSelected).getDay()] + ' ' + fmtDate(calSelected) + '</h3>' +
    (holidayOn(calSelected) ? '<p style="color:var(--red)"><strong>' + esc(holidayOn(calSelected)) + '</strong></p>' : '') +
    (nameDaysOn(calSelected) ? '<p class="muted">Γιορτάζουν: ' + esc(nameDaysOn(calSelected)) + '</p>' : '') +
    selBdays.map((b) => '<p>🎂 Γενέθλια: <strong>' + esc(b.name) + '</strong></p>').join('') + (typeof famFamilyBirthdays==='function'?famFamilyBirthdays().filter(b=>String(b.date).slice(5)===calSelected.slice(5)&&!selBdays.some(x=>x.name===b.name)).map(b=>'<p>🎂 Γενέθλια οικογένειας: <strong>'+esc(b.name)+'</strong></p>').join(''):'') + (typeof famSharedItems==='function'?famSharedItems('event').filter(e=>e.date===calSelected).map(e=>'<p>📅 Κοινό: <strong>'+esc(e.title)+'</strong>'+(e.time?' · '+esc(e.time):'')+'</p>').join(''):'') +
    (selItems.length ? selItems.map(itemHTML).join('') : '<p class="muted">Καμία εγγραφή αυτή τη μέρα.</p>') +
    (S.journal[calSelected] ? '<p class="muted small">Ημερολόγιο: ' + esc(S.journal[calSelected].text || '') + '</p>' : '') +
    '<div class="bday-quick"><h4>🎂 Βάλε γενέθλια αυτή τη μέρα (' + parseD(calSelected).getDate() + ' ' + MONTHS_GEN[parseD(calSelected).getMonth()] + ')</h4>' +
    '<input id="calBdayName" placeholder="Όνομα" autocomplete="off">' +
    '<div class="row" style="margin-top:8px"><input id="calBdayYear" type="number" inputmode="numeric" placeholder="Έτος γέννησης (προαιρετικά)" class="grow" min="1900" max="' + new Date().getFullYear() + '">' +
    '<button class="btn primary" data-act="cal-bday-add">🎂 Προσθήκη</button></div></div>' +
    '<div class="actions"><button class="btn small-btn" data-act="cal-add">+ Εγγραφή αυτή τη μέρα</button></div></div>';
  return head + body + detail;
};
AFTER.calendar = () => {
  $$('[data-cal-mode]').forEach((b) => b.onclick = () => { calMode = b.dataset.calMode; render(); });
  $$('[data-cal-nav]').forEach((b) => b.onclick = () => { calCursor.setMonth(calCursor.getMonth() + Number(b.dataset.calNav)); render(); });
  $$('[data-cal-week]').forEach((b) => b.onclick = () => { calSelected = dstr(addDays(parseD(calSelected), Number(b.dataset.calWeek))); render(); });
  $$('[data-cal-year]').forEach((b) => b.onclick = () => { calCursor.setFullYear(calCursor.getFullYear() + Number(b.dataset.calYear)); render(); });
  $$('[data-cal-month]').forEach((b) => b.onclick = () => { calCursor.setMonth(Number(b.dataset.calMonth)); calMode = 'month'; render(); });
  $$('[data-cal-day]').forEach((b) => b.onclick = () => {
    calSelected = b.dataset.calDay;
    const d = parseD(calSelected); calCursor = new Date(d.getFullYear(), d.getMonth(), 1);
    render();
  });
};

/* ---------- Weather ---------- */
let weatherLoading = false;
function weatherIcon(code) {
  code = Number(code);
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 57) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 95) return '⛈️';
  return '🌡️';
}
function weatherDetailHTML(w) {
  const c = w.current, d = w.daily, h = w.hourly;
  let html = '<div class="stat-grid wx-detail">' +
    '<div class="stat"><div class="n">' + Math.round(c.apparent_temperature) + '°C</div><div class="muted small">Αίσθηση</div></div>' +
    '<div class="stat"><div class="n">' + c.relative_humidity_2m + '%</div><div class="muted small">Υγρασία</div></div>' +
    (c.surface_pressure != null ? '<div class="stat"><div class="n">' + Math.round(c.surface_pressure) + '</div><div class="muted small">Πίεση hPa</div></div>' : '') +
    '<div class="stat"><div class="n">' + Math.round(c.wind_speed_10m) + ' km/h</div><div class="muted small">Άνεμος ' + compassText(c.wind_direction_10m) + '</div></div>' +
    (c.wind_gusts_10m != null ? '<div class="stat"><div class="n">' + Math.round(c.wind_gusts_10m) + ' km/h</div><div class="muted small">Ριπές ανέμου</div></div>' : '') +
    (c.precipitation != null ? '<div class="stat"><div class="n">' + numFmt(c.precipitation) + ' mm</div><div class="muted small">Βροχή τώρα</div></div>' : '') +
    (d.uv_index_max && d.uv_index_max[0] != null ? '<div class="stat"><div class="n">' + Math.round(d.uv_index_max[0]) + '</div><div class="muted small">UV σήμερα (μέγ.)</div></div>' : '') +
    '</div>';
  const air = S.cache.air && S.cache.air.current;
  if (air && air.european_aqi != null) {
    const aqi = Math.round(air.european_aqi);
    const label = aqi <= 20 ? 'Πολύ καλή' : aqi <= 40 ? 'Καλή' : aqi <= 60 ? 'Μέτρια' : aqi <= 80 ? 'Κακή' : 'Πολύ κακή';
    html += '<p class="muted small">🍃 Ποιότητα αέρα: <strong>' + label + '</strong> (δείκτης ' + aqi +
      (air.pm2_5 != null ? ' · PM2.5 ' + numFmt(Math.round(air.pm2_5 * 10) / 10) : '') + ')</p>';
  }
  if (h && Array.isArray(h.time)) {
    const nowH = new Date(); nowH.setMinutes(0, 0, 0);
    let start = h.time.findIndex((t) => new Date(t) >= nowH);
    if (start < 0) start = 0;
    const rows = [];
    for (let k = start; k < Math.min(start + 24, h.time.length); k++) {
      const hh = String(h.time[k]).slice(11, 16);
      const vis = h.visibility && h.visibility[k] != null ? Math.round(h.visibility[k] / 1000) + ' km' : '';
      rows.push('<div class="wx-hour"><div class="muted small">' + (k === start ? 'Τώρα' : hh) + '</div>' +
        '<div class="wx-hour-ic">' + weatherIcon(h.weather_code ? h.weather_code[k] : 0) + '</div>' +
        '<strong>' + Math.round(h.temperature_2m[k]) + '°</strong>' +
        '<div class="muted small">💧' + (h.precipitation_probability && h.precipitation_probability[k] != null ? h.precipitation_probability[k] + '%' : '—') + '</div>' +
        (vis ? '<div class="muted small">👁 ' + vis + '</div>' : '') + '</div>');
    }
    html += '<h3 style="margin-top:14px">🕐 Ώρα-ώρα (24 ώρες)</h3><div class="wx-hours">' + rows.join('') + '</div>';
  }
  if (d && d.time) {
    html += '<h3 style="margin-top:14px">📅 7 μέρες</h3>' + d.time.slice(0, 7).map((t, i) =>
      '<div class="item"><div class="grow">' + (i === 0 ? 'Σήμερα' : DAYS[parseD(t).getDay()]) + ' ' + fmtDateShort(t) +
      ' · ' + weatherIcon(d.weather_code[i]) + ' ' + esc(weatherText(d.weather_code[i])) +
      '<br><span class="muted small">💧 ' + (d.precipitation_probability_max[i] != null ? d.precipitation_probability_max[i] + '%' : '—') +
      (d.precipitation_sum && d.precipitation_sum[i] ? ' · ' + numFmt(d.precipitation_sum[i]) + ' mm' : '') +
      (d.wind_gusts_10m_max && d.wind_gusts_10m_max[i] != null ? ' · ριπές ' + Math.round(d.wind_gusts_10m_max[i]) + ' km/h' : '') +
      '</span></div><strong>' + Math.round(d.temperature_2m_min[i]) + '° – ' + Math.round(d.temperature_2m_max[i]) + '°</strong></div>').join('');
  }
  return html;
}
VIEWS.weather = () => {
  const w = S.cache.weather;
  let body = weatherLoading
    ? skeletonHTML(4) + '<p class="muted">Φορτώνεται ο καιρός της ' + esc(S.settings.place) + '…</p>'
    : '<p class="muted">Ο καιρός δεν φορτώθηκε. Έλεγξε τη σύνδεσή σου και πάτα Ανανέωση.</p>';
  if (w && w.current && w.daily) {
    const c = w.current; const d = w.daily;
    const dayCard = (idx, label) => '<div class="stat"><div class="muted small">' + label + ' ' + fmtDateShort(d.time[idx]) + '</div>' +
      '<div class="n">' + Math.round(d.temperature_2m_max[idx]) + '°</div>' +
      '<div class="small">' + esc(weatherText(d.weather_code[idx])) + '<br>Ελάχ. ' + Math.round(d.temperature_2m_min[idx]) + '°C' +
      '<br>Πιθανότητα βροχής: ' + (d.precipitation_probability_max[idx] != null ? d.precipitation_probability_max[idx] + '%' : '—') + '</div></div>';
    const sea = seaNow();
    const seaCard = '<div class="sea-card"><h3>🌊 Θάλασσα · ' + esc(S.settings.place) + '</h3>' +
      (sea
        ? '<div class="sea-row">' +
          (sea.temp != null ? '<div class="stat"><div class="n">' + numFmt(Math.round(sea.temp * 10) / 10) + '°C</div><div class="muted small">Θερμοκρασία νερού</div></div>' : '') +
          (sea.wave != null ? '<div class="stat"><div class="n">' + numFmt(Math.round(sea.wave * 100) / 100) + ' μ.</div><div class="muted small">Ύψος κυμάτων</div></div>' : '') +
          '</div><p class="muted small">' + (sea.wave != null && sea.wave < 0.3 ? 'Ήρεμη θάλασσα — ωραία για μπάνιο και προπόνηση. 🤽' :
              sea.wave != null && sea.wave < 0.8 ? 'Λίγο κύμα σήμερα.' : 'Έχει κύμα — πρόσεχε.') + '</p>'
        : marineState.loading ? '<p class="muted">Φορτώνεται η θάλασσα…</p>'
        : '<p class="muted">Η θάλασσα δεν φορτώθηκε' + (marineState.error ? ' (' + esc(marineState.error) + ')' : '') +
          '. Δεν θα σου δείξω ψεύτικα νούμερα — δοκίμασε ξανά.</p>' +
          '<div class="actions"><button class="btn small-btn" data-act="marine-refresh">Δοκίμασε ξανά</button></div>') +
      updatedLine(S.cache.ts.marine) + '</div>';
    body = '<div class="big-num">' + Math.round(c.temperature_2m) + '°C</div>' +
      '<p>' + esc(weatherText(c.weather_code)) + ' · ' + esc(S.settings.place) +
      '<br><span class="muted small">Αίσθηση ' + Math.round(c.apparent_temperature) + '°C · Υγρασία ' + c.relative_humidity_2m + '% · Άνεμος ' + Math.round(c.wind_speed_10m) + ' km/h ' + compassText(c.wind_direction_10m) + '</span></p>' +
      (d.sunrise && d.sunrise[0] ? '<div class="sun-row"><span>🌄 Ανατολή <strong>' + String(d.sunrise[0]).slice(11, 16) + '</strong></span>' +
        '<span>🌅 Δύση <strong>' + String(d.sunset[0]).slice(11, 16) + '</strong></span>' +
        (d.wind_speed_10m_max && d.wind_speed_10m_max[0] != null ? '<span>💨 Μέγ. άνεμος <strong>' + Math.round(d.wind_speed_10m_max[0]) + ' km/h</strong></span>' : '') + '</div>' : '') +
      weatherDetailHTML(w) +
      seaCard +
      '<div class="stat-grid">' + dayCard(0, 'Σήμερα') + dayCard(1, 'Αύριο') + '</div>' +
      (d.time[2] ? '<h3 style="margin-top:14px">Επόμενες μέρες</h3>' + d.time.slice(2, 7).map((t, i) =>
        '<div class="item"><div class="grow">' + DAYS[parseD(t).getDay()] + ' ' + fmtDateShort(t) + ' · ' + esc(weatherText(d.weather_code[i + 2])) + '</div>' +
        '<strong>' + Math.round(d.temperature_2m_min[i + 2]) + '° – ' + Math.round(d.temperature_2m_max[i + 2]) + '°</strong></div>').join('') : '');
  }
  const seaOnly = !(w && w.current) && seaNow()
    ? '<div class="sea-card"><h3>🌊 Θάλασσα · ' + esc(S.settings.place) + '</h3><p>' + seaText(seaNow()) + '</p>' +
      updatedLine(S.cache.ts.marine) + '</div>' : '';
  return '<div class="card">' + body + seaOnly +
    '<div class="actions" style="margin-top:12px"><button class="btn primary" data-act="weather-refresh">Ανανέωση</button>' +
    '<button class="btn" data-act="weather-geo">Η τοποθεσία μου</button></div>' +
    updatedLine(S.cache.ts.weather) +
    '<p class="muted small">Πηγή: Open-Meteo (καιρός και θάλασσα). Η πόλη αλλάζει στις Ρυθμίσεις/προφίλ σου.</p></div>';
};

/* ---------- Matches / standings ---------- */
let matchTab = 'football';
function eventHTML(e) {
  const hasScore = e.intHomeScore != null && e.intHomeScore !== '';
  const live = /live|in play|1h|2h|ht/i.test(String(e.strStatus || '')) ||
    (e.dateEvent === todayStr() && hasScore && !/finished|ft|aet/i.test(String(e.strStatus || '')));
  const paoWon = hasScore && ((isMyTeamName(e.strHomeTeam) && Number(e.intHomeScore) > Number(e.intAwayScore)) ||
    (isMyTeamName(e.strAwayTeam) && Number(e.intAwayScore) > Number(e.intHomeScore)));
  const draw = hasScore && e.intHomeScore === e.intAwayScore; const paoPlays=isMyTeamEvent(e); const loc=eventLocal(e);
  return '<div class="match"><div class="teams"><div class="match-teams">' + (live ? '<span class="live-dot"></span>' : '') +
    badgeImg(e.strHomeTeamBadge) + '<span>' + esc(e.strHomeTeam) + ' – ' + esc(e.strAwayTeam) + '</span>' + badgeImg(e.strAwayTeamBadge) +
    (hasScore && paoPlays ? ' <span class="pill' + (paoWon ? '' : draw ? ' amber' : ' red') + '">' + (paoWon ? 'Νίκη' : draw ? 'Ισοπαλία' : 'Ήττα') + '</span>' : hasScore ? '' : countdownChip(e)) + '</div>' +
    '<div class="muted small">' + esc(e.strLeague || '') + ' · ' + fmtDateShort(loc.date) +
    (loc.time ? ' ' + loc.time : '') + ' · ' + relDay(loc.date) +
    (e.strVenue ? ' · ' + esc(e.strVenue) : '') + (live ? ' · ΖΩΝΤΑΝΑ' : '') + '</div></div>' +
    (hasScore ? '<div class="score">' + esc(e.intHomeScore) + '–' + esc(e.intAwayScore) + '</div>' : '') + '</div>';
}
VIEWS.matches = () => {
  const m = S.cache.matches;
  const tabs = [['football','⚽ Ποδόσφαιρο'],['basket','🏀 Μπάσκετ'],['euroleague','🏆 EuroLeague'],['polo','🤽 Πόλο'],['volley','Βόλεϊ & άλλα'],['standings','Βαθμολογίες']]
    .map((t) => '<button class="chip' + (matchTab === t[0] ? ' on' : '') + '" data-match-tab="' + t[0] + '">' + t[1] + '</button>').join('');
  let body = '';
  if (matchTab === 'standings') {
    const st = S.cache.standings;
    const emptyState = (what) => matchesState.loading
      ? skeletonHTML(6) + '<p class="muted">Φορτώνεται η βαθμολογία…</p>'
      : '<p class="muted">Η βαθμολογία ' + what + ' δεν φορτώθηκε. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.</p>' +
        '<div class="actions"><button class="btn small-btn" data-act="matches-refresh">Δοκίμασε ξανά</button></div>';
    const formBadges = (form) => form ? '<span class="form-dots small-dots">' + String(form).slice(-5).split('').map((c) => {
      const r = /w/i.test(c) ? 'w' : /d/i.test(c) ? 'd' : 'l';
      return '<span class="form-dot ' + r + '">' + (r === 'w' ? 'Ν' : r === 'd' ? 'Ι' : 'Η') + '</span>';
    }).join('') + '</span>' : '—';
    const slTable = (rows) => '<div class="card"><h3>⚽ Super League' + (rows && rows.length && rows.length<10 ? ' — Top '+rows.length : '') + '</h3>' + (rows && rows.length ?
      '<div class="table-wrap"><table><tr><th>#</th><th>Ομάδα</th><th>Αγ</th><th>Ν-Ι-Η</th><th>Φόρμα</th><th>Β</th></tr>' +
      rows.map((r) => '<tr' + (isMyTeamName(r.strTeam) ? ' class="pao"' : '') + '><td>' + esc(r.intRank) + '</td><td><span class="team-cell">' +
        badgeImg(r.strBadge) + esc(r.strTeam) + '</span></td><td>' + esc(r.intPlayed) + '</td><td>' +
        esc(r.intWin) + '-' + esc(r.intDraw) + '-' + esc(r.intLoss) + '</td><td>' + formBadges(r.strForm) +
        '</td><td><strong>' + esc(r.intPoints) + '</strong></td></tr>').join('') + '</table></div>'
      : emptyState('της Super League')) + '</div>';
    const gblRows = normalizeBasketRows(st && st.basketLeague);
    const deducted = gblRows.some((r) => r.deduction > 0);
    const gblTable = '<div class="card"><h3>🏀 Greek Basket League</h3>' + (gblRows.length ?
      '<div class="table-wrap"><table><tr><th>#</th><th>Ομάδα</th><th>Αγ</th><th>Ν-Η</th><th>Β</th></tr>' +
      gblRows.map((r) => '<tr' + (isMyTeamName(r.team) ? ' class="pao"' : '') + '><td>' + esc(r.rank) + '</td><td><span class="team-cell">' +
        badgeImg(r.badge) + esc(r.team) + '</span></td><td>' + esc(r.played) + '</td><td>' +
        esc(r.wins) + '-' + esc(r.losses) + '</td><td><strong>' + esc(r.points) + '</strong></td></tr>').join('') + '</table></div>' +
      (deducted ? '<p class="muted small">Ο Ολυμπιακός έχει -2 βαθμούς από απόφαση.</p>' : '') +
       '<p class="muted small">⚠️ Μερική βαθμολογία: η δωρεάν πηγή δίνει μόνο τα πρώτα παιχνίδια της σεζόν, όχι όλη. Υπολογισμένη (2 βαθμοί η νίκη, 1 η ήττα).</p>'
      : emptyState('της Basket League')) + '</div>';
    const euroRows = normalizeBasketRows(st && st.euroLeague);
    const euroTable = '<div class="card"><h3>🏆 EuroLeague</h3>' + (euroRows.length ?
      '<div class="table-wrap"><table><tr><th>#</th><th>Ομάδα</th><th>Αγ</th><th>Ν-Η</th><th>Διαφ.</th></tr>' +
      euroRows.map((r) => '<tr' + (isMyTeamName(r.team) ? ' class="pao"' : '') + '><td>' + esc(r.rank) + '</td><td><span class="team-cell">' +
        badgeImg(r.badge) + esc(r.team) + '</span></td><td>' + esc(r.played) + '</td><td>' +
        esc(r.wins) + '-' + esc(r.losses) + '</td><td>' + (r.diff > 0 ? '+' : '') + esc(r.diff != null ? r.diff : '—') + '</td></tr>').join('') + '</table></div>' +
       '<p class="muted small">⚠️ Μερική βαθμολογία: η δωρεάν πηγή δίνει μόνο τα πρώτα παιχνίδια της σεζόν. Κατάταξη με νίκες, μετά διαφορά πόντων.</p>'
      : emptyState('της EuroLeague')) + '</div>';
    body = slTable(st && st.superLeague) + gblTable + euroTable;
  } else if (matchTab === 'polo') {
    const poloNext = m ? (m.poloNext || []) : [];
    const poloLast = m ? (m.poloLast || []) : [];
    body = '<div class="card polo-card"><div class="polo-emoji">🤽</div>' +
      '<h3>Πόλο</h3>' +
      '<p class="muted">Αγώνες πόλο. ' +
      (poloNext.length || poloLast.length ? 'Οι αγώνες της από το TheSportsDB:'
        : 'Η υπηρεσία σκορ δεν έχει ακόμα αγώνες πόλο εδώ, οπότε δεν θα σου δείξω τίποτα ψεύτικο. ' +
          'Μέχρι να εμφανιστούν, δες τα τελευταία νέα της ομάδας:') + '</p>' +
      (poloNext.length ? '<h3>Επόμενοι αγώνες</h3>' + poloNext.map(eventHTML).join('') : '') +
      (poloLast.length ? '<h3>Τελευταία αποτελέσματα</h3>' + poloLast.map(eventHTML).join('') : '') +
      '<div class="actions"><button class="btn primary" data-act="polo-news">📰 Ειδήσεις πόλο</button>' +
      '<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?q=' +
      encodeURIComponent('πόλο αγώνας') + '">Αναζήτηση αγώνα</a></div></div>';
  } else {
    const key = matchTab === 'football' ? 'football' : matchTab === 'basket' ? 'basket' : matchTab === 'euroleague' ? 'euro' : 'volley';
    const next = m ? (m[key + 'Next'] || []) : [];
    const last = m ? (m[key + 'Last'] || []) : [];
    body = (last.length && matchTab !== 'volley' ? '<div class="card form-card">' +
      formDotsHTML(last, 'Φόρμα ' + (myTeam() || 'ομάδας') + (matchTab === 'euroleague' ? ' στη EuroLeague' : '')) + '</div>' : '') +
      '<div class="card"><h3>Επόμενοι αγώνες</h3>' +
      (next.length ? next.map(eventHTML).join('') : matchesState.loading ? skeletonHTML(3) + '<p class="muted">Φορτώνονται οι αγώνες…</p>'
        : '<p class="muted">Δεν βρέθηκαν επόμενοι αγώνες.</p><div class="actions"><button class="btn small-btn" data-act="matches-refresh">Δοκίμασε ξανά</button></div>') + '</div>' +
      '<div class="card"><h3>Τελευταία αποτελέσματα</h3>' +
      (last.length ? last.map(eventHTML).join('') : matchesState.loading ? skeletonHTML(3)
        : '<p class="muted">Δεν βρέθηκαν πρόσφατα αποτελέσματα.</p>') + '</div>' +
      (matchTab === 'volley' ? '<p class="muted small">Βόλεϊ, πόλο και άλλα τμήματα: τα δεδομένα είναι best-effort από το TheSportsDB και μπορεί να λείπουν.</p>' : '');
  }
  const banner = matchesState.loading
    ? '<div class="card status-card">Φορτώνονται οι αγώνες…</div>'
    : matchesState.error ? '<div class="card status-card error-card">' + esc(matchesState.error) +
      '<div class="actions"><button class="btn small-btn" data-act="matches-refresh">Δοκίμασε ξανά</button></div></div>' : '';
  const teamBanner = myTeam() ? '<div class="card status-card">' + teamIcon() + ' Η ομάδα σου: <strong>' + esc(myTeam()) + '</strong> · αλλάζει από Ρυθμίσεις → Το προφίλ μου (εκεί ψάχνεις και οποιαδήποτε ομάδα).</div>' : '<div class="card status-card">Δεν έχεις διαλέξει ομάδα — βλέπεις μόνο βαθμολογίες. Διάλεξε από Ρυθμίσεις → Το προφίλ μου (ή καμία, αν δεν θες).</div>';
  return '<div class="chips">' + tabs + '</div>' + teamBanner + banner + body +
    '<div class="card"><button class="btn primary big" data-act="matches-refresh">Ανανέωση αγώνων</button>' +
    updatedLine(S.cache.ts.matches) +
    '<p class="muted small">Πηγή: TheSportsDB (δωρεάν). Ενώ η εφαρμογή είναι ανοιχτή, ελέγχει για αλλαγή σκορ κάθε λεπτό και σε ειδοποιεί αν έχεις δώσει άδεια ειδοποιήσεων.</p>' +
    '<div class="actions"><button class="btn small-btn" data-nav-go="tickets">Εισιτήρια και εκδρομές</button>' +
    '<button class="btn small-btn" data-nav-go="news">Ειδήσεις' + (myTeam() ? ' ' + esc(myTeam()) : '') + '</button></div></div>';
};
AFTER.matches = () => { $$('[data-match-tab]').forEach((b) => b.onclick = () => { matchTab = b.dataset.matchTab; render(); }); };


/* ---------- «Για σένα» feed (v11): personal, learnable ----------
   Cards mix news, fun facts, book quotes, George's own data.
   Algorithm: ❤️ boosts the category, ✕ hides the card and cools
   the category; freshness + category mix keep it varied. */
const FUN_FACTS = [
['πόλο','Η υδατοσφαίριση μπήκε στους Ολυμπιακούς Αγώνες το 1900, από τα πρώτα ομαδικά αθλήματα.'],
['πόλο','Στο πόλο απαγορεύεται να πατάς τον πάτο της πισίνας — όλο το παιχνίδι γίνεται κολυμπώντας.'],
['πόλο','Η μπάλα του πόλο έχει ειδική υφή για να πιάνεται με βρεγμένο χέρι, με το ένα χέρι πάντα.'],
['πόλο','Ένας αγώνας πόλο έχει 4 περιόδους των 8 λεπτών καθαρού χρόνου.'],
['πόλο','Ο τερματοφύλακας στο πόλο είναι ο μόνος που επιτρέπεται να πιάνει τη μπάλα με δύο χέρια.'],
['πόλο','Η πισίνα του πόλο έχει μήκος 30 μέτρα για τους άνδρες σε διεθνείς αγώνες.'],
['αθλητικά','Ο Παναθηναϊκός ιδρύθηκε το 1908 ως Ποδοσφαιρικός Όμιλος Αθηνών.'],
['αθλητικά','Το τριφύλλι έγινε έμβλημα του Παναθηναϊκού το 1919.'],
['αθλητικά','Η Ελλάδα κέρδισε το Euro 2004 χωρίς να είναι φαβορί σε κανέναν αγώνα νοκ-άουτ.'],
['αθλητικά','Ο μαραθώνιος πήρε το όνομά του από τη μάχη του Μαραθώνα το 490 π.Χ.'],
['αθλητικά','Στους πρώτους σύγχρονους Ολυμπιακούς, το 1896, συμμετείχαν 241 αθλητές από 14 χώρες.'],
['αθλητικά','Το μπάσκετ εφευρέθηκε το 1891 από έναν γυμναστή που έψαχνε άθλημα για τον χειμώνα.'],
['αθλητικά','Ένα γκολ στο ποδόσφαιρο μετράει ακόμα κι αν η μπάλα περάσει τη γραμμή κατά χιλιοστά.'],
['αθλητικά','Ο ταχύτερος άνθρωπος στον κόσμο, ο Γιουσέιν Μπολτ, έτρεξε τα 100μ σε 9,58 δευτερόλεπτα.'],
['επιστήμη','Το φως ταξιδεύει με περίπου 300.000 χιλιόμετρα το δευτερόλεπτο.'],
['επιστήμη','Το ανθρώπινο σώμα αποτελείται κατά περίπου 60% από νερό.'],
['επιστήμη','Η καρδιά σου χτυπάει περίπου 100.000 φορές τη μέρα.'],
['επιστήμη','Τα χταπόδια έχουν τρεις καρδιές και μπλε αίμα.'],
['επιστήμη','Το μέλι σχεδόν δεν χαλάει ποτέ — βρέθηκε βρώσιμο σε αρχαίους αιγυπτιακούς τάφους.'],
['επιστήμη','Υπάρχουν περισσότερα δέντρα στη Γη από αστέρια στον Γαλαξία μας.'],
['επιστήμη','Το διάστημα είναι τελείως σιωπηλό, γιατί δεν υπάρχει αέρας να μεταφέρει τον ήχο.'],
['επιστήμη','Μια μέρα στην Αφροδίτη κρατάει περισσότερο από έναν χρόνο της.'],
['επιστήμη','Τα μπανανόδεντρα είναι τεχνικά βότανα, όχι δέντρα.'],
['επιστήμη','Ο εγκέφαλός σου παράγει αρκετή ηλεκτρική ενέργεια για να ανάψει μια μικρή λάμπα.'],
['επιστήμη','Το ζεστό νερό μπορεί, σε κάποιες συνθήκες, να παγώσει γρηγορότερα από το κρύο.'],
['επιστήμη','Οι καρχαρίες υπήρχαν πριν από τα δέντρα.'],
['ελλάδα','Η Ελλάδα έχει πάνω από 6.000 νησιά και νησίδες, από τα οποία κατοικούνται περίπου 227.'],
['ελλάδα','Η ελληνική ακτογραμμή ξεπερνά τα 13.000 χιλιόμετρα.'],
['ελλάδα','Η λέξη «αλφάβητο» έρχεται από τα δύο πρώτα γράμματα: άλφα και βήτα.'],
['ελλάδα','Ο Παρθενώνας χτίστηκε σε μόλις 9 χρόνια, από το 447 ως το 438 π.Χ.'],
['ελλάδα','Η Σαντορίνη είναι το χείλος ενός ηφαιστειακού κρατήρα γεμάτου θάλασσα.'],
['ελλάδα','Στην Ελλάδα καλλιεργούνται ελιές εδώ και χιλιάδες χρόνια· μερικά ελαιόδεντρα είναι αιωνόβια.'],
['ελλάδα','Η Βουλιαγμένη πήρε το όνομά της από τη «βουλιαγμένη» αρχαία πόλη στον κόλπο της.'],
['ελλάδα','Το πιο βαθύ σημείο του Αιγαίου ξεπερνά τα 2.600 μέτρα.'],
['ιστορία','Η πρώτη δημοκρατία γεννήθηκε στην Αθήνα γύρω στο 508 π.Χ.'],
['ιστορία','Ο Μέγας Αλέξανδρος δεν έχασε ποτέ μάχη σε όλη του την εκστρατεία.'],
['ιστορία','Η Βιβλιοθήκη της Αλεξάνδρειας ήταν η μεγαλύτερη του αρχαίου κόσμου.'],
['ιστορία','Οι αρχαίοι Έλληνες εφηύραν τον μηχανισμό των Αντικυθήρων, έναν αναλογικό υπολογιστή.'],
['ιστορία','Η Ολυμπία φιλοξένησε τους Ολυμπιακούς Αγώνες για σχεδόν 12 αιώνες.'],
['ιστορία','Ο Ιπποκράτης θεωρείται ο πατέρας της ιατρικής, από την Κω.'],
['ιστορία','Η πρώτη γυναίκα που κέρδισε Νόμπελ ήταν η Μαρία Κιουρί, και μάλιστα δύο φορές.'],
['ιστορία','Το πρώτο μήνυμα που στάλθηκε ποτέ στο ίντερνετ ήταν η λέξη «LO» — το σύστημα έπεσε πριν το «LOGIN».'],
['θάλασσα','Ο ωκεανός καλύπτει πάνω από το 70% της επιφάνειας της Γης.'],
['θάλασσα','Η Μεσόγειος είναι σχεδόν κλειστή θάλασσα· το νερό της ανανεώνεται πολύ αργά.'],
['θάλασσα','Τα δελφίνια κοιμούνται με το μισό τους εγκέφαλο ξύπνιο.'],
['θάλασσα','Η μεγαλύτερη ζωντανή κατασκευή στη Γη είναι ο Μεγάλος Κοραλλιογενής Ύφαλος.'],
['θάλασσα','Το αλάτι στους ωκεανούς θα έφτανε να καλύψει όλες τις στεριές με στρώμα δεκάδων μέτρων.'],
['ζώα','Οι μέλισσες επικοινωνούν με χορό για να δείξουν πού είναι τα λουλούδια.'],
['ζώα','Ένα σαλιγκάρι μπορεί να κοιμηθεί έως και τρία χρόνια.'],
['ζώα','Οι πιγκουίνοι προτείνουν γάμο προσφέροντας ένα βότσαλο.'],
['ζώα','Η γλώσσα της καμηλοπάρδαλης μπορεί να φτάσει τα 50 εκατοστά.'],
['ζώα','Οι γάτες περνούν περίπου το 70% της ζωής τους κοιμισμένες.'],
['σώμα','Τα δακτυλικά σου αποτυπώματα είναι μοναδικά — ούτε τα δίδυμα δεν τα μοιράζονται.'],
['σώμα','Γελάς περίπου 15 φορές τη μέρα κατά μέσο όρο.'],
['σώμα','Η μύτη σου μπορεί να ξεχωρίσει πάνω από ένα τρισεκατομμύριο μυρωδιές.'],
['σώμα','Τα οστά σου είναι, αναλογικά, ισχυρότερα από το σκυρόδεμα.'],
['διάστημα','Το φως του Ήλιου χρειάζεται περίπου 8 λεπτά για να φτάσει στη Γη.'],
['διάστημα','Υπάρχουν περισσότερα αστέρια στο σύμπαν από κόκκους άμμου σε όλες τις παραλίες.'],
['διάστημα','Η Σελήνη απομακρύνεται από τη Γη περίπου 4 εκατοστά τον χρόνο.'],
['διάστημα','Στον Διεθνή Διαστημικό Σταθμό οι αστροναύτες βλέπουν 16 ανατολές τη μέρα.'],
['μουσική','Το πιάνο έχει 88 πλήκτρα: 52 λευκά και 36 μαύρα.'],
['μουσική','Ο Μπετόβεν συνέθεσε μερικά από τα μεγαλύτερα έργα του ενώ ήταν σχεδόν κουφός.'],
['τεχνολογία','Το πρώτο κινητό τηλέφωνο ζύγιζε πάνω από ένα κιλό.'],
['τεχνολογία','Κάθε μέρα στέλνονται πάνω από 300 δισεκατομμύρια email παγκοσμίως.'],
['φαγητό','Η σοκολάτα ήταν κάποτε τόσο πολύτιμη που οι Αζτέκοι τη χρησιμοποιούσαν ως νόμισμα.'],
['φαγητό','Τα καρότα ήταν αρχικά μωβ, όχι πορτοκαλί.']
];
const BOOK_QUOTES = [
['Ό,τι δεν με σκοτώνει, με κάνει πιο δυνατό.','Φρίντριχ Νίτσε','Λυκόφως των ειδώλων'],
['Γίνε η αλλαγή που θέλεις να δεις στον κόσμο.','Μαχάτμα Γκάντι',''],
['Η ζωή είναι αυτό που συμβαίνει ενώ κάνεις άλλα σχέδια.','Τζον Λένον',''],
['Δεν βλέπουμε τα πράγματα όπως είναι, τα βλέπουμε όπως είμαστε.','Αναΐς Νιν',''],
['Η φαντασία είναι πιο σημαντική από τη γνώση.','Άλμπερτ Αϊνστάιν',''],
['Κανείς δεν μπορεί να μπει δύο φορές στο ίδιο ποτάμι.','Ηράκλειτος',''],
['Γνώθι σαυτόν.','Δελφικό παράγγελμα',''],
['Μέτρον άριστον.','Κλεόβουλος',''],
['Η αρχή είναι το ήμισυ του παντός.','Πυθαγόρας',''],
['Ο άνθρωπος είναι ζώον πολιτικόν.','Αριστοτέλης','Πολιτικά'],
['Η ευτυχία εξαρτάται από εμάς τους ίδιους.','Αριστοτέλης','Ηθικά Νικομάχεια'],
['Ξέρω ότι δεν ξέρω τίποτα.','Σωκράτης',''],
['Η ανεξέταστη ζωή δεν αξίζει να τη ζει κανείς.','Σωκράτης','Απολογία'],
['Όλα ρει.','Ηράκλειτος',''],
['Ο χρόνος είναι ο καλύτερος συγγραφέας· πάντα βρίσκει το τέλειο τέλος.','Τσάρλι Τσάπλιν',''],
['Να είσαι ο εαυτός σου· όλοι οι άλλοι είναι πιασμένοι.','Όσκαρ Ουάιλντ',''],
['Ζούμε όλοι στον υπόνομο, αλλά μερικοί κοιτάμε τ’ αστέρια.','Όσκαρ Ουάιλντ','Η βεντάλια της Λαίδης Γουίντερμιρ'],
['Η μόνη αληθινή σοφία είναι να ξέρεις ότι δεν ξέρεις τίποτα.','Σωκράτης',''],
['Όποιος έχει ένα «γιατί» να ζει, αντέχει σχεδόν κάθε «πώς».','Φρίντριχ Νίτσε',''],
['Χωρίς μουσική, η ζωή θα ήταν λάθος.','Φρίντριχ Νίτσε','Λυκόφως των ειδώλων'],
['Ο άνθρωπος είναι καταδικασμένος να είναι ελεύθερος.','Ζαν-Πολ Σαρτρ',''],
['Η ελευθερία είναι η αναγνώριση της αναγκαιότητας.','Μπαρούχ Σπινόζα',''],
['Σκέφτομαι, άρα υπάρχω.','Ρενέ Ντεκάρτ','Λόγος περί της μεθόδου'],
['Η ζωή δεν εξετάζεται από το μήκος της, αλλά από το βάθος της.','Ραλφ Γουόλντο Έμερσον',''],
['Κάνε ό,τι μπορείς, με ό,τι έχεις, εκεί που είσαι.','Θίοντορ Ρούζβελτ',''],
['Η επιτυχία δεν είναι τελική, η αποτυχία δεν είναι μοιραία· μετράει το κουράγιο να συνεχίζεις.','Ουίνστον Τσόρτσιλ',''],
['Αν περνάς μέσα από την κόλαση, συνέχισε να περπατάς.','Ουίνστον Τσόρτσιλ',''],
['Το μέλλον ανήκει σε όσους πιστεύουν στην ομορφιά των ονείρων τους.','Έλενορ Ρούζβελτ',''],
['Η καλύτερη εκδίκηση είναι να μην μοιάσεις στον εχθρό σου.','Μάρκος Αυρήλιος','Τα εις εαυτόν'],
['Έχεις εξουσία πάνω στο μυαλό σου, όχι στα γεγονότα.','Μάρκος Αυρήλιος','Τα εις εαυτόν'],
['Η ζωή μας είναι ό,τι την κάνουν οι σκέψεις μας.','Μάρκος Αυρήλιος','Τα εις εαυτόν'],
['Δεν είναι τα πράγματα που μας ταράζουν, αλλά οι απόψεις μας για αυτά.','Επίκτητος','Εγχειρίδιον'],
['Πρώτα πες στον εαυτό σου τι θέλεις να γίνεις, και μετά κάνε ό,τι πρέπει.','Επίκτητος',''],
['Η τύχη ευνοεί τους τολμηρούς.','Βιργίλιος','Αινειάδα'],
['Όλα τα μεγάλα πράγματα ξεκινούν μικρά.','Κικέρων',''],
['Η συνήθεια είναι δεύτερη φύση.','Κικέρων',''],
['Μάθε σαν να πρόκειται να ζήσεις για πάντα· ζήσε σαν να πεθαίνεις αύριο.','Μαχάτμα Γκάντι',''],
['Η απλότητα είναι η απόλυτη εκλέπτυνση.','Λεονάρντο ντα Βίντσι',''],
['Η μάθηση δεν κουράζει ποτέ το μυαλό.','Λεονάρντο ντα Βίντσι',''],
['Όποιος δεν διαβάζει, ζει μόνο μία ζωή.','Ουμπέρτο Έκο',''],
['Ένα βιβλίο είναι ένας κήπος που κουβαλάς στην τσέπη σου.','Αραβική παροιμία',''],
['Η θάλασσα, αφού μαγέψει, κρατάει για πάντα στην παγίδα του θαυμασμού της.','Ζακ Κουστό',''],
['Η περιέργεια είναι η μηχανή της επιτυχίας.','Κεν Ρόμπινσον','']
];
const IG_TIPS = [
'Tag και το μαγαζί και τα άτομα μαζί — έτσι το story βγαίνει έξω από τον κύκλο σου.',
'Βάλε location sticker: σε βρίσκουν όσοι ψάχνουν το μέρος.',
'Poll ή ερώτηση στο story = taps = το Instagram το δείχνει ψηλότερα.',
'Κείμενο-hook στα πρώτα 2 δευτερόλεπτα, π.χ. «Παραμονή 🎄».',
'Σειρά 2-3 story αντί για ένα: όποιος δει το πρώτο, βλέπει και τα επόμενα.',
'Ανέβασε όταν το κοινό σου είναι ξύπνιο: βράδυ 20:00–23:00 δουλεύει καλά για σένα.',
'Απάντα στα σχόλια την πρώτη ώρα — ανεβάζει την απήχηση.',
'Ένα post την εβδομάδα από προπόνηση/αγώνα γεμίζει το προφίλ σου.',
'Κράτα το προφίλ public αν θες να μεγαλώσεις — αλλιώς τα reshares δεν σε βγάζουν έξω.',
'Φωτογραφία με πρόσωπο παίρνει συνήθως περισσότερα likes από τοπίο μόνο.',
'Χρησιμοποίησε 3-5 σχετικά hashtags, όχι 30.',
'Καρφίτσωσε τα καλύτερά σου story σε Highlights: Πόλο, Αγώνες, Ταξίδια.'
];

const QUIZ = [
['Πόσες περίοδοι έχει ένας αγώνας πόλο;',['2','4','3'],1,'4 περίοδοι των 8 λεπτών καθαρού χρόνου.'],
['Ποια χρονιά ιδρύθηκε ο Παναθηναϊκός;',['1908','1925','1896'],0,'Το 1908, ως Ποδοσφαιρικός Όμιλος Αθηνών.'],
['Πού έγινε η ναυμαχία της Σαλαμίνας;',['480 π.Χ.','490 π.Χ.','431 π.Χ.'],0,'Το 480 π.Χ., με τον Θεμιστοκλή.'],
['Πόσα λεπτά κρατάει ένας αγώνας μπάσκετ EuroLeague;',['48','40','36'],1,'4 δεκάλεπτα = 40 λεπτά.'],
['Ποιο είναι το μεγαλύτερο νησί της Ελλάδας;',['Εύβοια','Λέσβος','Κρήτη'],2,'Η Κρήτη, με έκταση πάνω από 8.000 τ.χλμ.'],
['Πόσες καρδιές έχει το χταπόδι;',['1','2','3'],2,'Τρεις καρδιές και μπλε αίμα!'],
['Ποιος έγραψε την «Οδύσσεια»;',['Ησίοδος','Όμηρος','Σοφοκλής'],1,'Ο Όμηρος.'],
['Σε ποια πόλη έγιναν οι πρώτοι σύγχρονοι Ολυμπιακοί Αγώνες;',['Παρίσι','Λονδίνο','Αθήνα'],2,'Στην Αθήνα, το 1896.'],
['Πόσοι παίκτες παίζουν ταυτόχρονα σε μια ομάδα πόλο;',['6','7','8'],1,'6 παίκτες + τερματοφύλακας = 7.'],
['Ποιο αέριο αναπνέουμε για να ζούμε;',['Άζωτο','Οξυγόνο','Διοξείδιο'],1,'Το οξυγόνο — περίπου 21% του αέρα.'],
['Ποια ομάδα κέρδισε το Euro 2004;',['Πορτογαλία','Τσεχία','Ελλάδα'],2,'Η Ελλάδα, με γκολ του Χαριστέα στον τελικό.'],
['Πόσα χιλιόμετρα είναι περίπου ο μαραθώνιος;',['32','42','52'],1,'42,195 χιλιόμετρα.'],
['Ποιος ζωγράφισε τη «Μόνα Λίζα»;',['Ραφαήλ','Μικελάντζελο','Ντα Βίντσι'],2,'Ο Λεονάρντο ντα Βίντσι.'],
['Ποιο είναι το χημικό σύμβολο του νερού;',['CO2','H2O','O2'],1,'H2O: δύο υδρογόνα, ένα οξυγόνο.'],
['Πόσες φορές έχει κατακτήσει ο Παναθηναϊκός την EuroLeague;',['5','7','3'],1,'7 φορές — τελευταία το 2024.'],
['Ποια θάλασσα βρέχει τη νότια Αττική;',['Αιγαίο','Ιόνιο','Κρητικό'],0,'Το Αιγαίο, στον Σαρωνικό κόλπο.'],
['Ποιος πλανήτης είναι ο πιο κοντινός στον Ήλιο;',['Αφροδίτη','Ερμής','Άρης'],1,'Ο Ερμής.'],
['Πόσα δευτερόλεπτα έχει η επίθεση στο μπάσκετ;',['24','30','35'],0,'24 δευτερόλεπτα.']
];
const POLLS = [
['poll-sea','🌊 Μπάνιο στη θάλασσα τον Δεκέμβριο;',['Μέσα χωρίς δεύτερη σκέψη','Μόνο για πόλο','Ούτε με σφαίρες']],
['poll-breakfast','☕ Πρωινό πριν την προπόνηση;',['Καφές και φύγαμε','Γερό πρωινό','Τίποτα, νηστικός']],
['poll-movie','🎬 Βραδιά ταινίας: τι διαλέγεις;',['Δράση','Κωμωδία','Θρίλερ']],
['poll-trip','✈️ Επόμενο ταξίδι ονείρου;',['Κωνσταντινούπολη','Βουκουρέστι','Κάπου ζεστά']],
['poll-song','🎵 Στο γυμναστήριο ακούς;',['Ελληνικά','Ξένα hits','Ό,τι παίζει']],
['poll-study','📚 Διάβασμα: πότε αποδίδεις;',['Πρωί','Απόγευμα','Τελευταία στιγμή 😅']]
];
function visibleVideos() {
  const v = [];
  if (myTeam()) v.push(['▶️ Highlights ' + myTeam(), 'Τα καλύτερα στιγμιότυπα της ομάδας σου, φρέσκα στο YouTube', myTeam() + ' highlights']);
  if ((feedState().interests || []).includes('πόλο')) v.push(['▶️ Πόλο', 'Αγώνες και στιγμές πόλο', 'πόλο αγώνας highlights']);
  v.push(['▶️ EuroLeague highlights','Όλες οι φάσεις της εβδομάδας','EuroLeague highlights'],
         ['▶️ Αθλητικά highlights','Τα καλύτερα στιγμιότυπα της εβδομάδας','αθλητικά highlights'],
         ['▶️ Καλύτερα γκολ πόλο','Γκολ που δεν πιστεύεις','water polo best goals']);
  return v;
}
function visibleFunFacts() {
  return FUN_FACTS.filter((x) => myTeam() === 'Παναθηναϊκός' || !/Παναθηναϊκ|τριφύλλι/.test(x[1]));
}
function visibleQuiz() {
  return QUIZ.filter((q) => myTeam() === 'Παναθηναϊκός' || !/Παναθηναϊκ/.test(q[0] + ' ' + q[3]));
}
/* News categories for the feed + Ειδήσεις. Direct RSS feeds (verified
   live 2026-12-26) carry real summaries + photos; Google News search is
   the fallback (titles only) and the source for niche topics. */
const NEWS_CATS = [
  { topic:'Πολιτική', cat:'πολιτική', icon:'🏛️', label:'ΠΟΛΙΤΙΚΗ', base:56, take:3, reason:'Τα πολιτικά νέα της Ελλάδας' },
  { topic:'Κόσμος', cat:'κόσμος', icon:'🌍', label:'ΚΟΣΜΟΣ', base:56, take:3, reason:'Τι γίνεται στον κόσμο' },
  { topic:'Οικονομία', cat:'οικονομία', icon:'💶', label:'ΟΙΚΟΝΟΜΙΑ', base:52, take:2, reason:'Οικονομία και αγορές' },
  { topic:'Τεχνολογία', cat:'τεχνολογία', icon:'💻', label:'ΤΕΧΝΟΛΟΓΙΑ', base:52, take:2, reason:'Τεχνολογία και επιστήμη' },
  { topic:'Αθλητικά', cat:'αθλητικά', icon:'🏆', label:'ΑΘΛΗΤΙΚΑ', base:54, take:3, reason:'Αθλητικά νέα γενικά' },
  { topic:'Πόλο', cat:'πόλο', icon:'🤽', label:'ΠΟΛΟ', base:58, take:2, reason:'Επειδή σε ενδιαφέρει το πόλο' },
  { topic:'Ελλάδα', cat:'ειδήσεις', icon:'🇬🇷', label:'ΕΛΛΑΔΑ', base:50, take:2, reason:'Τα νέα της ημέρας στην Ελλάδα' }
];
const NEWS_FEED_SOURCES = {
  'Πολιτική': [['https://www.naftemporiki.gr/politics/feed/','Η Ναυτεμπορική']],
  'Κόσμος': [['https://www.protothema.gr/world/rss/','Πρώτο Θέμα'],
             ['https://gr.euronews.com/rss?format=mrss&level=theme&name=europe','Euronews']],
  'Οικονομία': [['https://www.naftemporiki.gr/finance/feed/','Η Ναυτεμπορική'],
                ['https://www.protothema.gr/economy/rss/','Πρώτο Θέμα']],
  'Τεχνολογία': [['https://www.protothema.gr/technology/rss/','Πρώτο Θέμα']],
  'Αθλητικά': [['https://www.gazzetta.gr/rss','Gazzetta'],
               ['https://www.in.gr/sports/feed/','in.gr']],
  'Ελλάδα': [['https://www.protothema.gr/rss/','Πρώτο Θέμα'],
             ['https://www.in.gr/feed/','in.gr']]
};
const FEED_FILTERS = [
  ['all','Όλα'],['πολιτική','🏛️ Πολιτική'],
  ['κόσμος','🌍 Κόσμος'],['οικονομία','💶 Οικονομία'],['τεχνολογία','💻 Τεχνολογία'],
  ['αθλητικά','🏆 Αθλητικά'],['fun facts','💡 Fun facts'],['βιβλία','📚 Φράσεις'],
  ['κουίζ','❓ Κουίζ'],['βίντεο','▶️ Βίντεο']
];
let feedFilter = 'all';
const myTeam = () => (S.settings && S.settings.team) || '';
const matchNotifOn = () => !!(S.settings.notif && S.settings.notif.matches && String(myTeam()).trim());
function syncNotifPrefsToSW() { try { if ('caches' in window) caches.open('tpo-prefs').then((c) =>
  c.put('/notif-prefs', new Response(JSON.stringify(S.settings.notif || {}), { headers: { 'Content-Type': 'application/json' } }))).catch(() => {}); } catch (e) {} }
/* v51: neutral app — each member picks their own team (or none/other).
   Verified TheSportsDB IDs 2026-12-27: football/basketball per team. */
const TEAM_INFO = {
  'Παναθηναϊκός': { fc: '133746', bc: '135636', en: 'Panathinaikos', icon: '☘️' },
  'Ολυμπιακός': { fc: '133754', bc: '135635', en: 'Olympiacos', icon: '🔴' },
  'ΑΕΚ': { fc: '133753', bc: '135626', en: 'AEK', icon: '🟡' },
  'ΠΑΟΚ': { fc: '133749', bc: '135637', en: 'PAOK', icon: '⚫' },
  'Άρης': { fc: '133742', bc: '135628', en: 'Aris', icon: '⭐' }
};
const TEAM_CHOICES = ['Καμία ομάδα', 'Παναθηναϊκός', 'Ολυμπιακός', 'ΑΕΚ', 'ΠΑΟΚ', 'Άρης'];
const teamInfo = () => TEAM_INFO[myTeam()] ||
  (myTeam() && S.settings.teamIds ? { fc: S.settings.teamIds.fc || '', bc: S.settings.teamIds.bc || '',
    en: S.settings.teamIds.en || myTeam(), icon: '⚽' } : null);
let teamSearchResults = [];
let teamSearchMsg = '';
const teamIcon = () => (teamInfo() && teamInfo().icon) || '⚽';
const teamCat = () => myTeam().toLowerCase();
function isMyTeamName(name) {
  const t = myTeam(); if (!t || !name) return false;
  const en = teamInfo() ? teamInfo().en : t;
  return new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(name) ||
    String(name).toLowerCase().includes(t.toLowerCase());
}
const isMyTeamEvent = (e) => !!e && (isMyTeamName(e.strHomeTeam) || isMyTeamName(e.strAwayTeam));
function catAllowed(c) {
  if (c.cat === 'πόλο') return (feedState().interests || []).includes('πόλο');
  return true;
}
const CUSTOM_SUGGESTIONS = ['Μόδα','Ομορφιά','Μαγειρική','Ταξίδια','Αυτοκίνητα','Μουσική','Σινεμά','Υγεία'];
const customInterestCats = () => {
  try { return (feedState().customInterests || []).filter(Boolean).map((term) => ({
    topic: term, cat: 'custom:' + term.toLowerCase(), icon: '✨',
    label: term.toUpperCase(), base: 60, take: 3,
    reason: 'Επειδή σε ενδιαφέρει: ' + term })); } catch (e) { return []; }
};
const activeNewsCats = () => (myTeam() ? [{ topic: myTeam(), cat: teamCat(), icon: teamIcon(), label: myTeam().toUpperCase(), base: 62, take: 4, reason: 'Επειδή ακολουθείς: ' + myTeam() }] : []).concat(NEWS_CATS.filter(catAllowed), customInterestCats());
function timeAgo(pub) {
  const t = Date.parse(pub || ''); if (!t) return '';
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (m < 2) return 'μόλις τώρα';
  if (m < 60) return 'πριν ' + m + ' λεπτά';
  const h = Math.round(m / 60);
  if (h < 24) return 'πριν ' + h + (h === 1 ? ' ώρα' : ' ώρες');
  const d = Math.round(h / 24);
  return 'πριν ' + d + (d === 1 ? ' μέρα' : ' μέρες');
}
function newsCard(n, c, i) {
  const meta = [n.source, timeAgo(n.pubDate)].filter(Boolean).join(' · ');
  return { id: 'news-' + c.cat + '-' + (n.link || i), cat: c.cat, icon: c.icon, label: c.label,
    title: n.title, desc: n.desc || '', img: n.img || '', sub: meta, link: n.link,
    base: c.base - i * 3, reason: c.reason, kind: 'news' };
}

let feedShuffle = 0;
/* v16: personal feed per family member. Preferences live on each device,
   keyed by profile name, so George's feed is not mum's feed: each person
   picks interests once and the algorithm learns from their own ❤️/✕. */
const INTERESTS = [
  ['πολιτική','🏛️ Πολιτική'],['κόσμος','🌍 Κόσμος'],
  ['οικονομία','💶 Οικονομία'],['τεχνολογία','💻 Τεχνολογία'],['αθλητικά','🏆 Αθλητικά'],
  ['πόλο','🤽 Πόλο'],['fun facts','💡 Fun facts'],['βιβλία','📚 Φράσεις'],
  ['κουίζ','❓ Κουίζ'],['βίντεο','▶️ Βίντεο']
];
const feedProfileName = () => (S.family && S.family.name) || 'Εγώ';
const myName = () => (S.family && S.family.name) || '';
const igHandle = () => String((S.settings && S.settings.igHandle) || '').replace(/^@/, '').trim();
function freshFeed() {
  return { liked: {}, catScore: {}, hidden: [], quiz: { score: 0, answered: {} }, polls: {},
    interests: [], interestsSet: false, interestSeed: {}, customInterests: [] };
}
function feedState() {
  if (!S.feedProfiles || typeof S.feedProfiles !== 'object') S.feedProfiles = {};
  const key = feedProfileName();
  if (S.feedProfileKey !== key) {
    if (S.feedProfileKey && S.feed) S.feedProfiles[S.feedProfileKey] = S.feed;
    if (S.feedProfiles[key]) S.feed = S.feedProfiles[key];
    else if (!S.feedProfileKey && S.feed && (Object.keys(S.feed.liked || {}).length ||
        Object.keys(S.feed.catScore || {}).length || S.feed.interestsSet)) {
      // migrate the existing (George's) feed to his profile, untouched
      S.feedProfiles[key] = S.feed;
    } else {
      S.feed = freshFeed(); S.feedProfiles[key] = S.feed;
    }
    S.feedProfileKey = key;
  }
  if (!S.feed || typeof S.feed !== 'object') S.feed = freshFeed();
  if (!S.feed.quiz || typeof S.feed.quiz !== 'object') S.feed.quiz = { score: 0, answered: {} };
  if (!S.feed.quiz.answered) S.feed.quiz.answered = {};
  if (!S.feed.polls || typeof S.feed.polls !== 'object') S.feed.polls = {};
  if (!Array.isArray(S.feed.interests)) S.feed.interests = [];
  if (!S.feed.interestSeed || typeof S.feed.interestSeed !== 'object') S.feed.interestSeed = {};
  if (!Array.isArray(S.feed.customInterests)) S.feed.customInterests = [];
  S.feedProfiles[key] = S.feed;
  return S.feed;
}
function applyInterests(selected) {
  const f = feedState();
  Object.entries(f.interestSeed).forEach(([cat, v]) => {
    f.catScore[cat] = (Number(f.catScore[cat]) || 0) - v;
  });
  f.interestSeed = {};
  INTERESTS.forEach(([cat]) => {
    const seed = selected.includes(cat) ? 4 : -1;
    f.interestSeed[cat] = seed;
    f.catScore[cat] = (Number(f.catScore[cat]) || 0) + seed;
  });
  (f.customInterests || []).forEach((term) => {
    const cat = 'custom:' + term.toLowerCase();
    f.interestSeed[cat] = 6;
    f.catScore[cat] = (Number(f.catScore[cat]) || 0) + 6;
  });
  f.interests = selected.slice();
  f.interestsSet = true;
  save();
}
/* v39: modal scroll lock (iOS-safe) — background must not scroll under a sheet */
let modalLockCount = 0, modalLockY = 0;
function lockBodyScroll() {
  if (modalLockCount++ > 0) return;
  modalLockY = window.scrollY || document.documentElement.scrollTop || 0;
  document.documentElement.classList.add('modal-open');
  document.body.classList.add('modal-open');
  document.body.style.top = (-modalLockY) + 'px';
}
function unlockBodyScroll() {
  if (modalLockCount > 0) modalLockCount--;
  if (modalLockCount > 0) return;
  document.documentElement.classList.remove('modal-open');
  document.body.classList.remove('modal-open');
  document.body.style.top = '';
  window.scrollTo(0, modalLockY);
}
function showInterestPicker() {
  const f = feedState();
  const selected = new Set(f.interestsSet ? f.interests : []);
  const custom = new Set(f.customInterests || []);
  let box = document.getElementById('interestBox');
  if (box) box.remove();
  box = document.createElement('div');
  box.id = 'interestBox'; box.className = 'welcome-box interest-box';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  document.body.appendChild(box);
  lockBodyScroll();
  const closeBox = () => { box.remove(); unlockBodyScroll(); };
  const draw = () => {
    const prevCard = box.querySelector('.interest-card');
    const prevScroll = prevCard ? prevCard.scrollTop : 0;
    box.innerHTML = '<div class="welcome-card interest-card">' +
      (f.interestsSet ? '<button class="interest-close" id="interestClose" aria-label="Κλείσιμο">✕</button>' : '') +
      '<div class="welcome-emoji">✨</div>' +
      '<h2>Τι σε ενδιαφέρει, ' + esc(feedProfileName()) + ';</h2>' +
      '<p>Διάλεξε όσα θες — το feed σου θα φτιαχτεί στα μέτρα σου, διαφορετικό από των άλλων. ' +
      'Μετά μαθαίνει και από τα ❤️/✕ σου.</p>' +
      '<div class="chips interest-chips">' + INTERESTS.map(([cat, label]) =>
        '<button class="chip' + (selected.has(cat) ? ' on' : '') + '" data-interest="' + esc(cat) + '">' +
        esc(label) + '</button>').join('') + '</div>' +
      '<h3 style="margin:14px 0 6px">✍️ Δικά σου ενδιαφέροντα</h3>' +
      '<p class="muted small">Γράψε ό,τι θες — π.χ. μόδα — και θα σου φέρνω ζωντανές ειδήσεις γι’ αυτό.</p>' +
      '<div class="chips interest-chips">' + CUSTOM_SUGGESTIONS.map((t) =>
        '<button class="chip' + (custom.has(t) ? ' on' : '') + '" data-custom="' + esc(t) + '">' + esc(t) + '</button>').join('') +
      Array.from(custom).filter((t) => !CUSTOM_SUGGESTIONS.includes(t)).map((t) =>
        '<button class="chip on" data-custom="' + esc(t) + '">' + esc(t) + ' ✕</button>').join('') + '</div>' +
      '<div class="row" style="gap:8px"><input id="customInterestInput" class="grow" placeholder="π.χ. μόδα, αυτοκίνητα, μαγειρική…">' +
      '<button class="btn primary" id="customInterestAdd">➕ Πρόσθεσε</button></div>' +
      '<div class="interest-actions"><button class="btn primary big" id="interestSave">✨ Φτιάξε το feed μου</button>' +
      (f.interestsSet ? '<button class="fab-cancel" id="interestCancel">Άκυρο</button>' : '') + '</div>' +
      '<p class="brand-footer">Τα Πάντα Όλα · ' + BRAND + '</p></div>';
    const cardEl = box.querySelector('.interest-card');
    if (cardEl && prevScroll) cardEl.scrollTop = prevScroll;
    const closeBtn = document.getElementById('interestClose');
    if (closeBtn) closeBtn.onclick = closeBox;
    box.querySelectorAll('[data-interest]').forEach((b) => b.onclick = () => {
      const cat = b.dataset.interest;
      if (selected.has(cat)) selected.delete(cat); else selected.add(cat);
      draw();
    });
    box.querySelectorAll('[data-custom]').forEach((b) => b.onclick = () => {
      const t = b.dataset.custom;
      if (custom.has(t)) custom.delete(t); else custom.add(t);
      draw();
    });
    const addCustom = () => {
      const inp = document.getElementById('customInterestInput');
      const t = (inp.value || '').trim();
      if (t.length < 2) { toast('Γράψε ένα ενδιαφέρον, π.χ. μόδα'); return; }
      custom.add(t.charAt(0).toUpperCase() + t.slice(1)); draw();
    };
    document.getElementById('customInterestAdd').onclick = addCustom;
    document.getElementById('customInterestInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addCustom(); });
    document.getElementById('interestSave').onclick = () => {
      f.customInterests = Array.from(custom);
      applyInterests(Array.from(selected));
      f.customInterests.forEach((t) => fetchNews(t, true));
      closeBox();
      toast('✨ Το feed σου είναι προσωπικό, ' + feedProfileName() + '!');
      if (route === 'feed') render();
    };
    const cancel = document.getElementById('interestCancel');
    if (cancel) cancel.onclick = closeBox;
  };
  draw();
}
const feedCardById = {};
function rememberCards(cards) { cards.forEach((c) => { feedCardById[c.id] = c; }); return cards; }
function feedPick(arr, n, seed) {
  const out = []; const len = arr.length;
  if (!len) return out;
  let i = ((seed % len) + len) % len;
  while (out.length < Math.min(n, len)) { out.push(arr[i]); i = (i + 1) % len; }
  return out;
}
function buildFeed() {
  const f = feedState(); const cards = [];
  const add = (c) => { if (!f.hidden.includes(c.id)) cards.push(c); };
  const nameSeed = feedProfileName().split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const daySeed = dayOfYear(new Date()) + feedShuffle * 7 + nameSeed;
  const only = feedFilter;
  const want = (cat) => only === 'all' || only === cat;
  // News: every category, rich cards (summary/photo/source/time).
  // Loved categories get more slots, disliked fewer — per person.
  activeNewsCats().forEach((c) => {
    if (!want(c.cat)) return;
    const pref = Number(f.catScore[c.cat]) || 0;
    const take = only === 'all' ? Math.max(1, c.take + (pref >= 3 ? 2 : pref <= -2 ? -1 : 0)) : 12;
    (S.cache.news[c.topic] || []).slice(0, take).forEach((n, i) => add(newsCard(n, c, i)));
  });
  // Fun facts + book quotes + IG tips (rotating, shuffle-able)
  if (want('fun facts')) feedPick(visibleFunFacts(), only === 'all' ? 5 : 14, daySeed * 3).forEach((x) => add({
    id: 'fact-' + x[1].slice(0, 24), cat: 'fun facts', icon: '💡', label: 'FUN FACT · ' + x[0].toUpperCase(),
    title: x[1], base: 44, reason: 'Για να μαθαίνεις κάτι νέο κάθε μέρα', kind: 'fact'
  }));
  if (want('βιβλία')) feedPick(BOOK_QUOTES, only === 'all' ? 3 : 12, daySeed * 5).forEach((x) => add({
    id: 'quote-' + BOOK_QUOTES.indexOf(x), cat: 'βιβλία', icon: '📚', label: 'ΦΡΑΣΗ ΑΠΟ ΒΙΒΛΙΟ',
    title: '«' + x[0] + '»', sub: x[1] + (x[2] ? ' · ' + x[2] : ''), base: 45, reason: 'Επειδή σου αρέσουν οι φράσεις', kind: 'quote'
  }));
  if (only === 'all') feedPick(IG_TIPS, 1, daySeed).forEach((x) => add({
    id: 'igtip-' + IG_TIPS.indexOf(x), cat: 'instagram', icon: '📸', label: 'INSTAGRAM TIP',
    title: x, nav: 'instagram', base: 40, reason: 'Για να μεγαλώσεις το Instagram σου'
  }));
  // Quiz + polls + videos
  if (want('κουίζ')) feedPick(visibleQuiz(), only === 'all' ? 2 : 8, daySeed * 11).forEach((q) => add({
    id: 'quiz-' + q[0].slice(0, 24), cat: 'κουίζ', icon: '❓', label: 'ΚΟΥΙΖ · ΣΚΟΡ ' + (f.quiz.score || 0),
    title: q[0], quiz: q, base: 48, reason: 'Για να τεστάρεις τις γνώσεις σου', kind: 'quiz'
  }));
  if (only === 'all') {
    const nm0 = nextMatch();
    if (nm0 && myTeam()) add({ id: 'poll-match-' + (nm0.idEvent || nm0.dateEvent), cat: 'δημοσκόπηση', icon: '🗳️',
      label: 'ΔΗΜΟΣΚΟΠΗΣΗ · ΕΠΟΜΕΝΟΣ ΑΓΩΝΑΣ',
      title: nm0.strHomeTeam + ' – ' + nm0.strAwayTeam + ': τι προβλέπεις;',
      poll: [teamIcon() + ' Νίκη ' + myTeam(), '🤝 Ισοπαλία', '😬 Ήττα'], base: 57,
      reason: 'Η πρόβλεψή σου για τον αγώνα', kind: 'poll' });
    feedPick(POLLS, 1, daySeed * 13).forEach((pl) => add({
      id: pl[0], cat: 'δημοσκόπηση', icon: '🗳️', label: 'ΔΗΜΟΣΚΟΠΗΣΗ',
      title: pl[1], poll: pl[2], base: 46, reason: 'Πες τη γνώμη σου', kind: 'poll' }));
  }
  if (want('βίντεο')) feedPick(visibleVideos(), only === 'all' ? 2 : visibleVideos().length, daySeed * 17).forEach((v) => add({
    id: 'video-' + v[0].slice(0,24), cat: 'βίντεο', icon: '▶️', label: 'ΒΙΝΤΕΟ',
    title: v[0], sub: v[1], link: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(v[2]),
    base: 47, reason: 'Highlights για να δεις τώρα', kind: 'video'
  }));
  if (only === 'all') {
    add({ id: 'phrase-' + todayStr(), cat: 'φράση', icon: '✨', label: 'ΦΡΑΣΗ ΤΗΣ ΗΜΕΡΑΣ',
      title: '«' + phraseOfDay() + '»', base: 50, reason: 'Η καθημερινή σου φράση', kind: 'quote' });
    const song = songOfDay();
    add({ id: 'song-' + todayStr(), cat: 'μουσική', icon: '🎵', label: 'ΤΡΑΓΟΥΔΙ ΤΗΣ ΗΜΕΡΑΣ',
      title: song[0], sub: song[1], link: 'https://open.spotify.com/search/' + encodeURIComponent(song[0] + ' ' + song[1]),
      base: 49, reason: 'Το τραγούδι που σου διάλεξα σήμερα' });
    if (S.cache.weather) add({ id: 'weather-' + todayStr(), cat: 'καιρός', icon: '🌊', label: (S.settings.place || 'ΚΑΙΡΟΣ').toUpperCase(),
      title: 'Καιρός και θάλασσα σήμερα', bodyHTML: weatherSummaryHTML(), nav: 'weather', base: 47,
      reason: 'Ο καιρός στην πόλη σου' });
    const nm = nextMatch();
    if (nm && myTeam()) add({ id: 'match-' + (nm.idEvent || nm.dateEvent), cat: teamCat(), icon: teamIcon(), label: 'ΕΠΟΜΕΝΟΣ ΑΓΩΝΑΣ',
      title: nm.strHomeTeam + ' – ' + nm.strAwayTeam,
      sub: (nm.strLeague || '') + ' · ' + fmtDateShort(nm.dateEvent) + (nm.strTime ? ' ' + String(nm.strTime).slice(0, 5) : '') + ' · ' + relDay(nm.dateEvent),
      nav: 'matches', base: 59, reason: 'Επειδή ακολουθείς: ' + myTeam() });
    const names = nameDaysOn(todayStr());
    const bsoon = S.birthdays.map((b) => ({ b, next: nextBirthday(b) }))
      .filter((x) => daysBetween(todayStr(), x.next) <= 7).sort((a, b) => a.next.localeCompare(b.next));
    if (names || bsoon.length) add({ id: 'people-' + todayStr(), cat: 'γενέθλια', icon: '🎂', label: 'ΓΙΟΡΤΕΣ & ΓΕΝΕΘΛΙΑ',
      title: [names ? 'Γιορτάζουν σήμερα: ' + names : '',
        bsoon.map((x) => '🎂 ' + x.b.name + ' ' + relDay(x.next)).join(' · ')].filter(Boolean).join('\n'),
      nav: 'people', base: 52, reason: 'Για να μην ξεχάσεις κανέναν' });
    const goal = S.goals.find((g) => !g.done && g.target > 0);
    if (goal) add({ id: 'goal-' + goal.id, cat: 'στόχοι', icon: '🎯', label: 'ΣΤΟΧΟΣ',
      title: goal.title, sub: goalFmt(goal, goal.current) + ' από ' + goalFmt(goal, goal.target) +
        ' (' + Math.min(100, Math.round(goal.current / goal.target * 100)) + '%)',
      nav: 'goals', base: 44, reason: 'Η πρόοδός σου' });
    const ig = igEntries();
    if (ig.length) { const last = ig[ig.length - 1];
      add({ id: 'ig-' + last.date, cat: 'instagram', icon: '📸', label: 'INSTAGRAM',
        title: numFmt(last.followers) + ' followers', sub: (igHandle() ? '@' + igHandle() + ' · ' : '') + fmtDateShort(last.date),
        nav: 'instagram', base: 43, reason: 'Το προφίλ σου' }); }
    const streak = S.habits.reduce((mx, h) => Math.max(mx, habitStreak(h.id)), 0);
    if (streak >= 2) add({ id: 'streak-' + todayStr(), cat: 'συνήθειες', icon: '🔥', label: 'ΣΕΡΙ',
      title: streak + ' μέρες σερί!', sub: 'Μην το σπάσεις σήμερα.', nav: 'habits', base: 45, reason: 'Η συνέπειά σου' });
    const cd = S.countdowns.filter((c) => c.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (cd) add({ id: 'cd-' + cd.id, cat: 'αντίστροφη μέτρηση', icon: '⏳', label: 'ΑΝΤΙΣΤΡΟΦΗ ΜΕΤΡΗΣΗ',
      title: cd.title, sub: relDay(cd.date) + ' · ' + fmtDateShort(cd.date), nav: 'countdowns', base: 46,
      reason: 'Αυτό που περιμένεις' });
  }
  // Algorithm: category preference + like boost + freshness, then mix
  cards.forEach((c) => {
    c.score = c.base + (Number(f.catScore[c.cat]) || 0) * 8 + (f.liked[c.id] ? 15 : 0);
    if ((Number(f.catScore[c.cat]) || 0) > 0) c.reason = 'Επειδή σου αρέσουν: ' + c.cat;
  });
  cards.sort((a, b) => b.score - a.score);
  if (only !== 'all') return rememberCards(cards);
  const mixed = []; const pool = cards.slice();
  while (pool.length) {
    let idx = pool.findIndex((c) => !mixed.length || mixed[mixed.length - 1].cat !== c.cat);
    if (idx < 0) idx = 0;
    mixed.push(pool.splice(idx, 1)[0]);
  }
  return rememberCards(mixed);
}
function feedCardHTML(c) {
  const f = feedState(); const liked = !!f.liked[c.id];
  let extra = '';
  if (c.kind === 'quiz' && c.quiz) {
    const answered = f.quiz.answered[c.id];
    extra = '<div class="quiz-opts">' + c.quiz[1].map((opt, i) => {
      let cls = 'quiz-opt';
      if (answered != null) cls += i === c.quiz[2] ? ' right' : (i === answered ? ' wrong' : ' dim');
      return '<button class="' + cls + '" data-act="feed-quiz" data-id="' + esc(c.id) +
        '" data-choice="' + i + '">' + esc(opt) + '</button>';
    }).join('') + '</div>' +
      (answered != null ? '<div class="quiz-why">' + (answered === c.quiz[2] ? '✅ Σωστά! ' : '❌ Όχι ακριβώς. ') +
        esc(c.quiz[3]) + ' · Σκορ: ' + (f.quiz.score || 0) + '</div>' : '');
  }
  if (c.kind === 'poll' && c.poll) {
    const voted = f.polls[c.id];
    extra = '<div class="quiz-opts">' + c.poll.map((opt, i) =>
      '<button class="quiz-opt' + (voted === i ? ' right' : voted != null ? ' dim' : '') +
      '" data-act="feed-poll" data-id="' + esc(c.id) + '" data-choice="' + i + '">' +
      (voted === i ? '✓ ' : '') + esc(opt) + '</button>').join('') + '</div>' +
      (voted != null ? '<div class="quiz-why">🗳️ Η ψήφος σου καταγράφηκε!</div>' : '');
  }
  const img = c.img ? '<img class="feed-img" src="' + esc(c.img) + '" alt="" loading="lazy" onerror="this.remove()">' : '';
  const art = c.kind === 'video' ? '<div class="feed-art video-art"><span class="play-btn">▶</span></div>' : '';
  const inner = img + art +
    '<div class="feed-pad"><div class="feed-label">' + c.icon + ' ' + esc(c.label) + '</div>' +
    '<div class="feed-title">' + esc(c.title).replace(/\n/g, '<br>') + '</div>' +
    (c.desc ? '<div class="feed-desc">' + esc(c.desc) + '</div>' : '') +
    (c.bodyHTML ? '<div class="feed-body">' + c.bodyHTML + '</div>' : '') +
    (c.sub ? '<div class="muted small feed-sub">' + esc(c.sub) + '</div>' : '') +
    extra +
    '<div class="feed-reason">Γιατί το βλέπεις: ' + esc(c.reason || '') + '</div></div>';
  const interactive = c.kind === 'quiz' || c.kind === 'poll';
  const main = interactive
    ? '<div class="feed-main">' + inner + '</div>'
    : c.link
      ? '<a class="feed-main" target="_blank" rel="noopener" href="' + esc(c.link) + '">' + inner + '</a>'
      : c.nav
        ? '<button class="feed-main" data-nav-go="' + c.nav + '">' + inner + '</button>'
        : '<div class="feed-main">' + inner + '</div>';
  const kindCls = c.kind ? ' kind-' + c.kind : '';
  return '<div class="card feed-card' + kindCls + ' feed-' + esc(c.cat.replace(/\s+/g, '-')) + '">' + main +
    '<div class="feed-actions">' +
    '<button class="btn feed-like' + (liked ? ' on' : '') + '" data-act="feed-like" data-id="' + esc(c.id) +
      '" data-cat="' + esc(c.cat) + '" aria-label="Μου αρέσει">' + (liked ? '❤️' : '🤍') + ' Μου αρέσει</button>' +
    '<button class="btn feed-hide" data-act="feed-hide" data-id="' + esc(c.id) +
      '" data-cat="' + esc(c.cat) + '" aria-label="Λιγότερα σαν αυτό">✕ Λιγότερα</button>' +
    '<button class="btn feed-share" data-act="feed-share" data-id="' + esc(c.id) +
      '" aria-label="Στείλε στην οικογένεια">↗ Στην οικογένεια</button>' +
    '</div></div>';
}
VIEWS.feed = () => {
  const cards = buildFeed();
  feedShown = new Set(cards.map((c) => c.id));
  const memory = feedFilter === 'all' ? sameDayCardHTML() : '';
  const chips = '<div class="chips feed-filters">' + (myTeam() ? [['all','Όλα'],[teamCat(), teamIcon() + ' ' + myTeam()]].concat(FEED_FILTERS.slice(1)) : FEED_FILTERS).concat(customInterestCats().map((c) => [c.cat, '✨ ' + c.topic])).map((x) =>
    '<button class="chip' + (feedFilter === x[0] ? ' on' : '') + '" data-act="feed-filter" data-id="' +
    esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>';
  const loading = !cards.length && activeNewsCats().some((c) => !(S.cache.news[c.topic] || []).length);
  return '<div class="feed-head"><h2>✨ Για σένα, ' + esc(feedProfileName()) + '</h2>' +
    '<p class="muted small">Το προσωπικό σου feed — φτιαγμένο από τα ενδιαφέροντά σου και τα ❤️/✕ σου. ' +
    'Σύρε προς τα κάτω για φρέσκα ↻ · ↗ στείλε κάρτες στην οικογένεια.</p>' +
    '<button class="btn small-btn" data-act="feed-interests">⚙️ Τα ενδιαφέροντά μου</button></div>' +
    chips +
    (memory ? '<div class="feed-memory">' + memory + '</div>' : '') +
    (cards.length ? '<div id="feedCards">' + cards.map(feedCardHTML).join('') + '</div>' +
        '<div id="feedSentinel" class="feed-sentinel muted small">Φορτώνονται κι άλλα…</div>'
      : loading ? skeletonHTML(4) + '<p class="muted">Φορτώνονται οι ειδήσεις…</p>'
      : '<div class="card"><p>Τίποτα εδώ ακόμα. Σύρε προς τα κάτω για ανανέωση ή πάτα επαναφορά.</p>' +
        '<button class="btn primary big" data-act="feed-reset">Επαναφορά feed</button></div>');
};
AFTER.feed = () => {
  if (!feedState().interestsSet) setTimeout(showInterestPicker, 350);
  activeNewsCats().forEach((c) => {
    const stale = Date.now() - (S.cache.ts['news:' + c.topic] || 0) > 30 * 60000;
    if (!(S.cache.news[c.topic] || []).length || stale) fetchNews(c.topic, true);
  });
  const sentinel = $('#feedSentinel');
  if (!sentinel || !('IntersectionObserver' in window)) return;
  if (feedObserver) feedObserver.disconnect();
  feedObserver = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) loadMoreFeed();
  }, { rootMargin: '600px' });
  feedObserver.observe(sentinel);
};
/* Infinite-ish feed: append next unseen facts/quotes/tips/news, ranked
   by the same algorithm, without re-rendering (scroll position kept). */
let feedShown = new Set();
let feedObserver = null;
let feedLoadingMore = false;
function feedMoreCards() {
  const f = feedState(); const cards = [];
  const add = (c) => { if (!f.hidden.includes(c.id) && !feedShown.has(c.id)) cards.push(c); };
  const daySeed = dayOfYear(new Date()) + feedShuffle * 7;
  const only = feedFilter;
  const want = (cat) => only === 'all' || only === cat;
  if (want('fun facts')) feedPick(visibleFunFacts(), FUN_FACTS.length, daySeed * 3).forEach((x, i) => add({
    id: 'fact-' + x[1].slice(0, 24), cat: 'fun facts', icon: '💡', label: 'FUN FACT · ' + x[0].toUpperCase(),
    title: x[1], base: 44 - i * 0.1, reason: 'Για να μαθαίνεις κάτι νέο κάθε μέρα', kind: 'fact' }));
  if (want('βιβλία')) feedPick(BOOK_QUOTES, BOOK_QUOTES.length, daySeed * 5).forEach((x, i) => add({
    id: 'quote-' + BOOK_QUOTES.indexOf(x), cat: 'βιβλία', icon: '📚', label: 'ΦΡΑΣΗ ΑΠΟ ΒΙΒΛΙΟ',
    title: '«' + x[0] + '»', sub: x[1] + (x[2] ? ' · ' + x[2] : ''), base: 45 - i * 0.1, reason: 'Επειδή σου αρέσουν οι φράσεις', kind: 'quote' }));
  if (want('κουίζ')) feedPick(visibleQuiz(), QUIZ.length, daySeed * 11).forEach((q, i) => add({
    id: 'quiz-' + q[0].slice(0, 24), cat: 'κουίζ', icon: '❓', label: 'ΚΟΥΙΖ · ΣΚΟΡ ' + (f.quiz.score || 0),
    title: q[0], quiz: q, base: 48 - i * 0.1, reason: 'Για να τεστάρεις τις γνώσεις σου', kind: 'quiz' }));
  if (want('βίντεο')) visibleVideos().forEach((v, i) => add({
    id: 'video-' + i, cat: 'βίντεο', icon: '▶️', label: 'ΒΙΝΤΕΟ', title: v[0], sub: v[1],
    link: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(v[2]),
    base: 47 - i, reason: 'Highlights για να δεις τώρα', kind: 'video' }));
  if (only === 'all') feedPick(IG_TIPS, IG_TIPS.length, daySeed).forEach((x, i) => add({
    id: 'igtip-' + IG_TIPS.indexOf(x), cat: 'instagram', icon: '📸', label: 'INSTAGRAM TIP',
    title: x, nav: 'instagram', base: 40 - i * 0.1, reason: 'Για να μεγαλώσεις το Instagram σου' }));
  activeNewsCats().forEach((c) => {
    if (!want(c.cat)) return;
    (S.cache.news[c.topic] || []).forEach((n, i) => add(newsCard(n, c, i)));
  });
  cards.forEach((c) => {
    c.score = c.base + (Number(f.catScore[c.cat]) || 0) * 8 + (f.liked[c.id] ? 15 : 0);
    if ((Number(f.catScore[c.cat]) || 0) > 0) c.reason = 'Επειδή σου αρέσουν: ' + c.cat;
  });
  cards.sort((a, b) => b.score - a.score);
  const mixed = []; const pool = cards.slice(0, 40);
  while (pool.length && mixed.length < 8) {
    let idx = pool.findIndex((c) => only !== 'all' || !mixed.length || mixed[mixed.length - 1].cat !== c.cat);
    if (idx < 0) idx = 0;
    mixed.push(pool.splice(idx, 1)[0]);
  }
  return mixed;
}
function loadMoreFeed() {
  if (feedLoadingMore || route !== 'feed') return;
  const box = $('#feedCards'); const sentinel = $('#feedSentinel');
  if (!box || !sentinel) return;
  feedLoadingMore = true;
  const more = feedMoreCards();
  if (!more.length) {
    sentinel.textContent = 'Αυτά για τώρα — σύρε προς τα κάτω για φρέσκα ✨';
    if (feedObserver) feedObserver.disconnect();
    feedLoadingMore = false;
    return;
  }
  more.forEach((c) => feedShown.add(c.id)); rememberCards(more);
  box.insertAdjacentHTML('beforeend', more.map(feedCardHTML).join(''));
  feedLoadingMore = false;
}


/* ---------- News ---------- */
let newsTopic = 'Ελλάδα';
let newsLoading = false;
VIEWS.news = () => {
  const topics = activeNewsCats().map((c) => c.topic).concat(S.newsTopics.filter((t) => !activeNewsCats().some((c) => c.topic === t)));
  if (!topics.includes(newsTopic)) newsTopic = topics[0];
  const items = S.cache.news[newsTopic] || [];
  return '<div class="chips">' + topics.map((t) =>
    '<button class="chip' + (newsTopic === t ? ' on' : '') + '" data-news-topic="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
    '<div class="card">' + (items.length ? items.map((n) =>
      '<div class="news-item">' + (n.img ? '<img class="news-thumb" src="' + esc(n.img) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
      '<a target="_blank" rel="noopener" href="' + esc(n.link) + '">' + esc(n.title) + '</a>' +
      (n.desc ? '<div class="news-desc">' + esc(n.desc) + '</div>' : '') +
      '<div class="muted small">' + esc([n.source, timeAgo(n.pubDate)].filter(Boolean).join(' · ')) + '</div></div>').join('')
      : newsLoading ? skeletonHTML(5) + '<p class="muted">Φορτώνονται οι ειδήσεις…</p>'
      : '<p class="muted">Οι ειδήσεις για «' + esc(newsTopic) + '» δεν φορτώθηκαν. Πάτα Ανανέωση ή άνοιξέ τες απευθείας:</p>' +
        '<p><a target="_blank" rel="noopener" href="https://news.google.com/search?q=' + encodeURIComponent(newsTopic) + '&hl=el&gl=GR&ceid=GR:el">Google News: ' + esc(newsTopic) + '</a></p>') +
    updatedLine(S.cache.ts['news:' + newsTopic]) +
    '<button class="btn primary big" data-act="news-refresh" style="margin-top:10px">Ανανέωση ειδήσεων</button></div>' +
    '<div class="card"><h3>Δικό σου θέμα</h3><input id="newTopic" placeholder="π.χ. EuroLeague, τεχνολογία, μόδα">' +
    '<button class="btn big" data-act="news-add-topic" style="margin-top:8px">Προσθήκη θέματος</button>' +
    (S.newsTopics.length ? '<div class="actions">' + S.newsTopics.map((t) =>
      '<button class="btn small-btn danger" data-act="news-del-topic" data-topic="' + esc(t) + '">✕ ' + esc(t) + '</button>').join('') + '</div>' : '') + '</div>';
};
AFTER.news = () => {
  $$('[data-news-topic]').forEach((b) => b.onclick = () => { newsTopic = b.dataset.newsTopic; render(); fetchNews(newsTopic); });
};

/* ---------- Live data fetchers (graceful failure, cached) ---------- */
async function fetchJSON(url, timeoutMs) {
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 900)); // one retry, small backoff
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs || 12000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) { const er=new Error('HTTP '+res.status); er.noRetry=res.status>=400&&res.status<500; throw er; }
      return await res.json();
    } catch (e) { lastErr = e; if(e && e.noRetry) break; } finally { clearTimeout(timer); }
  }
  throw lastErr || new Error('fetch failed');
}
async function fetchWeather(silent) {
  weatherLoading = true;
  if (route === 'weather' && !S.cache.weather) render();
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + S.settings.lat + '&longitude=' + S.settings.lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,precipitation' +
      '&hourly=temperature_2m,precipitation_probability,weather_code,visibility,uv_index' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max&timezone=Europe%2FAthens&forecast_days=7';
    S.cache.weather = await fetchJSON(url);
    fetchAirQuality(true);
    weatherLoading = false;
    S.cache.ts.weather = Date.now(); save();
    if (['home','weather','briefing'].includes(route)) render();
    return true;
  } catch (e) { weatherLoading = false; if (route === 'weather') render(); if (!silent) toast('Ο καιρός δεν φορτώθηκε.'); return false; }
}
async function fetchAirQuality(silent) {
  try {
    const url = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + S.settings.lat + '&longitude=' + S.settings.lon +
      '&current=european_aqi,pm2_5,pm10&timezone=Europe%2FAthens';
    S.cache.air = await fetchJSON(url);
    S.cache.ts.air = Date.now(); save();
    if (route === 'weather') render();
    return true;
  } catch (e) { return false; }
}
async function fetchMarine(silent) {
  marineState.loading = true;
  if (route === 'weather' && !S.cache.marine) render();
  try {
    const url = 'https://marine-api.open-meteo.com/v1/marine?latitude=' + S.settings.lat + '&longitude=' + S.settings.lon +
      '&hourly=sea_surface_temperature,wave_height&timezone=Europe%2FAthens&forecast_days=2';
    const data = await fetchJSON(url);
    if (!data || !data.hourly || !Array.isArray(data.hourly.time)) throw new Error('marine');
    S.cache.marine = data;
    marineState = { loading: false, error: '' };
    S.cache.ts.marine = Date.now(); save();
    if (['home','weather','briefing'].includes(route)) render();
    return true;
  } catch (e) {
    marineState = { loading: false, error: 'δεν απάντησε η υπηρεσία θάλασσας' };
    if (route === 'weather') render();
    if (!silent) toast('Η θάλασσα δεν φορτώθηκε.');
    return false;
  }
}
const TSDB = 'https://www.thesportsdb.com/api/v1/json/123/'; // free key changed 3 -> 123
async function teamEvents(teamId) {
  const [next, last] = await Promise.all([
    fetchJSON(TSDB + 'eventsnext.php?id=' + teamId).catch(() => null),
    fetchJSON(TSDB + 'eventslast.php?id=' + teamId).catch(() => null)
  ]);
  return { next: (next && next.events) || [], last: (last && last.results) || [] };
}
async function findTeamId(name, sport) {
  try {
    const data = await fetchJSON(TSDB + 'searchteams.php?t=' + encodeURIComponent(name));
    const teams = (data && data.teams) || [];
    const match = teams.find((t) => !sport || String(t.strSport).toLowerCase() === sport) || (sport ? null : teams[0]);
    return match ? match.idTeam : null;
  } catch (e) { return null; }
}
/* Greek Basket League: TheSportsDB lookuptable for 4452 is empty, so the
   table is computed from the season's results. Points: 2 win / 1 loss. */
const BASKET_DEDUCTIONS = { '2026-2027': { 'Olympiacos BC': 2 } };
function currentSeason() {
  const n = new Date();
  const y = n.getMonth() >= 6 ? n.getFullYear() : n.getFullYear() - 1;
  return y + '-' + (y + 1);
}
function computeLeagueStandings(events, season, mode) {
  const teams = {};
  const ensure = (name, badge) => teams[name] || (teams[name] =
    { team: name, badge: badge || '', played: 0, wins: 0, losses: 0, pf: 0, pa: 0, diff: 0, points: 0, deduction: 0 });
  (events || []).forEach((e) => {
    if (!e || e.intHomeScore == null || e.intHomeScore === '' || e.intAwayScore == null || e.intAwayScore === '') return;
    if (/postponed|cancelled|canceled|ns|not started/i.test(String(e.strStatus || ''))) return;
    if (String(e.strPostponed || '').toLowerCase() === 'yes') return;
    const hs = Number(e.intHomeScore), as = Number(e.intAwayScore);
    if (!isFinite(hs) || !isFinite(as) || hs === as) return; // basketball has no draws
    const home = ensure(e.strHomeTeam, e.strHomeTeamBadge);
    const away = ensure(e.strAwayTeam, e.strAwayTeamBadge);
    if (!home.badge && e.strHomeTeamBadge) home.badge = e.strHomeTeamBadge;
    if (!away.badge && e.strAwayTeamBadge) away.badge = e.strAwayTeamBadge;
    home.played++; away.played++;
    home.pf += hs; home.pa += as; away.pf += as; away.pa += hs;
    if (hs > as) { home.wins++; away.losses++; } else { away.wins++; home.losses++; }
  });
  const deductions = mode === 'euro' ? {} : (BASKET_DEDUCTIONS[season] || {});
  const rows = Object.values(teams).map((t) => {
    t.diff = t.pf - t.pa;
    t.deduction = deductions[t.team] || 0;
    t.points = mode === 'euro' ? t.wins : t.wins * 2 + t.losses - t.deduction;
    return t;
  }).filter((t) => t.played > 0);
  rows.sort((a, b) => mode === 'euro'
    ? b.wins - a.wins || b.diff - a.diff || b.pf - a.pf || a.team.localeCompare(b.team)
    : b.points - a.points || b.wins - a.wins || b.diff - a.diff || b.pf - a.pf || a.team.localeCompare(b.team));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}
function computeBasketStandings(events, season) { return computeLeagueStandings(events, season, 'gbl'); }
function computeEuroStandings(events, season) { return computeLeagueStandings(events, season, 'euro'); }
function normalizeBasketRows(rows) {
  // Accept both the new computed shape and any old cached lookuptable shape.
  return (rows || []).map((r, i) => r.team ? r : {
    rank: r.intRank || i + 1, team: r.strTeam || '', badge: r.strBadge || '',
    played: r.intPlayed, wins: r.intWin, losses: r.intLoss,
    points: r.intPoints, deduction: 0
  }).filter((r) => r.team);
}
let lastScores = {};
let matchesState = { loading: false, error: '' };
async function fetchMatches(silent) {
  if (matchesState.loading) return false;
  matchesState.loading = true;
  if (['home','matches'].includes(route) && !S.cache.matches) render();
  try {
    const ti = teamInfo();
    let fcId = ti && ti.fc, bcId = ti && ti.bc;
    if (myTeam() && !ti) { // other team typed by the member: look it up
      fcId = await findTeamId(myTeam(), 'soccer');
      bcId = await findTeamId(myTeam(), 'basketball');
    }
    const football = fcId ? await teamEvents(fcId) : { next: [], last: [] };
    const basket = bcId ? await teamEvents(bcId) : { next: [], last: [] };
    let volley = { next: [], last: [] };
    if (myTeam()) {
      const volleyId = await findTeamId(ti ? ti.en : myTeam(), 'volleyball');
      if (volleyId && volleyId !== fcId && volleyId !== bcId) volley = await teamEvents(volleyId);
    }
    let polo = { next: [], last: [] };
    const poloId = await findTeamId('Vouliagmeni');
    if (poloId) polo = await teamEvents(poloId);
    const season = currentSeason();
    const [sl, gblEvents, euroEvents] = await Promise.all([
      fetchJSON(TSDB + 'lookuptable.php?l=4336&s=' + season).catch(() => null),
      fetchJSON(TSDB + 'eventsseason.php?id=4452&s=' + season).catch(() => null),
      fetchJSON(TSDB + 'eventsseason.php?id=4546&s=' + season).catch(() => null)
    ]);
    const basketTable = computeBasketStandings(gblEvents && gblEvents.events, season);
    const euroTable = computeEuroStandings(euroEvents && euroEvents.events, season);
    const euroAll = (euroEvents && euroEvents.events) || [];
    const isPao = (e) => (bcId && (String(e.idHomeTeam) === String(bcId) || String(e.idAwayTeam) === String(bcId))) || isMyTeamEvent(e);
    const euroPao = euroAll.filter(isPao).sort((a, b) =>
      String(a.dateEvent + a.strTime).localeCompare(String(b.dateEvent + b.strTime)));
    const euroFromTeam=[].concat(basket.next,basket.last).filter((e)=>String(e.idLeague)==='4546'); const euroPool=euroPao.concat(euroFromTeam.filter((e)=>!euroPao.some((x)=>x.idEvent===e.idEvent)));
    const euroNext = euroPool.filter((e) => e.dateEvent >= todayStr() &&
      (e.intHomeScore == null || e.intHomeScore === '')).slice(0, 5);
    const euroLast = euroPool.filter((e) => e.intHomeScore != null && e.intHomeScore !== '').slice(-5);
    const gotAnything = football.next.length || football.last.length ||
      basket.next.length || basket.last.length ||
      (sl && sl.table && sl.table.length) || basketTable.length || euroTable.length;
    if (!gotAnything) throw new Error('empty');
    const prev = S.cache.matches;
    const prevM = S.cache.matches || {};
    const keep=(arr,old)=>arr && arr.length ? arr : (old||[]);
    const gblOnly=(arr)=>arr.filter((e)=>String(e.idLeague)==='4452');
    const basketNext=gblOnly(basket.next), basketLast=gblOnly(basket.last);
    S.cache.matches = {
      footballNext: keep(football.next,prevM.footballNext), footballLast: keep(football.last,prevM.footballLast),
      basketNext: keep(basketNext.length?basketNext:basket.next,prevM.basketNext), basketLast: keep(basketLast.length?basketLast:basket.last,prevM.basketLast),
      volleyNext: keep(volley.next,prevM.volleyNext), volleyLast: keep(volley.last,prevM.volleyLast),
      euroNext: euroNext.length ? euroNext : ((S.cache.matches || {}).euroNext || []),
      euroLast: euroLast.length ? euroLast : ((S.cache.matches || {}).euroLast || []),
      poloNext: keep(polo.next,prevM.poloNext), poloLast: keep(polo.last,prevM.poloLast)
    };
    S.cache.standings = {
      superLeague: (sl && sl.table && sl.table.length) ? sl.table
        : (S.cache.standings && S.cache.standings.superLeague) || [],
      basketLeague: basketTable.length ? basketTable
        : normalizeBasketRows(S.cache.standings && S.cache.standings.basketLeague),
      euroLeague: euroTable.length ? euroTable
        : normalizeBasketRows(S.cache.standings && S.cache.standings.euroLeague),
      season
    };
    S.cache.ts.matches = Date.now(); save();
    matchesState.error = '';
    checkScoreChanges(prev, S.cache.matches);
    matchesState.loading = false;
    if (['home','matches','briefing'].includes(route)) render();
    return true;
  } catch (e) {
    matchesState.loading = false;
    matchesState.error = S.cache.matches
      ? 'Η ανανέωση απέτυχε — βλέπεις τους τελευταίους αγώνες που φορτώθηκαν.'
      : 'Οι αγώνες δεν φορτώθηκαν. Έλεγξε τη σύνδεσή σου και πάτα «Δοκίμασε ξανά».';
    if (!silent) toast('Οι αγώνες δεν φορτώθηκαν. Δοκίμασε ξανά.');
    if (['home','matches','briefing'].includes(route)) render();
    return false;
  }
}
function checkScoreChanges(prev, now) {
  if (!prev || !matchNotifOn()) return;
  const collect = (m) => [].concat(m.footballNext||[],m.basketNext||[],m.euroNext||[],m.volleyNext||[],m.footballLast||[],m.basketLast||[],m.euroLast||[]);
  const before = {};
  collect(prev).forEach((e) => { before[e.idEvent] = e.intHomeScore + '-' + e.intAwayScore; });
  collect(now).forEach((e) => {
    const score = e.intHomeScore + '-' + e.intAwayScore;
    if (e.dateEvent === todayStr() && e.intHomeScore != null && e.intHomeScore !== '' &&
        before[e.idEvent] && before[e.idEvent] !== score && lastScores[e.idEvent] !== score) {
      lastScores[e.idEvent] = score;
      notify('Αλλαγή σκορ: ' + e.strHomeTeam + ' – ' + e.strAwayTeam, 'Σκορ τώρα ' + e.intHomeScore + '–' + e.intAwayScore);
    }
  });
}
function cleanNewsDesc(html, title) {
  let t = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ').trim();
  t = t.replace(/The post .*? appeared first on .*$/i, '').trim();
  const bareTitle = String(title || '').replace(/\s+-\s+[^-]+$/, '').trim();
  if (bareTitle && t.toLowerCase().startsWith(bareTitle.toLowerCase())) {
    t = t.slice(bareTitle.length).replace(/^[\s\-–—:·]+/, '').trim();
  }
  if (t.length < 40) return '';
  if (t.length > 300) t = t.slice(0, 300).replace(/\s+\S*$/, '') + '…';
  return t;
}
function newsImage(it) {
  const enc = it.enclosure || {};
  const cand = it.thumbnail || enc.link || enc.thumbnail || enc.url || '';
  if (/^https?:\/\//.test(cand) && /\.(jpe?g|png|webp)/i.test(cand)) return cand;
  const m = String(it.description || it.content || '').match(/<img[^>]+src=["']([^"']+)["']/i);
  return m && /^https?:\/\//.test(m[1]) ? m[1] : '';
}
async function fetchNewsRss(rssUrl, sourceName) {
  const data = await fetchJSON('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(rssUrl));
  if (!data || data.status !== 'ok' || !Array.isArray(data.items) || !data.items.length) throw new Error('rss');
  return data.items.map((it) => {
    const parts = String(it.title || '').split(' - ');
    const source = sourceName || (parts.length > 1 ? parts[parts.length - 1] : '');
    const title = sourceName ? String(it.title || '') : (parts.length > 1 ? parts.slice(0, -1).join(' - ') : String(it.title || ''));
    return { title, link: it.link, pubDate: it.pubDate, source,
      desc: cleanNewsDesc(it.description || it.content, title), img: newsImage(it) };
  }).filter((n) => n.title && /^https:\/\//.test(n.link||''));
}
const _newsInFlight={};
async function fetchNews(topic, silent) { if(_newsInFlight[topic]) return _newsInFlight[topic]; _newsInFlight[topic]=fetchNewsInner(topic,silent).finally(()=>{delete _newsInFlight[topic];}); return _newsInFlight[topic]; }
async function fetchNewsInner(topic, silent) {
  newsLoading = true;
  if (route === 'news' && !(S.cache.news[topic] || []).length) render();
  try {
    let items = [];
    const sources = NEWS_FEED_SOURCES[topic];
    if (sources && sources.length) {
      const results = await Promise.allSettled(sources.map(([url, name]) => fetchNewsRss(url, name)));
      results.forEach((r) => { if (r.status === 'fulfilled') items = items.concat(r.value); });
    }
    if (!items.length) { // Google News search fallback (also niche topics)
      const rss = 'https://news.google.com/rss/search?q=' + encodeURIComponent(topic) + '&hl=el&gl=GR&ceid=GR:el';
      items = await fetchNewsRss(rss, '');
      items.forEach((n) => {
        if (!n.desc) n.desc = 'Διάβασε όλο το ρεπορτάζ' + (n.source ? ' στο ' + n.source : '') +
          ' — πάτα την κάρτα για το άρθρο.';
      });
    }
    const seen = new Set();
    items = items.filter((n) => {
      const key = (n.link || n.title).toLowerCase();
      if (seen.has(key)) return false; seen.add(key); return true;
    }).sort((a, b) => (Date.parse(b.pubDate) || 0) - (Date.parse(a.pubDate) || 0)).slice(0, 20);
    if (!items.length) throw new Error('empty');
    S.cache.news[topic] = items;
    newsLoading = false;
    S.cache.ts['news:' + topic] = Date.now(); save();
    if (route === 'news' && newsTopic === topic) render();
    if (route === 'briefing' || route === 'feed') render();
    return true;
  } catch (e) { newsLoading = false; if (route === 'news') render(); if (!silent) toast('Οι ειδήσεις δεν φορτώθηκαν.'); return false; }
}

/* ---------- More hub: everything else, grouped with descriptions ---------- */
VIEWS.more = () => {
  const groups = [
    ['Οικογένεια', ['family']],
    ['Η μέρα μου', ['calendar','lists','goals','news','feed','briefing','journal','instagram','habits','people','countdowns','weather','reminder']],
    ['Διασκέδαση', ['mpanti','games']],
    ['Χρήματα & ψώνια', ['money','shopping']],
    ['Αγώνες & έξοδος', ['matches','tickets','docs']],
    ['Εργαλεία', ['search','review','sync','settings','install','about']]
  ];
  const hubBtn = (r) => '<button class="hub-item" data-nav-go="' + r + '">' +
    '<span class="hub-ic ' + SECTIONS[r][3] + '">' + SECTIONS[r][0] + '</span>' +
    '<span class="grow hub-text"><strong>' + SECTIONS[r][1] + '</strong>' +
    '<span class="muted small">' + SECTIONS[r][2] + '</span></span><span class="chev">›</span></button>';
  return groups.map((g) =>
    '<div class="hub-group"><h3 class="hub-title">' + g[0] + '</h3>' +
    '<div class="card hub-card">' + g[1].map(hubBtn).join('') + '</div></div>').join('') +
    '<p class="brand-footer">Τα Πάντα Όλα · ' + BRAND + ' · έκδοση ' + APP_VERSION + '</p>';
};

/* ---------- Sync with Μπάντι (free: clipboard / share / #mpanti= link) ----------
   Export: compact JSON summary (NO photos, NO PIN hash) to paste to Muse.
   Import: link  .../#mpanti=<base64url JSON> (legacy #jarvis= also accepted)
           or paste JSON / link below.
   Format: {"items":[{"title":"...","date":"2026-12-27","time":"09:00","important":true}],
            "goals":[{"title":"...","target":5000,"current":0,"unit":"€","date":"2027-06-01"}],
            "birthdays":[{"name":"...","date":"2005-05-17"}],
            "instagram":[{"date":"2026-12-26","followers":931,"views":5373,"likes":54}]}
   Merging never duplicates: items by title+date, goals by title,
   birthdays by name+date, instagram by date+followers. */
let lastJarvisImport = null;
function jarvisExportData() {
  return {
    type: 'ta-panta-ola-jarvis', version: 1, exportedAt: new Date().toISOString(),
    items: pendingItems().map((i) => ({
      title: i.title, type: i.type || 'todo', date: i.date || '', time: i.time || '',
      important: !!i.important, note: i.note || ''
    })),
    goals: S.goals.map((g) => ({
      title: g.title, target: g.target || 0, current: g.current || 0,
      unit: goalUnit(g), date: g.date || '', done: !!g.done
    })),
    birthdays: S.birthdays.map((b) => ({ name: b.name, date: b.date })),
    habits: S.habits.map((h) => ({
      title: h.title, streak: habitStreak(h.id),
      doneToday: (S.habitLogs[h.id] || []).includes(todayStr())
    })),
    instagram: igEntries().map((e) => ({
      date: e.date, followers: e.followers, views: e.views || 0, likes: e.likes || 0
    }))
  };
}
const jarvisKey = (t) => String(t || '').trim().toLowerCase();
function jarvisImport(data) {
  const added = []; let skipped = 0;
  if (!data || typeof data !== 'object') return { added, skipped, error: true };
  (Array.isArray(data.items) ? data.items : []).forEach((it) => {
    if (!it || !it.title) { skipped++; return; }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(it.date || '') ? it.date : '';
    if (S.items.some((i) => jarvisKey(i.title) === jarvisKey(it.title) && (i.date || '') === date)) { skipped++; return; }
    S.items.push({
      id: uid(), title: String(it.title), type: TYPE_LABEL[it.type] ? it.type : 'todo',
      note: String(it.note || ''), date, time: /^\d{2}:\d{2}$/.test(it.time || '') ? it.time : '',
      important: !!it.important, pinned: false, done: false, doneDate: '', created: todayStr(),
      remind: !!date, notifiedAt: 0
    });
    added.push('🔔 ' + it.title + (date ? ' · ' + fmtDateShort(date) + (it.time ? ' ' + it.time : '') : ''));
  });
  (Array.isArray(data.goals) ? data.goals : []).forEach((g) => {
    if (!g || !g.title) { skipped++; return; }
    if (S.goals.some((x) => jarvisKey(x.title) === jarvisKey(g.title))) { skipped++; return; }
    S.goals.push({
      id: uid(), title: String(g.title),
      date: /^\d{4}-\d{2}-\d{2}$/.test(g.date || '') ? g.date : '',
      target: Number(g.target) > 0 ? Number(g.target) : 0,
      current: Number(g.current) > 0 ? Number(g.current) : 0,
      unit: String(g.unit || ''), log: [], done: !!g.done
    });
    added.push('🎯 Στόχος: ' + g.title);
  });
  (Array.isArray(data.birthdays) ? data.birthdays : []).forEach((b) => {
    if (!b || !b.name || !/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) { skipped++; return; }
    if (S.birthdays.some((x) => jarvisKey(x.name) === jarvisKey(b.name) && x.date === b.date)) { skipped++; return; }
    S.birthdays.push({ id: uid(), name: String(b.name), date: b.date });
    added.push('🎂 Γενέθλια: ' + b.name);
  });
  (Array.isArray(data.instagram) ? data.instagram : []).forEach((e) => {
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '') || !(Number(e.followers) > 0)) { skipped++; return; }
    const followers = Math.round(Number(e.followers));
    if (!Array.isArray(S.instagram)) S.instagram = [];
    if (S.instagram.some((x) => x.date === e.date && Number(x.followers) === followers)) { skipped++; return; }
    S.instagram.push({
      id: uid(), date: e.date, followers,
      views: Number(e.views) > 0 ? Math.round(Number(e.views)) : 0,
      likes: Number(e.likes) > 0 ? Math.round(Number(e.likes)) : 0
    });
    added.push('📸 Instagram: ' + numFmt(followers) + ' followers · ' + fmtDateShort(e.date));
  });
  if (added.length) save();
  return { added, skipped };
}
function jarvisDecodeHash(hash) {
  const m = String(hash || '').match(/(?:jarvis|mpanti)=([A-Za-z0-9\-_]+)/);
  if (!m) return null;
  let b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder('utf-8').decode(bytes));
}
function jarvisParsePasted(text) {
  const t = String(text || '').trim();
  if (!t) return null;
  if (t.includes('jarvis=') || t.includes('mpanti=')) return jarvisDecodeHash(t);
  return JSON.parse(t);
}
function processJarvisHash() {
  if (!location.hash || !(location.hash.includes('jarvis=') || location.hash.includes('mpanti='))) return false;
  let result = null;
  try { result = jarvisImport(jarvisDecodeHash(location.hash)); }
  catch (e) { result = { added: [], skipped: 0, error: true }; }
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  lastJarvisImport = result;
  go('sync');
  return true;
}
VIEWS.sync = () => {
  const res = lastJarvisImport;
  const resultCard = res ?
    '<div class="card saved-reminder-card"><h3>' +
    (res.error ? '⚠️ Δεν διαβάστηκε η εισαγωγή'
      : res.added.length ? '✅ Προστέθηκαν από τον Μπάντι (' + res.added.length + ')'
      : 'ℹ️ Τίποτα καινούργιο') + '</h3>' +
    (res.error ? '<p class="muted small">Ο σύνδεσμος ή το κείμενο δεν ήταν σωστό. Ζήτα από τον Μπάντι να το ξαναστείλει.</p>'
      : (res.added.length ? res.added.map((a) => '<div class="item"><div class="grow">' + esc(a) + '</div></div>').join('') : '') +
        (res.skipped ? '<p class="muted small">' + res.skipped + ' υπήρχαν ήδη και παραλείφθηκαν — τίποτα δεν διπλασιάστηκε.</p>' : '')) +
    '<button class="btn" data-act="jarvis-result-close">Εντάξει</button></div>' : '';
  return resultCard +
    '<div class="card"><h3>🤖 Στείλε τα δεδομένα σου στον Μπάντι</h3>' +
    '<p class="muted small">Αντίγραψε μια σύνοψη (υπενθυμίσεις, στόχοι, γενέθλια, σερί συνηθειών, Instagram — <strong>χωρίς φωτογραφίες και χωρίς PIN</strong>) ' +
    'και επικόλλησέ την στη συνομιλία με τον Μπάντι. Έτσι θα ξέρει τι έχεις στην εφαρμογή και θα σε βοηθάει με βάση αυτά.</p>' +
    '<button class="btn primary big" data-act="jarvis-copy">📋 Αντιγραφή δεδομένων για τον Μπάντι</button>' +
    '<button class="btn big" data-act="jarvis-share" style="margin-top:8px">↗ Κοινοποίηση δεδομένων</button></div>' +
    '<div class="card"><h3>📥 Φέρε ό,τι σου ετοιμάσει ο Μπάντι</h3>' +
    '<p class="muted small">Ο Μπάντι μπορεί να σου στείλει σύνδεσμο της εφαρμογής που τελειώνει σε <code>#mpanti=…</code> (δουλεύει και το παλιό <code>#jarvis=…</code>) — ' +
    'μόλις τον ανοίξεις, ό,τι περιέχει (υπενθυμίσεις, στόχοι, γενέθλια, Instagram) μπαίνει μόνο του, χωρίς διπλότυπα. ' +
    'Ή επικόλλησε εδώ τον σύνδεσμο / το κείμενο που σου έστειλε:</p>' +
    '<textarea id="jarvisPaste" placeholder="Επικόλλησε εδώ σύνδεσμο ή κείμενο από τον Μπάντι…" style="min-height:90px"></textarea>' +
    '<button class="btn primary big" data-act="jarvis-import" style="margin-top:8px">📥 Εισαγωγή</button>' +
    '<p class="muted small">Μορφή: <code>{"items":[{"title":"Προπόνηση","date":"2026-12-27","time":"09:00","important":true}],' +
    '"goals":[{"title":"Αποταμίευση","target":5000,"unit":"€"}],"birthdays":[{"name":"Γιάννης","date":"2005-05-17"}],' +
    '"instagram":[{"date":"2026-12-26","followers":931,"views":5373,"likes":54}]}</code></p></div>';
};



/* ---------- Οικογένεια: κοινότητα με τσατ + κοινή πτέρυγα (v14) ----------
   Free realtime backend: ntfy.sh public pub/sub, no account.
   Topic = unguessable hash of the family code, so only people with the
   code/link can read or post. Personal data stays in localStorage on
   each phone; only chat + shared-wing messages travel.
   Messages: {type:'chat',from,text,ts,id,attachment?}
             {type:'shared',kind:'announcement|shopping|shopping-done|event|birthday',...}
   Attachments upload to a free anonymous host (catbox -> tmpfiles ->
   litterbox) and the chat message carries the unguessable link. */
const FAM_PROFILES = ['George', 'Μαμά', 'Μπαμπάς', 'Αδερφός'];
let famTab = 'common';
let famTopic = '';
let famTopicCode = ''; // normalized code famTopic was derived from (stale-topic guard)
let famConnectedCode = ''; let _famConnectAt = 0; let _famPollAt = 0; let _famNtfyAt = 0; let _famNtfyOk = null;
const famDiag = { lastAnnounce: 0, lastRequest: 0, lastProfileSeen: {}, subHost: '', subCheckedAt: 0 };
async function famEnsureTopic() {
  const code = famNormCode(fam().code);
  if (!code) return '';
  if (!famTopic || famTopicCode !== code) { famTopic = await famTopicFor(fam().code); famTopicCode = code; }
  return famTopic;
}
const famSameName = (a, b) => famNormName(a).toLocaleLowerCase('el-GR') === famNormName(b).toLocaleLowerCase('el-GR');
const famClock = (ts) => ts ? new Date(ts).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
let famSSE = null;
let famStatus = ''; // '', 'loading', 'ok', 'error'
let famUploading = false;
function fam() {
  if (!S.family || typeof S.family !== 'object') S.family = { code: '', name: '', msgs: [], lastSeen: 0 };
  if (!Array.isArray(S.family.msgs)) S.family.msgs = [];
  return S.family;
}
const famNormCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function famGenCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no confusing 0/O/1/I/L
  const bytes = new Uint8Array(8);
  (window.crypto || {}).getRandomValues ? crypto.getRandomValues(bytes)
    : bytes.forEach((_, i) => { bytes[i] = Math.floor(Math.random() * 256); });
  const chars = Array.from(bytes).map((b) => alphabet[b % alphabet.length]).join('');
  return chars.slice(0, 4) + '-' + chars.slice(4);
}
async function famTopicFor(code) {
  const hex = await sha256('family:' + famNormCode(code));
  return 'tapantaola-' + hex.slice(0, 32);
}
/* ---------- v53: end-to-end encryption ----------
   AES-GCM-256, key derived from the family code (PBKDF2-SHA256, 150k).
   Wire envelope is minimal: {enc:1,id,ts,iv,ct} — no sender, no type,
   no text, no attachment URL visible to MQTT/ntfy/push. Files are
   encrypted byte-for-byte before upload; the host only stores ciphertext
   named file.bin. Old plaintext messages/files stay readable (compat). */
const _b64u = (buf) => { const b = new Uint8Array(buf); let t = '';
  for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
  return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const _unb64u = (t) => { t = String(t || '').replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const bin = atob(t); const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; };
let _famKeyCache = { code: '', promise: null };
function famKey() {
  const code = famNormCode(fam().code);
  if (!code || !crypto.subtle) return Promise.reject(new Error('no-key'));
  if (_famKeyCache.code !== code) {
    _famKeyCache = { code, promise: (async () => {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: new TextEncoder().encode('ta-panta-ola-family-v53'), iterations: 150000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    })() };
  }
  return _famKeyCache.promise;
}
async function famEncryptObj(obj) {
  const key = await famKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aad = new TextEncoder().encode('tpo53:' + obj.id);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key,
    new TextEncoder().encode(JSON.stringify(obj)));
  return { enc: 1, id: obj.id, ts: obj.ts || Date.now(), iv: _b64u(iv), ct: _b64u(ct) };
}
async function famDecryptObj(env) {
  const key = await famKey();
  const aad = new TextEncoder().encode('tpo53:' + env.id);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _unb64u(env.iv), additionalData: aad }, key, _unb64u(env.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function famEncryptFile(file) {
  const key = await famKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await file.arrayBuffer());
  return { blob: new File([ct], 'file.bin', { type: 'application/octet-stream' }),
    enc: { iv: _b64u(iv), mime: file.type || 'application/octet-stream' } };
}
async function famFetchBytes(url) {
  const tries = [url, pushServer() + '/media?u=' + encodeURIComponent(url)];
  // old tmpfiles page links: resolve direct first via worker proxy page fetch
  const m = String(url).match(/tmpfiles\.org\/(?:dl\/)?([A-Za-z0-9]+)\/(.+)$/);
  if (m && !url.includes('/dl/')) tries.unshift(pushServer() + '/media?u=' + encodeURIComponent('https://tmpfiles.org/dl/' + m[1] + '/' + m[2]));
  let lastErr = null;
  for (const u of tries) {
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error('http' + r.status);
      const ct = (r.headers.get('Content-Type') || '').toLowerCase();
      const buf = await r.arrayBuffer();
      if (ct.includes('text/html') || buf.byteLength < 17) throw new Error('not-file');
      return buf;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('fetch');
}
async function famDecryptFileBlob(url, enc, name) {
  const key = await famKey();
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _unb64u(enc.iv) }, key, await famFetchBytes(url));
  return new File([pt], name || 'αρχείο', { type: enc.mime || 'application/octet-stream' });
}
const _encBlobCache = new Map(); const _encFileCache = new Map(); // url -> decrypted blob URL / File (session only)
async function famEncMediaURL(url, enc, name) {
  if (_encBlobCache.has(url)) return _encBlobCache.get(url);
  const file = await famDecryptFileBlob(url, enc, name);
  const u = URL.createObjectURL(file); _encBlobCache.set(url, u); _encFileCache.set(url, file); return u;
}
function famHydrateEncMedia() {
  document.querySelectorAll('[data-enc-media]').forEach((el) => {
    if (el.dataset.encDone) return; el.dataset.encDone = '1';
    const url = el.dataset.encMedia, iv = el.dataset.encIv, mime = el.dataset.encMime || '';
    famEncMediaURL(url, { iv, mime }, 'media').then((u) => {
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'AUDIO') { el.src = u; if (el.load) el.load(); }
      const a = el.closest('a[data-enc-link]'); if (a) { a.href = u; }
    }).catch(() => { el.dataset.encDone = ''; el.outerHTML = '<button class="btn small-btn" data-act="fam-media-retry">🔒 Δεν φορτώθηκε — πάτα για ξανά</button>'; });
  });
}
let _announceAt = 0;
async function famAnnounceProfile(force) {
  const f = fam(); if (!f.code || !f.name) return;
  if (!force && Date.now() - _announceAt < 15000) return;
  _announceAt = Date.now(); famDiag.lastAnnounce = _announceAt;
  famRememberMember(f.name); famRosterBackupSave();
  try { await famPublish({ type: 'profile', id: uid(), from: f.name, members: famMembers().slice(0, 30),
    phone: (f.phones && f.phones[f.name]) || '', birthday: f.myBirthday || '', ts: Date.now() }); }
  catch (e) { _announceAt = 0; } // v49: failed announce must not throttle the retry
}
let _reqAt = 0;
async function famRequestProfiles() {
  const f = fam(); if (!f.code || !f.name) return;
  if (Date.now() - _reqAt < 15000) return;
  _reqAt = Date.now(); famDiag.lastRequest = _reqAt;
  try { await famPublish({ type: 'profile-request', id: uid(), from: f.name, members: famMembers().slice(0, 30), ts: Date.now() }); } catch (e) { _reqAt = 0; }
}
const famNormName = (name) => String(name || '').normalize('NFC').replace(/\s+/g, ' ').trim();
// v49: accent/case-insensitive identity key so «Μαμά»/«Μαμα»/« ΜΑΜΑ » are one person, never hidden/split.
const famNameKey = (name) => famNormName(name).toLocaleLowerCase('el-GR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const famRosterKey = () => 'tpo-family-members-' + famNormCode(fam().code);
function famRosterBackupLoad() {
  try { const a = JSON.parse(localStorage.getItem(famRosterKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function famRosterBackupSave() {
  try { if (fam().code) localStorage.setItem(famRosterKey(), JSON.stringify(famMembers())); } catch (e) {}
}
function famRememberMember(name) {
  name = famNormName(name);
  if (!name) return false;
  const f = fam(); f.members = Array.isArray(f.members) ? f.members : [];
  const key = famNameKey(name);
  if (!f.members.some((n) => famNameKey(n) === key)) { f.members.push(name); return true; }
  return false;
}
// v49 gossip: every outgoing family payload carries the roster this phone knows.
// Mother sees everyone -> her next announce/message carries everyone -> George merges all.
function famWithRoster(obj) {
  try { if (!obj.dm && fam().code) obj.members = famMembers().slice(0, 30); } catch (e) {}
  return obj;
}
async function famRefreshMembers(manual) {
  const f = fam(); if (!f.code || !f.name) return;
  if (manual) toast('🔄 Ανανέωση μελών…');
  famRememberMember(f.name); save();
  famConnect(true);
  await famPoll(true, true);
  _announceAt = 0; _reqAt = 0;
  await famAnnounceProfile(true);
  await famRequestProfiles();
  // v49: several rounds — a member who opens the app a few seconds later still answers.
  [2500, 6000, 12000].forEach((ms) => setTimeout(async () => {
    _reqAt = 0; await famRequestProfiles(); await famPoll(true, true);
    if (route === 'chat' || route === 'family') render();
  }, ms));
  if (route === 'chat' || route === 'family') render();
  if (manual) { const ms = famMembers();
    toast(ms.length > 1 ? '👥 Μέλη: ' + ms.join(' · ') + ' — ψάχνω κι άλλο για 12″, κράτα την εφαρμογή ανοιχτή και στα δύο κινητά.'
      : '👥 Φαίνεσαι μόνο εσύ. Άνοιξε την εφαρμογή και στο άλλο κινητό, έλεγξε ΙΔΙΟ κωδικό ' + f.code + ' και όνομα.'); }
}
const DEFAULT_PUSH_SERVER = 'https://ta-panta-ola-push.55jt89wjj4.workers.dev';
const pushServer = () => (S.settings.pushServer || DEFAULT_PUSH_SERVER).replace(/\/$/, '');
function pushPromptHTML() { return ''; } // v41: no activation card for anyone
const VAPID_PUBLIC = 'BPJIYSwhKfKidmmR5Mr5_eOMxz-FPMNhpIGSFS8mxWZoi_dMYN-mtTrCiXtOwnnDOQ1JnD-2U2ZalyaUQnlOeTQ';
async function pushRegisterSubscription(sub, silent) {
  const server = pushServer();
  if (!server || !fam().code || !sub) return false;
  const family = await famTopicFor(fam().code);
  const name = famNormName(fam().name);
  const json = typeof sub.toJSON === 'function' ? sub.toJSON() : sub;
  const attempts = [
    Object.assign({}, json, { family, name }), // deployed Worker: flat {family,name,endpoint,keys}
    { family, name, sub: json } // fallback for nested-format Worker
  ];
  let lastStatus = 0;
  for (const body of attempts) {
    try {
      const r = await fetch(server + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      lastStatus = r.status;
      const txt = await r.text().catch(() => '');
      let _cnt=null; try{const _j=JSON.parse(txt); _cnt=(_j.count!=null?_j.count:(_j.devices!=null?_j.devices:null));}catch(e){}
      S.settings.pushDiag = Object.assign({}, S.settings.pushDiag, { subscribeAt: Date.now(), subscribeStatus: r.status, subscribeBody: txt.slice(0, 120), subscribeCount: _cnt });
      if (r.ok) { S.settings.pushSub = json; S.settings.pushRegisteredAt = Date.now(); save(); return true; } save();
    } catch (e) { lastStatus = 0; }
  }
  if (!silent) toast('⚠️ Η εγγραφή ειδοποιήσεων δεν έφτασε στον server' + (lastStatus ? ' (κωδικός ' + lastStatus + ')' : ' (χωρίς σύνδεση)') + '. Δοκίμασε ξανά με ίντερνετ.');
  return false;
}
async function pushGetSubscription(reg) {
  const key = Uint8Array.from(atob(VAPID_PUBLIC.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
  let sub = await reg.pushManager.getSubscription();
  if (sub && sub.options && sub.options.applicationServerKey) {
    const cur = new Uint8Array(sub.options.applicationServerKey);
    const same = cur.length === key.length && cur.every((b, i) => b === key[i]);
    if (!same) { try { await sub.unsubscribe(); } catch (e) {} sub = null; }
  }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  return sub;
}
async function enableWebPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    toast('🔕 Αυτό το κινητό/πρόγραμμα δεν υποστηρίζει push. Βάλε την εφαρμογή στην αρχική οθόνη πρώτα (iPhone: Share → Add to Home Screen).'); return; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('🔕 Δεν δόθηκε άδεια ειδοποιήσεων.'); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await pushGetSubscription(reg);
    S.settings.pushSub = sub.toJSON(); save();
    if (fam().code) {
      const ok = await pushRegisterSubscription(sub, false);
      if (ok) toast('✅ Ειδοποιήσεις κλειστής εφαρμογής ενεργές! Μηνύματα και SOS θα χτυπάνε.');
    } else toast('✅ Εγγραφή push έγινε! Μπες στην οικογένεια για να συνδεθεί.');
  } catch (e) { toast('⚠️ Δεν ενεργοποιήθηκε το push: ' + e.message); }
  render();
}
let _pushReregAt = 0;
async function pushAutoReregister() {
  if (Date.now() - _pushReregAt < 60000) return;
  if (!fam().code || !fam().name || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  _pushReregAt = Date.now();
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await pushGetSubscription(reg);
    if (sub) await pushRegisterSubscription(sub, true);
  } catch (e) {}
}
async function pushNotifyFamily(title, body, sos, msgId, opts) {
  const server = pushServer();
  if (!server || !fam().code) return { ok: false, sent: 0, status: 0 };
  try {
    const r = await fetch(server + '/notify', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ family: await famTopicFor(fam().code), title: String(title).slice(0,80), body: String(body).slice(0,180), sos: !!sos,
        from: (opts && opts.includeSelf) ? '' : fam().name, id: msgId || '',
        to: (opts && opts.to) ? famNormName(opts.to) : '' }) });
    const data = await r.json().catch(() => ({}));
    const sent = Number(data.sent) || 0;
    S.settings.pushDiag = Object.assign({}, S.settings.pushDiag,
      { notifyAt: Date.now(), notifyStatus: r.status, notifySent: sent, notifyTotal: (data.total != null ? Number(data.total) : null) });
    save();
    return { ok: r.ok, sent, total: data.total, status: r.status };
  } catch (e) { return { ok: false, sent: 0, status: 0 }; }
}
async function pushForceReregister() {
  // v49: kill any stale subscription (old VAPID/endpoint) and register a fresh one.
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast('🔕 Εδώ δεν υποστηρίζεται push. Άνοιξε από το εικονίδιο στην αρχική οθόνη.'); return false; }
  let perm = (typeof Notification !== 'undefined') ? Notification.permission : 'denied';
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('🔕 Δεν δόθηκε άδεια ειδοποιήσεων. iPhone: Settings → Notifications → Τα Πάντα Όλα → Allow Notifications.'); return false; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const old = await reg.pushManager.getSubscription();
    if (old) { try { await old.unsubscribe(); } catch (e) {} }
    const sub = await pushGetSubscription(reg);
    const ok = await pushRegisterSubscription(sub, false);
    S.settings.pushDiag = Object.assign({}, S.settings.pushDiag, { forceAt: Date.now(), forceOk: !!ok, endpointHost: (() => { try { return new URL(sub.endpoint).host; } catch (e) { return ''; } })() });
    save(); syncNotifPrefsToSW();
    toast(ok ? '✅ Νέα εγγραφή ειδοποιήσεων έγινε σε αυτό το κινητό!' : '⚠️ Η νέα εγγραφή δεν έφτασε στον server — έλεγξε ίντερνετ και ξαναπάτα.');
    render(); return ok;
  } catch (e) { toast('⚠️ Απέτυχε η εγγραφή: ' + e.message); return false; }
}
async function pushSelfTest() {
  if (!fam().code || !fam().name) { toast('Πρώτα μπες στην οικογένεια και διάλεξε όνομα.'); return; }
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    toast('🔕 Εδώ δεν υποστηρίζεται push. Βάλε την εφαρμογή στην αρχική οθόνη (Share → Add to Home Screen) και άνοιξέ την από το εικονίδιο.'); return; }
  let perm = (typeof Notification !== 'undefined') ? Notification.permission : 'denied';
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('🔕 Δεν δόθηκε άδεια ειδοποιήσεων σε αυτό το κινητό.'); render(); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await pushGetSubscription(reg);
    const ok = await pushRegisterSubscription(sub, false);
    if (!ok) { render(); return; }
    let res = await pushNotifyFamily('🔔 Δοκιμή ειδοποίησης', 'Αν βλέπεις αυτό, οι ειδοποιήσεις δουλεύουν σε αυτό το κινητό! — Τα Πάντα Όλα',
      false, 'selftest-' + Date.now(), { includeSelf: true });
    if (!(res.sent > 0)) { // stale subscription: force fresh one and retry once
      const okF = await pushForceReregister();
      if (okF) res = await pushNotifyFamily('🔔 Δοκιμή ειδοποίησης', 'Αν βλέπεις αυτό, οι ειδοποιήσεις δουλεύουν σε αυτό το κινητό! — Τα Πάντα Όλα',
        false, 'selftest-' + Date.now(), { includeSelf: true });
    }
    S.settings.pushDiag = Object.assign({}, S.settings.pushDiag, { selfTestAt: Date.now(), selfTestSent: res.sent || 0, selfTestTotal: (res.total != null ? res.total : null) });
    save();
    toast(res.sent > 0 ? '✅ Η δοκιμή στάλθηκε σε ' + res.sent + ' συσκευή/ές — κλείδωσε το κινητό και ζήτα μήνυμα για τελική δοκιμή!'
      : '⚠️ sent=0: ο server δεν βρήκε συσκευή. Δες την κάρτα 🔍 Έλεγχος οικογένειας και πάτα «Νέα εγγραφή ειδοποιήσεων».');
  } catch (e) { toast('⚠️ Η δοκιμή απέτυχε: ' + e.message); }
  render();
}
let chatConv = 'list'; let showParticipants = false; let chatLimit = 30; // 'list' | 'group' | member name (DM)
async function famDMTopic(peer) {
  const pair = [famNormName(fam().name).toLocaleLowerCase('el-GR'), famNormName(peer).toLocaleLowerCase('el-GR')].sort().join('|');
  const hex = await sha256('dm:' + famNormCode(fam().code) + ':' + pair);
  return 'tapantaola-dm-' + hex.slice(0, 32);
}
// v43: first channel to succeed wins; the other finishes in background.
function famRaceSend(promises) {
  return new Promise((resolve, reject) => {
    let failed = 0;
    promises.forEach((p) => Promise.resolve(p).then(resolve, () => {
      if (++failed === promises.length) reject(new Error('send-failed'));
    }));
  });
}
async function famPublishDM(obj) {
  const topic = await famDMTopic(obj.dm);
  const clean = Object.assign({}, obj); delete clean._status;
  if (JSON.stringify(clean).length > 6000) throw new Error('too-big');
  const wire = await famEncryptObj(clean); // v53: only ciphertext leaves the phone
  const ntfy = (async () => {
    const res = await famFetchTimeout('https://ntfy.sh/' + topic, { method: 'POST', body: JSON.stringify(wire) }, 5000);
    if (!res.ok) throw new Error('dm ' + res.status);
    return true;
  })();
  // v46: worker filters by recipient (to) — DM push goes ONLY to that member.
  const _push = pushNotifyFamily('💬 Προσωπικό μήνυμα', 'Έχεις νέο κρυπτογραφημένο μήνυμα στην οικογένεια.',
    false, obj.id, { to: obj.dm });
  await famRaceSend([famMqttPublish(wire, topic), ntfy]);
  _push.catch(() => {});
  // DM alerts topic is per-pair; ASCII header only (Greek headers throw)
  famFetchTimeout('https://ntfy.sh/' + topic + '-alerts', { method:'POST', headers:{'Title':'DM','Priority':'4','Tags':'speech_balloon'}, body:'New encrypted message' },10000).catch(()=>{});
  famMerge([clean]);
}
async function famPollDMs() {
  const f = fam(); if (!f.code || !f.name) return;
  for (const peer of famMembers().filter((n) => n !== f.name)) {
    try {
      const topic = await famDMTopic(peer);
      const res = await famFetchTimeout('https://ntfy.sh/' + topic + '/json?poll=1&since=all', {}, 10000);
      if (!res.ok) continue;
      const txt = await res.text(); const msgs = [];
      txt.split('\n').forEach((line) => { try { const ev = JSON.parse(line);
        if (ev.event === 'message' && ev.message) msgs.push(JSON.parse(ev.message)); } catch (e) {} });
      if (msgs.length) famMerge(msgs);
    } catch (e) {}
  }
}
const famInviteLink = () => location.origin + location.pathname + '#family=' + fam().code;
const _decrypting = new Set();
function famMerge(list) {
  const f = fam();
  // v53: decrypt envelopes first; old plaintext passes through unchanged.
  const plain = [];
  (list || []).forEach((m) => {
    if (m && m.enc === 1 && m.id && m.ct) {
      if (f.msgs.some((x) => x.id === m.id) || _decrypting.has(m.id)) return;
      _decrypting.add(m.id);
      famDecryptObj(m).then((obj) => { _decrypting.delete(m.id); if (obj && obj.id === m.id) famMerge([obj]); })
        .catch(() => { _decrypting.delete(m.id); });
    } else plain.push(m);
  });
  list = plain;
  if (f.msgs.some((m) => m.type === 'profile' || m.type === 'profile-request'))
    f.msgs = f.msgs.filter((m) => m.type !== 'profile' && m.type !== 'profile-request');
  const seen = new Set(f.msgs.map((m) => m.id));
  let added = 0; let memberAdded = false;
  (list || []).forEach((m) => {
    if (!m || !m.id) return;
    if (!['chat','shared','comment','sos','profile','profile-request'].includes(m.type)) return;
    if (m.from && famRememberMember(m.from)) memberAdded = true;
    if (m.dm && famRememberMember(m.dm)) memberAdded = true;
    if (Array.isArray(m.members)) m.members.forEach((n) => { if (famRememberMember(n)) memberAdded = true; });
    if (Array.isArray(m.tags)) m.tags.forEach((n) => { if (famRememberMember(n)) memberAdded = true; });
    if (m.type === 'shared' && m.kind === 'birthday' && m.name && famRememberMember(m.name)) memberAdded = true;
    if (m.type === 'profile' && m.from) { const nm = famNormName(m.from); famDiag.lastProfileSeen[nm] = Math.max(famDiag.lastProfileSeen[nm] || 0, m.ts || Date.now()); if (m.phone) { fam().phones = fam().phones || {}; fam().phones[nm] = m.phone; } if (m.birthday) { fam().birthdays = fam().birthdays || {}; fam().birthdays[nm] = m.birthday; } }
    if (m.type === 'profile' || m.type === 'profile-request') {
      // presence only — never stored (spam/lag), but always answered
      if (m.type === 'profile-request' && !famSameName(m.from, f.name) && Date.now()-(m.ts||0) < 5*60000) setTimeout(() => famAnnounceProfile(true), 300); // v49 force: own recent announce must not block answering
      return;
    }
    if (seen.has(m.id)) return;
    if (m.type === 'sos' && m.from !== f.name && Date.now() - (m.ts || 0) < 180000) { setTimeout(() => sosAlarm(m), 50); notify('🆘 SOS από ' + (m.from || 'οικογένεια'), 'Χρειάζεται βοήθεια τώρα!', { tag: 'msg-' + m.id, msgId: m.id, vibrate: [500,200,500,200,500] }); }
    seen.add(m.id); f.msgs.push(m); added++;
    if (m.type === 'chat' && m.from && !famSameName(m.from,f.name) && Date.now()-(m.ts||0) < 10*60000) {
      if (route !== 'family' && route !== 'chat') toast('💬 ' + m.from + ': ' + String(m.text || '📎 συνημμένο').slice(0, 60));
      if ((document.hidden || route !== 'chat') && S.settings.notif.messages !== false && typeof notify === 'function') {
        notify('💬 ' + m.from + ' · Οικογένεια', String(m.text || '📎 Σου έστειλε συνημμένο').slice(0, 120), { tag: 'msg-' + m.id, msgId: m.id });
      }
      try { if (navigator.setAppBadge) navigator.setAppBadge(Math.max(1,famUnread())); } catch (e) {}
    }
    if (m.type === 'comment' && m.from && m.from !== f.name && route !== 'thread') {
      const tagged = Array.isArray(m.tags) && m.tags.some((t)=>famSameName(t,f.name));
      toast((tagged ? '🏷️ ' + m.from + ' σε έκανε tag: ' : '💬 Σχόλιο από ' + m.from + ': ') +
        String(m.text || '').slice(0, 60));
      if ((document.hidden || tagged) && S.settings.notif.messages !== false) notify(tagged ? '🏷️ Tag από ' + m.from : '💬 Σχόλιο από ' + m.from, String(m.text || '').slice(0, 120), { tag: 'msg-' + m.id, msgId: m.id });
    }
  });
  if (memberAdded) famRosterBackupSave();
  if (memberAdded && !added) { save(); if (route === 'family' || route === 'chat') render(); }
  if (added) {
    f.msgs.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    if (f.msgs.length > 600) f.msgs = f.msgs.slice(-600);
    save();
    if (route === 'family' || route === 'chat') { f.lastSeen = Date.now(); save(); }
    if (['family','chat','home','thread'].includes(route)) { if (window._scrolling) { clearTimeout(window._scrollRenderT); window._scrollRenderT=setTimeout(()=>render(),350); } else render(); }
  }
  return added;
}
async function famFetchTimeout(url, opts, ms) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), ms || 12000) : null;
  try { return await fetch(url, Object.assign({}, opts, ctl ? { signal: ctl.signal } : {})); }
  finally { if (t) clearTimeout(t); }
}
/* v21: dual backend — MQTT over WSS (primary, retained history) + ntfy
   (fallback). Either one working is enough; dedupe by message id. */
let famWS = null, famWSReady = false, famWSQueue = [], famBrokerIdx = 0, famReconnectT = null, famPingT = null, famPollT = null;
const FAM_BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const famBaseTopic = () => famTopic; // tapantaola-<hash>
function famConnState() { return famWSReady ? 'on' : (famStatus === 'ok' ? 'on' : 'off'); }
function famStatusHTML() {
  const on = famConnState() === 'on';
  return '<span class="fam-conn ' + (on ? 'on' : 'off') + '">' + (on ? '🟢 Συνδεδεμένο' : '🔴 Χωρίς σύνδεση — τα μηνύματα κρατιούνται') + '</span>';
}
const mqEnc = (t) => new TextEncoder().encode(t);
const mqRL = (n) => { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return o; };
const mqStr = (t) => { const b = mqEnc(t); return [b.length >> 8, b.length & 255, ...b]; };
const mqPkt = (h, body) => new Uint8Array([h, ...mqRL(body.length), ...body]);
function famMqttConnect() {
  if (!fam().code || typeof WebSocket === 'undefined') return;
  if (famWS && (famWS.readyState === 0 || famWS.readyState === 1)) return;
  const url = FAM_BROKERS[famBrokerIdx % FAM_BROKERS.length];
  let ws;
  try { ws = new WebSocket(url, 'mqtt'); } catch (e) { famBrokerIdx++; return; }
  famWS = ws; ws.binaryType = 'arraybuffer';
  ws.onopen = () => {
    const cid = 'tpo_' + Math.random().toString(36).slice(2, 12);
    try { ws.send(mqPkt(0x10, [...mqStr('MQTT'), 4, 0x02, 0, 60, ...mqStr(cid)])); } catch (e) {}
  };
  ws.onmessage = (ev) => {
    const d = new Uint8Array(ev.data);
    let i = 0;
    while (i < d.length) {
      const type = d[i] & 0xf0; let mult = 1, len = 0, j = i + 1, b;
      do { b = d[j++]; len += (b & 127) * mult; mult *= 128; } while (b & 128);
      const body = d.slice(j, j + len);
      if (type === 0x20) { // CONNACK
        famWSReady = true; famStatus = 'ok';
        try { ws.send(mqPkt(0x82, [0, 1, ...mqStr(famBaseTopic() + '/msg/+'), 0])); } catch (e) {}
        famMembers().filter((n) => n !== fam().name).forEach((peer, ix) => {
          famDMTopic(peer).then((dt) => { try { ws.send(mqPkt(0x82, [0, 2 + ix, ...mqStr(dt + '/msg/+'), 0])); } catch (e) {} }).catch(() => {});
        });
        const q = famWSQueue; famWSQueue = [];
        q.forEach((fn) => { try { fn(); } catch (e) {} });
        clearInterval(famPingT);
        famPingT = setInterval(() => { try { ws.send(new Uint8Array([0xc0, 0])); } catch (e) {} }, 30000);
        if (['chat','family','home'].includes(route)) render();
      } else if (type === 0x30) { // PUBLISH
        try {
          const tl = (body[0] << 8) | body[1];
          const payload = new TextDecoder().decode(body.slice(2 + tl));
          const m = JSON.parse(payload);
          if (m && m.type !== 'ping') famMerge([m]);
        } catch (e) {}
      }
      i = j + len;
    }
  };
  ws.onclose = () => {
    if (famWS === ws) { famWS = null; famWSReady = false; }
    clearInterval(famPingT);
    if (fam().code) { famBrokerIdx++; clearTimeout(famReconnectT); famReconnectT = setTimeout(famMqttConnect, 1000); }
    if (['chat','family'].includes(route)) render();
  };
  ws.onerror = () => { try { ws.close(); } catch (e) {} };
}
function famMqttPublish(obj, baseTopic) {
  return new Promise((resolve, reject) => {
    const send = () => {
      try {
        const topic = (baseTopic || famBaseTopic()) + '/msg/' + String(obj.id).replace(/[^A-Za-z0-9_-]/g, '');
        famWS.send(mqPkt(0x31, [...mqStr(topic), ...mqEnc(JSON.stringify(obj))])); // QoS0 + retained
        resolve(true);
      } catch (e) { reject(e); }
    };
    if (famWSReady && famWS) send();
    else {
      famMqttConnect();
      const t = setTimeout(() => reject(new Error('mqtt-timeout')), 3000);
      famWSQueue.push(() => { clearTimeout(t); send(); });
    }
  });
}
async function famNtfyPublish(obj) {
  const body = JSON.stringify(obj);
  const headers = obj.type === 'sos' ? { 'Priority': '5', 'Tags': 'rotating_light,sos', 'Title': 'SOS' } : {};
  const res = await famFetchTimeout('https://ntfy.sh/' + famTopic, { method: 'POST', headers, body }, 5000);
  if (!res.ok) throw new Error('ntfy ' + res.status);
  return true;
}
async function famAlertPublish(obj) {
  // Human-readable push for closed app via ntfy app subscribed to <topic>-alerts
  try {
    await famEnsureTopic();
    let title = '', body = '', prio = '4', tags = 'speech_balloon';
    if (obj.type === 'sos') { title = 'SOS'; body = 'Χρειάζεται βοήθεια τώρα! Άνοιξε τα Τα Πάντα Όλα.'; prio = '5'; tags = 'rotating_light,sos'; }
    else if (obj.type === 'chat') { title = 'Family'; body = 'New encrypted message'; }
    else if (obj.type === 'comment') { title = 'Comment'; body = 'New encrypted comment'; tags = 'speech_balloon'; }
    else return;
    await famFetchTimeout('https://ntfy.sh/' + famTopic + '-alerts',
      { method: 'POST', headers: { 'Title': title, 'Priority': prio, 'Tags': tags }, body }, 10000);
  } catch (e) {}
}
async function famPublish(obj) {
  if (!fam().code) throw new Error('no-family');
  if (obj.dm) return famPublishDM(obj);
  await famEnsureTopic();
  const clean = famWithRoster(Object.assign({}, obj)); delete clean._status; const _isRetry=!!clean._retry; delete clean._retry;
  if (JSON.stringify(clean).length > 6000) throw new Error('too-big');
  // push starts in parallel, never blocks the send
  let pushPromise = null;
  if (clean.type === 'sos' && !_isRetry) pushPromise = pushNotifyFamily('🆘 SOS από ' + (clean.from || 'οικογένεια'), 'Χρειάζεται βοήθεια τώρα!', true, clean.id);
  else if (clean.type === 'chat' && !clean.dm && !clean.noPush && !_isRetry) pushPromise = pushNotifyFamily('💬 Οικογένεια', 'Έχεις νέο κρυπτογραφημένο μήνυμα.', false, clean.id);
  else if (clean.type === 'comment' && !_isRetry) pushPromise = pushNotifyFamily('💬 Οικογένεια', 'Νέο κρυπτογραφημένο σχόλιο.', false, clean.id);
  famAlertPublish(clean);
  const wire = await famEncryptObj(clean); // v53
  await famRaceSend([famMqttPublish(wire), famNtfyPublish(wire)]);
  famMerge([clean]);
  return pushPromise;
}
async function famPoll(silent, force) {
  const f = fam();
  if (!f.code) return false;
  if (!force && Date.now() - _famPollAt < ((route==='chat'||route==='family') ? 5000 : 20000)) return _famNtfyOk !== false;
  _famPollAt = Date.now();
  await famEnsureTopic();
  try {
    const res = await famFetchTimeout('https://ntfy.sh/' + famTopic + '/json?poll=1&since=all', {}, 10000);
    if (!res.ok) throw new Error('ntfy ' + res.status);
    const text = await res.text();
    const msgs = text.split('\n').filter(Boolean).map((line) => {
      try {
        const env = JSON.parse(line);
        return env && env.event === 'message' && env.message ? JSON.parse(env.message) : null;
      } catch (e) { return null; }
    }).filter(Boolean);
    famStatus = 'ok'; _famNtfyOk = true; _famNtfyAt = Date.now();
    const addedN = famMerge(msgs);
    if (addedN && (route === 'family' || route === 'chat')) render();
    return true;
  } catch (e) {
    _famNtfyOk = false; _famNtfyAt = Date.now();
    if (!famWSReady) famStatus = 'error';
    if (route === 'family' || route === 'chat') render();
    return false;
  }
}
async function famConnect(force) {
  const f = fam();
  if (!f.code) return;
  const code = famNormCode(f.code);
  if (!force && famConnectedCode === code && Date.now() - _famConnectAt < 20000) return; // render-loop guard
  famConnectedCode = code; _famConnectAt = Date.now();
  await famEnsureTopic();
  famMqttConnect();
  famPoll(true, force).then(() => { famAnnounceProfile(); famRequestProfiles(); });
  if (famSSE || typeof EventSource === 'undefined') { /* SSE below */ }
  if (!famSSE && typeof EventSource !== 'undefined') {
    try {
      famSSE = new EventSource('https://ntfy.sh/' + famTopic + '/sse?since=none');
      famSSE.onmessage = (ev) => {
        try {
          const env = JSON.parse(ev.data);
          if (env && env.event === 'message' && env.message) famMerge([JSON.parse(env.message)]);
        } catch (e) {}
      };
      famSSE.onerror = () => {};
    } catch (e) { famSSE = null; }
  }
  clearInterval(famPollT);
  famPollT = setInterval(() => { if (fam().code && !document.hidden) { famPoll(true); famPollDMs(); famRetryPending(); } }, 8000);
}
function famDisconnect() { famWSQueue=[];
  if (famSSE) { try { famSSE.close(); } catch (e) {} famSSE = null; }
  if (famWS) { try { famWS.close(); } catch (e) {} famWS = null; famWSReady = false; }
  clearInterval(famPollT); clearInterval(famPingT); clearTimeout(famReconnectT);
  famTopic = ''; famTopicCode = ''; famConnectedCode = ''; _famConnectAt = 0; _famPollAt = 0; famStatus = '';
}
async function famDiagRefresh() {
  if (fam().code) await famEnsureTopic();
  famDiag.subHost = '';
  try {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub && sub.endpoint) { try { famDiag.subHost = new URL(sub.endpoint).host; } catch (e) { famDiag.subHost = 'ναι'; } }
    }
  } catch (e) {}
  famDiag.subCheckedAt = Date.now();
}
async function famDiagnostics() {
  await famDiagRefresh();
  await famPoll(true, true);
  if (route === 'family' || route === 'chat') render();
  toast('🔍 Έλεγχος έτοιμος — δες την κάρτα «Έλεγχος οικογένειας».');
}
function famDiagHTML() {
  const f = fam(); const pd = S.settings.pushDiag || {};
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'μη υποστηριζόμενο';
  const pushOk = ('serviceWorker' in navigator) && ('PushManager' in window);
  const members = famMembers();
  const row = (k, v) => '<div class="item"><span class="grow muted small">' + k + '</span><strong class="small" style="text-align:right">' + v + '</strong></div>';
  const verdict = !standalone ? '⚠️ Άνοιξε την εφαρμογή από το εικονίδιο στην αρχική οθόνη — αλλιώς το iPhone δεν δίνει push.'
    : perm !== 'granted' ? '⚠️ Λείπει άδεια ειδοποιήσεων σε αυτό το κινητό.'
    : !famDiag.subHost ? '⚠️ Δεν υπάρχει εγγραφή push σε αυτό το κινητό — πάτα «Νέα εγγραφή ειδοποιήσεων».'
    : pd.selfTestAt && !(pd.selfTestSent > 0) ? '⚠️ Η τελευταία δοκιμή έστειλε σε 0 συσκευές — πάτα «Νέα εγγραφή» και ξαναδοκίμασε.'
    : pd.selfTestSent > 0 ? '✅ Η δοκιμή έφτασε σε ' + pd.selfTestSent + ' συσκευή/ές. Τελικός έλεγχος: κλείδωσε το κινητό και ζήτα μήνυμα.'
    : 'ℹ️ Πάτα «Δοκίμασε ειδοποίηση σε εμένα» για να δεις αν χτυπάει.';
  return '<div class="card"><h3>🔍 Έλεγχος οικογένειας</h3><p><strong>' + verdict + '</strong></p>' +
    '<p class="muted small">Σύγκρινε αυτά σε όλα τα κινητά: πρέπει να έχουν <strong>τον ίδιο κωδικό</strong> και ο καθένας <strong>το όνομά του</strong>. ' +
    'Για ειδοποιήσεις κλειστής εφαρμογής: εφαρμογή στην αρχική οθόνη + άδεια ειδοποιήσεων. Αν αργούν: κλείσε Focus/Μην ενοχλείτε και αθόρυβο, και στις Ρυθμίσεις iPhone → Ειδοποιήσεις → Τα Πάντα Όλα βάλε Άμεση παράδοση. Πάτα «Δοκίμασε ειδοποίηση σε εμένα», κλείδωσε το κινητό και δες πόσο γρήγορα χτυπάει.</p>' +
    row('📦 Έκδοση εφαρμογής', String(APP_VERSION)) +
    row('🔐 Κρυπτογράφηση', '✅ μηνύματα, DM, σχόλια, κοινά και αρχεία (AES-GCM)') +
    row('🔑 Κωδικός οικογένειας', esc(f.code || '—')) +
    row('📡 Κανάλι (topic)', esc(famTopic ? famTopic.slice(0, 22) + '…' : '— πάτα Έλεγχος')) +
    row('👤 Το όνομά μου', esc(f.name || '— ΔΕΝ διάλεξες όνομα!')) +
    row('👥 Μέλη (' + members.length + ')', esc(members.join(' · ') || '—')) +
    row('📣 Τελευταία ανακοίνωση προφίλ μου', famClock(famDiag.lastAnnounce)) +
    row('🙋 Τελευταία ζήτηση μελών', famClock(famDiag.lastRequest)) +
    members.filter((n) => !famSameName(n, f.name)).map((n) =>
      row('👀 Τελευταία είδα: ' + esc(n), famDiag.lastProfileSeen[n] ? famClock(famDiag.lastProfileSeen[n]) : 'ποτέ σε αυτή τη συνεδρία')).join('') +
    row('🟢 Ζωντανό κανάλι (MQTT)', famWSReady ? '✅ συνδεδεμένο' : '❌ όχι τώρα') +
    row('📥 Εφεδρικό κανάλι (ntfy)', _famNtfyOk === null ? '—' : (_famNtfyOk ? '✅ δουλεύει · ' : '❌ απέτυχε · ') + famClock(_famNtfyAt)) +
    row('📱 Από αρχική οθόνη (εγκατεστημένη)', standalone ? '✅ ναι' : '⚠️ όχι — άνοιξέ την από το εικονίδιο') +
    row('🔔 Υποστήριξη push', pushOk ? '✅ ναι' : '❌ όχι εδώ') +
    row('🔔 Άδεια ειδοποιήσεων', perm === 'granted' ? '✅ δόθηκε' : '⚠️ ' + esc(perm)) +
    row('📬 Εγγραφή push σε αυτό το κινητό', famDiag.subCheckedAt ? (famDiag.subHost ? '✅ ' + esc(famDiag.subHost) : '❌ καμία') : '— πάτα Έλεγχος') +
    row('🖥️ Τελευταία εγγραφή στον server', pd.subscribeAt ? (pd.subscribeStatus + ' · ' + famClock(pd.subscribeAt) + (pd.subscribeBody ? ' · ' + esc(pd.subscribeBody) : '')) : '— ποτέ') +
    row('📨 Τελευταία ειδοποίηση που έστειλα', pd.notifyAt ? ('χτύπησαν ' + (pd.notifySent || 0) + ' συσκευές' + (pd.notifyTotal != null ? ' από ' + pd.notifyTotal + ' εγγεγραμμένες' : '') + ' · ' + famClock(pd.notifyAt)) : '— ποτέ') +
    row('🔔 Τελευταία δοκιμή σε εμένα', pd.selfTestAt ? ('sent=' + (pd.selfTestSent || 0) + (pd.selfTestTotal != null ? ' / total=' + pd.selfTestTotal : '') + ' · ' + famClock(pd.selfTestAt)) : '— ποτέ') +
    row('♻️ Τελευταία νέα εγγραφή', pd.forceAt ? ((pd.forceOk ? '✅ ' : '❌ ') + famClock(pd.forceAt)) : '— ποτέ') +
    '<button class="btn big" data-act="fam-diag" style="margin-top:10px">🔍 Έλεγχος τώρα</button>' +
    '<button class="btn big" data-act="fam-refresh-members" style="margin-top:8px">🔄 Ανανέωση μελών</button>' +
    '<button class="btn primary big" data-act="fam-push-self" style="margin-top:8px">🔔 Δοκίμασε ειδοποίηση σε εμένα</button>' +
    '<button class="btn big" data-act="push-force" style="margin-top:8px">♻️ Νέα εγγραφή ειδοποιήσεων (διόρθωση)</button>' +
    (perm !== 'granted' ? '<button class="btn big" data-act="push-enable" style="margin-top:8px">🔔 Ενεργοποίηση ειδοποιήσεων</button>' : '') +
    '</div>';
}

function processFamilyHash() {
  const m = String(location.hash || '').match(/family=([A-Za-z0-9-]+)/);
  if (!m) return false;
  const code = famNormCode(m[1]);
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (code.length < 6) { toast('⚠️ Ο σύνδεσμος πρόσκλησης δεν είναι σωστός.'); return false; }
  const f = fam();
  const pretty = code.slice(0, 4) + '-' + code.slice(4);
  if (famNormCode(f.code) !== code) {
    f.code = pretty; f.msgs = []; f.lastSeen = 0; save();
    famDisconnect();
    toast('👨‍👩‍👦‍👦 Μπήκες στην οικογένεια! Διάλεξε ποιος είσαι.');
  }
  go('family');
  famConnect();
  return true;
}
const famUnread = () => fam().msgs.filter((m) =>
  m.from !== fam().name && (m.ts || 0) > (fam().lastSeen || 0) &&
  (m.type === 'chat' || (m.type === 'comment' && Array.isArray(m.tags) && m.tags.includes(fam().name)))).length;
const famTime = (ts) => {
  const d = new Date(ts || 0);
  const day = dstr(d) === todayStr() ? 'σήμερα' : fmtDateShort(dstr(d));
  return day + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
};
const famSize = (n) => {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
};
const famDlBtn = (url, name, kind, enc) => '<button class="btn small-btn fam-dl" data-act="fam-download" data-url="' + esc(url) +
  '" data-name="' + esc(name || 'αρχείο') + '" data-kind="' + esc(kind || 'file') + '"' +
  (enc ? ' data-enc-iv="' + esc(enc.iv) + '" data-enc-mime="' + esc(enc.mime || '') + '"' : '') + '>⬇️ Κατέβασε</button>' +
  (enc ? ' <button class="btn small-btn fam-dl" data-act="fam-open-enc" data-url="' + esc(url) + '" data-name="' + esc(name || 'αρχείο') +
    '" data-enc-iv="' + esc(enc.iv) + '" data-enc-mime="' + esc(enc.mime || '') + '">↗ Άνοιξε</button>'
    : ' <a class="btn small-btn fam-dl" href="' + esc(url) + '" target="_blank" rel="noopener">↗ Άνοιξε</a>');
/* Old tmpfiles links point to an HTML page, not the file: resolve the
   real direct /dl/<token>/ URL from that page when media fails to load. */
window.famMediaError = async (el) => {
  const url = el.dataset.src || el.src || '';
  if (el.dataset.fixed) { el.outerHTML = '<a class="fam-file" href="' + url + '" target="_blank" rel="noopener">📎 Άνοιξε το αρχείο</a>'; return; }
  el.dataset.fixed = '1';
  try {
    const m = url.match(/tmpfiles\.org\/(?:dl\/)?([A-Za-z0-9]+)\/(.+)$/);
    if (m) {
      const page = await (await fetch('https://tmpfiles.org/' + m[1] + '/' + m[2])).text();
      const hit = page.match(/href="(https:\/\/tmpfiles\.org\/dl\/[^"]+)"/);
      if (hit) { el.src = hit[1]; if (el.tagName === 'VIDEO') el.load(); return; }
    }
  } catch (e) {}
  el.outerHTML = '<a class="fam-file" href="' + url + '" target="_blank" rel="noopener">📎 Άνοιξε το αρχείο</a>';
};
function famAttachmentHTML(a) {
  if (!a || !a.url || !/^https:\/\//.test(a.url)) return '';
  const enc = a.enc && a.enc.iv ? a.enc : null;
  const cached = enc ? _encBlobCache.get(a.url) : null;
  const src = cached || (enc ? '' : a.url);
  const encAttrs = enc && !cached ? ' data-enc-media="' + esc(a.url) + '" data-enc-iv="' + esc(enc.iv) + '" data-enc-mime="' + esc(enc.mime || '') + '"' : '';
  if (enc && !cached) setTimeout(famHydrateEncMedia, 30);
  if (a.kind === 'image') {
    return '<a href="' + esc(src || '#') + '"' + (enc ? ' data-enc-link="1"' : ' target="_blank" rel="noopener"') + '>' +
      '<img class="fam-img"' + (src ? ' src="' + esc(src) + '"' : '') + ' data-src="' + esc(a.url) + '"' + encAttrs + ' alt="' + esc(a.name || 'φωτογραφία') + '" loading="lazy" decoding="async"' + (enc ? '' : ' onerror="famMediaError(this)"') + '></a>' +
      (enc ? '<div class="muted small">🔒 Κρυπτογραφημένη φωτογραφία</div>' : '') +
      '<div>' + famDlBtn(a.url, a.name || 'φωτογραφία.jpg', 'image', enc) + '</div>';
  }
  if (a.kind === 'audio') return '<div class="fam-voice">🎙️<audio src="' + esc(src) + '"' + encAttrs + ' controls preload="metadata"></audio>' + (a.dur ? '<span class="muted small">' + a.dur + '″</span>' : '') + '</div><div>' + famDlBtn(a.url, a.name || 'φωνητικό.m4a', 'audio', enc) + '</div>';
  if (a.kind === 'video') {
    return '<video class="fam-video"' + (src ? ' src="' + esc(src) + '"' : '') + ' data-src="' + esc(a.url) + '"' + encAttrs + ' controls playsinline preload="metadata"' + (enc ? '' : ' onerror="famMediaError(this)"') + '></video>' +
      (enc ? '<div class="muted small">🔒 Κρυπτογραφημένο βίντεο</div>' : '') +
      '<div>' + famDlBtn(a.url, a.name || 'βίντεο.mp4', 'video', enc) + '</div>';
  }
  return '<button class="fam-file" data-act="' + (enc ? 'fam-open-enc' : 'fam-download') + '" data-url="' + esc(a.url) + '" data-name="' + esc(a.name || 'αρχείο') + '" data-kind="file"' +
    (enc ? ' data-enc-iv="' + esc(enc.iv) + '" data-enc-mime="' + esc(enc.mime || '') + '"' : '') + ' style="width:100%;text-align:left">' +
    '<span class="fam-file-ic">' + (enc ? '🔒' : '📄') + '</span><span class="grow"><strong>' + esc(a.name || 'Αρχείο') + '</strong>' +
    '<br><span class="muted small">' + famSize(a.size) + ' · πάτα για άνοιγμα</span></span><span class="chev">›</span></button>' +
    '<div>' + famDlBtn(a.url, a.name || 'αρχείο', 'file', enc) + '</div>';
}
async function famDownload(url, name, kind, enc) {
  toast('⬇️ Κατεβαίνει…');
  try {
    let blob;
    if (enc && enc.iv) blob = await famDecryptFileBlob(url, enc, name); // v53
    else {
      let res;
      try { res = await fetch(url); if (!res.ok) throw new Error('dl'); }
      catch (e1) { res = await fetch(pushServer() + '/media?u=' + encodeURIComponent(url)); if (!res.ok) throw new Error('dl2'); }
      blob = await res.blob();
    }
    const file = (enc && _encFileCache.get(url)) || new File([blob], name, { type: blob.type || 'application/octet-stream' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: name });
        toast('✅ Διάλεξε «Αποθήκευση εικόνας/βίντεο» για να μπει στις Φωτογραφίες σου.');
        return;
      } catch (se) { if (se && se.name === 'AbortError') return; /* gesture lost after decrypt: fall through to download/open */ }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('✅ Κατέβηκε!');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    if (enc && enc.iv) { const u = _encBlobCache.get(url); if (u) { window.open(u, '_blank'); toast('Άνοιξε το αρχείο — κράτα πατημένο και διάλεξε Αποθήκευση.'); } else toast('🔒 Δεν κατέβηκε — έλεγξε ίντερνετ, ίδιο κωδικό οικογένειας και ξαναδοκίμασε.'); return; }
    window.open(url, '_blank');
    toast('Άνοιξε το αρχείο — κράτα πατημένο και διάλεξε Αποθήκευση / Share → Save Image.');
  }
}
function famChatHTML() {
  const f = fam();
  const chats = f.msgs.filter((m) => m.type === 'chat' &&
    (chatConv === 'group' || chatConv === 'list' ? !m.dm
      : (famSameName(m.dm, chatConv) && famSameName(m.from, f.name)) || (famSameName(m.dm, f.name) && famSameName(m.from, chatConv))));
  if (!chats.length) {
    return '<div class="card"><p class="muted" style="margin:0">Δεν υπάρχουν μηνύματα ακόμα. Γράψε το πρώτο! 💬<br>' +
      'Με το 📎 στέλνεις φωτογραφίες, βίντεο και αρχεία.</p></div>';
  }
  const shown = chats.slice(-chatLimit);
  const _cc = {}; f.msgs.forEach((x)=>{ if(x.type==='comment'&&x.targetId) _cc[x.targetId]=(_cc[x.targetId]||0)+1; });
  return (chats.length > shown.length ? '<button class="btn big" data-act="chat-older">⬆️ Φόρτωσε παλαιότερα μηνύματα (' + (chats.length - shown.length) + ' ακόμα)</button>' : '') +
    '<div class="fam-chat">' + shown.map((m) => {
    const mine = m.from === f.name;
    const nComments = _cc[m.id] || 0;
    return '<div class="fam-row' + (mine ? ' mine' : '') + '"><div class="fam-bubble' + (mine ? ' mine' : '') + '">' +
      (mine ? '' : '<div class="fam-from">' + esc(m.from || '') + '</div>') +
      famAttachmentHTML(m.attachment) +
      (m.shared ? famSharedCardHTML(m.shared) : (m.text ? '<div class="fam-text">' + esc(m.text) + '</div>' : '')) +
      '<div class="fam-when">' + famTime(m.ts) + (mine && m._status === 'pending' ? ' · ⏳ στέλνεται…' : mine && m._status === 'failed' ? ' · ⚠️ δεν στάλθηκε' : mine ? ' · ✓' : '') + '</div>' +
      (mine && m._status === 'failed' ? '<button class="btn small-btn fam-comments-btn" data-act="fam-resend" data-id="' + esc(m.id) + '">↻ Ξαναστείλε</button>' : '') +
      (m.dm ? '' : '<button class="btn small-btn fam-comments-btn" data-act="thread-open" data-id="' + esc(m.id) + '">' +
      '💬 Σχόλια' + (nComments ? ' (' + nComments + ')' : '') + ' · 🏷️ tag</button>') +
      '</div></div>';
  }).join('') + '</div>';
}
function famSharedItems(kind) {
  return fam().msgs.filter((m) => m.type === 'shared' && m.kind === kind);
}
function famShoppingState() {
  const items = famSharedItems('shopping');
  const doneMap = {};
  famSharedItems('shopping-done').forEach((m) => { doneMap[m.refId] = !!m.done; });
  return items.map((i) => Object.assign({}, i, { done: !!doneMap[i.id] }));
}

function famFamilyBirthdays(){ const f=fam(); const out=[]; const seen=new Set();
  const add=(name,date,from)=>{ if(!name||!date) return; const k=name+'|'+String(date).slice(5); if(seen.has(k))return; seen.add(k); out.push({name,date,from:from||''}); };
  famSharedItems('birthday').forEach(b=>add(b.name,b.date,b.from));
  Object.entries(f.birthdays||{}).forEach(([n,d])=>add(n,d,n));
  if(f.name&&f.myBirthday) add(f.name,f.myBirthday,f.name);
  return out.sort((a,b)=>nextBirthday(a).localeCompare(nextBirthday(b))); }
function famWeekKey(ts){ const d=new Date(ts||Date.now()); const mon=new Date(d); mon.setDate(d.getDate()-((d.getDay()+6)%7)); return dstr(mon); }
function famAlbumPhotos(){ return fam().msgs.filter(m=>((m.type==='chat'&&!m.dm&&m.attachment&&m.attachment.kind==='image'&&/^https:\/\//.test(m.attachment.url||''))||(m.type==='shared'&&m.kind==='photo'&&/^https:\/\//.test(m.url||'')))).slice().reverse(); }
function famPhotoEnc(m){ return (m.attachment&&m.attachment.enc)||m.enc||null; }
function famPhotoHTML(m,label){ const u=m.attachment?m.attachment.url:m.url; const enc=famPhotoEnc(m);
  const cached=enc?_encBlobCache.get(u):null; if(enc&&!cached) setTimeout(famHydrateEncMedia,30);
  return '<div class="album-item"><a href="'+esc(cached||(enc?'#':u))+'"'+(enc?' data-enc-link="1"':' target="_blank" rel="noopener"')+'><img src="'+esc(cached||(enc?'':u))+'" data-src="'+esc(u)+'"'+(enc&&!cached?' data-enc-media="'+esc(u)+'" data-enc-iv="'+esc(enc.iv)+'" data-enc-mime="'+esc(enc.mime||'')+'"':'')+' alt="" loading="lazy" decoding="async"'+(enc?'':' onerror="famMediaError(this)"')+'></a><span>'+label+'</span>'+famDlBtn(u,'φωτογραφία.jpg','image',enc)+'</div>'; }
function famAlbumHTML(){ const ph=famAlbumPhotos();
  return famMemoriesHTML() + '<div class="card"><h3>📸 Οικογενειακό άλμπουμ</h3><p class="muted small">Φωτογραφίες από το τσατ και όσες ανεβάζετε εδώ. Πάτα για μεγάλη προβολή.</p>'+
  '<button class="btn primary big" data-act="fam-album-add">📸 Πρόσθεσε φωτογραφία στο άλμπουμ</button><input type="file" id="famAlbumInput" accept="image/*" class="hidden">'+
  (ph.length?'<div class="album-grid">'+ph.map(m=>famPhotoHTML(m,esc(m.from||'')+' · '+famTime(m.ts))).join('')+'</div>':'<p class="muted small">Καμία φωτογραφία ακόμα. Στείλε μία στο τσατ ή πρόσθεσέ την εδώ!</p>')+'</div>'; }
function famStepsState(){ const wk=famWeekKey(); const latest={};
  famSharedItems('steps').forEach((x)=>{ if(!x.from||!/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')) return;
    const k=famNormName(x.from).toLocaleLowerCase('el-GR')+'|'+x.date;
    if(!latest[k]||(x.ts||0)>(latest[k].ts||0)) latest[k]=x; });
  const totals={}, today={};
  Object.values(latest).forEach((x)=>{ const nm=famNormName(x.from); const st=Math.max(0,Math.min(100000,Number(x.steps)||0));
    if(famWeekKey(parseD(x.date).getTime())===wk) totals[nm]=(totals[nm]||0)+st;
    if(x.date===todayStr()) today[nm]=st; });
  return { totals, today, rows:Object.entries(totals).sort((a,b)=>b[1]-a[1]) }; }
function famStepsHTML(){ const st=famStepsState(); const mine=st.today[famNormName(fam().name)]||0;
  return '<div class="card"><h3>👟 Πρόκληση βημάτων της εβδομάδας</h3>'+
  '<p class="muted small">Γράψε τα βήματα της ημέρας σου (π.χ. από την εφαρμογή Υγεία/Health του κινητού) και δες ποιος προηγείται. Η εφαρμογή δεν διαβάζει αυτόματα βήματα — τα βάζει ο καθένας μόνος του. Ο πίνακας μηδενίζει κάθε Δευτέρα.</p>'+
  '<label>Τα σημερινά μου βήματα</label><input id="famStepsInput" type="number" inputmode="numeric" min="0" max="100000" placeholder="π.χ. 8500" value="'+(mine||'')+'">'+
  '<button class="btn primary big" data-act="fam-steps-add" style="margin-top:8px">👟 Αποθήκευση βημάτων</button>'+
  (st.rows.length?'<h3 style="margin-top:14px">🏆 Κατάταξη εβδομάδας</h3>'+st.rows.map((r,i)=>'<div class="item"><div class="grow"><strong>'+(i===0?'🥇 ':i===1?'🥈 ':i===2?'🥉 ':'')+esc(r[0])+'</strong>'+(st.today[r[0]]!=null?'<br><span class="muted small">σήμερα '+numFmt(st.today[r[0]])+' βήματα</span>':'')+'</div><strong>'+numFmt(r[1])+'</strong></div>').join('')
   :'<p class="muted small">Κανένα βήμα αυτή την εβδομάδα ακόμα. Ξεκίνα εσύ!</p>')+'</div>'; }
function famMemories(){ const now=new Date(); const md=pad(now.getMonth()+1)+'-'+pad(now.getDate());
  return famAlbumPhotos().filter((m)=>{ const d=new Date(m.ts||0); return isFinite(d)&&d.getFullYear()<now.getFullYear()&&pad(d.getMonth()+1)+'-'+pad(d.getDate())===md; }); }
function famMemoriesHTML(){ const mem=famMemories(); const y=new Date().getFullYear();
  if(!mem.length) return '<div class="card"><h3>📸 Αναμνήσεις οικογένειας — σαν σήμερα</h3><p class="muted small">Όταν υπάρξουν φωτογραφίες οικογένειας από την ίδια μέρα προηγούμενων χρόνων, θα εμφανίζονται εδώ αυτόματα. Οι φωτογραφίες από προσωπικά μηνύματα δεν μπαίνουν ποτέ εδώ.</p></div>';
  return '<div class="card"><h3>📸 Σαν σήμερα — αναμνήσεις οικογένειας</h3><div class="album-grid">'+
   mem.map((m)=>famPhotoHTML(m,esc(m.from||'')+' · πριν '+((y-new Date(m.ts).getFullYear())===1?'1 χρόνο':(y-new Date(m.ts).getFullYear())+' χρόνια')+' · '+famTime(m.ts))).join('')+'</div></div>'; }
function famChallengeHTML(){ const wk=famWeekKey(); const games=[['memory','🧠 Μνήμη'],['reflex','⚡ Αντίδραση'],['quiz','❓ Κουίζ']];
  const chal=games[parseInt(wk.replace(/-/g,''),10)%3];
  const pts={}; const _seenScore=new Set(); famSharedItems('score').filter(x=>famWeekKey(x.ts)===wk&&(!x.game||x.game===chal[0])).forEach(x=>{ if(_seenScore.has(x.id))return; _seenScore.add(x.id); pts[x.from]=(pts[x.from]||0)+Math.min(Number(x.points)||10,100);});
  const rows=Object.entries(pts).sort((a,b)=>b[1]-a[1]);
  return '<div class="card"><h3>🏆 Πρόκληση της εβδομάδας: '+chal[1]+'</h3><p class="muted small">Παίξτε, στείλτε σκορ και μαζέψτε πόντους. Ο πίνακας μηδενίζει κάθε Δευτέρα.</p>'+
  (rows.length?rows.map((r,i)=>'<div class="item"><div class="grow"><strong>'+(i===0?'🥇 ':i===1?'🥈 ':i===2?'🥉 ':'')+esc(r[0])+'</strong></div><strong>'+r[1]+' πόντοι</strong></div>').join(''):'<p class="muted small">Κανένας πόντος αυτή την εβδομάδα ακόμα.</p>')+
  '<button class="btn primary big" data-nav-go="games" style="margin-top:8px">🎮 Παίξε τώρα</button>'+
  '<button class="btn big" data-act="quiz-share" style="margin-top:8px">❓ Στείλε σκορ κουίζ στην οικογένεια</button></div>'; }
function famCommonHTML() {
  const ann = famSharedItems('announcement').slice().reverse();
  const events = famSharedItems('event').filter((e) => !e.date || e.date >= todayStr())
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const bdays = famFamilyBirthdays();
  return (famMemories().length ? famMemoriesHTML() : '') + '<div class="card"><h3>📣 Ανακοίνωση για όλους</h3>' +
    '<textarea id="famAnnText" placeholder="π.χ. Κυριακή τρώμε όλοι μαζί στις 14:00"></textarea>' +
    '<button class="btn primary big" data-act="fam-ann-add" style="margin-top:8px">📣 Βάλε ανακοίνωση</button>' +
    (ann.length ? ann.map((a) => '<div class="item"><div class="grow"><strong>' + esc(a.text) + '</strong>' +
      '<br><span class="muted small">' + esc(a.from || '') + ' · ' + famTime(a.ts) + '</span></div></div>').join('')
      : '<p class="muted small">Καμία ανακοίνωση ακόμα.</p>') + '</div>' +
    '<div class="card"><h3>📅 Κοινό ημερολόγιο</h3>' +
    '<label>Τι;</label><input id="famEventTitle" placeholder="π.χ. Οικογενειακό τραπέζι">' +
    '<label>Πότε;</label><input id="famEventDate" type="date"><label>Ώρα (προαιρετικά)</label><input id="famEventTime" type="time">' +
    '<button class="btn primary big" data-act="fam-event-add" style="margin-top:8px">📅 Πρόσθεσε στο κοινό ημερολόγιο</button>' +
    (events.length ? events.map((e) => '<div class="item"><div class="grow"><strong>' + esc(e.title) + '</strong>' +
      '<br><span class="muted small">' + (e.date ? fmtDate(e.date) + (e.time?' · '+esc(e.time):'') + ' · ' + relDay(e.date) : '') +
      ' · από ' + esc(e.from || '') + '</span></div></div>').join('')
      : '<p class="muted small">Κανένα κοινό γεγονός ακόμα.</p>') + '</div>' +
    '<div class="card"><h3>🎂 Τα γενέθλιά μου</h3><p class="muted small">Βάλτα μία φορά και θα τα βλέπει όλη η οικογένεια, με υπενθύμιση.</p><div class="row" style="gap:8px"><div class="grow"><label>Μέρα</label><select id="myBdayDay">'+bdayDayOptions(fam().myBirthday?Number(fam().myBirthday.slice(8,10)):1)+'</select></div><div class="grow"><label>Μήνας</label><select id="myBdayMonth">'+bdayMonthOptions(fam().myBirthday?Number(fam().myBirthday.slice(5,7)):1)+'</select></div></div><button class="btn primary big" data-act="fam-my-bday" style="margin-top:8px">🎂 Αποθήκευση γενεθλίων μου</button>'+(fam().myBirthday?'<p class="muted small">Τωρινά: '+fmtDate(fam().myBirthday)+'</p>':'')+'</div>'+'<div class="card"><h3>🎂 Γενέθλια οικογένειας</h3>' +
    '<label>Όνομα</label><input id="famBdayName" placeholder="π.χ. Μαμά">' +
    '<div class="row" style="gap:8px"><div class="grow"><label>Μέρα</label><select id="famBdayDay">' + bdayDayOptions(1) + '</select></div>' +
    '<div class="grow"><label>Μήνας</label><select id="famBdayMonth">' + bdayMonthOptions(1) + '</select></div></div>' +
    '<button class="btn primary big" data-act="fam-bday-add" style="margin-top:8px">🎂 Πρόσθεσε κοινά γενέθλια</button>' +
    (bdays.length ? bdays.map((b) => '<div class="item"><div class="grow"><strong>🎂 ' + esc(b.name) + '</strong>' +
      '<br><span class="muted small">' + fmtDate(b.date) + ' · από ' + esc(b.from || '') + '</span></div></div>').join('')
      : '<p class="muted small">Κανένα κοινό γενέθλιο ακόμα.</p>') + '</div>' +
    famChallengeHTML() + famScoresHTML();
}
function famShoppingHTML() {
  const items = famShoppingState();
  const open = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);
  const row = (i) => '<div class="item' + (i.done ? ' done' : '') + '">' +
    '<button class="check' + (i.done ? ' done' : '') + '" data-act="fam-shop-toggle" data-id="' + i.id +
    '" aria-label="Αγοράστηκε: ' + esc(i.title) + '">' + (i.done ? '✓' : '') + '</button>' +
    '<div class="grow"><strong>' + esc(i.title) + '</strong>' +
    '<br><span class="muted small">από ' + esc(i.from || '') + ' · ' + famTime(i.ts) + '</span></div></div>';
  return '<div class="card"><h3>🛒 Κοινά ψώνια σπιτιού</h3>' +
    '<p class="muted small">Ό,τι βάζει ο ένας, το βλέπουν όλοι. Όποιος το αγοράσει, πατάει το ✓.</p>' +
    '<input id="famShopTitle" placeholder="π.χ. Γάλα, ψωμί, αυγά…">' +
    '<button class="btn primary big" data-act="fam-shop-add" style="margin-top:8px">🛒 Πρόσθεσε στα κοινά ψώνια</button>' +
    (open.length ? open.map(row).join('') : '<p class="muted small">Η κοινή λίστα είναι άδεια. 🎉</p>') +
    (done.length ? '<h3 style="margin-top:14px">Αγορασμένα</h3>' + done.map(row).join('') : '') + '</div>';
}
function famProfilePickerHTML() {
  const f = fam();
  return '<div class="card"><h3>👋 Ποιος είσαι;</h3>' +
    '<p class="muted small">Διάλεξε το όνομά σου για να ξέρει η οικογένεια ποιος γράφει. ' +
    'Τα προσωπικά σου (υπενθυμίσεις, στόχοι, σημειώσεις) μένουν μόνο στο δικό σου κινητό.</p>' +
    '<p class="muted small">Γράψε το όνομά σου όπως θες να σε βλέπει η οικογένεια:</p>' +
    '<div class="chips">' + FAM_PROFILES.map((p) =>
      '<button class="chip' + (f.name === p ? ' on' : '') + '" data-act="fam-profile" data-id="' + esc(p) + '">' + esc(p) + '</button>').join('') + '</div>' +
    '<input id="famCustomName" placeholder="Το όνομά σου…">' +
    '<button class="btn primary big" data-act="fam-profile-custom" style="margin-top:8px">Αυτό είναι το όνομά μου</button></div>';
}
VIEWS.family = () => {
  const f = fam();
  if (!f.code) {
    return '<div class="card hero"><div class="hero-label">ΟΙΚΟΓΕΝΕΙΑΚΗ ΚΟΙΝΟΤΗΤΑ</div>' +
      '<div class="phrase">👨‍👩‍👦‍👦 Όλη η οικογένεια, σε μία εφαρμογή</div>' +
      '<p style="margin:8px 0 0">Τσατ, κοινό ημερολόγιο, κοινά ψώνια και ανακοινώσεις — ' +
      'και ο καθένας τα προσωπικά του, μόνο στο δικό του κινητό.</p></div>' +
      '<div class="card"><h3>🏠 Φτιάξε την οικογένειά σου</h3>' +
      '<p class="muted small">Θα δημιουργηθεί ένας μυστικός κωδικός οικογένειας. ' +
      'Στείλε τον σύνδεσμο πρόσκλησης στους γονείς σου και στον αδερφό σου και μπαίνουν αμέσως — χωρίς λογαριασμό, χωρίς κόστος.</p>' +
      '<button class="btn primary big" data-act="fam-create">👨‍👩‍👦‍👦 Δημιουργία οικογένειας</button></div>' +
      '<div class="card"><h3>🔑 Έχεις κωδικό οικογένειας;</h3>' +
      '<input id="famJoinCode" placeholder="π.χ. AB3D-EF5G" autocapitalize="characters">' +
      '<button class="btn big" data-act="fam-join" style="margin-top:8px">Μπες στην οικογένεια</button></div>' +
      '<p class="muted small">🔒 Ο κωδικός είναι το κλειδί: μόνο όποιος τον έχει βλέπει το τσατ και τα κοινά. ' +
      'Μην τον δίνεις έξω από την οικογένεια.</p>';
  }
  if (!f.name) return famProfilePickerHTML();
  const tabs = [['common', '🏠 Κοινή πτέρυγα'], ['album', '📸 Άλμπουμ'], ['challenge', '🏆 Προκλήσεις'], ['shopping', '🛒 Ψώνια']];
  const statusLine = famStatus === 'loading' ? '<p class="muted small">⏳ Συνδέεται…</p>'
    : famStatus === 'error'
      ? '<div class="card" style="border-color:var(--error-line);background:var(--error-bg)">' +
        '<p style="margin:0 0 8px">⚠️ Δεν συνδέθηκε τώρα. Βλέπεις ό,τι έχει αποθηκευτεί στο κινητό σου.</p>' +
        '<button class="btn" data-act="fam-retry">Δοκίμασε ξανά</button></div>'
      : '';
  let body = '';
  if (famTab === 'chat') { famTab = 'common'; }
  if (false) {
    body = famChatHTML() +
      '<div class="fam-composer"><button class="btn fam-attach" data-act="fam-attach" aria-label="Στείλε φωτογραφία, βίντεο ή αρχείο" ' +
      (famUploading ? 'disabled' : '') + '>' + (famUploading ? '⏳' : '📎') + '</button>' +
      '<input id="famChatText" placeholder="Γράψε μήνυμα στην οικογένεια…">' +
      '<button class="btn primary fam-send" data-act="fam-send">➤</button></div>' +
      '<input type="file" id="famFileInput" class="hidden">' +
      '<p class="muted small">📎 Φωτογραφίες, βίντεο και αρχεία μέχρι 100 MB. ' +
      'Ανεβαίνουν σε δωρεάν χώρο με μυστικό σύνδεσμο — τον βλέπει μόνο η οικογένεια.</p>';
  } else if (famTab === 'album') body = famAlbumHTML();
  else if (famTab === 'challenge') body = famStepsHTML() + famChallengeHTML() + famScoresHTML();
  else if (famTab === 'common') body = famCommonHTML();
  else body = famShoppingHTML();
  return famCodeCardHTML() + famSOSHTML() + famMembersHTML() + famDiagHTML() + '<div class="card fam-head"><div class="row"><span class="fam-head-ic">👨‍👩‍👦‍👦</span>' +
    '<span class="grow"><strong>Η οικογένειά μας</strong><br><span class="muted small">Είσαι: ' + esc(f.name) +
    ' · κωδικός <strong>' + esc(f.code) + '</strong></span></span>' +
    '<button class="btn small-btn" data-act="fam-invite">↗ Πρόσκληση</button></div></div>' +
    statusLine +
    '<div class="chips">' + tabs.map((t) =>
      '<button class="chip' + (famTab === t[0] ? ' on' : '') + '" data-act="fam-tab" data-id="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
    body +
    '<div class="card"><h3>🔔 Ειδοποιήσεις</h3>' +
    (typeof Notification !== 'undefined' && Notification.permission === 'granted'
      ? '<p class="small">✅ Ενεργές — μηνύματα και SOS χτυπάνε και με κλειστή εφαρμογή, χωρίς άλλη εφαρμογή.</p>'
      : '<p class="muted small">Για να χτυπάνε μηνύματα και SOS με κλειστή εφαρμογή, δώσε άδεια μία φορά.</p><button class="btn" data-act="push-enable">🔔 Ενεργοποίηση ειδοποιήσεων</button>') +
    '<button class="btn" data-act="fam-notif-test" style="margin-top:8px">Δοκίμασε ειδοποίηση</button></div>' +
    '<div class="card"><h3>⚙️ Οικογένεια</h3>' +
    '<button class="btn big" data-act="fam-invite">↗ Στείλε πρόσκληση στην οικογένεια</button>' +
    '<button class="btn big" data-act="fam-change-name" style="margin-top:8px">✎ Άλλαξε το όνομά μου</button>' +
    '<button class="btn big danger" data-act="fam-leave" style="margin-top:8px">🚪 Φύγε από την οικογένεια</button>' +
    '<p class="muted small">🔒 Μόνο όποιος έχει τον κωδικό βλέπει το τσατ και τα κοινά. ' +
    'Τα προσωπικά σου δεδομένα δεν φεύγουν ποτέ από το κινητό σου. ' +
    'Τα μηνύματα κρατιούνται σε κάθε κινητό· ο διακομιστής κρατάει τα πρόσφατα για να τα πάρει όποιος μπει αργότερα.</p></div>';
};
AFTER.family = () => {
  const f = fam();
  if (f.code && f.name) {
    f.lastSeen = Date.now(); save();
    famConnect(); pushAutoReregister(); famAnnounceProfile(); famRequestProfiles(); // v49: family view announces too
    if (!famDiag.subCheckedAt) famDiagRefresh().then(() => { if (route === 'family') render(); });
    const input = document.getElementById('famFileInput');
    if (input) input.onchange = () => { if (input.files && input.files[0]) famSendFile(input.files[0]); input.value = ''; };
    if (famTab === 'chat') window.scrollTo(0, document.body.scrollHeight);
  }
};

/* ---------- v17: Instagram-style chat, SOS, voice, calls ---------- */
let famRecorder = null, famRecChunks = [], famRecStart = 0, sosAudio = null, sosTimer = null;
function famMembers() {
  const f = fam(); const byKey = new Map();
  const add = (n) => { const nm = famNormName(n); if (nm && !byKey.has(famNameKey(nm))) byKey.set(famNameKey(nm), nm); };
  add(f.name);
  (f.members || []).forEach(add);
  famRosterBackupLoad().forEach(add); // v49: survives state overwrite/quota loss
  (f.msgs || []).forEach((m) => { add(m.from); add(m.dm);
    if (Array.isArray(m.members)) m.members.forEach(add);
    if (Array.isArray(m.tags)) m.tags.forEach(add);
    if (m.type === 'shared' && m.kind === 'birthday') add(m.name); });
  Object.keys(f.phones || {}).forEach(add);
  Object.keys(f.birthdays || {}).forEach(add);
  Object.keys(famDiag.lastProfileSeen || {}).forEach(add);
  return Array.from(byKey.values());
}
function famCodeCardHTML() {
  const f = fam();
  return '<div class="card fam-code-card"><div class="muted small">🔑 ΚΩΔΙΚΟΣ ΟΙΚΟΓΕΝΕΙΑΣ</div>' +
    '<div class="fam-code-big">' + esc(f.code) + '</div>' +
    '<div class="row wrap"><button class="btn" data-act="fam-copy-code">📋 Αντιγραφή κωδικού</button>' +
    '<button class="btn primary" data-act="fam-invite">↗ Στείλε πρόσκληση</button></div>' +
    '<div class="row wrap" style="margin-top:8px">' +
    '<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Μπες στην οικογενειακή μας εφαρμογή: ' + famInviteLink()) + '">💬 WhatsApp</a>' +
    '<a class="btn" href="viber://forward?text=' + encodeURIComponent('Μπες στην οικογενειακή μας εφαρμογή: ' + famInviteLink()) + '">📞 Viber</a>' +
    '<a class="btn" href="sms:?&body=' + encodeURIComponent('Μπες στην οικογενειακή μας εφαρμογή: ' + famInviteLink()) + '">✉️ SMS</a></div>' +
    '<p class="muted small">Δώσε αυτόν τον κωδικό μόνο στην οικογένεια. Με αυτόν μπαίνουν στο τσατ.</p></div>';
}
function famMembersHTML() {
  const f = fam(); const phones = f.phones || {};
  return '<div class="card"><h3>👥 Μέλη & κλήσεις</h3><button class="btn" data-act="fam-refresh-members" style="margin-bottom:8px">🔄 Ανανέωση μελών</button>' + famMembers().map((n) => {
    const ph = phones[n];
    return '<div class="item"><span class="fam-avatar">' + esc(n.slice(0, 1)) + '</span><div class="grow"><strong>' + esc(n) + '</strong>' +
      (n === f.name ? ' <span class="muted small">(εσύ)</span>' : '') +
      '<br><span class="muted small">' + (ph ? esc(ph) : 'χωρίς τηλέφωνο ακόμα') + '</span></div>' +
      (ph && n !== f.name ? '<a class="btn primary" href="tel:' + esc(ph.replace(/[^+0-9]/g, '')) + '">📞 Κάλεσε</a>' : '') + '</div>';
  }).join('') +
  '<label>Το τηλέφωνό σου (για να σε καλούν)</label><input id="famMyPhone" type="tel" placeholder="π.χ. 69x xxx xxxx" value="' + esc(phones[f.name] || '') + '">' +
  '<button class="btn primary big" data-act="fam-save-phone" style="margin-top:8px">📞 Αποθήκευση τηλεφώνου</button>' +
  '<p class="muted small">Η κλήση γίνεται από το τηλέφωνο του κινητού σου (σαν κανονική κλήση).</p></div>';
}
function famSOSHTML() {
  return '<button class="sos-btn" data-act="fam-sos">🆘 SOS — Χρειάζομαι βοήθεια</button>' +
    '<p class="muted small" style="text-align:center">Αν το πατήσεις, τα κινητά της οικογένειας με ανοιχτή εφαρμογή θα χτυπήσουν δυνατά με σειρήνα. ' +
    'Με κλειστή εφαρμογή χτυπάει ειδοποίηση SOS, αρκεί ο καθένας να έχει ενεργοποιήσει ειδοποιήσεις μία φορά (Οικογένεια → 🔍 Έλεγχος) — χωρίς άλλη εφαρμογή.</p>';
}
function sosAlarm(m) {
  if (document.getElementById('sosOverlay')) return;
  const ov = document.createElement('div'); ov.id = 'sosOverlay'; ov.className = 'sos-overlay';
  ov.innerHTML = '<div class="sos-box"><div class="sos-ic">🆘</div><h2>SOS από ' + esc(m.from || 'μέλος οικογένειας') + '!</h2>' +
    '<p>Χρειάζεται βοήθεια τώρα.' + (m.text ? '<br>' + esc(m.text) : '') + '</p>' +
    (fam().phones && fam().phones[m.from] ? '<a class="btn primary big" href="tel:' + esc(String(fam().phones[m.from]).replace(/[^+0-9]/g, '')) + '">📞 Κάλεσέ τον/την τώρα</a>' : '') +
    '<button class="btn big" id="sosDismiss">Το είδα — σταμάτα τον ήχο</button></div>';
  document.body.appendChild(ov);
  try { if (navigator.vibrate) navigator.vibrate([400,150,400,150,800,150,400,150,800]); } catch (e) {}
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      sosAudio = new AC(); const gain = sosAudio.createGain(); gain.gain.value = 0.9; gain.connect(sosAudio.destination);
      let hi = false;
      const beep = () => { if (!sosAudio) return; const o = sosAudio.createOscillator(); o.type = 'square';
        o.frequency.value = hi ? 880 : 620; hi = !hi; o.connect(gain); o.start(); o.stop(sosAudio.currentTime + 0.42); };
      beep(); sosTimer = setInterval(beep, 450);
      setTimeout(() => sosStop(), 60000);
    }
  } catch (e) {}
  document.getElementById('sosDismiss').onclick = () => { sosStop(); ov.remove(); };
}
function sosStop() { if (sosTimer) clearInterval(sosTimer); sosTimer = null;
  if (sosAudio) { try { sosAudio.close(); } catch (e) {} sosAudio = null; }
  try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {} }
async function famSendSOS() {
  const f = fam();
  if (!confirm('🆘 Να σταλεί SOS σε όλη την οικογένεια; Τα κινητά τους θα χτυπήσουν δυνατά.')) return;
  const msg = { type: 'sos', id: uid(), from: f.name, text: 'Χρειάζομαι βοήθεια τώρα!', ts: Date.now() };
  try { const pushPromise = await famPublish(msg);
    famPublish({ type: 'chat', id: uid(), from: f.name, text: '🆘 SOS! Χρειάζομαι βοήθεια τώρα!', ts: Date.now(), noPush: true }).catch(() => {});
    toast('🆘 Το SOS στάλθηκε στην οικογένεια!'); go('chat');
    if (pushPromise) pushPromise.then((pushRes) => toast(pushRes && pushRes.sent > 0
      ? '🆘 Χτύπησαν ' + pushRes.sent + ' συσκευές με κλειστή εφαρμογή!'
      : '⚠️ Καμία συσκευή δεν χτύπησε με κλειστή εφαρμογή — η οικογένεια να ενεργοποιήσει ειδοποιήσεις (Οικογένεια → 🔍 Έλεγχος).'));
  } catch (e) {
    try { await pushNotifyFamily('🆘 SOS από ' + (f.name || 'οικογένεια'), 'Χρειάζεται βοήθεια τώρα!', true, msg.id);
      toast('🆘 Το SOS στάλθηκε με ειδοποίηση!'); go('chat');
    } catch (e2) { toast('⚠️ Το SOS δεν στάλθηκε — έλεγξε το ίντερνετ και κάλεσε τηλεφωνικά!'); }
  }
}
async function famToggleVoice() {
  const btn = document.getElementById('famVoiceBtn');
  if (famRecorder && famRecorder.state === 'recording') { famRecorder.stop(); return; }
  if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') {
    toast('🎙️ Το κινητό δεν υποστηρίζει ηχογράφηση εδώ. Δοκίμασε από Safari.'); return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    famRecChunks = []; famRecStart = Date.now();
    famRecorder = new MediaRecorder(stream);
    famRecorder.ondataavailable = (e) => { if (e.data && e.data.size) famRecChunks.push(e.data); };
    famRecorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const dur = Math.max(1, Math.round((Date.now() - famRecStart) / 1000));
      const type = famRecorder.mimeType || 'audio/mp4';
      const ext = type.includes('webm') ? 'webm' : type.includes('ogg') ? 'ogg' : 'm4a';
      const file = new File(famRecChunks, 'voice.' + ext, { type });
      famRecorder = null; render();
      toast('🎙️ Ανεβαίνει το φωνητικό…');
      try {
        const up = await famUpload(file);
        const vm = { type: 'chat', id: uid(), from: fam().name, text: '', ts: Date.now(),
          attachment: { url: up.url, enc: up.enc, kind: 'audio', name: 'φωνητικό', size: file.size, dur } };
        if (chatConv !== 'group' && chatConv !== 'list') vm.dm = chatConv;
        await famPublish(vm);
        toast('✅ Το φωνητικό στάλθηκε!');
      } catch (e) { toast('⚠️ Το φωνητικό δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      render(); window.scrollTo(0, document.body.scrollHeight);
    };
    famRecorder.start();
    if (btn) { btn.textContent = '⏹️'; btn.classList.add('recording'); }
    toast('🔴 Ηχογραφεί… πάτα ⏹️ για αποστολή');
  } catch (e) { toast('🎙️ Δεν δόθηκε άδεια μικροφώνου. Επίτρεψέ το στις ρυθμίσεις του Safari.'); }
}
VIEWS.chat = () => {
  const f = fam();
  if (!f.code || !f.name) {
    return '<div class="card hero"><div class="hero-label">ΟΙΚΟΓΕΝΕΙΑΚΟ ΤΣΑΤ</div>' +
      '<div class="phrase">💬 Μίλα με την οικογένεια</div>' +
      '<p style="margin:8px 0 0">Πρώτα φτιάξε την οικογένεια ή μπες με κωδικό — μετά εδώ θα είναι το τσατ σας, σαν Instagram.</p></div>' +
      '<button class="btn primary big" data-act="fam-invite">↗ Στείλε πρόσκληση στην οικογένεια</button>' +
      '<button class="btn big" data-nav-go="family" style="margin-top:8px">👨‍👩‍👦‍👦 Πήγαινε στην Οικογένεια</button>';
  }
  if (chatConv === 'list') {
    const convRow = (key, icon, title, sub) => {
      const msgs = f.msgs.filter((m) => m.type === 'chat' &&
        (key === 'group' ? !m.dm : (famSameName(m.dm, key) && famSameName(m.from, f.name)) || (famSameName(m.dm, f.name) && famSameName(m.from, key))));
      const lastM = msgs[msgs.length - 1];
      const unread = msgs.filter((m) => m.from !== f.name && (m.ts || 0) > (f.lastSeen || 0)).length;
      return '<button class="card conv-row" data-act="chat-open" data-id="' + esc(key) + '">' +
        '<span class="fam-avatar big">' + icon + '</span><span class="grow" style="text-align:left"><strong>' + esc(title) + '</strong>' +
        '<br><span class="muted small">' + esc(lastM ? (lastM.from + ': ' + String(lastM.text || '📎 συνημμένο').slice(0, 40)) : sub) + '</span></span>' +
        (unread ? '<span class="badge">' + unread + '</span>' : '') + '<span class="chev">›</span></button>';
    };
    return '<div class="chat-head"><span class="grow"><strong style="font-size:20px">💬 Μηνύματα</strong>' +
      '<br><span class="muted small">🔐 Κρυπτογραφημένα μηνύματα και αρχεία</span><br><span class="made-by-mini">made by George Bourneles</span></span>' +
      '<button class="btn small-btn" data-act="fam-refresh-members">🔄 Ανανέωση μελών</button>' +
      '<button class="btn small-btn primary" data-act="fam-invite">↗ Πρόσκληση</button>' +
      '<button class="btn small-btn sos-mini" data-act="fam-sos">🆘 SOS</button></div>' +
      convRow('group', '👨‍👩‍👦‍👦', 'Η οικογένειά μας', famMembers().join(' · ')) +
      famMembers().filter((n) => n !== f.name).map((n) => convRow(n, esc(n.slice(0, 1)), n, 'Προσωπικό μήνυμα')).join('') +
      '<div class="card"><h3>➕ Πρόσθεσε μέλος με όνομα</h3><p class="muted small">Αν κάποιος δεν εμφανίζεται, γράψε το όνομά του ακριβώς όπως το έβαλε στην εφαρμογή και πάτα Προσθήκη.</p><div class="fam-composer"><input id="famAddMemberName" placeholder="Όνομα μέλους…"><button class="btn primary" data-act="fam-add-member">Προσθήκη</button></div></div>';
  }
  const isDM = chatConv !== 'group';
  return '<div class="chat-head"><button class="btn chat-back" data-act="chat-list" aria-label="Πίσω στα μηνύματα">←</button>' +
    '<span class="fam-avatar big">' + (isDM ? esc(chatConv.slice(0, 1)) : '👨‍👩‍👦‍👦') + '</span>' +
    (isDM ? '<span class="grow"><strong>' + esc(chatConv) + '</strong><br><span class="muted small">🔒 Προσωπική συνομιλία</span></span>'
      : '<button class="grow chat-title-btn" data-act="chat-participants" style="text-align:left"><strong>Η οικογένειά μας ›</strong><br><span class="muted small">' + esc(famMembers().join(' · ')) + '</span></button>') +
    '<button class="btn small-btn" data-nav-go="family">ℹ️ Κωδικός</button></div>' +
    '<div class="chat-status-row">' + famStatusHTML() +
    '<button class="btn small-btn" data-act="fam-notif-test">🔔 Δοκίμασε ειδοποίηση</button>' +
    '<button class="btn small-btn" data-act="fam-diag">🔍 Έλεγχος</button>' +
    '<button class="btn small-btn sos-mini" data-act="fam-sos">🆘 SOS</button></div>' +
    (famStatus === 'error' ? '<div class="card" style="border-color:var(--error-line);background:var(--error-bg)"><p style="margin:0 0 8px">⚠️ Δεν συνδέθηκε τώρα. Τα μηνύματά σου κρατιούνται και ξαναστέλνονται.</p><button class="btn" data-act="fam-retry">Δοκίμασε ξανά</button></div>' : '') +
    famChatHTML() +
    (showParticipants && !isDM ? '<div class="participants-sheet"><div class="participants-card"><div class="row"><h3 class="grow">👥 Μέλη οικογένειας</h3>' +
      '<button class="btn small-btn" data-act="fam-refresh-members">🔄 Ανανέωση μελών</button><button class="btn small-btn" data-act="chat-participants-close">✕</button></div>' +
      famMembers().map((n) => { const ph = (f.phones || {})[n];
        return '<div class="item"><span class="fam-avatar big">' + esc(n.slice(0,1)) + '</span><div class="grow"><strong>' + esc(n) + '</strong>' +
        (n === f.name ? ' <span class="muted small">(εσύ)</span>' : '') +
        '<br><span class="muted small">' + (ph ? esc(ph) : 'χωρίς τηλέφωνο ακόμα') + '</span></div>' +
        (n !== f.name ? '<button class="btn primary" data-act="chat-open" data-id="' + esc(n) + '">💬 Μήνυμα</button>' +
          (ph ? '<a class="btn" href="tel:' + esc(ph.replace(/[^+0-9]/g,'')) + '">📞</a>' : '') : '') + '</div>'; }).join('') +
      '</div></div>' : '') +
    '<div class="fam-composer chat-composer"><button class="btn fam-attach" data-act="fam-attach" aria-label="Φωτογραφία, βίντεο ή αρχείο">' + (famUploading ? '⏳' : '📎') + '</button>' +
    '<input id="famChatText" placeholder="Μήνυμα…" autocomplete="off">' +
    '<button class="btn fam-attach" id="famVoiceBtn" data-act="fam-voice" aria-label="Φωνητικό μήνυμα">🎙️</button>' +
    '<button class="btn primary fam-send" data-act="fam-send">➤</button></div>' +
    '<input type="file" id="famFileInput" class="hidden">';
};
AFTER.chat = () => {
  const f = fam();
  if (!window._famProfileTimer) window._famProfileTimer = setInterval(() => {
    if (document.hidden || !['chat','family'].includes(route)) return;
    famAnnounceProfile(); famRequestProfiles();
  }, 60000);
  if (f.code && f.name) {
    f.lastSeen = Date.now(); save(); famConnect(); famRetryPending(); famPollDMs(); famAnnounceProfile(); famRequestProfiles(); pushAutoReregister();
    const input = document.getElementById('famFileInput');
    if (input) input.onchange = () => { if (input.files && input.files[0]) famSendFile(input.files[0]); input.value = ''; };
    const txt = document.getElementById('famChatText');
    if (txt) txt.addEventListener('keydown', (e) => { if (e.key === 'Enter') famSendChat(); });
    if (window._chatConvShown !== chatConv) { window._chatConvShown = chatConv; window.scrollTo(0, document.body.scrollHeight); }
  }
};
async function famRetryPending() {
  const f = fam();
  const pending = f.msgs.filter((m) => m._status === 'pending' || m._status === 'failed');
  pending.forEach((m) => {
    if(m._retrying) return; m._retrying=true;
    const clean = Object.assign({}, m, {_retry:true}); delete clean._status; delete clean._retrying;
    famPublish(clean).then(() => { delete m._status; save(); if (route === 'chat' || route === 'family') render(); })
      .catch(() => { m._status = 'failed'; save(); }).finally(()=>{ delete m._retrying; });
  });
}
function famHomeEntryHTML() {
  const f = fam();
  const unread = f.code ? famUnread() : 0;
  return '<button class="card feed-entry fam-entry" data-nav-go="family"><span class="feed-entry-ic">👨‍👩‍👦‍👦</span>' +
    '<span class="grow" style="text-align:left"><strong>Οικογένεια</strong>' +
    (unread ? ' <span class="badge">' + unread + '</span>' : '') +
    '<br><span class="muted small">' + (f.code
      ? 'Τσατ · κοινό ημερολόγιο · κοινά ψώνια'
      : 'Φέρε γονείς και αδερφό στην εφαρμογή') + '</span></span>' +
    '<span class="chev">›</span></button>';
}
/* Attachments: downscale images, upload free host with fallbacks. */
async function famDownscaleImage(file) {
  try {
    const bmp = await createImageBitmap(file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale >= 1 && file.size < 1500000) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
  } catch (e) { return file; }
}
async function famUpload(file) {
  // v53: encrypt bytes first — host stores only ciphertext as file.bin
  const sealed = await famEncryptFile(file);
  file = sealed.blob;
  const safeName = 'file.bin';
  const verify = async (url) => { // v54: never accept a host URL that does not serve the exact bytes
    const buf = await famFetchBytes(url);
    if (buf.byteLength !== file.size) throw new Error('verify-size');
    return url;
  };
  const hosts = [
    async () => { // our Cloudflare Worker proxy -> catbox/litterbox (direct file URL)
      const fd = new FormData(); fd.append('file', file, safeName);
      const res = await fetch(pushServer() + '/upload', { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !/^https:\/\//.test(data.url || '')) throw new Error('worker');
      return verify(data.url);
    },
    async () => { // 0x0.st — direct URL
      const fd = new FormData(); fd.append('file', file, safeName);
      const res = await fetch('https://0x0.st', { method: 'POST', body: fd });
      const text = (await res.text()).trim();
      if (!res.ok || !/^https:\/\//.test(text)) throw new Error('0x0');
      return verify(text.split(/\s/)[0]);
    },
    async () => { // uguu.se — direct URL
      const fd = new FormData(); fd.append('files[]', file, safeName);
      const res = await fetch('https://uguu.se/upload.php', { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      const u = data && data.files && data.files[0] && data.files[0].url;
      if (!res.ok || !u) throw new Error('uguu');
      return verify(u);
    },
    async () => { // tmpfiles.org — resolve the real direct link from its page
      const fd = new FormData(); fd.append('file', file, safeName);
      const res = await fetch('https://tmpfiles.org/api/v1/upload', { method: 'POST', body: fd });
      const data = await res.json();
      const pageUrl = data && data.data && data.data.url;
      if (!res.ok || !pageUrl) throw new Error('tmpfiles');
      const page = await (await fetch(pageUrl)).text();
      const hit = page.match(/href="(https:\/\/tmpfiles\.org\/dl\/[^"]+)"/);
      if (!hit) throw new Error('tmpfiles-direct');
      return verify(hit[1]);
    },
    async () => { // filebin.net last — only if GET serves the exact bytes
      const bin = 'tp' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      const url = 'https://filebin.net/' + bin + '/' + encodeURIComponent(safeName);
      const res = await fetch(url, { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' } });
      if (!res.ok) throw new Error('filebin');
      return verify(url);
    }
  ];
  let lastErr = null;
  for (const host of hosts) {
    try { return { url: await host(), enc: sealed.enc }; } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('upload');
}
async function famSendFile(file) {
  const f = fam();
  if (!file || famUploading) return;
  const kind = file.type.startsWith('image/') ? 'image'
    : file.type.startsWith('video/') ? 'video' : 'file';
  if (file.size > 100 * 1048576) {
    toast('⚠️ Το αρχείο είναι πολύ μεγάλο (' + famSize(file.size) + '). Το όριο είναι 100 MB — στείλε μικρότερο βίντεο/αρχείο.');
    return;
  }
  famUploading = true; render();
  toast('📎 Ανεβαίνει…');
  try {
    const toSend = kind === 'image' ? await famDownscaleImage(file) : file;
    const up = await famUpload(toSend);
    const am = { type: 'chat', id: uid(), from: f.name, text: '', ts: Date.now(),
      attachment: { url: up.url, enc: up.enc, kind, name: file.name || (kind === 'image' ? 'φωτογραφία.jpg' : 'αρχείο'), size: toSend.size } };
    if (chatConv !== 'group' && chatConv !== 'list') am.dm = chatConv;
    await famPublish(am);
    toast('✅ Στάλθηκε στην οικογένεια!');
  } catch (e) {
    toast('⚠️ Δεν ανέβηκε το αρχείο. Έλεγξε το ίντερνετ και δοκίμασε ξανά με μικρότερο αρχείο.');
  }
  famUploading = false; render();
  window.scrollTo(0, document.body.scrollHeight);
}
async function famSendChat() {
  const text = val('famChatText');
  if (!text) return;
  const input = document.getElementById('famChatText');
  if (input) input.value = '';
  const msg = { type: 'chat', id: uid(), from: fam().name, text, ts: Date.now(), _status: 'pending' };
  if (chatConv !== 'group' && chatConv !== 'list') msg.dm = chatConv;
  famMerge([msg]); render(); window.scrollTo(0, document.body.scrollHeight);
  // background send — composer is free immediately for the next message
  famPublish(msg).then(() => {
    const stored = fam().msgs.find((m) => m.id === msg.id);
    if (stored && stored._status) { delete stored._status; save(); if (route === 'chat') render(); }
  }).catch(() => {
    const stored = fam().msgs.find((m) => m.id === msg.id);
    if (stored) { stored._status = 'failed'; save(); }
    if (route === 'chat') render();
    toast('⚠️ Δεν στάλθηκε ακόμα — έλεγξε το ίντερνετ και πάτα «↻ Ξαναστείλε» στο μήνυμα.');
  });
}



/* ---------- Μπάντι: in-app assistant (rule-based, free, per-person) ---------- */
let mpantiChat = [];
let mpantiListening = false;
const mpNorm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function mpWeatherPart(tomorrow) {
  const w = S.cache.weather;
  if (!w || !w.current) { fetchWeather(true); fetchMarine(true); return 'Φορτώνω τον καιρό για ' + S.settings.place + '… ρώτα με ξανά σε λίγα δευτερόλεπτα.'; }
  const c = w.current, d = w.daily;
  if (tomorrow && d && d.time && d.time[1]) return 'Αύριο σε ' + S.settings.place + ': ' + weatherText(d.weather_code[1]) + ', ' +
    Math.round(d.temperature_2m_min[1]) + '° έως ' + Math.round(d.temperature_2m_max[1]) + '°C, πιθανότητα βροχής ' +
    (d.precipitation_probability_max[1] != null ? d.precipitation_probability_max[1] + '%' : '—') + '.';
  const sea = seaNow();
  return 'Σήμερα σε ' + S.settings.place + ': ' + Math.round(c.temperature_2m) + '°C, ' + weatherText(c.weather_code).toLowerCase() +
    ', αίσθηση ' + Math.round(c.apparent_temperature) + '°C, υγρασία ' + c.relative_humidity_2m + '%, άνεμος ' + Math.round(c.wind_speed_10m) + ' km/h' +
    (sea && sea.temp != null ? '. Θάλασσα ' + numFmt(Math.round(sea.temp * 10) / 10) + '°C' + (sea.wave != null ? ', κύματα ' + numFmt(Math.round(sea.wave * 100) / 100) + ' μ.' : '') : '') + '.';
}
function mpDayPart(dateStr, label) {
  const items = pendingItems().filter((i) => i.date && i.date <= dateStr && (dateStr === todayStr() || i.date === dateStr));
  const bdays = S.birthdays.filter((b) => nextBirthday(b) === dateStr).map((b) => b.name);
  const famEv = (typeof famSharedItems === 'function' && fam().code)
    ? famSharedItems('event').filter((e) => e.date === dateStr) : [];
  const parts = [];
  parts.push(items.length ? label + ' έχεις ' + items.length + ' εκκρεμότητες: ' +
    items.slice(0, 6).map((i) => i.title + (i.time ? ' (' + i.time + ')' : '')).join(', ') + '.'
    : label + ' δεν έχεις εκκρεμότητες. 🎉');
  if (bdays.length) parts.push('🎂 Γενέθλια ' + label.toLowerCase() + ': ' + bdays.join(', ') + '.');
  const nd = nameDaysOn(dateStr);
  if (nd) parts.push('🎉 Γιορτάζουν ' + label.toLowerCase() + ': ' + nd + '.');
  if (famEv.length) parts.push('👨‍👩‍👦‍👦 Κοινά γεγονότα οικογένειας: ' +
    famEv.map((e) => e.title + (e.time ? ' (' + e.time + ')' : '')).join(', ') + '.');
  return parts.join(' ');
}
function mpMatchPart() {
  if (!myTeam()) return 'Δεν έχεις διαλέξει ομάδα ακόμα — διάλεξε από Ρυθμίσεις → Το προφίλ μου (Παναθηναϊκός, Ολυμπιακός, ΑΕΚ, ΠΑΟΚ, Άρης, άλλη ή καμία) και θα σου λέω τους αγώνες της.';
  const e = nextMatch();
  if (!e) { fetchMatches(true); return 'Φορτώνω τους αγώνες… ρώτα με ξανά σε λίγο ή πάτα Αγώνες.'; }
  const loc = eventLocal(e);
  return 'Επόμενος αγώνας: ' + e.strHomeTeam + ' – ' + e.strAwayTeam + ' (' + (e.strLeague || '') + '), ' +
    fmtDateShort(loc.date) + (loc.time ? ' στις ' + loc.time : '') + ' — ' + relDay(loc.date) + '.';
}
function mpStandingsPart(q) {
  const st = S.cache.standings;
  if (!st) { fetchMatches(true); return 'Φορτώνω τις βαθμολογίες… ρώτα με ξανά σε λίγο.'; }
  const out = [];
  const asked = Object.keys(TEAM_INFO).find((t) => q.includes(mpNorm(t))) || myTeam();
  if (!asked) return 'Δεν έχεις διαλέξει ομάδα — ρώτα με για συγκεκριμένη ομάδα ή διάλεξε από Ρυθμίσεις → Το προφίλ μου (εκεί ψάχνεις και οποιαδήποτε ομάδα).';
  const en = TEAM_INFO[asked] ? TEAM_INFO[asked].en : asked;
  const isT = (name) => new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(name || '');
  const sl = (st.superLeague || []).find((r) => isT(r.strTeam));
  if (sl && !/μπασκετ|euro|ευρωλιγκ/.test(q)) out.push('⚽ Super League: ' + asked + ' είναι ' + sl.intRank + 'ος/η με ' + sl.intPoints + ' βαθμούς (' + sl.intPlayed + ' αγώνες).');
  const gbl = normalizeBasketRows(st.basketLeague).find((r) => isT(r.team));
  if (gbl && !/ποδοσφαιρ|super/.test(q)) out.push('🏀 Greek Basket League: ' + asked + ' ' + gbl.rank + 'ος/η με ' + gbl.points + ' βαθμούς (' + gbl.wins + ' νίκες – ' + gbl.losses + ' ήττες, μερική βαθμολογία δωρεάν πηγής).');
  const euro = normalizeBasketRows(st.euroLeague).find((r) => isT(r.team));
  if (euro && (/euro|ευρωλιγκ/.test(q) || !/μπασκετ|ποδοσφαιρ/.test(q))) out.push('🏆 EuroLeague: ' + asked + ' ' + euro.rank + 'ος με ' + euro.wins + ' νίκες – ' + euro.losses + ' ήττες (μερική βαθμολογία).');
  return out.length ? out.join(' ') : 'Δεν βρήκα βαθμολογία ακόμα — πάτα Αγώνες → Βαθμολογίες για ανανέωση.';
}
function mpantiAnswer(qRaw) {
  const q = mpNorm(qRaw);
  const has = (...ws) => ws.some((w) => q.includes(mpNorm(w)));
  const tomorrow = has('αύριο');
  const parts = [];
  // calculations first (specific)
  if (has('πόσες μέρες', 'σε πόσες μέρες', 'πόσο καιρό') && has('γενέθλ')) {
    const all = S.birthdays.map((b) => ({ b, next: nextBirthday(b) })).sort((a, b2) => a.next.localeCompare(b2.next));
    const named = all.find((x) => q.includes(mpNorm(x.b.name)) || mpNorm(x.b.name).split(' ').some((w) => w.length > 2 && q.includes(w)));
    const pick = named || all[0];
    if (pick) { const n = daysBetween(todayStr(), pick.next);
      parts.push('🎂 Τα γενέθλια του/της ' + pick.b.name + ' είναι ' + (n === 0 ? 'σήμερα!' : n === 1 ? 'αύριο!' : 'σε ' + n + ' μέρες') + ' (' + fmtDate(pick.next) + ').'); }
    else parts.push('Δεν έχεις γενέθλια καταχωρημένα ακόμα.');
  }
  if (has('έξοδα', 'ξόδεψα', 'χρήματα αυτόν τον μήνα', 'πόσα έδωσα')) {
    const ym = todayStr().slice(0, 7);
    const ex = S.expenses.filter((e) => String(e.date).startsWith(ym));
    const total = ex.reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const byCat = {};
    ex.forEach((e) => { byCat[e.category || 'Άλλο'] = (byCat[e.category || 'Άλλο'] || 0) + (Number(e.amount) || 0); });
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3);
    parts.push('💶 Αυτόν τον μήνα έχεις ξοδέψει ' + money(total) + ' σε ' + ex.length + ' έξοδα' +
      (cats.length ? ' — κυρίως: ' + cats.map((c) => c[0] + ' ' + money(c[1])).join(', ') : '') +
      (S.settings.budget ? '. Προϋπολογισμός ' + money(S.settings.budget) + ', μένουν ' + money(S.settings.budget - total) + '.' : '.'));
  }
  if (has('στόχο', 'στόχοι', 'πρόοδο')) {
    const g = (S.goals || []).filter((x) => !x.done);
    parts.push(g.length ? '🎯 Οι στόχοι σου: ' + g.slice(0, 4).map((x) => {
      const cur = Number(x.current) || 0, tar = Number(x.target) || 0;
      const pct = tar > 0 ? Math.min(100, Math.round(cur / tar * 100)) : 0;
      return x.title + ' — ' + goalFmt(x, cur) + ' από ' + goalFmt(x, tar) + ' (' + pct + '%, μένουν ' + goalFmt(x, Math.max(0, tar - cur)) + ')';
    }).join(' · ') + '.' : 'Δεν έχεις ενεργούς στόχους. Βάλε έναν από τους Στόχους!');
  }
  if (has('βαθμολογ', 'θέση') && has('παναθηναϊκ', 'ομάδα', 'βαθμολογ')) parts.push(mpStandingsPart(q));
  else if (has('αγών', 'παίζει', 'σκορ', 'επόμενος αγώνας')) parts.push(mpMatchPart());
  if (has('μέλη', 'ποιοι είναι στην οικογένεια', 'οικογένεια ποιοι')) {
    parts.push(fam().code ? '👨‍👩‍👦‍👦 Μέλη οικογένειας: ' + famMembers().join(', ') + '. Εσύ είσαι ο/η ' + fam().name + '.'
      : 'Δεν είσαι ακόμα σε οικογένεια — πήγαινε Οικογένεια για να φτιάξεις ή να μπεις με κωδικό.');
  }
  if (has('κοινά γεγονότα', 'κοινό ημερολόγιο', 'οικογένεια τι έχουμε')) {
    const ev = fam().code ? famSharedItems('event').filter((e) => !e.date || e.date >= todayStr())
      .sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 5) : [];
    parts.push(ev.length ? '📅 Επόμενα κοινά γεγονότα: ' + ev.map((e) => e.title + ' (' + fmtDateShort(e.date) + (e.time ? ' ' + e.time : '') + ')').join(', ') + '.'
      : 'Δεν υπάρχουν επόμενα κοινά γεγονότα στο οικογενειακό ημερολόγιο.');
  }
  if (has('ψώνια', 'αγοράσ')) {
    const shop = (S.shopping || []).filter((i) => !i.done);
    const famShop = (typeof famShoppingState === 'function' && fam().code) ? famShoppingState().filter((i) => !i.done) : [];
    parts.push((shop.length ? '🛒 Τα ψώνια σου: ' + shop.map((i) => i.title || i.name || i).join(', ') + '. ' : 'Η λίστα ψωνιών σου είναι άδεια. ') +
      (famShop.length ? 'Κοινά ψώνια οικογένειας: ' + famShop.map((i) => i.title).join(', ') + '.' : ''));
  }
  if (has('βήματα', 'ποιος περπάτησε', 'προηγείται')) {
    if (fam().code && typeof famStepsState === 'function') {
      const rows = famStepsState().rows;
      parts.push(rows.length ? '👟 Βήματα εβδομάδας: ' + rows.map((r, i) => (i + 1) + '. ' + r[0] + ' ' + numFmt(r[1])).join(' · ') + '.'
        : '👟 Κανένας δεν έβαλε βήματα αυτή την εβδομάδα ακόμα — Οικογένεια → Προκλήσεις.');
    } else parts.push('👟 Μπες πρώτα στην οικογένεια για την πρόκληση βημάτων.');
  }
  if (has('τι έχω', 'εκκρεμ', 'υπενθύμ', 'πρόγραμμα')) {
    parts.push(mpDayPart(tomorrow ? dstr(addDays(new Date(), 1)) : todayStr(), tomorrow ? 'Αύριο' : 'Σήμερα'));
  }
  if (has('καιρ', 'βροχ', 'θερμοκρασ', 'θάλασσα', 'άνεμ')) parts.push(mpWeatherPart(tomorrow));
  if (parts.length) return parts.join(' ');
  // single-intent fallbacks
  if (has('γεια', 'καλημέρα', 'καλησπέρα', 'hello')) return 'Γεια σου' + (myName() ? ' ' + myName() : '') + '! 👋 Ρώτα με σύνθετα πράγματα: «Τι έχω αύριο και τι καιρό θα κάνει;», «Πόσα ξόδεψα αυτόν τον μήνα;», «Σε πόσες μέρες έχει γενέθλια η μαμά;»';
  if (has('ώρα', 'τι μέρα', 'ημερομηνία', 'σήμερα είναι')) { const n = new Date(); return 'Είναι ' + DAYS[n.getDay()] + ' ' + n.getDate() + ' ' + MONTHS_GEN[n.getMonth()] + ', ώρα ' + pad(n.getHours()) + ':' + pad(n.getMinutes()) + '.'; }
  if (has('γενέθλ', 'γιορτάζ', 'γιορτή')) {
    const soon = S.birthdays.map((b) => ({ b, next: nextBirthday(b) }))
      .filter((x) => daysBetween(todayStr(), x.next) <= 7).sort((a, b2) => a.next.localeCompare(b2.next));
    const nd = nameDaysOn(todayStr());
    let out = soon.length ? 'Γενέθλια αυτή την εβδομάδα: ' + soon.map((x) => x.b.name + ' (' + relDay(x.next) + ')').join(', ') + '.'
      : 'Δεν έχεις γενέθλια αυτή την εβδομάδα στα στοιχεία σου.';
    if (nd) out += ' Σήμερα γιορτάζουν: ' + nd + '.';
    return out;
  }
  if (has('παναθηναϊκ', 'ολυμπιακ', 'αεκ', 'παοκ')) return mpStandingsPart(q) + (myTeam() && q.includes(mpNorm(myTeam())) ? ' ' + mpMatchPart() : '');
  if (has('φωτογραφ', 'βίντεο', 'αρχεί')) return 'Στο 💬 Τσατ πάτα το 📎 κάτω αριστερά και διάλεξε φωτογραφία, βίντεο ή αρχείο. Για φωνητικό πάτα το 🎙️.';
  if (has('sos', 'κίνδυνο')) return 'Το 🆘 SOS είναι στο Τσατ (πάνω δεξιά) και στην Οικογένεια. Χτυπάει τα κινητά της οικογένειας με σειρήνα, και με κλειστή εφαρμογή όσους έχουν δώσει άδεια ειδοποιήσεων.';
  if (has('εγκατάστασ', 'android', 'samsung', 'iphone', 'αρχική οθόνη')) return 'Android/Chrome: τρεις τελείες ⋮ → «Εγκατάσταση εφαρμογής». Samsung Internet: μενού ≡ → «Προσθήκη σελίδας σε» → «Αρχική οθόνη». iPhone/Safari: Share → Add to Home Screen → Add. Αναλυτικά: Περισσότερα → Εγκατάσταση στο κινητό.';
  if (has('κωδικ', 'πρόσκληση')) return fam().code
    ? 'Ο κωδικός οικογένειάς σου είναι ' + fam().code + '. Τον βλέπεις μεγάλο στην Οικογένεια — από εκεί στέλνεις και πρόσκληση. Δώσε τον μόνο στην οικογένεια!'
    : 'Δεν είσαι ακόμα σε οικογένεια. Πήγαινε Οικογένεια → Δημιουργία οικογένειας, ή βάλε τον κωδικό που σου έδωσαν.';
  if (has('fun fact', 'γεγονός', 'ξέρεις')) { const vf = visibleFunFacts(); const f = vf[Math.floor(Math.random() * vf.length)]; return '💡 ' + f[1]; }
  if (has('φράση')) return '«' + phraseOfDay() + '»';
  if (has('τραγούδι', 'μουσική')) { const sng = songOfDay(); return '🎵 Τραγούδι της ημέρας: ' + sng[0] + ' — ' + sng[1] + '. Θα το βρεις στην αρχική για να το ακούσεις στο Spotify.'; }
  if (has('ευχαριστ')) return 'Παρακαλώ! 😊 Ό,τι άλλο χρειαστείς, εδώ είμαι.';
  return 'Αυτό δεν το ξέρω ακόμα — είμαι ο Μπάντι της εφαρμογής και απαντάω από τα δικά σου στοιχεία. Δοκίμασε σύνθετα: «Τι έχω αύριο και τι καιρό θα κάνει;», «Πόσα ξόδεψα αυτόν τον μήνα;», «Πώς πάει ο στόχος μου;», «Ποιος προηγείται στα βήματα;»';
}
function mpantiGreekVoices() {
  if (!('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices() || [];
  return all.filter((v) => /^el(?:[-_]|$)/i.test(v.lang || '') || /greek|ελλην/i.test(v.name || ''));
}
function mpantiVoiceScore(v) {
  const n = String(v.name || '').toLowerCase();
  let score = 0;
  if (/^el[-_]gr$/i.test(v.lang || '')) score += 40; else if (/^el/i.test(v.lang || '')) score += 25;
  if (/natural|neural|premium|enhanced|wavenet|online/.test(n)) score += 50;
  if (/siri/.test(n)) score += 35;
  if (/google/.test(n)) score += 25;
  if (/microsoft/.test(n)) score += 15;
  // Known male Greek voices first (Μπάντι), female names lower.
  if (/nikos|νίκος|dimitris|δημήτρης|giorgos|γιώργος|yannis|γιάννης|male|άνδρας|man\b/.test(n)) score += 30;
  if (/melina|μελίνα|elena|ελένη|athina|αθηνά|maria|μαρία|female|γυναίκα|woman/.test(n)) score -= 10;
  if (/compact|eloquence|novelty|robot|zarvox|whisper|bad news|good news|bells|organ|trinoids|cellos|boing|bubbles|deranged|hysterical|pipe organ/.test(n)) score -= 80;
  if (v.default) score += 5;
  if (v.localService) score += 5;
  return score;
}
function mpantiBestVoice() {
  const voices = mpantiGreekVoices().slice().sort((a, b) => mpantiVoiceScore(b) - mpantiVoiceScore(a));
  if (!voices.length) return null;
  const chosen = S.settings.mpantiVoiceName && voices.find((v) => v.name === S.settings.mpantiVoiceName);
  return chosen || voices[0];
}
function mpantiCleanForSpeech(text) {
  let t = String(text || '');
  t = t.replace(/https?:\/\/\S+/g, ' ');
  t = t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // markdown links
  t = t.replace(/[*_`#>~|]/g, ' ');
  // Strip emojis / pictographs / dingbats / variation selectors / ZWJ sequences
  try { t = t.replace(/[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F\u200D]/gu, ' '); } catch (e) { t = t.replace(/[^\p{L}\p{N}\s.,;:!?«»()\-–—/%€°]/gu, ' '); }
  t = t.replace(/€/g, ' ευρώ ').replace(/%/g, ' τοις εκατό ').replace(/°C/g, ' βαθμούς ').replace(/°/g, ' βαθμούς ');
  t = t.replace(/\s*[•·▪◦]\s*/g, ', ').replace(/\s*[—–]\s*/g, ', ').replace(/\s*\/\s*/g, ' ή ');
  t = t.replace(/([0-9])\.([0-9]{3}\b)/g, '$1$2'); // 1.250 -> 1250 for TTS
  t = t.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/,{2,}/g, ',').trim();
  if (t && !/[.!?;]$/.test(t)) t += '.';
  return t;
}
function mpantiSpeak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    const clean = mpantiCleanForSpeech(text);
    if (!clean) return;
    window.speechSynthesis.cancel();
    const voice = mpantiBestVoice();
    // Speak sentence by sentence: natural pauses, no giant utterance cut-off.
    const parts = clean.match(/[^.!?;]+[.!?;]*/g) || [clean];
    const chunks = [];
    parts.forEach((part) => {
      let rest = part.trim();
      while (rest.length > 180) {
        let cut = rest.lastIndexOf(',', 180);
        if (cut < 60) cut = rest.lastIndexOf(' ', 180);
        if (cut < 60) cut = 180;
        chunks.push(rest.slice(0, cut + 1).trim());
        rest = rest.slice(cut + 1).trim();
      }
      if (rest) chunks.push(rest);
    });
    chunks.forEach((chunk) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = (voice && voice.lang) || 'el-GR';
      u.rate = 0.95; u.pitch = 0.9; u.volume = 1;
      if (voice) u.voice = voice;
      window.speechSynthesis.speak(u);
    });
  } catch (e) {}
}
if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
  window.speechSynthesis.addEventListener('voiceschanged', () => { if (route === 'mpanti') render(); });
}
function mpantiVoicePickerHTML() {
  if (!('speechSynthesis' in window)) return '<p class="muted small" style="margin:10px 0 0">Αυτό το κινητό δεν υποστηρίζει φωνή εδώ.</p>';
  const voices = mpantiGreekVoices().slice().sort((a, b) => mpantiVoiceScore(b) - mpantiVoiceScore(a));
  const best = mpantiBestVoice();
  if (!voices.length) return '<p class="muted small" style="margin:10px 0 0">Δεν βρέθηκε ελληνική φωνή ακόμα. Πάτα «Δοκίμασε τη φωνή» — αν ακούγεται ξενική, κατέβασε ελληνική φωνή από τις Ρυθμίσεις του κινητού (iPhone: Settings → Accessibility → Spoken Content → Voices → Greek).</p>' +
    '<div class="actions"><button class="btn" data-act="mpanti-voice-test">🔊 Δοκίμασε τη φωνή</button></div>';
  const opts = voices.map((v) => '<option value="' + esc(v.name) + '"' + (best && v.name === best.name ? ' selected' : '') + '>' +
    esc(v.name) + ' (' + esc(v.lang || 'el') + ')' + (voices[0] && v.name === voices[0].name ? ' ⭐ καλύτερη' : '') + '</option>').join('');
  return '<label style="margin-top:12px">Φωνή του Μπάντι</label>' +
    '<select id="mpantiVoiceSelect" aria-label="Φωνή του Μπάντι">' + opts + '</select>' +
    '<div class="actions"><button class="btn primary" data-act="mpanti-voice-test">🔊 Δοκίμασε τη φωνή</button></div>' +
    '<p class="muted small" style="margin:6px 0 0">Η επιλογή σου μένει αποθηκευμένη σε αυτό το κινητό. Για πιο φυσική φωνή στο iPhone: Settings → Accessibility → Spoken Content → Voices → Greek, κατέβασε την ενισχυμένη (Enhanced).</p>';
}
VIEWS.mpanti = () => {
  const chips = ['Τι έχω αύριο και τι καιρό θα κάνει;', 'Πόσα ξόδεψα αυτόν τον μήνα;', 'Πώς πάει ο στόχος μου;',
    'Πότε είναι ο επόμενος αγώνας και τι θέση είμαστε;', 'Ποιος προηγείται στα βήματα;', 'Ποιοι είναι στην οικογένεια;',
    'Τι κοινά ψώνια έχουμε;', 'Πες μου ένα fun fact'];
  const bubbles = mpantiChat.length ? mpantiChat.map((m) =>
    '<div class="fam-row' + (m.me ? ' mine' : '') + '"><div class="fam-bubble' + (m.me ? ' mine' : '') + '">' +
    (m.me ? '' : '<div class="fam-from">🤖 Μπάντι</div>') + '<div class="fam-text">' + esc(m.text) + '</div></div></div>').join('')
    : '<div class="card"><p style="margin:0">Γεια σου' + (myName() ? ' ' + esc(myName()) : '') + '! Είμαι ο <strong>Μπάντι</strong> 🤖<br>' +
      '<span class="muted small">Ρώτα με σύνθετα πράγματα, με γράψιμο ή με φωνή 🎙️ — καιρό, αγώνες, βαθμολογίες, έξοδα, στόχους, οικογένεια, βήματα.</span></p></div>';
  return '<div class="card"><div class="row"><span class="grow"><strong>🎙️ Φωνητικός Μπάντι</strong><br>' +
    '<span class="muted small">Πάτα το 🎙️ και μίλα. Με ανοιχτή τη φωνή, σου απαντάω και προφορικά στα ελληνικά.</span></span>' +
    '<button class="btn' + (S.settings.mpantiVoice ? ' primary' : '') + '" data-act="mpanti-voice-toggle">' +
    (S.settings.mpantiVoice ? '🔊 Φωνή ανοιχτή' : '🔇 Φωνή κλειστή') + '</button></div>' +
    mpantiVoicePickerHTML() + '</div>' +
    bubbles +
    '<div class="chips" style="margin-top:10px">' + chips.map((c) =>
      '<button class="chip" data-act="mpanti-ask" data-id="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
    '<div class="fam-composer chat-composer">' +
    '<button class="btn fam-attach" data-act="mpanti-mic" aria-label="Ρώτα με φωνή">' + (mpantiListening ? '🔴' : '🎙️') + '</button>' +
    '<input id="mpantiText" placeholder="Ρώτα τον Μπάντι…" autocomplete="off">' +
    '<button class="btn primary fam-send" data-act="mpanti-send">➤</button></div>';
};
function mpantiAsk(q, speak) {
  const text = String(q || '').trim();
  if (!text) return;
  mpantiChat.push({ me: true, text });
  const ans = mpantiAnswer(text);
  mpantiChat.push({ me: false, text: ans });
  if (mpantiChat.length > 40) mpantiChat = mpantiChat.slice(-40);
  render(); window.scrollTo(0, document.body.scrollHeight);
  if (speak || S.settings.mpantiVoice) mpantiSpeak(ans);
}
function mpantiListen() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('🎙️ Εδώ δεν υποστηρίζεται φωνητική ερώτηση. Πάτα το μικρόφωνο στο πληκτρολόγιο του iPhone, μίλα, και πάτα ➤.'); const t = document.getElementById('mpantiText'); if (t) t.focus(); return; }
  try {
    const rec = new SR();
    rec.lang = 'el-GR'; rec.interimResults = false; rec.maxAlternatives = 1;
    mpantiListening = true; render();
    rec.onresult = (e) => {
      const text = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      mpantiListening = false;
      if (text) mpantiAsk(text, true); else render();
    };
    rec.onerror = (e) => { mpantiListening = false; render();
      toast(e && e.error === 'not-allowed' ? '🎙️ Δεν δόθηκε άδεια μικροφώνου.' : '🎙️ Δεν άκουσα καλά. Δοκίμασε ξανά.'); };
    rec.onend = () => { if (mpantiListening) { mpantiListening = false; render(); } };
    rec.start();
  } catch (e) { mpantiListening = false; toast('🎙️ Η φωνητική ερώτηση δεν ξεκίνησε εδώ.'); }
}

AFTER.mpanti = () => {
  const vsel = document.getElementById('mpantiVoiceSelect');
  if (vsel) vsel.addEventListener('change', () => { S.settings.mpantiVoiceName = vsel.value; save(); toast('🎙️ Φωνή αποθηκεύτηκε. Πάτα «Δοκίμασε τη φωνή».'); });
  const txt = document.getElementById('mpantiText');
  if (txt) txt.addEventListener('keydown', (e) => { if (e.key === 'Enter') mpantiAsk(txt.value); });
};

/* ---------- Instagram tracker (per-person handle, v18 privacy) ---------- */
const igEntries = () => (Array.isArray(S.instagram) ? S.instagram : [])
  .filter((e) => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') && Number(e.followers) > 0)
  .slice().sort((a, b) => a.date.localeCompare(b.date));
function igLineChartSVG(entries) {
  if (entries.length < 2) return '';
  const W = 320, H = 130, P = 14;
  const vals = entries.map((e) => Number(e.followers));
  let min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  if (max === min) { max += 1; min = Math.max(0, min - 1); }
  const span = max - min;
  min -= span * 0.15; max += span * 0.15;
  const x = (i) => P + (W - 2 * P) * (entries.length === 1 ? 0.5 : i / (entries.length - 1));
  const y = (v) => H - P - (H - 2 * P) * ((v - min) / (max - min));
  const pts = entries.map((e, i) => x(i).toFixed(1) + ',' + y(Number(e.followers)).toFixed(1)).join(' ');
  const dots = entries.map((e, i) =>
    '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(Number(e.followers)).toFixed(1) + '" r="4" fill="#db2777"/>' +
    '<text x="' + x(i).toFixed(1) + '" y="' + (y(Number(e.followers)) - 9).toFixed(1) +
    '" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">' + numFmt(e.followers) + '</text>').join('');
  return '<svg class="ig-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Γράφημα followers">' +
    '<polyline points="' + pts + '" fill="none" stroke="#db2777" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
    dots + '</svg>' +
    '<div class="row muted small"><span class="grow">' + fmtDateShort(entries[0].date) + '</span>' +
    '<span>' + fmtDateShort(entries[entries.length - 1].date) + '</span></div>';
}
function igViewsBarsHTML(entries) {
  const withViews = entries.filter((e) => Number(e.views) > 0);
  if (!withViews.length) return '';
  const max = Math.max.apply(null, withViews.map((e) => Number(e.views)));
  return '<h3 style="margin-top:16px">👀 Views story ανά καταχώρηση</h3><div class="ig-bars">' +
    withViews.slice(-8).map((e) =>
      '<div class="ig-bar-col"><div class="ig-bar-val">' + numFmt(e.views) + '</div>' +
      '<div class="ig-bar" style="height:' + Math.max(8, Math.round(Number(e.views) / max * 84)) + 'px"></div>' +
      '<div class="muted small">' + fmtDateShort(e.date) + '</div></div>').join('') + '</div>';
}
function igHomeCardHTML() {
  const entries = igEntries();
  if (!entries.length) return '';
  const first = entries[0], last = entries[entries.length - 1];
  const growth = Number(last.followers) - Number(first.followers);
  const best = entries.reduce((mx, e) => Math.max(mx, Number(e.views) || 0), 0);
  return '<button class="card ig-home-card" data-nav-go="instagram">' +
    '<span class="ig-home-ic">📸</span>' +
    '<span class="grow" style="text-align:left"><strong>Instagram' + (igHandle() ? ' @' + esc(igHandle()) : '') + '</strong>' +
    '<br><span class="muted small">' + numFmt(last.followers) + ' followers' +
    (growth !== 0 ? ' · ' + (growth > 0 ? '+' : '−') + numFmt(Math.abs(growth)) + ' από ' + fmtDateShort(first.date) : '') +
    (best ? ' · καλύτερο story ' + numFmt(best) + ' views' : '') +
    '</span></span><span class="chev">›</span></button>';
}
VIEWS.instagram = () => {
  const entries = igEntries();
  const first = entries[0], last = entries[entries.length - 1];
  const prev = entries.length > 1 ? entries[entries.length - 2] : null;
  const growthFirst = last && first ? Number(last.followers) - Number(first.followers) : 0;
  const growthPrev = last && prev ? Number(last.followers) - Number(prev.followers) : 0;
  const best = entries.reduce((b, e) => (Number(e.views) || 0) > (b ? Number(b.views) || 0 : 0) ? e : b, null);
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + numFmt(Math.abs(n));
  const handle = igHandle();
  const head = '<div class="card ig-card"><div class="ig-eyebrow">📸 INSTAGRAM</div>' +
    (handle ? '<div class="ig-handle">@' + esc(handle) + '</div>'
      : '<div class="ig-handle">Βάλε το δικό σου Instagram</div>' +
        '<p class="muted small">Γράψε μόνο το username σου για στατιστικά και σύνδεσμο. ' +
        '🔒 Η εφαρμογή δεν ζητάει ποτέ κωδικό Instagram και κανείς άλλος δεν βλέπει το δικό σου.</p>' +
        '<input id="igHandleInput" placeholder="π.χ. maria.pap" autocapitalize="none" autocomplete="off">' +
        '<button class="btn primary big" data-act="ig-handle-save" style="margin-top:8px">📸 Αυτό είναι το Instagram μου</button>') +
    (last
      ? '<div class="ig-big">' + numFmt(last.followers) + ' <span>followers</span></div>' +
        '<div class="muted small">Τελευταία καταχώρηση: ' + fmtDate(last.date) +
        (prev ? ' · ' + signed(growthPrev) + ' από την προηγούμενη' : '') +
        (entries.length > 1 ? ' · ' + signed(growthFirst) + ' συνολικά από ' + fmtDateShort(first.date) +
          (Number(first.followers) ? ' (' + signed(Math.round(growthFirst / Number(first.followers) * 1000) / 10) + '%)' : '') : '') +
        '</div>' +
        (best && Number(best.views) > 0
          ? '<div class="ig-best">🏆 Καλύτερο story: <strong>' + numFmt(best.views) + ' views</strong>' +
            (Number(best.likes) > 0 ? ' · ' + numFmt(best.likes) + ' likes' : '') + ' · ' + fmtDateShort(best.date) + '</div>' : '')
      : '<p>Εδώ θα βλέπεις πώς μεγαλώνει το προφίλ σου. 📈</p>' +
        '<p class="muted small">Βάλε την πρώτη καταχώρηση από κάτω — πόσους followers έχεις σήμερα και, αν θες, τα views/likes του τελευταίου σου story. ' +
        'Μετά θα σου δείχνω γράφημα και πόσο ανέβηκες. Ο Μπάντι μπορεί επίσης να σου τα στέλνει έτοιμα με τον συγχρονισμό.</p>') +
    (handle ? '<div class="actions" style="margin-top:12px"><a class="btn ig-open" target="_blank" rel="noopener" ' +
    'href="https://www.instagram.com/' + esc(handle) + '/">Άνοιξε το Instagram μου ↗</a>' +
    '<button class="btn" data-act="ig-handle-change">✎ Άλλαξε username</button></div>' : '') + '</div>';
  const chart = entries.length >= 2
    ? '<div class="card"><h3>📈 Πορεία followers</h3>' + igLineChartSVG(entries) + igViewsBarsHTML(entries) + '</div>'
    : entries.length === 1
      ? '<div class="card"><p class="muted">Μία καταχώρηση ακόμα και θα εμφανιστεί το γράφημα πορείας σου. 📈</p>' +
        igViewsBarsHTML(entries) + '</div>' : '';
  const form = '<div class="card"><h3>➕ Νέα καταχώρηση</h3>' +
    '<label>Ημερομηνία</label><input type="date" id="igDate" value="' + todayStr() + '">' +
    '<label>Followers</label><input id="igFollowers" inputmode="numeric" autocomplete="off" placeholder="π.χ. 931">' +
    '<div class="row" style="gap:10px"><div class="grow"><label>Views story (προαιρετικά)</label>' +
    '<input id="igViews" inputmode="numeric" autocomplete="off" placeholder="π.χ. 5.373"></div>' +
    '<div class="grow"><label>Likes story (προαιρετικά)</label>' +
    '<input id="igLikes" inputmode="numeric" autocomplete="off" placeholder="π.χ. 54"></div></div>' +
    '<button class="btn primary big" data-act="ig-add" style="margin-top:12px">📸 Καταγραφή</button></div>';
  const history = entries.length
    ? '<div class="card"><h3>Ιστορικό (' + entries.length + ')</h3>' +
      entries.slice().reverse().map((e, i, arr) => {
        const older = arr[i + 1];
        const diff = older ? Number(e.followers) - Number(older.followers) : 0;
        return '<div class="item"><div class="grow"><div class="title">' + numFmt(e.followers) + ' followers' +
          (older && diff !== 0 ? ' <span class="pill' + (diff < 0 ? ' red' : '') + '">' + signed(diff) + '</span>' : '') + '</div>' +
          '<div class="muted small">' + fmtDate(e.date) +
          (Number(e.views) > 0 ? ' · 👀 ' + numFmt(e.views) + ' views' : '') +
          (Number(e.likes) > 0 ? ' · ❤️ ' + numFmt(e.likes) + ' likes' : '') + '</div></div>' +
          '<button class="btn small-btn danger" data-act="ig-del" data-id="' + e.id + '" aria-label="Διαγραφή καταχώρησης">✕</button></div>';
      }).join('') + '</div>'
    : '';
  return head + chart + form + history;
};

/* ---------- «Σαν σήμερα»: photo + note from a year ago ---------- */
function sameDayCardHTML() {
  const now = new Date();
  const has = (ds) => {
    const j = S.journal[ds], ph = S.photos[ds];
    return (j && (j.text || j.mood)) || ph ? { ds, j, ph } : null;
  };
  let found = null, label = '';
  for (let y = 1; y <= 5 && !found; y++) {
    const d = new Date(now.getFullYear() - y, now.getMonth(), now.getDate());
    if (d.getMonth() !== now.getMonth()) continue; // 29 Φεβρουαρίου
    found = has(dstr(d));
    if (found) label = y === 1 ? 'Σαν σήμερα, πριν από έναν χρόνο' : 'Σαν σήμερα, πριν από ' + y + ' χρόνια';
  }
  if (!found) {
    const d = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    if (d.getDate() === now.getDate()) {
      found = has(dstr(d));
      if (found) label = 'Πριν από έναν μήνα, σαν σήμερα';
    }
  }
  if (!found) return '';
  const text = found.j && found.j.text ? String(found.j.text) : '';
  const mood = found.j && found.j.mood ? MOODS[found.j.mood - 1] : '';
  return '<button class="card memory-card" data-act="open-memory" data-date="' + found.ds + '">' +
    (found.ph ? '<img class="memory-img" src="' + found.ph.data + '" alt="">' : '<span class="memory-ic">🕰️</span>') +
    '<span class="grow" style="text-align:left"><strong>🕰️ ' + label + '</strong>' +
    '<br><span class="muted small">' + fmtDate(found.ds) + (mood ? ' · ' + mood : '') + '</span>' +
    (text ? '<br><span class="small">«' + esc(text.length > 180 ? text.slice(0, 180) + '…' : text) + '»</span>' : '') +
    (found.ph && found.ph.caption ? '<br><span class="muted small">' + esc(found.ph.caption) + '</span>' : '') +
    '</span><span class="chev">›</span></button>';
}

/* ---------- Voice note (speech recognition, el-GR) ---------- */
const voiceSupported = () => typeof window !== 'undefined' &&
  !!(window.SpeechRecognition || window.webkitSpeechRecognition);
function voiceBtnHTML(targetId) {
  return '<div class="voice-row"><button class="btn voice-btn" data-act="voice-note" data-target="' + targetId + '">' +
    '🎙️ Μίλα αντί να γράψεις</button>' +
    (voiceSupported() ? ''
      : '<span class="muted small">Αν δεν δουλέψει εδώ, πάτα το μικρόφωνο στο πληκτρολόγιο του iPhone.</span>') +
    '</div>';
}

/* ---------- Goals ---------- */
let goalForm = { id: null, mode: null }; // mode: 'add' | 'set'
function goalLogHTML(g) {
  const log = Array.isArray(g.log) ? g.log : [];
  if (!log.length) return '';
  const last = log.slice(-5).reverse();
  return '<div class="goal-log"><div class="row"><strong class="small grow">Ιστορικό</strong>' +
    '<button class="btn small-btn" data-act="goal-undo" data-id="' + g.id + '">↩ Αναίρεση τελευταίου</button></div>' +
    last.map((e) => '<div class="row small muted" style="padding:3px 0"><span class="grow">' + fmtDateShort(e.date) +
      (e.note ? ' · ' + esc(e.note) : '') + '</span><span>' +
      (e.amount >= 0 ? '+' : '−') + goalFmt(g, Math.abs(e.amount)) +
      ' → ' + goalFmt(g, e.total) + '</span></div>').join('') + '</div>';
}
function goalFormHTML(g) {
  if (goalForm.id !== g.id) return '';
  const adding = goalForm.mode === 'add';
  const u = goalUnit(g);
  return '<div class="goal-amt-form">' +
    '<label>' + (adding ? 'Πόσα πρόσθεσες;' : 'Πόσα έχεις συνολικά τώρα;') + (u && u !== '€' ? ' (' + esc(u) + ')' : '') + '</label>' +
    '<div class="row"><input id="goalAmt" class="grow goal-amt-input" inputmode="decimal" autocomplete="off" ' +
      'placeholder="' + (adding ? 'π.χ. 250' : numFmt(g.current)) + '" aria-label="Ποσό' + (u ? ' σε ' + esc(u) : '') + '">' +
      (u ? '<span class="goal-unit">' + esc(u) + '</span>' : '') + '</div>' +
    (adding ? '<div class="chips" style="margin:10px 0 0">' +
      goalChips(g).map((n) => '<button class="chip" data-act="goal-chip" data-id="' + g.id +
        '" data-amount="' + n + '">+' + n + '</button>').join('') + '</div>' : '') +
    '<div class="row" style="margin-top:10px">' +
      '<button class="btn primary grow" data-act="' + (adding ? 'goal-amt-add' : 'goal-amt-set') + '" data-id="' + g.id + '">' +
        (adding ? '✓ Πρόσθεσέ το' : '✓ Αποθήκευση ποσού') + '</button>' +
      '<button class="btn" data-act="goal-form-close">Άκυρο</button></div></div>';
}
VIEWS.goals = () => '<div class="card"><h3>Νέος στόχος</h3>' +
  '<input id="goalTitle" placeholder="Τι θέλεις να πετύχεις; (π.χ. Να αποταμιεύσω 5.000 ευρώ)">' +
  '<div class="row" style="margin-top:8px"><input type="date" id="goalDate" class="grow">' +
  '<input id="goalTarget" inputmode="decimal" placeholder="Στόχος (π.χ. 5000)" style="width:150px"></div>' +
  '<div class="row" style="margin-top:8px"><input id="goalCurrent" inputmode="decimal" placeholder="Ήδη έχω (προαιρετικά)" class="grow">' +
  '<input id="goalUnit" placeholder="Μονάδα" style="width:130px"></div>' +
  '<div class="chips" style="margin:8px 0 0"><span class="muted small" style="align-self:center">Μονάδα:</span>' +
  ['€', 'followers', 'κιλά', 'χλμ', 'βιβλία', 'προπονήσεις', 'μέρες', 'φορές'].map((u) =>
    '<button class="chip" data-act="goal-unit-chip" data-unit="' + u + '">' + u + '</button>').join('') + '</div>' +
  '<button class="btn primary big" data-act="goal-add" style="margin-top:8px">Προσθήκη στόχου</button></div>' +
  (S.goals.length ? S.goals.map((g) => {
    const numeric = g.target > 0;
    const pctRaw = numeric ? Math.round((g.current / g.target) * 100) : (g.done ? 100 : 0);
    const pctBar = Math.min(100, Math.max(0, pctRaw));
    const remaining = numeric ? g.target - g.current : 0;
    return '<div class="card"><div class="title" style="font-weight:700">🎯 ' + esc(g.title) + (g.done ? ' ✓' : '') + '</div>' +
      (g.date ? '<div class="muted small">Προθεσμία: ' + fmtDate(g.date) + ' · ' + relDay(g.date) + '</div>' : '') +
      (numeric
        ? '<div class="goal-big">' + goalFmt(g, g.current) + ' <span class="muted">από</span> ' + goalFmt(g, g.target) +
            ' <span class="goal-pct">(' + pctRaw + '%)</span></div>' +
          '<div class="progress" style="margin:8px 0"><div style="width:' + pctBar + '%"></div></div>' +
          '<div class="muted small">' + (remaining > 0 ? 'Μένουν ακόμα ' + goalFmt(g, remaining) + ' 💪'
            : remaining < 0 ? '🎉 Ξεπέρασες τον στόχο κατά ' + goalFmt(g, -remaining) + '!'
            : '🎉 Έπιασες ακριβώς τον στόχο!') + '</div>' +
          '<div class="row" style="margin-top:12px">' +
            '<button class="btn primary grow" data-act="goal-form-add" data-id="' + g.id + '">+ Πρόσθεσε' +
              (goalIsMoney(g) ? ' ποσό' : goalUnit(g) ? ' ' + esc(goalUnit(g)) : '') + '</button>' +
            '<button class="btn" data-act="goal-form-set" data-id="' + g.id + '">✎ Διόρθωση' +
              (goalIsMoney(g) ? ' ποσού' : '') + '</button></div>' +
          goalFormHTML(g) + goalLogHTML(g)
        : '<div class="progress" style="margin:10px 0"><div style="width:' + pctBar + '%"></div></div>') +
      '<div class="actions">' +
      (numeric ? '<button class="btn small-btn" data-act="goal-minus" data-id="' + g.id + '" aria-label="Μείον ένα">−1</button>' +
        '<button class="btn small-btn" data-act="goal-plus" data-id="' + g.id + '" aria-label="Συν ένα">+1</button>' : '') +
      '<button class="btn small-btn" data-act="goal-toggle" data-id="' + g.id + '">' + (g.done ? 'Επαναφορά' : 'Ολοκληρώθηκε') + '</button>' +
      '<button class="btn small-btn danger" data-act="goal-del" data-id="' + g.id + '">Διαγραφή</button></div></div>';
  }).join('') : '<div class="card"><p class="muted">Δεν έχεις στόχους ακόμα. Βάλε τον πρώτο!</p></div>');
AFTER.goals = () => { const inp = $('#goalAmt'); if (inp) inp.focus(); };

/* ---------- Money: expenses, budget, bills ---------- */
const EXP_CATS = ['Φαγητό','Καφές/Έξοδος','Μετακίνηση','Σπίτι','Λογαριασμοί','Ρούχα','Υγεία','Διασκέδαση','Αθλητικά','Άλλο'];
VIEWS.money = () => {
  const now = new Date(); const ym = now.getFullYear() + '-' + pad(now.getMonth() + 1);
  const monthExp = S.expenses.filter((e) => String(e.date).startsWith(ym));
  const total = monthExp.reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const byCat = {};
  monthExp.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0); });
  const budget = Number(S.settings.budget) || 0;
  const bills = S.bills.slice().sort((a, b) => String(a.due).localeCompare(String(b.due)));
  return '<div class="card"><h3>' + MONTHS[now.getMonth()] + ' ' + now.getFullYear() + '</h3>' +
    '<div class="big-num">' + money(total) + '</div>' +
    (budget > 0 ? '<div class="progress" style="margin:8px 0"><div style="width:' + Math.min(100, Math.round(total / budget * 100)) + '%"></div></div>' +
      '<p class="muted small">Προϋπολογισμός ' + money(budget) + ' · ' +
      (total <= budget ? 'Μένουν ' + money(budget - total) : '<strong style="color:var(--red)">Ξεπέρασες κατά ' + money(total - budget) + '</strong>') + '</p>'
      : '<p class="muted small">Βάλε μηνιαίο προϋπολογισμό παρακάτω για να βλέπεις πόσα μένουν.</p>') +
    (Object.keys(byCat).length ? '<table><tr><th>Κατηγορία</th><th>Ποσό</th></tr>' +
      Object.entries(byCat).sort((a, b) => b[1] - a[1]).map((kv) => '<tr><td>' + esc(kv[0]) + '</td><td>' + money(kv[1]) + '</td></tr>').join('') + '</table>' : '') +
    '<label>Μηνιαίος προϋπολογισμός (€)</label><div class="row"><input type="text" inputmode="decimal" id="budgetInput" value="' + (budget || '') + '" placeholder="π.χ. 800" class="grow">' +
    '<button class="btn primary" data-act="budget-save">Αποθήκευση</button></div></div>' +

    '<div class="card"><h3>Νέο έξοδο</h3><input id="expTitle" placeholder="Τι αγόρασες / πλήρωσες;">' +
    '<div class="row" style="margin-top:8px"><input type="text" inputmode="decimal" id="expAmount" placeholder="Ποσό €" class="grow">' +
    '<select id="expCat" style="width:150px">' + EXP_CATS.map((c) => '<option>' + c + '</option>').join('') + '</select></div>' +
    '<input type="date" id="expDate" value="' + todayStr() + '" style="margin-top:8px">' +
    '<button class="btn primary big" data-act="exp-add" style="margin-top:8px">Προσθήκη εξόδου</button>' +
    (S.expenses.length ? '<h3 style="margin-top:16px">Έξοδα ('+S.expenses.length+')</h3>' + S.expenses.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 100).map((e) =>
      '<div class="item"><div class="grow"><div class="title">' + esc(e.title) + '</div><div class="muted small">' + esc(e.category) + ' · ' + fmtDateShort(e.date) + '</div></div>' +
      '<strong>' + money(e.amount) + '</strong><button class="btn small-btn danger" data-act="exp-del" data-id="' + e.id + '">✕</button></div>').join('') : '') + '</div>' +

    '<div class="card"><h3>Λογαριασμοί και συνδρομές</h3>' +
    (bills.length ? bills.map((b) => {
      const d = b.due ? daysBetween(todayStr(), b.due) : null;
      return '<div class="item"><button class="check' + (b.paid ? ' done' : '') + '" data-act="bill-toggle" data-id="' + b.id + '">' + (b.paid ? '✓' : '') + '</button>' +
        '<div class="grow"><div class="title"' + (b.paid ? ' style="text-decoration:line-through;color:var(--muted)"' : '') + '>' + esc(b.name) + ' — ' + money(b.amount) + '</div>' +
        '<div class="muted small">' + (b.due ? 'Λήγει ' + fmtDate(b.due) + ' · ' + relDay(b.due) : 'Χωρίς ημερομηνία') +
        (b.repeat ? ' · ' + esc(b.repeat) : '') + (!b.paid && d !== null && d <= 3 ? ' <span class="pill red">Σύντομα!</span>' : '') + '</div></div>' +
        '<button class="btn small-btn danger" data-act="bill-del" data-id="' + b.id + '">✕</button></div>';
    }).join('') : '<p class="muted">Κανένας λογαριασμός. Πρόσθεσε ΔΕΗ, κινητό, συνδρομές κ.λπ.</p>') +
    '<input id="billName" placeholder="Όνομα (π.χ. ΔΕΗ, Netflix, κινητό)" style="margin-top:10px">' +
    '<div class="row" style="margin-top:8px"><input type="text" inputmode="decimal" id="billAmount" placeholder="Ποσό €" class="grow">' +
    '<input type="date" id="billDue" style="width:160px"></div>' +
    '<select id="billRepeat" style="margin-top:8px"><option value="">Μία φορά</option><option>Κάθε μήνα</option><option>Κάθε 2 μήνες</option><option>Κάθε χρόνο</option></select>' +
    '<button class="btn primary big" data-act="bill-add" style="margin-top:8px">Προσθήκη λογαριασμού</button></div>';
};

/* ---------- Shopping ---------- */
VIEWS.shopping = () => '<div class="card"><h3>Λίστα για ψώνια</h3>' +
  '<div class="row"><input id="shopTitle" placeholder="Τι χρειάζεσαι;" class="grow">' +
  '<button class="btn primary" data-act="shop-add">Προσθήκη</button></div>' +
  (S.shopping.length ? S.shopping.slice().sort((a, b) => a.done - b.done).map((x) =>
    '<div class="item"><button class="check' + (x.done ? ' done' : '') + '" data-act="shop-toggle" data-id="' + x.id + '">' + (x.done ? '✓' : '') + '</button>' +
    '<div class="grow title"' + (x.done ? ' style="text-decoration:line-through;color:var(--muted)"' : '') + '>' + esc(x.title) + '</div>' +
    '<button class="btn small-btn danger" data-act="shop-del" data-id="' + x.id + '">✕</button></div>').join('')
    : '<p class="muted">Η λίστα είναι άδεια.</p>') +
  (S.shopping.some((x) => x.done) ? '<button class="btn" data-act="shop-clear" style="margin-top:10px">Καθαρισμός αγορασμένων</button>' : '') + '</div>';

/* ---------- Birthdays & name days ---------- */
VIEWS.people = () => {
  const t = todayStr(); const tom = dstr(addDays(new Date(), 1));
  const list = S.birthdays.map((b) => ({ b, next: nextBirthday(b) })).sort((a, b) => a.next.localeCompare(b.next));
  return '<div class="card"><h3>Γιορτάζουν</h3>' +
    '<p><strong>Σήμερα:</strong> ' + esc(nameDaysOn(t) || '—') + '</p>' +
    '<p><strong>Αύριο:</strong> ' + esc(nameDaysOn(tom) || '—') + '</p>' +
    '<h3 style="margin-top:12px">Επόμενες 7 μέρες</h3>' +
    Array.from({ length: 7 }, (_, i) => {
      const ds = dstr(addDays(new Date(), i + 1));
      return '<div class="item"><div class="grow"><strong>' + DAYS[parseD(ds).getDay()] + ' ' + fmtDateShort(ds) + '</strong>' +
        '<div class="muted small">' + esc(nameDaysOn(ds) || '—') + '</div></div></div>';
    }).join('') + '</div>' +
    '<div class="card"><h3>Γενέθλια</h3>' +
    (list.length ? list.map((x) => {
      const d = daysBetween(t, x.next);
      const age = x.b.date.length === 10 && !x.b.noYear ? Number(x.next.slice(0, 4)) - Number(x.b.date.slice(0, 4)) : null;
      return '<div class="item"><div class="grow"><div class="title">🎂 ' + esc(x.b.name) +
        (d === 0 ? ' <span class="pill red">Σήμερα!</span>' : d <= S.settings.birthdayLeadDays ? ' <span class="pill amber">' + relDay(x.next) + '</span>' : '') + '</div>' +
        '<div class="muted small">' + fmtDateShort(x.next) + ' · ' + relDay(x.next) + (age ? ' · γίνεται ' + age : '') + '</div></div>' +
        '<button class="btn small-btn ics-btn" data-act="bday-ics" data-id="' + x.b.id + '">📅 iPhone</button>' +
        '<button class="btn small-btn danger" data-act="bday-del" data-id="' + x.b.id + '">✕</button></div>';
    }).join('') : '<p class="muted">Δεν έχεις βάλει γενέθλια ακόμα.</p>') +
    '<h4 style="margin-top:14px">🎂 Νέα γενέθλια</h4>' +
    '<input id="bdayName" placeholder="Όνομα" autocomplete="off">' +
    '<div class="row" style="margin-top:8px;gap:8px">' +
    '<label class="grow">Μέρα<select id="bdayDay" style="width:100%">' + bdayDayOptions(new Date().getDate()) + '</select></label>' +
    '<label class="grow">Μήνας<select id="bdayMonth" style="width:100%">' + bdayMonthOptions(new Date().getMonth() + 1) + '</select></label>' +
    '<label class="grow">Έτος (προαιρετικά)<input id="bdayYear" type="number" inputmode="numeric" placeholder="π.χ. 2009" min="1900" max="' + new Date().getFullYear() + '" style="width:100%"></label></div>' +
    '<button class="btn primary big" data-act="bday-add" style="margin-top:8px">🎂 Προσθήκη γενεθλίων</button></div>';
};

/* ---------- Habits ---------- */
function habitStreak(id) {
  const logs = new Set(S.habitLogs[id] || []);
  let streak = 0; let d = new Date();
  if (!logs.has(dstr(d))) d = addDays(d, -1);
  while (logs.has(dstr(d))) { streak++; d = addDays(d, -1); }
  return streak;
}
VIEWS.habits = () => {
  const suggestions = ['Γυμναστική','Διάβασμα 20 λεπτά','Νερό 2 λίτρα','Χωρίς ζάχαρη','Περπάτημα','Ύπνος πριν τις 12'];
  return '<div class="card"><h3>Νέα συνήθεια</h3><div class="row"><input id="habitTitle" placeholder="π.χ. Γυμναστική" class="grow">' +
    '<button class="btn primary" data-act="habit-add">Προσθήκη</button></div>' +
    '<div class="chips" style="margin-top:10px">' + suggestions.filter((s) => !S.habits.some((h) => h.title === s))
      .map((s) => '<button class="chip" data-act="habit-suggest" data-title="' + esc(s) + '">+ ' + esc(s) + '</button>').join('') + '</div></div>' +
    (S.habits.length ? S.habits.map((h) => {
      const done = (S.habitLogs[h.id] || []).includes(todayStr());
      const last7 = Array.from({ length: 7 }, (_, i) => dstr(addDays(new Date(), i - 6)));
      return '<div class="card"><div class="row"><button class="check' + (done ? ' done' : '') + '" data-act="habit-toggle" data-id="' + h.id + '">' + (done ? '✓' : '') + '</button>' +
        '<div class="grow"><div class="title" style="font-weight:700">' + esc(h.title) + '</div>' +
        '<div class="muted small">Σερί: <strong>' + habitStreak(h.id) + ' μέρες</strong> · Σύνολο: ' + (S.habitLogs[h.id] || []).length + '</div>' +
        '<div class="row" style="margin-top:6px">' + last7.map((ds) =>
          '<span class="pill' + ((S.habitLogs[h.id] || []).includes(ds) ? '' : ' grey') + '">' + DAYS[parseD(ds).getDay()].slice(0, 2) + '</span>').join('') + '</div></div>' +
        '<button class="btn small-btn danger" data-act="habit-del" data-id="' + h.id + '">✕</button></div></div>';
    }).join('') : '<div class="card"><p class="muted">Καμία συνήθεια ακόμα. Ξεκίνα με μία μικρή!</p></div>');
};

/* ---------- Journal + photo of the day ---------- */
let journalDate = todayStr();
let journalMood = 0; let journalMoodDate='';
let journalFocus = null;
const MOODS = ['😞','😐','🙂','😀','🤩'];
VIEWS.journal = () => {
  const entry = S.journal[journalDate] || { text: '', mood: 0 };
  if(journalMoodDate!==journalDate){ journalMood = entry.mood || 0; journalMoodDate=journalDate; }
  const last7 = Array.from({ length: 7 }, (_, i) => dstr(addDays(new Date(), i - 6)));
  const photo = S.photos[journalDate];
  const gallery = Object.keys(S.photos).sort().reverse();
  return '<div class="card" id="journalNoteCard"><h3>✎ Σημείωση ημέρας — ' + (journalDate === todayStr() ? 'Σήμερα' : fmtDate(journalDate)) + '</h3>' +
    '<input type="date" id="journalDate" value="' + journalDate + '">' +
    '<label>Πώς νιώθεις;</label><div class="mood-row">' + MOODS.map((m, i) =>
      '<button class="mood-btn' + (journalMood === i + 1 ? ' on' : '') + '" data-mood="' + (i + 1) + '">' + m + '</button>').join('') + '</div>' +
    '<label>Γράψε τη σημείωση της ημέρας</label><textarea id="journalText" placeholder="Τι έγινε σήμερα; Τι έμαθες; Τι σε έκανε χαρούμενο;">' + esc(entry.text || '') + '</textarea>' +
    voiceBtnHTML('journalText') +
    '<button class="btn primary big" data-act="journal-save" style="margin-top:8px">💾 Αποθήκευση σημείωσης</button>' +
    '<h3 style="margin-top:16px">Διάθεση τελευταίων 7 ημερών</h3><div class="mood-bars">' +
    last7.map((ds) => { const m = (S.journal[ds] || {}).mood || 0;
      return '<div class="mood-col"><div class="mood-bar" style="height:' + (m * 14 + 4) + 'px"></div>' + DAYS[parseD(ds).getDay()].slice(0, 2) + '<br>' + (m ? MOODS[m - 1] : '·') + '</div>'; }).join('') + '</div></div>' +

    '<div class="card" id="photoCard"><h3>📷 Φωτογραφία ημέρας</h3>' +
    (photo ? '<img src="' + esc(photo.data) + '" alt="" style="width:100%;border-radius:14px">' +
      '<p class="muted small">' + esc(photo.caption || '') + '</p>' +
      '<button class="btn danger" data-act="photo-del">Διαγραφή φωτογραφίας</button>'
      : '<p class="muted">Δεν έχεις φωτογραφία για αυτή τη μέρα.</p>') +
    '<label>Διάλεξε φωτογραφία</label><input type="file" id="photoInput" accept="image/*">' +
    '<div id="photoPreview"></div>' +
     '<input id="photoCaption" placeholder="Λεζάντα (προαιρετικά)" style="margin-top:8px" value="' + esc(photo?photo.caption||'':'') + '">' +
    '<button class="btn primary big" data-act="photo-add" style="margin-top:8px">💾 Αποθήκευση φωτογραφίας</button>' +
    '<p class="muted small">Η φωτογραφία μικραίνει αυτόματα και μένει μόνο στο κινητό σου.</p></div>' +

    (gallery.length ? '<div class="card"><h3>Γκαλερί</h3><div class="photo-grid">' + gallery.map((ds) =>
      '<figure><img src="' + esc(S.photos[ds].data) + '" alt=""><figcaption>' + fmtDateShort(ds) +
      (S.photos[ds].caption ? ' · ' + esc(S.photos[ds].caption) : '') + '</figcaption></figure>').join('') + '</div></div>' : '');
};
AFTER.journal = () => {
  const pi = $('#photoInput');
  if (pi) pi.onchange = () => {
    const box = $('#photoPreview');
    if (box && pi.files && pi.files[0]) {
      const url = URL.createObjectURL(pi.files[0]);
      box.innerHTML = '<img src="' + url + '" alt="Προεπισκόπηση" style="width:100%;border-radius:14px;margin-top:10px">' +
        '<p class="muted small">Ωραία! Πάτα «Αποθήκευση φωτογραφίας» από κάτω για να μείνει.</p>';
    }
  };
  if (journalFocus === 'note') {
    const ta = $('#journalText');
    if (ta) { ta.scrollIntoView({ block: 'center' }); setTimeout(() => ta.focus(), 60); }
  } else if (journalFocus === 'photo') {
    const card = $('#photoCard');
    if (card) card.scrollIntoView({ block: 'start' });
    if (!S.photos[journalDate] && pi) setTimeout(() => { try { pi.click(); } catch (e) {} }, 80);
  }
  journalFocus = null;
  $('#journalDate').onchange = (e) => { journalDate = e.target.value || todayStr(); render(); };
  $$('[data-mood]').forEach((b) => b.onclick = () => {
    journalMood = Number(b.dataset.mood);
    $$('[data-mood]').forEach((x) => x.classList.toggle('on', Number(x.dataset.mood) === journalMood));
  });
};

/* ---------- Countdowns ---------- */
VIEWS.countdowns = () => '<div class="card"><h3>Νέα αντίστροφη μέτρηση</h3>' +
  '<input id="cdTitle" placeholder="Τι περιμένεις; (π.χ. διακοπές, ντέρμπι)">' +
  '<input type="date" id="cdDate" style="margin-top:8px">' +
  '<button class="btn primary big" data-act="cd-add" style="margin-top:8px">Προσθήκη</button></div>' +
  (S.countdowns.length ? S.countdowns.slice().sort((a, b) => ((a.date<todayStr())-(b.date<todayStr())) || a.date.localeCompare(b.date)).map((c) => {
    const d = daysBetween(todayStr(), c.date);
    return '<div class="card"><div class="row"><div class="grow"><div class="title" style="font-weight:700">' + esc(c.title) + '</div>' +
      '<div class="muted small">' + fmtDate(c.date) + '</div></div>' +
      '<div style="text-align:center"><div class="big-num">' + (d >= 0 ? d : 0) + '</div><div class="muted small">' +
      (d === 0 ? 'Σήμερα!' : d === 1 ? 'μέρα μένει' : d > 1 ? 'μέρες μένουν' : 'πέρασε') + '</div></div>' +
      '<button class="btn small-btn danger" data-act="cd-del" data-id="' + c.id + '">✕</button></div></div>';
  }).join('') : '<div class="card"><p class="muted">Τίποτα ακόμα. Βάλε κάτι που περιμένεις με χαρά!</p></div>');

/* ---------- Documents ---------- */
VIEWS.docs = () => '<div class="card"><h3>Σημαντικά έγγραφα</h3>' +
  '<p class="muted small">Μόνο ημερομηνίες λήξης — ποτέ αριθμούς εγγράφων. Όλα μένουν στο κινητό σου.</p>' +
  (S.docs.length ? S.docs.slice().sort((a, b) => String(a.expiry).localeCompare(String(b.expiry))).map((d) => {
    const days = d.expiry ? daysBetween(todayStr(), d.expiry) : null;
    return '<div class="item"><div class="grow"><div class="title">' + esc(d.name) +
      (days !== null && days < 0 ? ' <span class="pill red">Έληξε!</span>' : days !== null && days <= 60 ? ' <span class="pill amber">Λήγει σύντομα</span>' : '') + '</div>' +
      '<div class="muted small">Λήξη: ' + (d.expiry ? fmtDate(d.expiry) + ' · ' + relDay(d.expiry) : '—') + (d.note ? ' · ' + esc(d.note) : '') + '</div></div>' +
      '<button class="btn small-btn danger" data-act="doc-del" data-id="' + d.id + '">✕</button></div>';
  }).join('') : '<p class="muted">Κανένα έγγραφο. Πρόσθεσε ταυτότητα, δίπλωμα, διαβατήριο κ.λπ.</p>') +
  '<input id="docName" placeholder="Έγγραφο (π.χ. Ταυτότητα)" style="margin-top:10px">' +
  '<label>Ημερομηνία λήξης</label><input type="date" id="docExpiry">' +
  '<input id="docNote" placeholder="Σημείωση (προαιρετικά)" style="margin-top:8px">' +
  '<button class="btn primary big" data-act="doc-add" style="margin-top:8px">Προσθήκη εγγράφου</button></div>';

/* ---------- Tickets & trips ---------- */
VIEWS.tickets = () => '<div class="card"><h3>Εισιτήρια και εκδρομές</h3>' +
  '<p class="muted small">Βάλε αγώνες που θέλεις να πας ή ταξίδια, και θα σου θυμίζω πότε να κλείσεις εισιτήρια.</p>' +
  (S.tickets.length ? S.tickets.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).map((t) =>
    '<div class="item"><button class="check' + (t.booked ? ' done' : '') + '" data-act="ticket-toggle" data-id="' + t.id + '">' + (t.booked ? '✓' : '') + '</button>' +
    '<div class="grow"><div class="title">' + esc(t.title) + (t.booked ? ' <span class="pill">Κλεισμένο</span>' : '') + '</div>' +
    '<div class="muted small">' + (t.date ? fmtDate(t.date) + ' · ' + relDay(t.date) : '') +
    (t.remindDate && !t.booked ? ' · Υπενθύμιση εισιτηρίων: ' + fmtDateShort(t.remindDate) + ' (' + relDay(t.remindDate) + ')' : '') +
    (t.note ? ' · ' + esc(t.note) : '') + '</div></div>' +
    '<button class="btn small-btn danger" data-act="ticket-del" data-id="' + t.id + '">✕</button></div>').join('')
    : '<p class="muted">Τίποτα ακόμα.</p>') +
  '<input id="ticketTitle" placeholder="π.χ. αγώνας της ομάδας μου, ταξίδι Θεσσαλονίκη" style="margin-top:10px">' +
  '<label>Ημερομηνία αγώνα / ταξιδιού</label><input type="date" id="ticketDate">' +
  '<label>Να μου θυμίσεις για εισιτήρια στις</label><input type="date" id="ticketRemind">' +
  '<input id="ticketNote" placeholder="Σημείωση (προαιρετικά)" style="margin-top:8px">' +
  '<button class="btn primary big" data-act="ticket-add" style="margin-top:8px">Προσθήκη</button></div>' +
  (myTeam() ? '<div class="card"><h3>Επόμενος αγώνας ' + esc(myTeam()) + '</h3><div>' + matchLine(nextMatch()) + '</div></div>' : '');

/* ---------- Review ---------- */
VIEWS.review = () => {
  const now = new Date();
  const ym = now.getFullYear() + '-' + pad(now.getMonth() + 1);
  const y = String(now.getFullYear());
  const stats = (prefix, label) => {
    const done = S.items.filter((i) => i.done && String(i.doneDate || '').startsWith(prefix)).length;
    const exp = S.expenses.filter((e) => String(e.date).startsWith(prefix)).reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const journalDays = Object.keys(S.journal).filter((d) => d.startsWith(prefix)).length;
    const moods = Object.entries(S.journal).filter(([d, v]) => d.startsWith(prefix) && v.mood).map(([, v]) => v.mood);
    const avgMood = moods.length ? (moods.reduce((a, b) => a + b, 0) / moods.length).toFixed(1) : '—';
    const habitDays = Object.values(S.habitLogs).flat().filter((d) => d.startsWith(prefix)).length;
    const photos = Object.keys(S.photos).filter((d) => d.startsWith(prefix)).length;
    const cell = (n, l) => '<div class="stat"><div class="n">' + n + '</div><div class="muted small">' + l + '</div></div>';
    return '<div class="card"><h3>' + label + '</h3><div class="stat-grid">' +
      cell(done, 'Ολοκληρωμένες εγγραφές') + cell(money(exp), 'Έξοδα') +
      cell(journalDays, 'Μέρες ημερολογίου') + cell(avgMood + ' / 5', 'Μέση διάθεση') +
      cell(habitDays, 'Συνήθειες που έγιναν') + cell(photos, 'Φωτογραφίες') + '</div></div>';
  };
  const bestStreak = S.habits.reduce((a, h) => Math.max(a, habitStreak(h.id)), 0);
  return stats(ym, MONTHS[now.getMonth()] + ' ' + now.getFullYear()) + stats(y, 'Χρονιά ' + y) +
    '<div class="card"><h3>Στόχοι και συνήθειες</h3><p>Στόχοι ολοκληρωμένοι: <strong>' +
    S.goals.filter((g) => g.done).length + ' / ' + S.goals.length + '</strong><br>Καλύτερο τρέχον σερί συνήθειας: <strong>' +
    bestStreak + ' μέρες</strong></p></div>';
};

/* ---------- Search ---------- */
VIEWS.search = () => '<div class="card"><input id="searchInput" placeholder="Ψάξε σε σημειώσεις, έξοδα, στόχους, έγγραφα…" autocomplete="off">' +
  '<div id="searchResults" style="margin-top:10px"><p class="muted">Γράψε κάτι για να ψάξεις σε όλα.</p></div></div>';
AFTER.search = () => {
  const input = $('#searchInput'); input.focus();
  input.oninput = () => {
    const norm=(x)=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); const q = norm(input.value.trim());
    const box = $('#searchResults');
    if (!q) { box.innerHTML = '<p class="muted">Γράψε κάτι για να ψάξεις σε όλα.</p>'; return; }
    const hit = (s) => norm(s).includes(q);
    const groups = [];
    const items = S.items.filter((i) => hit(i.title) || hit(i.note));
    if (items.length) groups.push(['Εγγραφές', items.map((i) => '<div class="item"><div class="grow"><div class="title">' + esc(i.title) + '</div><div class="muted small">' + esc(TYPE_LABEL[i.type] || '') + (i.date ? ' · ' + fmtDateShort(i.date) : '') + (i.done ? ' · ολοκληρωμένο' : '') + '</div></div></div>').join('')]);
    const goals = S.goals.filter((g) => hit(g.title));
    if (goals.length) groups.push(['Στόχοι', goals.map((g) => '<div class="item"><div class="grow title">' + esc(g.title) + '</div></div>').join('')]);
    const exps = S.expenses.filter((e) => hit(e.title) || hit(e.category));
    if (exps.length) groups.push(['Έξοδα', exps.map((e) => '<div class="item"><div class="grow"><div class="title">' + esc(e.title) + '</div><div class="muted small">' + fmtDateShort(e.date) + '</div></div><strong>' + money(e.amount) + '</strong></div>').join('')]);
    const bdays = S.birthdays.filter((b) => hit(b.name));
    if (bdays.length) groups.push(['Γενέθλια', bdays.map((b) => '<div class="item"><div class="grow title">🎂 ' + esc(b.name) + '</div><div class="muted small">' + fmtDateShort(nextBirthday(b)) + '</div></div>').join('')]);
    const docs = S.docs.filter((d) => hit(d.name) || hit(d.note));
    if (docs.length) groups.push(['Έγγραφα', docs.map((d) => '<div class="item"><div class="grow title">' + esc(d.name) + '</div><div class="muted small">' + (d.expiry ? 'Λήξη ' + fmtDateShort(d.expiry) : '') + '</div></div>').join('')]);
    const journal = Object.entries(S.journal).filter(([, v]) => hit(v.text));
    if (journal.length) groups.push(['Ημερολόγιο', journal.map(([d, v]) => '<div class="item"><div class="grow"><div class="title">' + fmtDate(d) + '</div><div class="muted small">' + esc(String(v.text).slice(0, 120)) + '</div></div></div>').join('')]);
    const shop = S.shopping.filter((x) => hit(x.title));
    if (shop.length) groups.push(['Ψώνια', shop.map((x) => '<div class="item"><div class="grow title">' + esc(x.title) + '</div></div>').join('')]);
    const bills = S.bills.filter((b) => hit(b.name));
    if (bills.length) groups.push(['Λογαριασμοί', bills.map((b) => '<div class="item"><div class="grow title">' + esc(b.name) + '</div><strong>' + money(b.amount) + '</strong></div>').join('')]);
    box.innerHTML = groups.length ? groups.map((g) => '<h3 style="margin-top:14px">' + g[0] + '</h3>' + g[1]).join('')
      : '<p class="muted">Δεν βρέθηκε τίποτα για «' + esc(input.value) + '».</p>';
  };
};

/* ---------- Settings / install ---------- */
VIEWS.settings = () => {
  const n = S.settings.notif;
  const toggle = (key, label) => '<label><input type="checkbox" style="width:auto" data-notif="' + key + '"' + (n[key] ? ' checked' : '') + '> ' + label + '</label>';
  return '<div class="card"><h3>👤 Το προφίλ μου</h3>' +
    '<label>Ομάδα μου</label><select id="profTeamSelect">' + TEAM_CHOICES.map((t) => '<option' + ((S.settings.team || 'Καμία ομάδα') === t ? ' selected' : '') + '>' + t + '</option>').join('') +
    '<option value="__other"' + (S.settings.team && !TEAM_CHOICES.includes(S.settings.team) ? ' selected' : '') + '>Άλλη ομάδα…</option></select>' +
    '<input id="profTeam" value="' + esc(S.settings.team && !TEAM_CHOICES.includes(S.settings.team) ? S.settings.team : '') + '" placeholder="Γράψε άλλη ομάδα (μόνο αν διάλεξες «Άλλη ομάδα…»)" style="margin-top:6px">' +
    '<div class="chips" style="margin-top:8px">' + ['Παναθηναϊκός','Ολυμπιακός','ΑΕΚ','ΠΑΟΚ','Άρης','Καμία ομάδα'].map((t) =>
      '<button class="chip' + ((S.settings.team || 'Καμία ομάδα') === t ? ' on' : '') + '" data-act="team-chip" data-id="' + esc(t) + '">' + t + '</button>').join('') + '</div>' +
    '<label>🔎 Ή ψάξε οποιαδήποτε ομάδα στον κόσμο</label>' +
    '<div class="row" style="gap:8px"><input id="teamSearch" class="grow" placeholder="π.χ. Real Madrid, Liverpool, Fenerbahçe…">' +
    '<button class="btn primary" data-act="team-search">Αναζήτηση</button></div>' +
    (teamSearchMsg ? '<p class="muted small">' + esc(teamSearchMsg) + '</p>' : '') +
    (teamSearchResults.length ? '<div>' + teamSearchResults.map((t, i) =>
      '<button class="prio-row prio-link" data-act="team-pick" data-id="' + i + '"><span class="grow"><strong>' + esc(t.strTeam) + '</strong>' +
      '<br><span class="muted small">' + esc(t.strSport || '') + (t.strLeague ? ' · ' + esc(t.strLeague) : '') + (t.strCountry ? ' · ' + esc(t.strCountry) : '') + '</span></span><span class="chev">›</span></button>').join('') + '</div>' : '') +
    (myTeam() ? '<p class="small">Τρέχουσα ομάδα: <strong>' + teamIcon() + ' ' + esc(myTeam()) + '</strong> — αγώνες, ειδήσεις, feed και ειδοποιήσεις ακολουθούν αυτήν.</p>' : '<p class="muted small">Καμία ομάδα: δεν θα παίρνεις αγώνες/ειδήσεις ομάδας.</p>') +
    '<label>Πόλη καιρού</label><input id="profPlace" value="' + esc(S.settings.place||'') + '">' +
    '<label>Instagram (μόνο username, ποτέ κωδικός)</label><input id="profIg" value="' + esc(S.settings.igHandle||'') + '" placeholder="π.χ. to_onoma_sou">' +
    '<button class="btn primary big" data-act="profile-save" style="margin-top:8px">Αποθήκευση προφίλ</button>' +
    '<p class="muted small">Κάθε κινητό έχει το δικό του προφίλ. Η πόλη αλλάζει και με 📍 στον Καιρό.</p></div>' +
    '<div class="card"><h3>Ειδοποιήσεις</h3>' +
    '<p class="muted small">Η εφαρμογή ελέγχει όταν ανοίγει και ενώ είναι ανοιχτή. Για ειδοποιήσεις στο iPhone, πρόσθεσέ την πρώτα στην αρχική οθόνη και δώσε άδεια.</p>' +
    (typeof Notification !== 'undefined' && Notification.permission === 'granted'
      ? '<p class="small">✅ Ειδοποιήσεις ενεργές — εγγραφή αυτόματα.</p>'
      : '<button class="btn" data-act="push-enable">🔔 Ενεργοποίηση ειδοποιήσεων</button>') +
    '<p class="muted small">Κατάσταση: ' + ('Notification' in window ? esc(Notification.permission) : 'δεν υποστηρίζεται εδώ') + '</p>' +
    toggle('tasks', 'Εκκρεμότητες και απαντήσεις') + toggle('birthdays', 'Γενέθλια') + toggle('nameDays', '🎉 Γιορτές — ειδοποίηση μία φορά την ημέρα (προαιρετικό)') +
    toggle('messages', '💬 Μηνύματα οικογένειας') + '<p class="small">🆘 SOS οικογένειας: <strong>πάντα ενεργό</strong> 🔒 — για ασφάλεια δεν κλείνει.</p>' +
    toggle('bills', 'Λογαριασμοί που λήγουν') +
    toggle('matches', teamIcon() + ' Αγώνες & σκορ της ομάδας μου' + (S.settings.team ? ' (' + esc(S.settings.team) + ')' : ' — διάλεξε πρώτα ομάδα στο προφίλ')) +
    toggle('news', '📰 Ειδήσεις') +
    '<p class="muted small">Κάθε κινητό έχει τις δικές του επιλογές. Χωρίς ομάδα, δεν έρχονται ειδοποιήσεις αγώνων.</p>' +
    '<label>Υπενθύμιση γενεθλίων πόσες μέρες πριν</label>' +
    '<input type="number" id="leadDays" value="' + S.settings.birthdayLeadDays + '" min="0" max="30">' +
    '<button class="btn" data-act="lead-save" style="margin-top:8px">Αποθήκευση</button></div>' +

    '<div class="card"><h3>Κλείδωμα με PIN</h3>' +
    (S.settings.pinHash ? '<p>Το PIN είναι ενεργό.</p>' +
      '<label>Τρέχον PIN</label><input type="password" inputmode="numeric" id="pinCurrent">' +
      '<label>Νέο PIN (κενό για απενεργοποίηση)</label><input type="password" inputmode="numeric" id="pinNew">' +
      '<button class="btn primary big" data-act="pin-change" style="margin-top:8px">Αλλαγή / απενεργοποίηση PIN</button>'
      : '<p class="muted small">Βάλε PIN για να μην βλέπει κανείς τις σημειώσεις σου. Αποθηκεύεται μόνο κρυπτογραφημένο (hash).</p>' +
      '<label>Νέο PIN</label><input type="password" inputmode="numeric" id="pinNew">' +
      '<button class="btn primary big" data-act="pin-set" style="margin-top:8px">Ενεργοποίηση PIN</button>') + '</div>' +

    '<div class="card"><h3>Αντίγραφο ασφαλείας</h3>' +
    '<p class="muted small">Όλα τα δεδομένα σου ζουν μόνο σε αυτό το κινητό. ' +
    (S.settings.lastBackup ? 'Τελευταίο αντίγραφο: ' + fmtDate(dstr(new Date(S.settings.lastBackup))) + '.' : 'Δεν έχεις κατεβάσει αντίγραφο ακόμα.') + '</p>' +
    '<button class="btn primary big" data-act="backup-export">Λήψη αντιγράφου (JSON)</button>' +
    '<label>Επαναφορά από αντίγραφο</label><input type="file" id="backupInput" accept="application/json,.json">' +
    '<button class="btn big" data-act="backup-import" style="margin-top:8px">Επαναφορά</button></div>' +

    '<div class="card"><h3>Συγχρονισμός με τον Μπάντι</h3>' +
    '<p class="muted small">Στείλε σύνοψη των δεδομένων σου στον Μπάντι ή φέρε ό,τι σου ετοιμάσει — δωρεάν, χωρίς λογαριασμό.</p>' +
    '<button class="btn big" data-nav-go="sync">🤖 Άνοιγμα συγχρονισμού</button></div>' +
    '<div class="card"><h3>Εγκατάσταση</h3><button class="btn big" data-nav-go="install">Οδηγίες iPhone & Android</button></div>' +
    '<div class="card about-card"><img src="icon.svg" alt="" class="about-icon">' +
    '<h3>Τα Πάντα Όλα</h3><p class="about-brand">' + BRAND + '</p>' +
    '<p class="muted small">Έκδοση ' + APP_VERSION + ' · Τι νέο: 🛠️ διορθώσεις αρχικής, «Για σένα» και φωτογραφιών/βίντεο οικογένειας, made by George Bourneles.</p>' +
    '<button class="btn big" data-nav-go="about">ℹ️ Σχετικά με την εφαρμογή</button>' +
    '<button class="btn big" data-act="welcome-show" style="margin-top:8px">👋 Ξενάγηση</button></div>';
};
AFTER.settings = () => {
  $$('[data-notif]').forEach((c) => c.onchange = () => { S.settings.notif[c.dataset.notif] = c.checked; save(); syncNotifPrefsToSW(); toast('Αποθηκεύτηκε για αυτό το κινητό.'); });
};
VIEWS.install = () => {
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const androidCard = '<div class="card"><h3>📱 Εγκατάσταση σε Android (Samsung κ.λπ.)</h3>' +
    '<p><strong>Με Chrome:</strong></p><ol class="steps">' +
    '<li>Άνοιξε αυτή τη σελίδα στο <strong>Chrome</strong>.</li>' +
    '<li>Πάτα τις <strong>τρεις τελείες ⋮</strong> πάνω δεξιά.</li>' +
    '<li>Πάτα <strong>«Εγκατάσταση εφαρμογής»</strong> — αν δεν το γράφει, <strong>«Προσθήκη στην αρχική οθόνη»</strong>.</li>' +
    '<li>Πάτα <strong>«Εγκατάσταση»</strong>. Έτοιμο!</li></ol>' +
    '<p><strong>Με Samsung Internet:</strong></p><ol class="steps">' +
    '<li>Πάτα το <strong>μενού ≡</strong> κάτω δεξιά.</li>' +
    '<li>Πάτα <strong>«Προσθήκη σελίδας σε»</strong> → <strong>«Αρχική οθόνη»</strong> → <strong>«Προσθήκη»</strong>.</li></ol>' +
    '<p class="muted small">Μετά άνοιξέ την από το εικονίδιο και πάτα <strong>🔔 Ειδοποιήσεις</strong> στο Τσατ για να χτυπάνε τα μηνύματα.</p></div>';
  const iphoneCard = '<div class="card"><h3>📱 Εγκατάσταση σε iPhone</h3><ol class="steps">' +
    '<li>Άνοιξε αυτή τη σελίδα στο <strong>Safari</strong>.</li>' +
    '<li>Πάτα <strong>Share</strong> (τετράγωνο με βέλος προς τα πάνω).</li>' +
    '<li>Πάτα <strong>Add to Home Screen</strong>.</li>' +
    '<li>Πάτα <strong>Add</strong>. Έτοιμο — σαν κανονική εφαρμογή!</li></ol>' +
    '<p class="muted small">Μετά άνοιξέ την από το εικονίδιο και πάτα <strong>🔔 Ειδοποιήσεις</strong> στο Τσατ.</p></div>';
  return (isAndroid ? androidCard + iphoneCard : iphoneCard + androidCard) +
    '<p class="muted small">Δεν χρειάζεται App Store ή Play Store, και δεν κοστίζει τίποτα.</p>';
};

/* ---------- Notifications & due checks ---------- */
async function notify(title, body, opts) {
  if (!('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  const o = Object.assign({ body, icon: 'icon.svg', badge: 'icon.svg', tag: 'tapantaola', renotify: false, vibrate: [200, 100, 200] }, opts || {});
  if (o.msgId) { try { const k='tpo-notified'; const arr=JSON.parse(localStorage.getItem(k)||'[]');
    if (arr.includes(o.msgId)) return false; arr.push(o.msgId);
    localStorage.setItem(k, JSON.stringify(arr.slice(-200))); } catch(e){} delete o.msgId; }
  try {
    if (navigator.serviceWorker) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, o);
      return true;
    }
  } catch (e) { /* fall through */ }
  try { new Notification(title, o); return true; } catch (e) { return false; }
}
async function testNotification() {
  if (!('Notification' in window)) { toast('🔕 Οι ειδοποιήσεις δεν υποστηρίζονται εδώ. Βάλε την εφαρμογή στην αρχική οθόνη πρώτα.'); return; }
  let p = Notification.permission;
  if (p === 'default') p = await Notification.requestPermission();
  if (p !== 'granted') { toast('🔕 Δεν δόθηκε άδεια. Πήγαινε Ρυθμίσεις κινητού → Ειδοποιήσεις → Τα Πάντα Όλα → Ενεργοποίηση.'); render(); return; }
  const ok = await notify('🔔 Δοκιμή ειδοποίησης', 'Αν βλέπεις αυτό, οι ειδοποιήσεις δουλεύουν! — Τα Πάντα Όλα', { tag: 'test-' + Date.now() });
  toast(ok ? '✅ Στάλθηκε δοκιμαστική ειδοποίηση! Κοίτα πάνω στην οθόνη.' : '⚠️ Η ειδοποίηση δεν στάλθηκε. Έλεγξε τις ρυθμίσεις ειδοποιήσεων του κινητού.');
  render();
}
/* Fired-notification registry in its OWN tiny localStorage key, so the
   once-per-day marks survive even if the big state save fails (quota). */
const NOTIF_FIRED_KEY = 'ta-panta-ola-notif-fired-v1';
const notifSessionFired = {};
function notifFired() {
  let f = {};
  try { f = JSON.parse(localStorage.getItem(NOTIF_FIRED_KEY) || '{}') || {}; } catch (e) {}
  const backup = (S.settings && S.settings.notifFired) || {};
  return Object.assign({}, backup, f, notifSessionFired);
}
function notifMarkFired(type, dateStr) {
  notifSessionFired[type] = dateStr;
  const f = notifFired(); f[type] = dateStr;
  S.settings.notifFired = f; S.settings.lastDueNotify = dateStr;
  try { localStorage.setItem(NOTIF_FIRED_KEY, JSON.stringify(f)); } catch (e) {}
  try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {}
  return notifFired()[type] === dateStr;
}
function dueCheck() {
  const t = todayStr(); const msgs = [];
  // Each type fires ONCE per day max, first check after 07:00.
  if (new Date().getHours() < 7) return msgs;
  const fired = notifFired();
  const once = (type) => fired[type] !== t;
  const queue = (type, title, body) => { if (once(type) && !msgs.some((m) => m[2] === type)) msgs.push([title, body, type]); };
  if (S.settings.notif.tasks) {
    const due = dueToday();
    if (due.length) queue('tasks', 'Έχεις ' + due.length + ' εκκρεμότητες', due.slice(0, 3).map((i) => i.title).join(' · '));
  }
  if (S.settings.notif.birthdays) {
    const _allB=S.birthdays.concat((typeof famFamilyBirthdays==='function'?famFamilyBirthdays():[]).filter((x)=>!S.birthdays.some((b)=>b.name===x.name)));
    _allB.forEach((b) => {
      const d = daysBetween(t, nextBirthday(b));
      if (d >= 0 && d <= S.settings.birthdayLeadDays) queue('birthdays', '🎂 Γενέθλια: ' + b.name, relDay(nextBirthday(b)));
    });
  }
  if (S.settings.notif.nameDays === true && nameDaysOn(t)) {
    queue('nameDays', 'Γιορτάζουν σήμερα', nameDaysOn(t));
  }
  if (S.settings.notif.bills) {
    S.bills.filter((b) => !b.paid && b.due && daysBetween(t, b.due) <= 3 && daysBetween(t, b.due) >= -7)
      .forEach((b) => queue('bills', 'Λογαριασμός: ' + b.name, money(b.amount) + ' · λήγει ' + relDay(b.due)));
    S.docs.filter((d) => d.expiry && daysBetween(t, d.expiry) <= 60 && daysBetween(t, d.expiry) >= 0)
      .forEach((d) => queue('docs', 'Έγγραφο λήγει: ' + d.name, relDay(d.expiry)));
    S.tickets.filter((x) => !x.booked && x.remindDate && x.remindDate <= t)
      .forEach((x) => queue('tickets', 'Εισιτήρια: ' + x.title, 'Ώρα να κλείσεις εισιτήρια'));
  }
  if (matchNotifOn()) {
    const nm = nextMatch();
    const _loc=nm?eventLocal(nm):null; if (nm && _loc.date === t) queue('matchToday', 'Αγώνας σήμερα', nm.strHomeTeam + ' – ' + nm.strAwayTeam + (_loc.time ? ' στις ' + _loc.time : ''));
  }
  const sent = msgs;
  // Mark fired BEFORE showing, per type, in the separate registry.
  const verified = sent.filter(([, , type]) => notifMarkFired(type, t));
  verified.forEach(([title, body, type]) => notify(title, body, { tag: 'due-' + type + '-' + t, renotify: false }));
  return sent;
}

/* ---------- PIN ---------- */
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ta-panta-ola:' + text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- Actions ---------- */
const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
function addItemFromForm() {
  const title = val('quickTitle');
  if (!title) { toast('Γράψε πρώτα τι θέλεις να θυμάσαι.'); return; }
  const typeBtn = document.querySelector('[data-qtype].on');
  S.items.push({
    id: uid(), title, type: typeBtn ? typeBtn.dataset.qtype : 'todo',
    note: val('quickNote'), date: document.getElementById('quickDate') ? val('quickDate') : todayStr(), time: val('quickTime'),
    important: !!($('#quickImportant') && $('#quickImportant').checked),
    pinned: false, done: false, doneDate: '', created: todayStr()
  });
  save(); toast('Προστέθηκε!'); render();
}
document.addEventListener('click', async (ev) => {
  const navGo = ev.target.closest('[data-nav-go]');
  if (navGo) { go(navGo.dataset.navGo); return; }
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act; const id = el.dataset.id;
  const item = S.items.find((i) => i.id === id);
  switch (act) {
    case 'phrase-next': {
      const all = PHRASES.concat(S.customPhrases);
      S.phraseDate=todayStr(); S.phraseIndex = Math.floor(Math.random() * all.length); save(); render(); break;
    }
    case 'phrase-save': {
      const p = phraseOfDay();
      if (!S.savedPhrases.includes(p)) S.savedPhrases.push(p);
      save(); toast('Η φράση αποθηκεύτηκε.'); render(); break;
    }
    case 'phrase-add': {
      const p = prompt('Γράψε τη δική σου φράση:');
      if (p && p.trim()) { S.customPhrases.push(p.trim()); S.phraseDate=todayStr(); S.phraseIndex = PHRASES.length + S.customPhrases.length - 1; save(); render(); }
      break;
    }
    case 'phrase-share': {
      const text = '«' + phraseOfDay() + '»';
      if (navigator.share) { try { await navigator.share({ title: 'Φράση της ημέρας', text }); } catch (e) {} }
      else if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(text); toast('Η φράση αντιγράφηκε!'); }
        catch (e) { toast(text); }
      } else toast(text);
      break;
    }
    case 'song-next': {
      const cur = SONGS.indexOf(songOfDay());
      let next = cur;
      while (next === cur) next = Math.floor(Math.random() * SONGS.length);
      songOverride = next; render(); break;
    }
    case 'match-ics': {
      const e = nextMatch();
      if (!e) { toast('Δεν υπάρχει επόμενος αγώνας ακόμα.'); break; }
      const start = e.dateEvent.replace(/-/g, '') + 'T' + String(e.strTime || '19:00:00').replace(/:/g, '').slice(0, 6);
      const endDate = new Date(parseD(e.dateEvent).getTime() + 2 * 3600000);
      const end = e.dateEvent.replace(/-/g, '') + 'T' + pad(endDate.getHours()) + pad(endDate.getMinutes()) + '00';
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ta Panta Ola//EL', 'BEGIN:VEVENT',
        'UID:' + (e.idEvent || uid()) + '@ta-panta-ola', 'DTSTAMP:' + start, 'DTSTART:' + start, 'DTEND:' + end,
        'SUMMARY:' + e.strHomeTeam + ' – ' + e.strAwayTeam,
        'DESCRIPTION:' + (e.strLeague || 'Αγώνας'),
        e.strVenue ? 'LOCATION:' + e.strVenue : '', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'agonas.ics';
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('Ο αγώνας κατέβηκε για το ημερολόγιό σου.');
      break;
    }
    case 'home-refresh': {
      if (homeRefreshing) break;
      homeRefreshing = true; render();
      await Promise.all([fetchWeather(true), fetchMarine(true), fetchMatches(true), fetchNews(myTeam() || 'Ελλάδα', true)]);
      homeRefreshing = false; render(); toast('Όλα ανανεώθηκαν!');
      break;
    }
    case 'open-reminder': go('reminder'); break;
    case 'open-note': openJournal('note'); break;
    case 'open-photo': openJournal('photo'); break;
    case 'rem-preset': {
      const now = new Date(); let d;
      if (el.dataset.preset === 'hour') d = new Date(now.getTime() + 60 * 60000);
      else if (el.dataset.preset === 'evening') { d = new Date(now); d.setHours(20, 0, 0, 0); if (d <= now) d = addDays(d, 1); }
      else if (el.dataset.preset === 'tomorrow') { d = addDays(now, 1); d.setHours(9, 0, 0, 0); }
      else { d = addDays(now, 7); d.setHours(9, 0, 0, 0); }
      const rd = $('#remDate'), rt = $('#remTime');
      if (rd) rd.value = dstr(d);
      if (rt) rt.value = pad(d.getHours()) + ':' + pad(d.getMinutes());
      toast('Ορίστηκε: ' + fmtDateShort(dstr(d)) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()));
      break;
    }
    case 'rem-add': {
      const title = val('remTitle');
      if (!title) { toast('Γράψε πρώτα τι να σου θυμίσω.'); const t = $('#remTitle'); if (t) t.focus(); break; }
      const date = val('remDate') || todayStr();
      const time = val('remTime') || '09:00';
      S.items.push({
        id: uid(), title, type: 'todo', note: '', date, time,
        important: !!($('#remImportant') && $('#remImportant').checked),
        pinned: false, done: false, doneDate: '', created: todayStr(),
        remind: true, notifiedAt: 0
      });
      save();
      lastSavedReminderId = S.items[S.items.length - 1].id;
      toast('🔔 Έτοιμο! Θα σου το θυμίσω ' + relDay(date) + ' στις ' + time + '.');
      render();
      window.scrollTo(0, 0);
      break;
    }
    case 'rem-ics': if (item) await downloadReminderICS(item); break;
    case 'quick-add': addItemFromForm(); break;
    case 'feed-like': {
      const f = feedState(); const cat = el.dataset.cat;
      if (f.liked[id]) { delete f.liked[id]; f.catScore[cat] = (Number(f.catScore[cat]) || 0) - 1; }
      else { f.liked[id] = 1; f.catScore[cat] = (Number(f.catScore[cat]) || 0) + 1; toast('❤️ Σημειώθηκε — θα βλέπεις περισσότερα τέτοια.'); }
      save();
      el.classList.toggle('on', !!f.liked[id]);
      el.innerHTML = (f.liked[id] ? '❤️' : '🤍') + ' Μου αρέσει';
      break;
    }
    case 'feed-hide': {
      const f = feedState(); const cat = el.dataset.cat;
      if (!f.hidden.includes(id)) f.hidden.push(id);
      f.catScore[cat] = (Number(f.catScore[cat]) || 0) - 1;
      save(); toast('✕ Εντάξει, λιγότερα σαν αυτό.');
      const card = el.closest('.feed-card');
      if (card) card.remove(); else render();
      break;
    }
    case 'feed-interests': showInterestPicker(); break;
    case 'feed-share': await feedShareToFamily(id); break;
    case 'thread-open': threadTargetId = id; threadTags = new Set(); go('thread'); break;
    case 'tag-toggle': {
      if (threadTags.has(id)) threadTags.delete(id); else threadTags.add(id);
      render(); break;
    }
    case 'thread-send': await threadSend(); break;
    case 'feed-shuffle': feedShuffle++; render(); window.scrollTo(0,0); break;
    case 'feed-filter': feedFilter = id || 'all'; render(); window.scrollTo(0,0); break;
    case 'feed-quiz': {
      const f = feedState();
      if (f.quiz.answered[id] == null) {
        const q = QUIZ[Number(String(id).replace('quiz-', ''))];
        const choice = Number(el.dataset.choice);
        f.quiz.answered[id] = choice;
        if (q && choice === q[2]) { f.quiz.score = (f.quiz.score || 0) + 1; toast('✅ Σωστά! Σκορ: ' + f.quiz.score); }
        else toast('❌ Όχι ακριβώς — δες τη σωστή απάντηση.');
        f.catScore['κουίζ'] = (Number(f.catScore['κουίζ']) || 0) + 1;
        save(); render();
      }
      break;
    }
    case 'feed-poll': {
      const f = feedState();
      f.polls[id] = Number(el.dataset.choice);
      f.catScore['δημοσκόπηση'] = (Number(f.catScore['δημοσκόπηση']) || 0) + 1;
      save(); toast('🗳️ Η ψήφος σου καταγράφηκε!'); render();
      break;
    }
    case 'feed-reset': { const f = feedState(); const keep = { quiz: f.quiz, polls: f.polls, interests: f.interests, interestsSet: f.interestsSet, interestSeed: f.interestSeed }; S.feed = Object.assign(freshFeed(), keep); S.feedProfiles[feedProfileName()] = S.feed; applyInterests(f.interests || []); feedFilter = 'all'; save(); render(); break; }
    case 'welcome-show': showWelcome(true); break;
    case 'game-tab': gameTab = id === 'reflex' ? 'reflex' : 'memory'; render(); break;
    case 'mem-start': memStart(); break;
    case 'mem-card': memFlip(Number(id)); break;
    case 'reflex-pad': reflexTap(); break;
    case 'game-share': await gameShareScore(); break;
    case 'changelog-dismiss': S.settings.changelogSeen = APP_VERSION; save(); render(); break;
    case 'quick-note': openJournal('note'); break;
    case 'polo-news': {
      const topic = 'Πόλο';
      if (!S.newsTopics.includes(topic)) { S.newsTopics.push(topic); save(); }
      newsTopic = topic; go('news'); fetchNews(topic);
      break;
    }
    case 'toggle-item':
      if (item) {
        const wasDone = item.done;
        item.done = !item.done; item.doneDate = item.done ? todayStr() : ''; if(!item.done) item.notifiedAt=0; save(); render();
        if (!wasDone && item.done && dueToday().length === 0 &&
            S.items.some((i) => i.done && i.doneDate === todayStr())) {
          celebrate('🎉 Τα ολοκλήρωσες όλα για σήμερα!');
        }
      }
      break;
    case 'pin-item': if (item) { item.pinned = !item.pinned; save(); render(); } break;
    case 'postpone-item':
      if (item) { const base=item.date&&item.date>=todayStr()?parseD(item.date):new Date(); item.date=dstr(addDays(base,1)); item.notifiedAt=0; const f=notifFired(); delete f['rem-'+item.id]; try{localStorage.setItem(NOTIF_FIRED_KEY,JSON.stringify(f));}catch(e){} save(); toast('Μεταφέρθηκε για αύριο.'); render(); }
      break;
    case 'del-item': S.items = S.items.filter((i) => i.id !== id); save(); render(); break;
    case 'cal-today': calSelected = todayStr(); calCursor = new Date(); calCursor.setDate(1); render(); break;
    case 'cal-jump': {
      const m = Number(val('calMonthSel')); const y = Number(val('calYearSel'));
      if (y > 1900 && y < 2200) { calCursor = new Date(y, m, 1); render(); }
      break;
    }
    case 'cal-add': go('lists'); setTimeout(() => { const d = $('#quickDate'); if (d) d.value = calSelected; const t = $('#quickTitle'); if (t) t.focus(); }, 50); break;
    case 'weather-refresh': toast('Ανανέωση καιρού…'); await Promise.all([fetchWeather(), fetchMarine(true)]); render(); break;
    case 'marine-refresh': toast('Ανανέωση θάλασσας…'); await fetchMarine(); render(); break;
    case 'weather-geo':
      if (!navigator.geolocation) { toast('Η τοποθεσία δεν υποστηρίζεται.'); break; }
      navigator.geolocation.getCurrentPosition(async (pos) => {
        S.settings.lat = pos.coords.latitude; S.settings.lon = pos.coords.longitude; S.settings.place = 'Η τοποθεσία μου';
        S.cache.marine = null; save(); await Promise.all([fetchWeather(), fetchMarine(true)]); render(); toast('Ο καιρός ενημερώθηκε για την τοποθεσία σου.');
      }, () => toast('Δεν δόθηκε άδεια τοποθεσίας. Μένουμε: ' + S.settings.place + '.'));
      break;
    case 'matches-refresh': toast('Ανανέωση αγώνων…'); await fetchMatches(); render(); break;
    case 'news-refresh': toast('Ανανέωση ειδήσεων…'); await fetchNews(newsTopic); render(); break;
    case 'news-add-topic': {
      const t = val('newTopic');
      if (t && !S.newsTopics.includes(t)) { S.newsTopics.push(t); newsTopic = t; save(); render(); fetchNews(t); }
      break;
    }
    case 'news-del-topic':
      S.newsTopics = S.newsTopics.filter((t) => t !== el.dataset.topic); save(); render(); break;
    case 'goal-add': {
      const title = val('goalTitle'); if (!title) { toast('Γράψε τον στόχο.'); break; }
      const target = parseAmount(val('goalTarget'));
      const start = parseAmount(val('goalCurrent'));
      S.goals.push({
        id: uid(), title, date: val('goalDate'),
        target: isFinite(target) && target > 0 ? target : 0,
        current: isFinite(start) && start > 0 ? start : 0,
        unit: val('goalUnit'), log: [], done: isFinite(target)&&target>0&&isFinite(start)&&start>=target
      });
      save(); render(); break;
    }
    case 'goal-form-add': case 'goal-form-set': {
      const mode = act === 'goal-form-add' ? 'add' : 'set';
      goalForm = (goalForm.id === id && goalForm.mode === mode) ? { id: null, mode: null } : { id, mode };
      render(); break;
    }
    case 'goal-form-close': goalForm = { id: null, mode: null }; render(); break;
    case 'goal-unit-chip': { const u = $('#goalUnit'); if (u) u.value = el.dataset.unit || ''; break; }
    case 'goal-chip': case 'goal-amt-add': case 'goal-amt-set': {
      const g = S.goals.find((x) => x.id === id);
      if (!g) break;
      const amount = act === 'goal-chip' ? Number(el.dataset.amount) : parseAmount(val('goalAmt'));
      if (!isFinite(amount) || amount < 0 || (act !== 'goal-amt-set' && amount === 0)) {
        toast('Βάλε ένα σωστό ποσό, π.χ. 250.'); const inp = $('#goalAmt'); if (inp) inp.focus(); break;
      }
      if (!Array.isArray(g.log)) g.log = [];
      const before = Number(g.current) || 0;
      g.current = act === 'goal-amt-set' ? amount : before + amount;
      g.log.push({
        date: todayStr(), amount: g.current - before, total: g.current,
        note: act === 'goal-amt-set' ? 'διόρθωση' : ''
      });
      const reached = g.target > 0 && before < g.target && g.current >= g.target;
      if (g.target > 0) g.done = g.current >= g.target;
      goalForm = { id: null, mode: null };
      save(); render();
      if (reached) celebrate('🎉 Έπιασες τον στόχο σου! ' + goalFmt(g, g.current) + '!');
      else toast('🎯 ' + goalFmt(g, g.current) + ' από ' + goalFmt(g, g.target) +
        ' (' + Math.round(g.current / g.target * 100) + '%)');
      break;
    }
    case 'goal-undo': {
      const g = S.goals.find((x) => x.id === id);
      if (g && Array.isArray(g.log) && g.log.length) {
        const last = g.log.pop();
        g.current = Math.max(0, (Number(g.current) || 0) - (Number(last.amount) || 0));
        if (g.target > 0) g.done = g.current >= g.target;
        save(); render();
        toast('↩ Αναιρέθηκε. Τώρα: ' + goalFmt(g, g.current) + '.');
      }
      break;
    }
    case 'goal-plus': case 'goal-minus': {
      const g = S.goals.find((x) => x.id === id);
      if (g) {
        const _before=Number(g.current)||0;
        g.current = Math.max(0, _before + (act === 'goal-plus' ? 1 : -1));
        if(!Array.isArray(g.log))g.log=[]; g.log.push({date:todayStr(),amount:g.current-_before,total:g.current,note:''});
        if (g.target > 0) g.done = g.current >= g.target;
        save(); render();
      }
      break;
    }
    case 'goal-toggle': { const g = S.goals.find((x) => x.id === id); if (g) { g.done = !g.done; save(); render(); } break; }
    case 'goal-del': S.goals = S.goals.filter((x) => x.id !== id); save(); render(); break;
    case 'budget-save': { const _b=parseAmount(val('budgetInput')); if(!isFinite(_b)||_b<0){toast('Βάλε σωστό προϋπολογισμό, π.χ. 500.');break;} S.settings.budget=_b; save(); toast('Ο προϋπολογισμός αποθηκεύτηκε.'); render(); break; }
    case 'exp-add': {
      const title = val('expTitle'); const amount = parseAmount(val('expAmount'));
      if (!title || !isFinite(amount) || amount<=0) { toast('Βάλε τίτλο και σωστό ποσό, π.χ. 12,50.'); break; }
      S.expenses.push({ id: uid(), title, amount, category: val('expCat') || 'Άλλο', date: val('expDate') || todayStr() });
      save(); toast('Το έξοδο καταγράφηκε.'); render(); break;
    }
    case 'exp-del': S.expenses = S.expenses.filter((x) => x.id !== id); save(); render(); break;
    case 'bill-add': {
      const name = val('billName'); if (!name) { toast('Βάλε όνομα λογαριασμού.'); break; }
      const _ba=parseAmount(val('billAmount')); if(val('billAmount')&&(!isFinite(_ba)||_ba<0)){toast('Βάλε σωστό ποσό.');break;} S.bills.push({ id: uid(), name, amount: isFinite(_ba)?_ba:0, due: val('billDue'), repeat: val('billRepeat'), paid: false });
      save(); render(); break;
    }
    case 'bill-toggle': {
      const b = S.bills.find((x) => x.id === id);
      if (b) {
        b.paid = !b.paid;
        if (b.paid && b.repeat && b.due) {
          const d = parseD(b.due); const _day=d.getDate();
          const adv=(months)=>{ d.setDate(1); d.setMonth(d.getMonth()+months); const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(); d.setDate(Math.min(_day,last)); };
          if (b.repeat === 'Κάθε μήνα') adv(1);
          else if (b.repeat === 'Κάθε 2 μήνες') adv(2);
          else if (b.repeat === 'Κάθε χρόνο') adv(12);
          while(dstr(d)<=todayStr() && b.repeat) adv(b.repeat==='Κάθε χρόνο'?12:b.repeat==='Κάθε 2 μήνες'?2:1);
          b.due = dstr(d); b.paid = false; toast('Πληρώθηκε! Επόμενη λήξη: ' + fmtDate(b.due));
        }
        save(); render();
      }
      break;
    }
    case 'bill-del': S.bills = S.bills.filter((x) => x.id !== id); save(); render(); break;
    case 'shop-add': {
      const title = val('shopTitle'); if (!title) {toast('Γράψε τι χρειάζεσαι.');break;} if(S.shopping.some((x)=>!x.done&&x.title.toLowerCase()===title.toLowerCase())){toast('Υπάρχει ήδη στη λίστα.');break;}
      S.shopping.push({ id: uid(), title, done: false }); save(); render(); break;
    }
    case 'shop-toggle': { const x = S.shopping.find((s) => s.id === id); if (x) { x.done = !x.done; save(); render(); } break; }
    case 'shop-del': S.shopping = S.shopping.filter((x) => x.id !== id); save(); render(); break;
    case 'shop-clear': S.shopping = S.shopping.filter((x) => !x.done); save(); render(); break;
    case 'bday-add':
      addBirthday(val('bdayName'), val('bdayDay'), val('bdayMonth'), val('bdayYear'));
      break;
    case 'cal-bday-add': {
      const sel = parseD(calSelected);
      addBirthday(val('calBdayName'), sel.getDate(), sel.getMonth() + 1, val('calBdayYear'));
      break;
    }
    case 'bday-ics': {
      const b = S.birthdays.find((x) => x.id === id);
      if (b) await downloadICS(birthdayICS(b), 'genethlia.ics', 'Γενέθλια: ' + b.name);
      break;
    }
    case 'bday-del': S.birthdays = S.birthdays.filter((x) => x.id !== id); save(); render(); break;
    case 'habit-add': case 'habit-suggest': {
      const title = act === 'habit-suggest' ? el.dataset.title : val('habitTitle');
      if (!title) break; if(S.habits.some((h)=>h.title.toLowerCase()===String(title).toLowerCase())){toast('Η συνήθεια υπάρχει ήδη.');break;}
      S.habits.push({ id: uid(), title }); save(); render(); break;
    }
    case 'habit-toggle': {
      const logs = S.habitLogs[id] || (S.habitLogs[id] = []);
      const t = todayStr();
      const idx = logs.indexOf(t);
      if (idx >= 0) logs.splice(idx, 1); else logs.push(t);
      save(); render();
      if (idx < 0) {
        const streak = habitStreak(id);
        if ([3, 7, 14, 21, 30, 50, 100].includes(streak)) celebrate('🔥 Σερί ' + streak + ' μέρες! Συνέχισε έτσι!');
      }
      break;
    }
    case 'habit-del': S.habits = S.habits.filter((x) => x.id !== id); delete S.habitLogs[id]; save(); render(); break;
    case 'journal-save': {
      const _txt=val('journalText'); const _old=S.journal[journalDate];
      if(!_txt.trim()&&!journalMood&&_old&&_old.text&&!confirm('Η σημείωση είναι κενή. Να σβηστεί η παλιά;')) break;
      S.journal[journalDate] = { text: _txt, mood: journalMood };
      if(saveNow()) toast('✎ Η σημείωση της ημέρας αποθηκεύτηκε.'); render(); break; }
    case 'photo-add': {
      const input = $('#photoInput');
      if (!input || !input.files || !input.files[0]) { toast('Διάλεξε πρώτα φωτογραφία.'); break; }
      const caption = val('photoCaption') || (S.photos[journalDate]||{}).caption || ''; const _pdate=journalDate;
      const img = new Image();
      const url = URL.createObjectURL(input.files[0]);
      img.onload = () => {
        const max = 900; const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        S.photos[_pdate] = { data: canvas.toDataURL('image/jpeg', 0.72), caption };
        if(saveNow()) toast('Η φωτογραφία αποθηκεύτηκε.'); render();
      };
      img.onerror = () => toast('Η φωτογραφία δεν διαβάστηκε.');
      img.src = url;
      break;
    }
    case 'photo-del': delete S.photos[journalDate]; save(); render(); break;
    case 'cd-add': {
      const title = val('cdTitle'); const date = val('cdDate');
      if (!title || !date) { toast('Βάλε τίτλο και ημερομηνία.'); break; }
      S.countdowns.push({ id: uid(), title, date }); save(); render(); break;
    }
    case 'cd-del': S.countdowns = S.countdowns.filter((x) => x.id !== id); save(); render(); break;
    case 'doc-add': {
      const name = val('docName'); if (!name) { toast('Βάλε όνομα εγγράφου.'); break; } if(!val('docExpiry')){toast('Βάλε ημερομηνία λήξης για να σε ειδοποιώ.');break;}
      S.docs.push({ id: uid(), name, expiry: val('docExpiry'), note: val('docNote') }); save(); render(); break;
    }
    case 'doc-del': S.docs = S.docs.filter((x) => x.id !== id); save(); render(); break;
    case 'ticket-add': {
      const title = val('ticketTitle'); if (!title) { toast('Βάλε τίτλο.'); break; } if(val('ticketDate')&&val('ticketRemind')&&val('ticketRemind')>val('ticketDate')){toast('Η υπενθύμιση πρέπει να είναι πριν το γεγονός.');break;}
      S.tickets.push({ id: uid(), title, date: val('ticketDate'), remindDate: val('ticketRemind'), note: val('ticketNote'), booked: false });
      save(); render(); break;
    }
    case 'ticket-toggle': { const x = S.tickets.find((s) => s.id === id); if (x) { x.booked = !x.booked; save(); render(); } break; }
    case 'ticket-del': S.tickets = S.tickets.filter((x) => x.id !== id); save(); render(); break;
    case 'notif-permission':
      if (!('Notification' in window)) { toast('Οι ειδοποιήσεις δεν υποστηρίζονται εδώ. Πρόσθεσε την εφαρμογή στην αρχική οθόνη πρώτα.'); break; }
      { const perm = await Notification.requestPermission();
        toast(perm === 'granted' ? 'Οι ειδοποιήσεις ενεργοποιήθηκαν!' : 'Δεν δόθηκε άδεια ειδοποιήσεων.');
        if (perm === 'granted') dueCheck();
        render(); }
      break;
    case 'team-chip': {
      S.settings.team = id === 'Καμία ομάδα' ? '' : id; S.settings.teamIds = null;
      if (!S.settings.team) S.settings.notif.matches = false;
      teamSearchResults = []; teamSearchMsg = ''; S.cache.matches = null;
      save(); fetchMatches(true); if (S.settings.team) fetchNews(S.settings.team, true);
      toast(S.settings.team ? teamIcon() + ' Ομάδα σου: ' + S.settings.team : 'Καμία ομάδα — ουδέτερα.');
      render(); break;
    }
    case 'team-search': {
      const q = val('teamSearch'); if (q.length < 2) { toast('Γράψε όνομα ομάδας.'); break; }
      teamSearchMsg = 'Ψάχνω…'; teamSearchResults = []; render();
      try {
        const data = await fetchJSON(TSDB + 'searchteams.php?t=' + encodeURIComponent(q));
        teamSearchResults = ((data && data.teams) || []).filter((t) => /soccer|basketball/i.test(t.strSport || '')).slice(0, 12);
        teamSearchMsg = teamSearchResults.length ? 'Διάλεξε την ομάδα σου:' : 'Δεν βρέθηκε ομάδα με αυτό το όνομα — δοκίμασε στα αγγλικά.';
      } catch (e) { teamSearchMsg = 'Η αναζήτηση δεν φορτώθηκε. Έλεγξε τη σύνδεσή σου.'; }
      render(); break;
    }
    case 'team-pick': {
      const t = teamSearchResults[Number(id)]; if (!t) break;
      const isBasket = /basketball/i.test(t.strSport || '');
      S.settings.team = t.strTeam;
      S.settings.teamIds = { fc: isBasket ? '' : t.idTeam, bc: isBasket ? t.idTeam : '', en: t.strTeam, sport: t.strSport || '' };
      // try to find the same club in the other sport too
      try {
        const base = t.strTeam.replace(/\s+(BC|FC)$/i, '');
        const other = await findTeamId(base, isBasket ? 'soccer' : 'basketball');
        if (other && other !== t.idTeam) { if (isBasket) S.settings.teamIds.fc = other; else S.settings.teamIds.bc = other; }
      } catch (e) {}
      S.settings.notif.matches = true;
      teamSearchResults = []; teamSearchMsg = ''; S.cache.matches = null;
      save(); fetchMatches(true); fetchNews(S.settings.team, true);
      toast('⚽ Ομάδα σου: ' + S.settings.team + ' — αγώνες, ειδήσεις και ειδοποιήσεις δικά της.');
      render(); break;
    }
    case 'profile-save': { const sel=val('profTeamSelect'); const _prevTeam=S.settings.team; S.settings.team = sel==='__other' ? (val('profTeam').trim() || _prevTeam) : (sel==='Καμία ομάδα' ? '' : sel); if (S.settings.team !== _prevTeam) S.settings.teamIds = null; if(!S.settings.team) S.settings.notif.matches=false; S.cache.matches=null; fetchMatches(true); if(S.settings.team) fetchNews(S.settings.team,true); } S.settings.place=val('profPlace').trim()||S.settings.place; S.settings.igHandle=val('profIg').trim().replace(/^@/,''); save(); toast('👤 Το προφίλ αποθηκεύτηκε.'); render(); break;
    case 'lead-save':
      S.settings.birthdayLeadDays = Math.max(0, Math.min(30, Number(val('leadDays')) || 0));
      save(); toast('Αποθηκεύτηκε.'); break;
    case 'pin-set': {
      const pin = val('pinNew');
      if (pin.length < 4) { toast('Το PIN πρέπει να έχει τουλάχιστον 4 ψηφία.'); break; }
      S.settings.pinHash = await sha256(pin); save(); toast('Το PIN ενεργοποιήθηκε.'); render(); break;
    }
    case 'pin-change': {
      const current = val('pinCurrent'); const next = val('pinNew');
      if (await sha256(current) !== S.settings.pinHash) { toast('Λάθος τρέχον PIN.'); break; }
      if (next && next.length < 4) { toast('Το νέο PIN πρέπει να έχει τουλάχιστον 4 ψηφία.'); break; }
      S.settings.pinHash = next ? await sha256(next) : '';
      save(); toast(next ? 'Το PIN άλλαξε.' : 'Το PIN απενεργοποιήθηκε.'); render(); break;
    }
    case 'ig-add': {
      const followers = parseAmount(val('igFollowers'));
      const date = val('igDate') || todayStr();
      if (!isFinite(followers) || followers <= 0) { toast('Βάλε πόσους followers έχεις, π.χ. 931.'); const f = $('#igFollowers'); if (f) f.focus(); break; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('Βάλε σωστή ημερομηνία.'); break; }
      const views = parseAmount(val('igViews'));
      const likes = parseAmount(val('igLikes'));
      if (!Array.isArray(S.instagram)) S.instagram = [];
      const entry = {
        id: uid(), date, followers: Math.round(followers),
        views: isFinite(views) && views > 0 ? Math.round(views) : 0,
        likes: isFinite(likes) && likes > 0 ? Math.round(likes) : 0
      };
      if (S.instagram.some((x) => x.date === entry.date && Number(x.followers) === entry.followers)) {
        toast('Αυτή η καταχώρηση υπάρχει ήδη.'); break;
      }
      const prev = igEntries().filter((x) => x.date < entry.date).pop();
      S.instagram.push(entry); save(); render();
      if (prev && entry.followers > prev.followers) celebrate('📸 +' + numFmt(entry.followers - prev.followers) + ' followers! Τώρα ' + numFmt(entry.followers) + '.');
      else toast('📸 Καταγράφηκε: ' + numFmt(entry.followers) + ' followers.');
      break;
    }
    case 'ig-del': S.instagram = (S.instagram || []).filter((x) => x.id !== id); save(); render(); break;
    case 'open-memory': {
      journalDate = el.dataset.date || todayStr();
      journalFocus = null;
      go('journal');
      break;
    }
    case 'voice-note': {
      const target = document.getElementById(el.dataset.target || 'journalText');
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        toast('🎙️ Η φωνητική υπαγόρευση δεν υποστηρίζεται εδώ. Πάτα το μικρόφωνο στο πληκτρολόγιο του iPhone και μίλα — θα γραφτεί μόνο του.');
        if (target) target.focus();
        break;
      }
      try {
        const rec = new SR();
        rec.lang = 'el-GR'; rec.interimResults = false; rec.maxAlternatives = 1;
        const oldLabel = el.textContent;
        el.textContent = '🔴 Ακούω… μίλα τώρα';
        rec.onresult = (e) => {
          const text = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
          if (target && text) {
            target.value = (target.value ? target.value.replace(/\s+$/, '') + ' ' : '') + text.trim();
            target.focus();
            toast('🎙️ Γράφτηκε! Πάτα αποθήκευση όταν τελειώσεις.');
          }
        };
        rec.onerror = (e) => {
          el.textContent = oldLabel;
          toast(e && e.error === 'not-allowed'
            ? '🎙️ Δεν δόθηκε άδεια μικροφώνου. Δώσε άδεια ή χρησιμοποίησε το μικρόφωνο του πληκτρολογίου.'
            : '🎙️ Δεν άκουσα καλά. Δοκίμασε ξανά ή χρησιμοποίησε το μικρόφωνο του πληκτρολογίου.');
        };
        rec.onend = () => { el.textContent = oldLabel; };
        rec.start();
      } catch (e) {
        toast('🎙️ Η φωνητική υπαγόρευση δεν ξεκίνησε εδώ. Χρησιμοποίησε το μικρόφωνο του πληκτρολογίου του iPhone.');
      }
      break;
    }
    case 'jarvis-copy': case 'jarvis-share': {
      const text = JSON.stringify(jarvisExportData());
      if (act === 'jarvis-share' && navigator.share) {
        try { await navigator.share({ title: 'Τα δεδομένα μου για τον Μπάντι', text }); break; }
        catch (e) { if (e && e.name === 'AbortError') break; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(text); toast('📋 Αντιγράφηκαν! Επικόλλησέ τα στον Μπάντι.'); break; }
        catch (e) { /* fall through to prompt */ }
      }
      prompt('Αντίγραψε τα δεδομένα για τον Μπάντι:', text);
      break;
    }
    case 'jarvis-import': {
      const text = val('jarvisPaste');
      if (!text) { toast('Επικόλλησε πρώτα σύνδεσμο ή κείμενο από τον Μπάντι.'); break; }
      try { lastJarvisImport = jarvisImport(jarvisParsePasted(text)); }
      catch (e) { lastJarvisImport = { added: [], skipped: 0, error: true }; }
      render(); window.scrollTo(0, 0);
      break;
    }
    case 'jarvis-result-close': lastJarvisImport = null; render(); break;
    case 'fam-create': {
      const f = fam();
      f.code = famGenCode(); f.msgs = []; f.lastSeen = 0; save();
      famDisconnect(); famTab = 'common'; render(); famConnect();
      toast('🏠 Η οικογένεια δημιουργήθηκε! Κωδικός: ' + f.code);
      break;
    }
    case 'fam-join': {
      const code = famNormCode(val('famJoinCode'));
      if (code.length < 6) { toast('Γράψε τον κωδικό οικογένειας, π.χ. AB3D-EF5G.'); break; }
      const f = fam();
      f.code = code.slice(0, 4) + '-' + code.slice(4); f.msgs = []; f.lastSeen = 0; save();
      famDisconnect(); famTab = 'common'; render(); famConnect();
      break;
    }
    case 'fam-refresh-members': await famRefreshMembers(true); break;
    case 'fam-add-member': {
      const inp = document.getElementById('famAddMemberName');
      const nm = inp ? inp.value.trim() : '';
      if (!nm) { toast('Γράψε το όνομα του μέλους.'); break; }
      famRememberMember(nm); save(); toast('✅ Προστέθηκε: ' + nm); render(); break; }
    case 'fam-profile': {
      fam().name = id; save(); render(); famConnect(); famAnnounceProfile();
      toast('👋 Καλώς ήρθες, ' + id + '!');
      if (!feedState().interestsSet) setTimeout(showInterestPicker, 500);
      break;
    }
    case 'fam-profile-custom': {
      const name = val('famCustomName');
      if (!name) { toast('Γράψε το όνομά σου.'); break; }
      fam().name = name; save(); render(); famConnect(); famAnnounceProfile();
      break;
    }
    case 'fam-change-name': fam().name = ''; save(); render(); break;
    case 'fam-tab': famTab = id; render(); break;
    case 'ig-handle-save': {
      const h = val('igHandleInput').replace(/^@/, '').trim();
      if (!/^[A-Za-z0-9._]{1,30}$/.test(h)) { toast('Γράψε σωστό username Instagram, π.χ. maria.pap'); break; }
      S.settings.igHandle = h; save(); render(); toast('📸 Έτοιμο! Αυτό είναι το δικό σου Instagram: @' + h);
      break;
    }
    case 'ig-handle-change': S.settings.igHandle = ''; save(); render(); break;
    case 'fam-send': await famSendChat(); break;
    case 'fam-media-retry': render(); setTimeout(famHydrateEncMedia, 50); break;
    case 'fam-download': await famDownload(el.dataset.url, el.dataset.name, el.dataset.kind,
      el.dataset.encIv ? { iv: el.dataset.encIv, mime: el.dataset.encMime || '' } : null); break;
    case 'fam-open-enc': {
      try { toast('🔓 Αποκρυπτογραφείται…');
        const u = await famEncMediaURL(el.dataset.url, { iv: el.dataset.encIv, mime: el.dataset.encMime || '' }, el.dataset.name);
        window.open(u, '_blank');
      } catch (e) { toast('🔒 Δεν αποκρυπτογραφήθηκε — έλεγξε ίντερνετ και ίδιο κωδικό οικογένειας.'); }
      break; }
    case 'chat-open': chatConv = id; showParticipants = false; chatLimit = 30; window._chatConvShown = null; render(); window.scrollTo(0, document.body.scrollHeight); famPollDMs(); break;
    case 'chat-list': chatConv = 'list'; showParticipants = false; window._chatConvShown = null; render(); break;
    case 'chat-participants': showParticipants = true; render(); break;
    case 'chat-older': chatLimit += 30; render(); break;
    case 'chat-participants-close': showParticipants = false; render(); break;
    case 'fam-sos': await famSendSOS(); break;
    case 'fam-voice': await famToggleVoice(); break;
    case 'fam-resend': {
      const m = fam().msgs.find((x) => x.id === id);
      if (m) { m._status = 'pending'; save(); render();
        try { const c = Object.assign({}, m); delete c._status; await famPublish(c); delete m._status; save(); toast('✅ Στάλθηκε!'); }
        catch (e) { m._status = 'failed'; save(); toast('⚠️ Ακόμα δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
        render(); }
      break;
    }
    case 'fam-copy-code': {
      try { await navigator.clipboard.writeText(fam().code); toast('📋 Ο κωδικός αντιγράφηκε: ' + fam().code); }
      catch (e) { prompt('Κωδικός οικογένειας:', fam().code); }
      break;
    }
    case 'fam-save-phone': {
      const ph = val('famMyPhone');
      if (!ph) { toast('Γράψε το τηλέφωνό σου.'); break; }
      fam().phones = fam().phones || {}; fam().phones[fam().name] = ph; save(); render();
      try { await famPublish({ type: 'profile', id: uid(), from: fam().name, phone: ph, ts: Date.now() });
        toast('📞 Το τηλέφωνό σου μοιράστηκε με την οικογένεια!'); }
      catch (e) { toast('⚠️ Αποθηκεύτηκε εδώ, αλλά δεν μοιράστηκε ακόμα. Δοκίμασε ξανά.'); }
      break;
    }
    case 'fam-attach': {
      const input = document.getElementById('famFileInput');
      if (input) input.click();
      break;
    }
    case 'mpanti-ask': mpantiAsk(id); break;
    case 'mpanti-send': mpantiAsk(val('mpantiText')); break;
    case 'mpanti-mic': mpantiListen(); break;
    case 'mpanti-voice-test': {
      const sel = document.getElementById('mpantiVoiceSelect');
      if (sel && sel.value) { S.settings.mpantiVoiceName = sel.value; save(); }
      mpantiSpeak('Γεια σου' + (myName() ? ' ' + myName() : '') + '! Είμαι ο Μπάντι. Έτσι θα σου μιλάω από εδώ και πέρα, καθαρά και ήρεμα.');
      break; }
    case 'mpanti-voice-toggle': S.settings.mpantiVoice = !S.settings.mpantiVoice; save();
      if (!S.settings.mpantiVoice && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      toast(S.settings.mpantiVoice ? '🔊 Ο Μπάντι θα σου απαντάει και με φωνή.' : '🔇 Φωνή κλειστή.'); render(); break;
    case 'fam-steps-add': {
      const steps = Math.round(parseAmount(val('famStepsInput')));
      if (!isFinite(steps) || steps < 0 || steps > 100000) { toast('Γράψε τα βήματα της ημέρας, π.χ. 8500.'); break; }
      try { await famPublish({ type: 'shared', kind: 'steps', id: uid(), from: fam().name, date: todayStr(), steps, ts: Date.now() });
        toast('👟 Τα βήματά σου μπήκαν στην πρόκληση!'); render(); }
      catch (e) { toast('⚠️ Δεν στάλθηκαν. Έλεγξε το ίντερνετ.'); }
      break; }
    case 'fam-retry': famConnect(); famPoll(false); break;
    case 'fam-diag': await famDiagnostics(); break;
    case 'fam-push-self': await pushSelfTest(); break;
    case 'push-force': await pushForceReregister(); break;
    case 'fam-notif': case 'fam-notif-test': await testNotification(); break;
    case 'fam-ntfy-topic': {
      if (fam().code) await famEnsureTopic();
      if (navigator.clipboard && famTopic) { await navigator.clipboard.writeText(famTopic + '-alerts'); toast('📋 Το μυστικό κανάλι αντιγράφηκε! Μην το μοιραστείς έξω από την οικογένεια.'); }
      break; }
    case 'push-enable': await enableWebPush(); break;
    case 'push-server-save': {
      S.settings.pushServer = val('pushServerInput').trim(); save();
      toast('💾 Αποθηκεύτηκε! Τώρα πάτα «Ενεργοποίηση ειδοποιήσεων».'); render(); break; }
    case 'fam-test-push': {
      await famAlertPublish({ type: 'chat', from: fam().name || 'Τα Πάντα Όλα', text: 'Δοκιμή ειδοποίησης με κλειστή εφαρμογή 🔔 Αν το βλέπεις από το ntfy, δουλεύει!' });
      toast('📨 Στάλθηκε δοκιμή! Αν έχεις βάλει το ntfy, θα χτυπήσει σε όλους.');
      break; }
    case 'fam-invite': {
      if (!fam().code) { fam().code = famGenCode(); save(); famConnect(); }
      const link = famInviteLink();
      const text = '👨‍👩‍👦‍👦 Μπες στην οικογενειακή μας εφαρμογή «Τα Πάντα Όλα»!\n' +
        'Πάτα τον σύνδεσμο, διάλεξε ποιος είσαι και είσαι μέσα:\n' + link +
        '\nΚωδικός οικογένειας: ' + fam().code;
      if (navigator.share) {
        try { await navigator.share({ title: 'Οικογένεια — Τα Πάντα Όλα', text, url: link }); break; }
        catch (e) { if (e && e.name === 'AbortError') break; }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(text); toast('📋 Η πρόσκληση αντιγράφηκε! Στείλ’ την στην οικογένεια.'); break; }
        catch (e) {}
      }
      prompt('Αντίγραψε την πρόσκληση:', text);
      break;
    }
    case 'fam-leave': {
      if (!confirm('Να φύγεις από την οικογένεια σε αυτό το κινητό; Το τσατ θα σβηστεί από εδώ.')) break;
      try{ const _fam=await famTopicFor(fam().code); fetch(pushServer()+'/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({family:_fam,name:fam().name,endpoint:(S.settings.pushSub||{}).endpoint||''})}).catch(()=>{}); }catch(e){}
      famDisconnect();
      S.family = { code: '', name: '', msgs: [], lastSeen: 0, members:[], phones:{}, birthdays:{}, myBirthday:'' }; save(); render();
      break;
    }
    case 'fam-ann-add': {
      const text = val('famAnnText');
      if (!text) { toast('Γράψε την ανακοίνωση.'); break; }
      try { await famPublish({ type: 'shared', kind: 'announcement', id: uid(), from: fam().name, text, ts: Date.now() }); toast('📣 Η ανακοίνωση μπήκε!'); }
      catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      break;
    }
    case 'fam-event-add': {
      const title = val('famEventTitle'); const date = val('famEventDate'); const time = val('famEventTime');
      if (!title || !date) { toast('Βάλε τι και πότε.'); break; } if(date<todayStr()){ toast('Η ημερομηνία πέρασε — βάλε μελλοντική.'); break; }
      try { await famPublish({ type: 'shared', kind: 'event', id: uid(), from: fam().name, title, date, time, ts: Date.now() }); pushNotifyFamily('📅 Κοινό ημερολόγιο', 'Νέο κρυπτογραφημένο γεγονός στο κοινό ημερολόγιο.', false, 'event-'+date); toast('📅 Μπήκε στο κοινό ημερολόγιο και ειδοποιήθηκε η οικογένεια!'); }
      catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      break;
    }
    case 'fam-bday-add': {
      const name = val('famBdayName');
      const date = birthdayDate(val('famBdayDay'), val('famBdayMonth'), '');
      if (!name || !date) { toast('Βάλε όνομα και ημερομηνία.'); break; }
      try { await famPublish({ type: 'shared', kind: 'birthday', id: uid(), from: fam().name, name, date, ts: Date.now() }); toast('🎂 Τα κοινά γενέθλια μπήκαν!'); }
      catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      break;
    }

    case 'fam-my-bday': {
      const date = birthdayDate(val('myBdayDay'), val('myBdayMonth'), '');
      if (!date) { toast('Βάλε μέρα και μήνα.'); break; }
      fam().myBirthday = date; fam().birthdays = fam().birthdays || {}; fam().birthdays[fam().name] = date; save();
      try { await famAnnounceProfile(); toast('🎂 Τα γενέθλιά σου μπήκαν για όλη την οικογένεια!'); } catch(e){ toast('🎂 Αποθηκεύτηκαν· θα σταλούν όταν συνδεθείς.'); }
      render(); break;
    }
    case 'fam-album-add': { const inp=document.getElementById('famAlbumInput'); if(inp){ inp.onchange=async()=>{ const file=inp.files&&inp.files[0]; if(!file)return; try{ toast('⏳ Ανεβαίνει η φωτογραφία…'); const up=await famUpload(file); await famPublish({type:'shared',kind:'photo',id:uid(),from:fam().name,url:up.url,enc:up.enc,ts:Date.now()}); toast('📸 Μπήκε στο οικογενειακό άλμπουμ!'); render(); }catch(e){ toast('⚠️ Δεν ανέβηκε. Έλεγξε το ίντερνετ.'); } }; inp.click(); } break; }
    case 'quiz-share': {
      const f=fam(); if(!f.code||!f.name){ toast('Μπες πρώτα στην Οικογένεια.'); go('family'); break; }
      const sc=(feedState().quiz&&feedState().quiz.score)||0; const _qid='quiz-'+famWeekKey()+'-'+famNormName(f.name).toLocaleLowerCase('el-GR'); if(fam().msgs.some((m)=>m.id===_qid)){ toast('Έστειλες ήδη σκορ κουίζ αυτή την εβδομάδα.'); break; }
      try{ await famPublish({type:'shared',kind:'score',id:_qid,from:f.name,game:'quiz',points:Math.min(sc*10,100),label:'❓ Κουίζ: '+sc+' σωστές',ts:Date.now()}); toast('🏆 Το σκορ κουίζ μπήκε στις προκλήσεις!'); render(); }catch(e){ toast('⚠️ Δεν στάλθηκε.'); }
      break;
    }
    case 'fam-shop-add': {
      const title = val('famShopTitle');
      if (!title) { toast('Γράψε τι χρειάζεται το σπίτι.'); break; }
      try { await famPublish({ type: 'shared', kind: 'shopping', id: uid(), from: fam().name, title, ts: Date.now() }); }
      catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      break;
    }
    case 'fam-shop-toggle': {
      const cur = famShoppingState().find((i) => i.id === id);
      try { await famPublish({ type: 'shared', kind: 'shopping-done', id: uid(), refId: id, done: !(cur && cur.done), from: fam().name, ts: Date.now() }); }
      catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
      break;
    }
    case 'backup-export': {
      S.settings.lastBackup = Date.now(); save();
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ta-panta-ola-backup-' + todayStr() + '.json';
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('💾 Το αντίγραφο κατέβηκε. Επόμενη υπενθύμιση σε 30 μέρες.');
      render();
      break;
    }
    case 'backup-import': {
      const input = $('#backupInput');
      if (!input || !input.files || !input.files[0]) { toast('Διάλεξε πρώτα αρχείο αντιγράφου.'); break; }
      try {
        const parsed = JSON.parse(await input.files[0].text());
        if (!parsed || typeof parsed !== 'object' || !('items' in parsed)) throw new Error('bad');
        if (!confirm('Η επαναφορά θα αντικαταστήσει τα τωρινά δεδομένα. Συνέχεια;')) break;
        localStorage.setItem(LS_KEY, JSON.stringify(parsed));
        S = loadState(); toast('Η επαναφορά ολοκληρώθηκε!'); go('home');
      } catch (e) { toast('Το αρχείο δεν είναι έγκυρο αντίγραφο.'); }
      break;
    }
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'quickTitle') addItemFromForm();
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'goalAmt') {
    const btn = document.querySelector('[data-act="goal-amt-add"], [data-act="goal-amt-set"]');
    if (btn) btn.click();
  }
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'remTitle') {
    const b = document.querySelector('[data-act="rem-add"]'); if (b) b.click();
  }
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'famChatText') famSendChat();
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'famShopTitle') {
    const b = document.querySelector('[data-act="fam-shop-add"]'); if (b) b.click();
  }
  if (ev.key === 'Escape') closeFabSheet();
  if (ev.key === 'Enter' && ev.target && ev.target.id === 'shopTitle') {
    const b = document.querySelector('[data-act="shop-add"]'); if (b) b.click();
  }
});


/* ---------- Pull-to-refresh (σύρσιμο προς τα κάτω, σαν Instagram) ----------
   Only from the very top (scrollY = 0) on home/feed/matches/news/weather.
   Normal scrolling is untouched: we engage only on a downward drag that
   starts at the top, with damping, an indicator and a release threshold. */
const PTR_ROUTES = ['home', 'feed', 'matches', 'news', 'weather', 'family', 'chat'];
const PTR_THRESHOLD = 64;
let ptrRefreshing = false;
async function ptrRefresh() {
  const jobs = [];
  if (route === 'feed') {
    feedShuffle++; // new fun facts & quotes, re-ranked by the algorithm
    activeNewsCats().forEach((c) => jobs.push(fetchNews(c.topic, true)));
    jobs.push(fetchWeather(true), fetchMarine(true), fetchMatches(true));
  } else if (route === 'home') {
    jobs.push(fetchWeather(true), fetchMarine(true), fetchMatches(true),
      fetchNews(myTeam() || 'Ελλάδα', true));
  } else if (route === 'matches') jobs.push(fetchMatches(true));
  else if (route === 'news') jobs.push(fetchNews(newsTopic, true));
  else if (route === 'weather') jobs.push(fetchWeather(true), fetchMarine(true));
  else if (route === 'family' || route === 'chat') jobs.push(famPoll(true));
  await Promise.allSettled(jobs);
  render();
  window.scrollTo(0, 0);
}
(function wirePullToRefresh() {
  const view = $('#view'); const ptr = $('#ptr');
  if (!view || !ptr) return;
  const label = ptr.querySelector('.ptr-label');
  const icon = ptr.querySelector('.ptr-icon');
  let startY = 0, startX = 0, pull = 0, tracking = false, dragging = false;
  const setPull = (px, animate) => {
    view.style.transition = animate ? 'transform .28s ease' : 'none';
    view.style.transform = px ? 'translateY(' + px + 'px)' : '';
    ptr.style.transition = animate ? 'opacity .28s ease, transform .28s ease' : 'none';
    ptr.style.opacity = px ? String(Math.min(1, px / PTR_THRESHOLD)) : '0';
    ptr.style.transform = 'translate(-50%, ' + Math.max(0, px - 46) + 'px)';
    if (!ptrRefreshing) {
      const ready = px >= PTR_THRESHOLD;
      label.textContent = ready ? 'Άφησε για ανανέωση' : 'Σύρε για ανανέωση';
      icon.textContent = '↓';
      icon.style.transform = 'rotate(' + (ready ? 180 : Math.min(180, px * 2.4)) + 'deg)';
    }
  };
  const reset = () => { tracking = false; dragging = false; pull = 0; setPull(0, true); };
  document.addEventListener('touchstart', (ev) => {
    if (ptrRefreshing || ev.touches.length !== 1) return;
    if (!PTR_ROUTES.includes(route) || window.scrollY > 0) return;
    if ($('#view').classList.contains('hidden')) return;
    const t = ev.target;
    if (t && t.closest && t.closest('input, textarea, select, .table-wrap')) return;
    if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    startY = ev.touches[0].clientY; startX = ev.touches[0].clientX;
    pull = 0; tracking = true; dragging = false;
  }, { passive: true });
  document.addEventListener('touchmove', (ev) => {
    if (!tracking || ptrRefreshing || ev.touches.length !== 1) return;
    const dy = ev.touches[0].clientY - startY;
    const dx = ev.touches[0].clientX - startX;
    if (!dragging) {
      if (dy < -4 || Math.abs(dx) > Math.abs(dy) + 6 || window.scrollY > 0) { tracking = false; return; }
      if (dy < 8) return;
      dragging = true;
    }
    if (dy <= 0) { pull = 0; setPull(0, false); return; }
    ev.preventDefault(); // we own this gesture now; stop rubber-band scroll
    pull = Math.min(112, dy * 0.45); // damping, like Instagram
    setPull(pull, false);
  }, { passive: false });
  const end = async () => {
    if (!tracking) return;
    const shouldRefresh = dragging && pull >= PTR_THRESHOLD && !ptrRefreshing;
    tracking = false; dragging = false;
    if (!shouldRefresh) { pull = 0; setPull(0, true); return; }
    ptrRefreshing = true;
    ptr.classList.add('refreshing');
    label.textContent = 'Ανανέωση…';
    icon.textContent = '↻'; icon.style.transform = '';
    setPull(56, true);
    try { await ptrRefresh(); toast('Ανανεώθηκε ✨'); }
    catch (e) { render(); }
    ptrRefreshing = false;
    ptr.classList.remove('refreshing');
    pull = 0; setPull(0, true);
  };
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', () => { if (!ptrRefreshing) reset(); }, { passive: true });
})();



/* ---------- v16: share feed -> family, comments + tags ---------- */
async function feedShareToFamily(cardId) {
  const c = feedCardById[cardId];
  if (!c) { toast('Η κάρτα δεν βρέθηκε. Σύρε για ανανέωση και ξαναδοκίμασε.'); return; }
  const f = fam();
  if (!f.code || !f.name) {
    toast('👨‍👩‍👦‍👦 Μπες πρώτα στην Οικογένεια για να μοιράζεσαι κάρτες.');
    go('family'); return;
  }
  const shared = {
    title: String(c.title || '').slice(0, 300),
    desc: String(c.desc || c.sub || '').slice(0, 500),
    link: c.link || '', img: c.img || '',
    label: String(c.label || ''), cat: c.cat || ''
  };
  try {
    await famPublish({ type: 'chat', kind: 'shared-feed', id: uid(), from: f.name,
      text: shared.title, shared, ts: Date.now() });
    toast('↗ Στάλθηκε στην οικογένεια! Άνοιξε το τσατ για σχόλια.');
    buzz(20);
  } catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
}
function famSharedCardHTML(s) {
  if (!s) return '';
  const inner = (s.img ? '<img class="fam-img" src="' + esc(s.img) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
    (s.label ? '<div class="feed-label">' + esc(s.label) + '</div>' : '') +
    '<div class="fam-shared-title">' + esc(s.title || '') + '</div>' +
    (s.desc ? '<div class="fam-shared-desc">' + esc(s.desc) + '</div>' : '') +
    (s.link ? '<div class="fam-shared-link">Άνοιγμα ↗</div>' : '');
  return s.link
    ? '<a class="fam-shared" href="' + esc(s.link) + '" target="_blank" rel="noopener">' + inner + '</a>'
    : '<div class="fam-shared">' + inner + '</div>';
}
const famComments = (targetId) => fam().msgs
  .filter((m) => m.type === 'comment' && m.targetId === targetId)
  .sort((x, y) => (x.ts || 0) - (y.ts || 0));
function famMembers() {
  const f = fam(); const byKey = new Map();
  const add = (n) => { const nm = famNormName(n); if (nm && !byKey.has(famNameKey(nm))) byKey.set(famNameKey(nm), nm); };
  add(f.name);
  (f.members || []).forEach(add);
  famRosterBackupLoad().forEach(add); // v49: survives state overwrite/quota loss
  (f.msgs || []).forEach((m) => { add(m.from); add(m.dm);
    if (Array.isArray(m.members)) m.members.forEach(add);
    if (Array.isArray(m.tags)) m.tags.forEach(add);
    if (m.type === 'shared' && m.kind === 'birthday') add(m.name); });
  Object.keys(f.phones || {}).forEach(add);
  Object.keys(f.birthdays || {}).forEach(add);
  Object.keys(famDiag.lastProfileSeen || {}).forEach(add);
  return Array.from(byKey.values());
}
let threadTargetId = null;
let threadTags = new Set();
VIEWS.thread = () => {
  const f = fam();
  const target = f.msgs.find((m) => m.id === threadTargetId);
  if (!target) return '<div class="card"><p>Το μήνυμα δεν βρέθηκε.</p>' +
    '<button class="btn primary big" data-nav-go="family">👨‍👩‍👦‍👦 Πίσω στην οικογένεια</button></div>';
  const comments = famComments(target.id);
  const members = famMembers().filter((n) => n !== f.name);
  return '<button class="btn small-btn" data-nav-go="family">‹ Οικογένεια</button>' +
    '<div class="card" style="margin-top:10px"><div class="fam-from">' + esc(target.from || '') +
    ' · ' + famTime(target.ts) + '</div>' +
    famAttachmentHTML(target.attachment) +
    (target.shared ? famSharedCardHTML(target.shared)
      : '<div class="fam-text">' + esc(target.text || '') + '</div>') + '</div>' +
    '<h3>💬 Σχόλια (' + comments.length + ')</h3>' +
    (comments.length ? '<div class="fam-chat">' + comments.map((m) => {
      const mine = m.from === f.name;
      return '<div class="fam-row' + (mine ? ' mine' : '') + '"><div class="fam-bubble' + (mine ? ' mine' : '') + '">' +
        (mine ? '' : '<div class="fam-from">' + esc(m.from || '') + '</div>') +
        '<div class="fam-text">' + esc(m.text || '') + '</div>' +
        (Array.isArray(m.tags) && m.tags.length
          ? '<div class="fam-tags">' + m.tags.map((t) => '<span class="pill">@' + esc(t) + '</span>').join('') + '</div>' : '') +
        '<div class="fam-when">' + famTime(m.ts) + '</div></div></div>';
    }).join('') + '</div>'
      : '<div class="card"><p class="muted" style="margin:0">Κανένα σχόλιο ακόμα. Γράψε το πρώτο! 💬</p></div>') +
    '<div class="card"><h3>✎ Σχολίασε</h3>' +
    '<div class="muted small">🏷️ Κάνε tag όποιον θες να το δει:</div>' +
    '<div class="chips" style="margin-top:8px">' + members.map((n) =>
      '<button class="chip' + (threadTags.has(n) ? ' on' : '') + '" data-act="tag-toggle" data-id="' + esc(n) + '">@' + esc(n) + '</button>').join('') + '</div>' +
    '<div class="fam-composer"><input id="threadText" placeholder="Γράψε σχόλιο…">' +
    '<button class="btn primary fam-send" data-act="thread-send">➤</button></div></div>';
};
AFTER.thread = () => { famConnect(); };
async function threadSend() {
  const input = document.getElementById('threadText');
  const text = input ? input.value.trim() : '';
  if (!text) { toast('Γράψε πρώτα ένα σχόλιο.'); return; }
  if (!threadTargetId) return; const _tgt=fam().msgs.find((m)=>m.id===threadTargetId); if(_tgt&&_tgt.dm){ toast('Τα σχόλια δεν είναι διαθέσιμα στα προσωπικά μηνύματα.'); return; }
  try {
    await famPublish({ type: 'comment', id: uid(), targetId: threadTargetId,
      from: fam().name, text, tags: Array.from(threadTags), ts: Date.now() });
    threadTags = new Set();
    render();
  } catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
}

/* ---------- v15: Παιχνίδια, Σχετικά, ξενάγηση, splash (made by George Bourneles) ---------- */
const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
function gamesState() {
  if (!S.games || typeof S.games !== 'object') S.games = { memoryBest: null, reflexBest: null, plays: 0 };
  return S.games;
}
let gameTab = 'memory';
const MEM_FACES = ['⭐','🤽','⚽','🏀','🌊','🎂','📸','🎵'];
let mem = null; // {deck:[], open:[], matched:[], moves, startedAt, elapsed, done, lock}
let memTimer = null;
function memStart() {
  const deck = MEM_FACES.concat(MEM_FACES)
    .map((f) => ({ f, r: Math.random() })).sort((x, y) => x.r - y.r).map((x) => x.f);
  mem = { deck, open: [], matched: [], moves: 0, startedAt: Date.now(), elapsed: 0, done: false, lock: false };
  gamesState().plays = (gamesState().plays || 0) + 1; save();
  buzz(15); render();
}
function memFlip(i) {
  if (!mem || mem.done || mem.lock) return;
  if (mem.matched.includes(i) || mem.open.includes(i)) return;
  mem.open.push(i); buzz(10);
  if (mem.open.length === 2) {
    mem.moves++;
    const [x, y] = mem.open;
    if (mem.deck[x] === mem.deck[y]) {
      mem.matched.push(x, y); mem.open = []; buzz([20, 40, 20]);
      if (mem.matched.length === mem.deck.length) {
        mem.done = true;
        mem.elapsed = Math.round((Date.now() - mem.startedAt) / 1000);
        const g = gamesState();
        const score = mem.moves * 100 + mem.elapsed;
        if (!g.memoryBest || score < g.memoryBest.moves * 100 + g.memoryBest.seconds) {
          g.memoryBest = { moves: mem.moves, seconds: mem.elapsed };
        }
        save(); celebrate('🏆 Μπράβο! ' + mem.moves + ' κινήσεις σε ' + mem.elapsed + ' δευτερόλεπτα!');
      }
    } else {
      mem.lock = true; render();
      setTimeout(() => { if (mem) { mem.open = []; mem.lock = false; if (route === 'games') render(); } }, 750);
      return;
    }
  }
  render();
}
let reflex = { state: 'idle', timeout: null, startAt: 0, result: null };
function reflexTap() {
  if (reflex.state === 'idle' || reflex.state === 'done' || reflex.state === 'early') {
    reflex.state = 'wait'; reflex.result = null; render();
    reflex.timeout = setTimeout(() => {
      reflex.state = 'ready'; reflex.startAt = performance.now(); buzz(25);
      if (route === 'games') render();
    }, 1200 + Math.random() * 2800);
  } else if (reflex.state === 'wait') {
    clearTimeout(reflex.timeout); reflex.state = 'early'; buzz(60); render();
  } else if (reflex.state === 'ready') {
    const ms = Math.round(performance.now() - reflex.startAt);
    reflex.state = 'done'; reflex.result = ms;
    const g = gamesState(); g.plays = (g.plays || 0) + 1;
    if (!g.reflexBest || ms < g.reflexBest) g.reflexBest = ms;
    save(); buzz([20, 40, 20]);
    if (ms < 300) celebrate('⚡ Αστραπή! ' + ms + ' ms!');
    render();
  }
}
function famScores() {
  return famSharedItems('score').slice().reverse();
}
function famScoresHTML() {
  const scores = famScores().slice(0, 10);
  return '<div class="card"><h3>🏆 Οικογενειακό σκορ παιχνιδιών</h3>' +
    (scores.length ? scores.map((s, i) =>
      '<div class="item"><div class="grow"><strong>' + (i === 0 ? '🥇 ' : '') + esc(s.from || '') + '</strong> · ' + esc(s.label || '') +
      '<br><span class="muted small">' + famTime(s.ts) + '</span></div></div>').join('')
      : '<p class="muted small">Κανένα σκορ ακόμα. Παίξε στα 🎮 Παιχνίδια και πάτα «Στείλε το σκορ στην οικογένεια»!</p>') +
    '<button class="btn big" data-nav-go="games" style="margin-top:8px">🎮 Παίξε τώρα</button></div>';
}
async function gameShareScore() {
  const f = fam();
  if (!f.code || !f.name) { toast('Μπες πρώτα στην 👨‍👩‍👦‍👦 Οικογένεια για να στείλεις σκορ.'); go('family'); return; }
  let label = '';
  if (gameTab === 'memory' && mem && mem.done) label = '🧠 Μνήμη: ' + mem.moves + ' κινήσεις σε ' + mem.elapsed + '″';
  else if (gameTab === 'reflex' && reflex.state === 'done') label = '⚡ Αντίδραση: ' + reflex.result + ' ms';
  else { toast('Τελείωσε πρώτα ένα παιχνίδι για να στείλεις σκορ.'); return; }
  try {
    const points = gameTab==='memory'&&mem ? Math.max(10, 200-mem.moves*5) : Math.max(10, Math.round(60000/Math.max(100,reflex.result||300))); await famPublish({ type: 'shared', kind: 'score', id: uid(), from: f.name, game: gameTab, points, label: label+' · '+points+' πόντοι', ts: Date.now() });
    toast('🏆 Το σκορ σου μπήκε στην κοινή πτέρυγα!');
    render();
  } catch (e) { toast('⚠️ Δεν στάλθηκε. Έλεγξε το ίντερνετ.'); }
}
VIEWS.games = () => {
  const g = gamesState();
  const tabs = [['memory', '🧠 Μνήμη'], ['reflex', '⚡ Αντίδραση']];
  let body = '';
  if (gameTab === 'memory') {
    const best = g.memoryBest
      ? g.memoryBest.moves + ' κινήσεις · ' + g.memoryBest.seconds + '″' : '—';
    if (!mem) {
      body = '<div class="card game-card"><div class="game-emoji">🧠</div><h3>Παιχνίδι Μνήμης</h3>' +
        '<p class="muted">Βρες τα 8 ζευγάρια με όσο λιγότερες κινήσεις και όσο πιο γρήγορα μπορείς. ' +
        'Ρεκόρ σου: <strong>' + best + '</strong></p>' +
        '<button class="btn primary big" data-act="mem-start">▶ Ξεκίνα παιχνίδι</button></div>';
    } else {
      const secs = mem.done ? mem.elapsed : Math.floor((Date.now() - mem.startedAt) / 1000);
      body = '<div class="card game-card"><div class="row game-stats">' +
        '<span>Κινήσεις <strong>' + mem.moves + '</strong></span>' +
        '<span>Χρόνος <strong id="memTime">' + secs + '″</strong></span>' +
        '<span>Ρεκόρ <strong>' + best + '</strong></span></div>' +
        '<div class="mem-grid">' + mem.deck.map((face, i) => {
          const open = mem.open.includes(i) || mem.matched.includes(i);
          return '<button class="mem-card' + (open ? ' open' : '') + (mem.matched.includes(i) ? ' matched' : '') +
            '" data-act="mem-card" data-id="' + i + '" aria-label="Κάρτα ' + (i + 1) + '">' +
            '<span class="mem-face">' + (open ? face : '✦') + '</span></button>';
        }).join('') + '</div>' +
        (mem.done
          ? '<p class="game-win">🏆 Τέλος! ' + mem.moves + ' κινήσεις σε ' + mem.elapsed + ' δευτερόλεπτα.</p>' +
            '<button class="btn primary big" data-act="game-share">🏆 Στείλε το σκορ στην οικογένεια</button>' +
            '<button class="btn big" data-act="mem-start" style="margin-top:8px">↻ Ξαναπαίξε</button>'
          : '<button class="btn big" data-act="mem-start" style="margin-top:10px">↻ Νέο παιχνίδι</button>') +
        '</div>';
    }
  } else {
    const pad = reflex.state === 'wait'
      ? '<button class="reflex-pad wait" data-act="reflex-pad">⏳ Περίμενε το πράσινο…<br><span>Μην πατήσεις ακόμα!</span></button>'
      : reflex.state === 'ready'
        ? '<button class="reflex-pad ready" data-act="reflex-pad">⚡ ΠΑΤΑ ΤΩΡΑ!</button>'
        : reflex.state === 'early'
          ? '<button class="reflex-pad early" data-act="reflex-pad">😅 Πολύ νωρίς!<br><span>Πάτα για να ξαναδοκιμάσεις</span></button>'
          : reflex.state === 'done'
            ? '<button class="reflex-pad done" data-act="reflex-pad">⚡ ' + reflex.result + ' ms<br><span>Πάτα για άλλη προσπάθεια</span></button>'
            : '<button class="reflex-pad idle" data-act="reflex-pad">⚡ Αντίδραση<br><span>Πάτα για εκκίνηση — μόλις γίνει πράσινο, πάτα όσο πιο γρήγορα μπορείς!</span></button>';
    body = '<div class="card game-card">' + pad +
      '<p class="muted small" style="text-align:center">Ρεκόρ σου: <strong>' +
      (g.reflexBest ? g.reflexBest + ' ms' : '—') + '</strong> · Κάτω από 300 ms είσαι αστραπή!</p>' +
      (reflex.state === 'done'
        ? '<button class="btn primary big" data-act="game-share">🏆 Στείλε το σκορ στην οικογένεια</button>' : '') +
      '</div>';
  }
  const scores = (fam().code && fam().name) ? famScoresHTML() : '';
  return '<div class="card hero game-hero"><div class="hero-label">ΠΑΙΧΝΙΔΙΑ</div>' +
    '<div class="phrase">🎮 Ποιος της οικογένειας είναι ο καλύτερος;</div>' +
    '<p style="margin:0">Παίξε, κάνε ρεκόρ και στείλε το σκορ στην κοινή πτέρυγα.</p></div>' +
    '<div class="chips">' + tabs.map((t) =>
      '<button class="chip' + (gameTab === t[0] ? ' on' : '') + '" data-act="game-tab" data-id="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
    body + scores +
    '<button class="card feed-entry" data-nav-go="feed"><span class="feed-entry-ic">❓</span>' +
    '<span class="grow" style="text-align:left"><strong>Κουίζ στο «Για σένα»</strong>' +
    '<br><span class="muted small">Ερωτήσεις με σκορ, μέσα στο feed σου</span></span><span class="chev">›</span></button>' +
    '<p class="brand-footer">Τα Πάντα Όλα · ' + BRAND + '</p>';
};
AFTER.games = () => {
  if (memTimer) clearInterval(memTimer);
  memTimer = setInterval(() => {
    const el = document.getElementById('memTime');
    if (!el || route !== 'games' || !mem || mem.done) { clearInterval(memTimer); memTimer = null; return; }
    el.textContent = Math.floor((Date.now() - mem.startedAt) / 1000) + '″';
  }, 500);
};
VIEWS.about = () => '<div class="card about-card"><img src="icon.svg" alt="" class="about-icon big">' +
  '<h2>Τα Πάντα Όλα</h2><p class="about-brand">' + BRAND + '</p>' +
  '<p class="muted">Έκδοση ' + APP_VERSION + '</p>' +
  '<p>Μία εφαρμογή για όλη τη μέρα και όλη την οικογένεια: ημερολόγιο και υπενθυμίσεις, ' +
  'οικογενειακό τσατ με φωτογραφίες και βίντεο, κοινή πτέρυγα, αγώνες και ειδήσεις ' +
  'της ομάδας που διαλέγει ο καθένας (ή καμίας), ειδήσεις από Ελλάδα και κόσμο, ' +
  'καιρός στην πόλη σου, στόχοι, γενέθλια, προσωπικό feed «Για σένα» και παιχνίδια ' +
  'με οικογενειακό σκορ. Ουδέτερη για όλους — τίποτα δεν υποθέτει για σένα.</p>' +
  '<p class="muted small">🔒 Τα προσωπικά δεδομένα του καθενός μένουν μόνο στο κινητό του. ' +
  'Στην οικογένεια ταξιδεύουν μόνο το τσατ και τα κοινά, με μυστικό κωδικό.</p>' +
  '<button class="btn primary big" data-act="welcome-show">👋 Ξενάγηση στην εφαρμογή</button>' +
  '<button class="btn big" data-nav-go="install" style="margin-top:8px">📱 Εγκατάσταση στο κινητό</button></div>' +
  '<p class="brand-footer">Τα Πάντα Όλα · ' + BRAND + ' · έκδοση ' + APP_VERSION + '</p>';
/* Welcome tour: 3 slides for new family members / first open. */
const WELCOME_SLIDES = [
  ['👋', 'Καλώς ήρθες στα «Τα Πάντα Όλα»!', 'Η εφαρμογή της οικογένειάς μας, made by George Bourneles. Όλα όσα χρειάζεσαι, σε ένα μέρος — και η ομάδα, η πόλη και τα ενδιαφέροντα είναι δική σου επιλογή.'],
  ['👨‍👩‍👦‍👦', 'Οικογένεια & κοινή πτέρυγα', 'Τσατ με φωτογραφίες και βίντεο, κοινό ημερολόγιο, κοινά ψώνια και ανακοινώσεις για όλους.'],
  ['🔔', 'Τα δικά σου, μόνο δικά σου', 'Υπενθυμίσεις, σημειώσεις, στόχοι και γενέθλια μένουν μόνο στο κινητό σου. Και για διάλειμμα: 🎮 Παιχνίδια!']
];
let welcomeStep = 0;
function showWelcome(force) {
  if (!force && S.settings.welcomeSeen) return;
  welcomeStep = 0;
  let box = document.getElementById('welcomeBox');
  if (box) box.remove();
  box = document.createElement('div');
  box.id = 'welcomeBox'; box.className = 'welcome-box';
  document.body.appendChild(box);
  const draw = () => {
    const s = WELCOME_SLIDES[welcomeStep];
    const last = welcomeStep === WELCOME_SLIDES.length - 1;
    box.innerHTML = '<div class="welcome-card"><div class="welcome-emoji">' + s[0] + '</div>' +
      '<h2>' + s[1] + '</h2><p>' + s[2] + '</p>' +
      '<div class="welcome-dots">' + WELCOME_SLIDES.map((_, i) =>
        '<span class="' + (i === welcomeStep ? 'on' : '') + '"></span>').join('') + '</div>' +
      '<button class="btn primary big" id="welcomeNext">' + (last ? '🚀 Ξεκινάμε!' : 'Επόμενο ›') + '</button>' +
      (last ? '' : '<button class="fab-cancel" id="welcomeSkip">Παράλειψη</button>') +
      '<p class="brand-footer">Τα Πάντα Όλα · ' + BRAND + '</p></div>';
    document.getElementById('welcomeNext').onclick = () => {
      if (last) { S.settings.welcomeSeen = true; save(); box.remove(); }
      else { welcomeStep++; draw(); }
    };
    const skip = document.getElementById('welcomeSkip');
    if (skip) skip.onclick = () => { S.settings.welcomeSeen = true; save(); box.remove(); };
  };
  draw();
}
function maybeWelcome() {
  const isNew = !S.settings.welcomeSeen && !(S.settings.changelogSeen > 0) &&
    !S.items.length && !S.birthdays.length && !Object.keys(S.journal).length;
  if (isNew) setTimeout(() => showWelcome(false), 1400);
}
/* Splash: elegant logo reveal on app open only, tap to skip. */
function hideSplash() {
  const sp = document.getElementById('splash');
  if (!sp) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gone = false;
  const hide = () => {
    if (gone) return; gone = true;
    sp.classList.add('splash-hide');
    setTimeout(() => sp.remove(), reduced ? 60 : 480);
  };
  sp.addEventListener('click', hide);
  setTimeout(hide, reduced ? 250 : 1250);
}

/* ---------- Init ---------- */
function startApp() {
  $('#lock').classList.add('hidden');
  $('#topbar').classList.remove('hidden');
  $('#view').classList.remove('hidden');
  $('#tabbar').classList.remove('hidden');
  const fab = $('#fab'); if (fab) fab.classList.remove('hidden');
  if (location.hash==='#chat') go('chat'); else if (!processFamilyHash() && !processJarvisHash()) go('home');
  maybeWelcome();
  famConnect();
  setTimeout(pushAutoReregister, 2000);
  fetchWeather(true);
  fetchMarine(true);
  fetchMatches(true);
  fetchNews(myTeam() || 'Ελλάδα', true);
  fetchNews('Ελλάδα', true);
  setTimeout(dueCheck, 1500);
  setTimeout(reminderCheck, 1200);
  setInterval(reminderCheck, 60000);
  setInterval(() => { if(!document.hidden && ['home','matches','briefing'].includes(route)) fetchMatches(true); }, 60000);
  setInterval(dueCheck, 30 * 60000);
}
$$('#tabbar button').forEach((b) => b.addEventListener('click', () => go(b.dataset.nav)));
document.addEventListener('click', (ev) => { const t = ev.target.closest && ev.target.closest('#tabbar [data-nav]'); if (t) go(t.dataset.nav); });
$('#backBtn').onclick = () => go(['reminder','journal','money','search','weather','news','instagram','family','chat'].includes(route) ? 'home' : 'more');
$('#searchBtn').onclick = () => go('search');

/* ---------- Floating + button & bottom sheet ---------- */
function closeFabSheet() {
  const sheet = $('#fabSheet');
  if (sheet) sheet.classList.add('hidden');
}
(function wireFab() {
  const fab = $('#fab'), sheet = $('#fabSheet');
  if (!fab || !sheet) return;
  fab.onclick = () => sheet.classList.toggle('hidden');
  sheet.addEventListener('click', (ev) => {
    if (ev.target === sheet || ev.target.classList.contains('fab-backdrop')) { closeFabSheet(); return; }
    const b = ev.target.closest('[data-fab]');
    if (!b) return;
    closeFabSheet();
    const a = b.dataset.fab;
    if (a === 'reminder') go('reminder');
    else if (a === 'note') openJournal('note');
    else if (a === 'photo') openJournal('photo');
    else if (a === 'expense') { go('money'); setTimeout(() => { const t = $('#expTitle'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } }, 80); }
    else if (a === 'search') go('search');
  });
})();
document.addEventListener('visibilitychange', () => { if (!document.hidden) reminderCheck(); });
window.addEventListener('hashchange', () => {
  if (!$('#view').classList.contains('hidden')) { if (!processFamilyHash()) processJarvisHash(); }
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((reg) => { reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(() => {});
  });
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded) return; swReloaded = true; window.location.reload();
  });
}

/* ---------- v19: first-open personal setup wizard ---------- */
const SETUP_CITIES = [['Αθήνα',37.9838,23.7275],['Βουλιαγμένη',37.8086,23.7838],['Θεσσαλονίκη',40.6401,22.9444],['Πάτρα',38.2466,21.7346],['Ηράκλειο',35.3387,25.1442],['Λάρισα',39.639,22.4191],['Ιωάννινα',39.665,20.8537]];
const SETUP_TEAMS = ['Καμία ομάδα','Παναθηναϊκός','Ολυμπιακός','ΑΕΚ','ΠΑΟΚ','Άρης'];
const AVATAR_COLORS = ['#16a34a','#db2777','#2563eb','#f59e0b','#7c3aed','#0891b2','#dc2626'];
function maybeNotifPrefsPrompt() {
  if (S.settings.notifPrefsSeenV49 || document.getElementById('notifPrefsOverlay') || document.getElementById('setupOverlay')) return;
  if (!S.settings.setupDone) return; // after setup wizard; next open/update asks
  const n = S.settings.notif;
  const ov = document.createElement('div'); ov.id = 'notifPrefsOverlay'; ov.className = 'setup-overlay';
  const row = (key, label, checked, disabled) => '<label style="display:block;padding:10px 0;border-bottom:1px solid var(--line,#eee)">' +
    '<input type="checkbox" style="width:auto" data-npref="' + key + '"' + (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '> ' + label + '</label>';
  ov.innerHTML = '<div class="setup-box"><h2>🔔 Τι ειδοποιήσεις θες;</h2>' +
    '<p class="muted small">Διάλεξε εσύ — κάθε κινητό έχει τις δικές του επιλογές. Αλλάζουν όποτε θες από Ρυθμίσεις → Ειδοποιήσεις.</p>' +
    row('messages', '💬 Μηνύματα οικογένειας', n.messages !== false) +
    row('sos', '🆘 SOS οικογένειας — πάντα ενεργό 🔒', true, true) +
    row('birthdays', '🎂 Γενέθλια', !!n.birthdays) +
    row('nameDays', '🎉 Γιορτές (μία φορά την ημέρα)', n.nameDays === true) +
    row('matches', teamIcon() + ' Αγώνες & σκορ της ομάδας μου' + (S.settings.team ? ' (' + esc(S.settings.team) + ')' : ' — δεν έχεις διαλέξει ομάδα'), matchNotifOn()) +
    row('news', '📰 Ειδήσεις', !!n.news) +
    '<button class="btn primary big" id="notifPrefsSave" style="margin-top:14px">✅ Αποθήκευση επιλογών</button></div>';
  document.body.appendChild(ov);
  document.getElementById('notifPrefsSave').onclick = () => {
    ov.querySelectorAll('[data-npref]').forEach((c) => { if (c.dataset.npref !== 'sos') S.settings.notif[c.dataset.npref] = c.checked; });
    S.settings.notif.sos = true; // mandatory for everyone
    if (!String(S.settings.team || '').trim()) S.settings.notif.matches = false;
    S.settings.notifPrefsSeenV49 = true; save(); syncNotifPrefsToSW(); ov.remove();
    toast('🔔 Οι ειδοποιήσεις σου αποθηκεύτηκαν για αυτό το κινητό.');
  };
}
function maybeSetupWizard() {
  if (S.settings.setupDone || document.getElementById('setupOverlay')) return;
  const ov = document.createElement('div'); ov.id = 'setupOverlay'; ov.className = 'setup-overlay';
  ov.innerHTML = '<div class="setup-box"><h2>👋 Καλώς ήρθες!</h2>' +
    '<p class="muted small">Φτιάξε την εφαρμογή δική σου σε 30 δευτερόλεπτα. Όλα μένουν μόνο στο κινητό σου.</p>' +
    '<label>Το όνομά σου</label><input id="setupName" placeholder="π.χ. Μαρία">' +
    '<label>Πόλη για τον καιρό</label><select id="setupCity">' + SETUP_CITIES.map((c) => '<option>' + c[0] + '</option>').join('') + '</select>' +
    '<label>Αγαπημένη ομάδα (προαιρετικά — προεπιλογή καμία)</label><select id="setupTeam">' + SETUP_TEAMS.map((t) => '<option>' + t + '</option>').join('') + '<option value="__other">Άλλη ομάδα…</option></select>' +
    '<input id="setupTeamOther" placeholder="Γράψε άλλη ομάδα (μόνο αν διάλεξες «Άλλη ομάδα…»)" style="margin-top:6px">' +
    '<label>Instagram username (προαιρετικά, χωρίς κωδικό ποτέ)</label><input id="setupIg" placeholder="π.χ. maria.pap" autocapitalize="none">' +
    '<label>Χρώμα προφίλ</label><div class="chips" id="setupColors">' + AVATAR_COLORS.map((c, i) =>
      '<button type="button" class="color-dot' + (i === 0 ? ' on' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="Χρώμα"></button>').join('') + '</div>' +
    '<label>Τι σε ενδιαφέρει;</label><div class="chips" id="setupInterests">' +
      [['πολιτική','🏛️ Πολιτική'],['κόσμος','🌍 Κόσμος'],['οικονομία','💶 Οικονομία'],['τεχνολογία','💻 Τεχνολογία'],['αθλητικά','🏆 Αθλητικά'],['fun facts','💡 Fun facts'],['βιβλία','📚 Φράσεις']].map((x) =>
      '<button type="button" class="chip" data-interest="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
    '<label>Δικό σου ενδιαφέρον (π.χ. μόδα)</label><input id="setupCustom" placeholder="μόδα, αυτοκίνητα, μαγειρική…">' +
    '<div class="chips">' + CUSTOM_SUGGESTIONS.map((t) => '<button type="button" class="chip" data-setup-custom="' + t + '">' + t + '</button>').join('') + '</div>' +
    '<button class="btn primary big" id="setupDoneBtn" style="margin-top:14px">✨ Έτοιμο, ξεκινάμε!</button>' +
    '<button class="btn big" id="setupSkipBtn" style="margin-top:8px">Παράλειψη</button></div>';
  document.body.appendChild(ov);
  let color = AVATAR_COLORS[0]; const interests = new Set(); const setupCustom = new Set();
  ov.querySelectorAll('[data-setup-custom]').forEach((b) => b.onclick = () => {
    const t = b.dataset.setupCustom;
    setupCustom.has(t) ? setupCustom.delete(t) : setupCustom.add(t); b.classList.toggle('on'); });
  ov.querySelectorAll('.color-dot').forEach((b) => b.onclick = () => { color = b.dataset.color;
    ov.querySelectorAll('.color-dot').forEach((x) => x.classList.toggle('on', x === b)); });
  ov.querySelectorAll('[data-interest]').forEach((b) => b.onclick = () => {
    const k = b.dataset.interest; interests.has(k) ? interests.delete(k) : interests.add(k);
    b.classList.toggle('on'); });
  const finish = (apply) => {
    if (apply) {
      const name = (document.getElementById('setupName').value || '').trim();
      const city = SETUP_CITIES.find((c) => c[0] === document.getElementById('setupCity').value) || SETUP_CITIES[0];
      const team = document.getElementById('setupTeam').value;
      const ig = (document.getElementById('setupIg').value || '').replace(/^@/, '').trim();
      if (name && !fam().name) fam().name = name;
      S.settings.place = city[0]; S.settings.lat = city[1]; S.settings.lon = city[2];
      S.cache.weather = null; S.cache.marine = null;
      S.settings.team = team === 'Καμία ομάδα' ? '' : team === '__other' ? (document.getElementById('setupTeamOther').value || '').trim() : team;
      S.settings.notif.matches = !!S.settings.team;
      if (/^[A-Za-z0-9._]{1,30}$/.test(ig)) S.settings.igHandle = ig;
      S.settings.avatarColor = color;
      if (interests.size) { S.feed.interests = Array.from(interests); S.feed.interestsSet = true; }
      const typed = (document.getElementById('setupCustom').value || '').trim();
      if (typed.length >= 2) setupCustom.add(typed.charAt(0).toUpperCase() + typed.slice(1));
      if (setupCustom.size) { const fs = feedState(); fs.customInterests = Array.from(setupCustom); fs.interestsSet = true; }
    }
    S.settings.setupDone = true; save(); ov.remove(); render();
    toast('👋 Η εφαρμογή είναι πλέον δική σου!');
  };
  document.getElementById('setupDoneBtn').onclick = () => finish(true);
  document.getElementById('setupSkipBtn').onclick = () => finish(false);
}
hideSplash();
setTimeout(maybeSetupWizard, 1600);
setTimeout(maybeNotifPrefsPrompt, 2600);
syncNotifPrefsToSW();
if (S.settings.pinHash) {
  $('#lock').classList.remove('hidden');
  const tryUnlock = async () => {
    const pin = $('#pinInput').value;
    if (await sha256(pin) === S.settings.pinHash) startApp();
    else { $('#pinError').textContent = 'Λάθος PIN. Δοκίμασε ξανά.'; $('#pinInput').value = ''; }
  };
  $('#pinUnlock').onclick = tryUnlock;
  $('#pinInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });
} else {
  startApp();
}
