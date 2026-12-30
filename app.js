'use strict';

/* =============================================================
   مذاكرتي — متابعة مذاكرة لطالب ثانوية عامة.
   كل البيانات في localStorage على الجهاز. مفيش حسابات، مفيش سيرفر،
   مفيش أي طلب شبكة غير تحميل ملفات التطبيق نفسه.
   ============================================================= */

const LS_KEY = 'mazkrati.v1';
const LS_BAK = 'mazkrati.v1.bak';
const DEFAULTS = { examDate: '2027-06-26', dailyGoal: 2, neglectDays: 7, hideExtra: false };

const MILESTONES = [3, 7, 14, 30, 60, 100];

const MOTIV = [
  'درس واحد النهارده أحسن من خطة كبيرة بكرة.',
  'مش لازم تكون فايق، لازم تبدأ.',
  'الامتحان بيقرب شوية كل يوم، وإنت كمان.',
  'لو زهقت خد بريك، بس متسيبش اليوم يعدي فاضي.',
  'المراجعة القصيرة بتفرق أكتر مما تتخيل.',
  'مفيش حد بيذاكر كل حاجة، بس كل حد بيذاكر حاجة.',
  'دوس درس وقوم، ده اللي بيعمل فرق.',
  'إنت مش متأخر، إنت بس لسه في الطريق.',
  'النهارده مش محتاج بطل، محتاج عشر دقايق.',
  'اللي فات مش هيوقف اللي جاي.',
  'لو الدنيا زحمة، درس واحد يكفي النهارده.',
  'شغلك الصغير كل يوم بيجمع لوحده.',
  'خد نفس، افتح الكتاب، وابدأ من أي حتة.',
  'الملل جزء من الشغل، مش علامة إنك مش قادر.',
  'أيام قليلة × شغل قليل = فرق كبير.',
  'مش كل يوم هيبقى أحسن يوم، بس كل يوم بيتحسب.',
  'فاكر أول درس بدأت بيه؟ إنت بعيد عنه.',
  'الامتحان مش هيجيب حاجة جديدة، هو بس هيشوف اللي عملته.',
  'متقارنش نفسك بحد، قارن نفسك بأول الأسبوع.',
  'درس ورا درس، وده كل الحكاية.',
  'لو حسيت إنك مش فاهم، دي بداية سؤال مش نهاية العالم.',
  'النهارده هدف صغير، وبكرة هدف صغير تاني.',
  'المذاكرة مش مزاج، هي موعد.',
  'خليك مع اللي بتعمله، مش مع اللي فاضل.',
  'براحتك، بس متسيبش الشعلة تطفى.',
  'أحسن حاجة في اليوم اللي بتذاكر فيه إنك بتنام مرتاح.',
  'لو عدا اليوم من غير درس، بكرة يوم جديد ومفيش محاكمة.',
  'اللي بيذاكر شوية كل يوم بيسبق اللي بيذاكر مرة في الأسبوع.',
  'إنت بتعمل حاجة كتير من الناس بتأجلها.',
  'دقيقتين مراجعة أحسن من ساعة تفكير إنك لازم تذاكر.',
  'الشغل الصغير اللي بتعمله النهارده هو اللي هيفضل معاك.',
  'مفيش وقت مثالي، فيه بس وقت بتبدأ فيه.',
  'الكتاب مش هيعضك، افتحه.',
  'يوم ورا يوم، والامتحان بيسلم عليك.',
  'لو تعبت ارتاح، بس ارجع.',
  'اللي إنت فيه ده مش سهل، ومحدش قال إنه سهل.',
  'خد الدرجة الصغيرة النهارده، الكبيرة بتبني عليها.',
  'مش محتاج تخلص كل حاجة، محتاج تبدأ حاجة.',
  'سلسلتك مش رقم، هي دليل إنك بتظهر كل يوم.',
  'إنت بتعمل ده لنفسك، مش لحد تاني.'
];

const MILESTONE_LINES = {
  3: 'تلات أيام ورا بعض. الحكاية بدأت خلاص.',
  7: 'أسبوع كامل من غير ما تسيب يوم. ده مش صدفة.',
  14: 'أسبوعين. بقيت واحد من الناس اللي بيعملوا حاجة كل يوم.',
  30: 'شهر كامل. الرقم ده مش صغير.',
  60: 'شهرين على بعض. اللي بتعمله ده مش شغل يوم وخلاص.',
  100: 'مية يوم. مفيش حاجة محتاجة كلام بعد كده.'
};

const BREAK_LINE = 'السلسلة اتقطعت، ومفيش مشكلة. ابدأ بدرس واحد النهارده والعداد يرجع يمشي.';

const FLAME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fo" d="M12 2.2c3.4 4.3 6.2 6.9 6.2 10.9a6.2 6.2 0 1 1-12.4 0C5.8 9.1 8.6 6.5 12 2.2z"/><path class="fi" d="M12 8.9c1.7 2.1 3 3.4 3 5.3a3 3 0 1 1-6 0c0-1.9 1.3-3.2 3-5.3z"/></svg>';

const ICONS = {
  gear: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/></svg>'
};

/* ---------------- التخزين ---------------- */

function safeGet(k){
  try { return localStorage.getItem(k); } catch (e) { return null; }
}
function safeSet(k, v){
  localStorage.setItem(k, v); // ممكن يرمي لو التخزين مليان أو ممنوع
}

let state = loadState();
let CURRICULUM = null;
let CURRICULUM_STATUS = 'loading'; // loading | ready | error
let SUBJECTS = [];
let LESSONS = new Map();
let sheetSubject = null;
let addFor = null;
let flamePop = false;
let lastLog = null;
let toastTimer = null;

function blankState(){
  return {
    v: 1, settings: Object.assign({}, DEFAULTS),
    lessons: {}, sessions: [], custom: {},
    times: [], timer: null,
    milestones: {}, noticeDay: ''
  };
}

function normalize(raw){
  const out = blankState();
  if (!raw || typeof raw !== 'object') return out;

  const s = raw.state && typeof raw.state === 'object' ? raw.state : raw;

  if (s.settings && typeof s.settings === 'object') {
    if (typeof s.settings.examDate === 'string') out.settings.examDate = s.settings.examDate;
    const g = Number(s.settings.dailyGoal);
    if (g > 0) out.settings.dailyGoal = clamp(Math.round(g), 1, 50);
    const n = Number(s.settings.neglectDays);
    if (n > 0) out.settings.neglectDays = clamp(Math.round(n), 2, 60);
    if (typeof s.settings.hideExtra === 'boolean') out.settings.hideExtra = s.settings.hideExtra;
  }

  if (s.lessons && typeof s.lessons === 'object') {
    for (const key of Object.keys(s.lessons)) {
      const v = s.lessons[key];
      if (!v || typeof v !== 'object') continue;
      const st = v.state === 'review' ? 'review' : v.state === 'done' ? 'done' : null;
      if (!st) continue;
      out.lessons[key] = { state: st, last: typeof v.last === 'string' ? v.last : '' };
    }
  }

  if (s.milestones && typeof s.milestones === 'object') {
    for (const k of Object.keys(s.milestones)) {
      if (MILESTONES.indexOf(Number(k)) >= 0 && typeof s.milestones[k] === 'string') out.milestones[k] = s.milestones[k];
    }
  }
  if (typeof s.noticeDay === 'string') out.noticeDay = s.noticeDay;

  if (s.custom && typeof s.custom === 'object') {
    for (const unitKey of Object.keys(s.custom)) {
      const list = s.custom[unitKey];
      if (!Array.isArray(list)) continue;
      const clean = [];
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const name = String(item.name || '').replace(/\s+/g, ' ').trim().slice(0, 80);
        if (!name) continue;
        clean.push({ id: String(item.id || 'c' + clean.length), name: name, addedAt: Number(item.addedAt) || 0 });
      }
      if (clean.length) out.custom[unitKey] = clean;
    }
  }

  if (Array.isArray(s.times)) {
    out.times = s.times
      .filter(x => x && typeof x === 'object' &&
        typeof x.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.d) &&
        typeof x.s === 'string' && Number(x.dur) > 0)
      .map(x => ({
        id: String(x.id || 't' + Math.round(Number(x.dur) * 1000)),
        d: x.d,
        s: String(x.s || ''),
        k: typeof x.k === 'string' ? x.k : '',
        start: Number(x.start) || 0,
        dur: Math.round(Number(x.dur)),
        m: x.m ? 1 : 0
      }));
  }

  // تايمر شغال وقت القفل: بنحتفظ بوقت البداية بس، والباقي بيتحسب من الساعة.
  if (s.timer && typeof s.timer === 'object' && typeof s.timer.s === 'string' && s.timer.s) {
    const start = Number(s.timer.start);
    if (start > 0 && start <= Date.now() + 60000) {
      out.timer = { s: s.timer.s, k: typeof s.timer.k === 'string' ? s.timer.k : '', start: start };
    }
  }

  if (Array.isArray(s.sessions)) {
    out.sessions = s.sessions
      .filter(x => x && typeof x.d === 'string' && typeof x.k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.d))
      .map(x => ({
        d: x.d,
        ts: Number(x.ts) || 0,
        k: x.k,
        s: String(x.s || ''),
        st: x.st === 'review' ? 'review' : 'done'
      }));
  }
  return out;
}

function loadState(){
  const raw = safeGet(LS_KEY);
  if (!raw) return blankState();
  try {
    return normalize(JSON.parse(raw));
  } catch (err) {
    // ما نضيّعش تاريخه: نحفظ النسخة الخربانة ونبدأ نضيف
    try { safeSet(LS_KEY + '.corrupt.' + Date.now(), raw); } catch (e) {}
    console.warn('state unreadable', err);
    return blankState();
  }
}

function save(){
  try {
    safeSet(LS_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    toast('مش قادر أحفظ. يمكن مساحة التخزين مليانة.');
    return false;
  }
}

/* ---------------- تواريخ ---------------- */

const pad2 = n => String(n).padStart(2, '0');

function dayKey(d){
  const x = d || new Date();
  return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate());
}
function parseDay(key){
  const p = String(key).split('-').map(Number);
  return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
}
function addDays(d, n){
  const x = new Date(d.getTime());
  x.setDate(x.getDate() + n);
  return x;
}
function daysBetween(fromKey, toKey){
  return Math.round((parseDay(toKey) - parseDay(fromKey)) / 86400000);
}
function todayKey(){ return dayKey(new Date()); }

function fmtDate(key){
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn'
    }).format(parseDay(key));
  } catch (e) {
    return key;
  }
}

function shortAgo(days){
  if (days <= 0) return 'النهارده';
  if (days === 1) return 'امبارح';
  if (days === 2) return 'من يومين';
  if (days <= 10) return 'من ' + days + ' أيام';
  return 'من ' + days + ' يوم';
}

function ageLabel(days){
  if (days === null) return 'لسه ما بدأتش';
  return 'آخر مذاكرة ' + shortAgo(days);
}

function lastStudiedLine(){
  if (!state.sessions.length) return '';
  const s = state.sessions[state.sessions.length - 1];
  const info = LESSONS.get(s.k);
  const days = Math.max(0, daysBetween(s.d, todayKey()));
  const what = info ? info.subjectName + ' · ' + info.name : '';
  return '<p class="hint">آخر مذاكرة: ' + esc(shortAgo(days)) + (what ? ' · ' + esc(what) : '') + '</p>';
}

function clamp(n, lo, hi){ return Math.min(hi, Math.max(lo, n)); }

function sameText(a, b){
  const norm = t => String(t).replace(/\s+/g, ' ').trim().toLowerCase();
  const x = norm(a), y = norm(b);
  return x === y || x.indexOf(y) === 0 || y.indexOf(x) === 0;
}

// أرقام الصفحات اللي جوّا العناوين المطبوعة (زي «(ص 1 - 23)» أو «(p. 06-19)»)
// بتتشال من العرض بس. ملف المنهج نفسه ما بيتغيرش.
function cleanTitle(text){
  return String(text).replace(/\s*\(\s*(?:ص|p\.?)\s*\d+\s*[-–—]\s*\d+\s*\)\s*$/i, '').trim();
}
function esc(s){
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------- المنهج ---------------- */

async function fetchCurriculum(){
  const res = await fetch('./data/curriculum.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (!data || !Array.isArray(data.subjects)) throw new Error('شكل الملف غريب');
  return data;
}

// بنحاول مرتين قبل ما نعلن إن فيه مشكلة. الحالة بتتفرّق بين «بيحمّل» و«فشل»،
// عشان أول فتح ما يبانش كإن الملف ناقص.
async function loadCurriculum(){
  CURRICULUM_STATUS = 'loading';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      CURRICULUM = await fetchCurriculum();
      CURRICULUM_STATUS = 'ready';
      buildIndex();
      return true;
    } catch (err) {
      console.warn('curriculum load attempt ' + (attempt + 1) + ' failed', err);
      if (attempt === 0) await new Promise(r => setTimeout(r, 700));
    }
  }
  CURRICULUM = null;
  CURRICULUM_STATUS = 'error';
  buildIndex();
  return false;
}

function buildIndex(){
  SUBJECTS = [];
  LESSONS = new Map();
  const subs = CURRICULUM && Array.isArray(CURRICULUM.subjects) ? CURRICULUM.subjects : [];

  subs.forEach((s, si) => {
    if (!s || typeof s !== 'object') return;
    const sid = String(s.id || 's' + si);
    const subject = {
      id: sid,
      name: String(s.name_ar || s.name || 'مادة ' + (si + 1)),
      bookTitle: String(s.book_title_ar || ''),
      marks: Number(s.marks) || null,
      inTotal: s.in_total !== false,     // المواد اللي مش في المجموع بتتقرا من الملف
      units: []
    };
    const units = Array.isArray(s.units) ? s.units : [];

    units.forEach((u, ui) => {
      if (!u || typeof u !== 'object') return;
      const uid = String(u.id || 'u' + ui);
      const unit = {
        id: uid,
        name: cleanTitle(u.title || u.name || 'وحدة ' + (ui + 1)),
        group: u.group ? cleanTitle(u.group) : '',
        desc: u.description ? String(u.description).trim() : '',
        lessons: []
      };
      const lessons = Array.isArray(u.lessons) ? u.lessons : [];

      lessons.forEach((l, li) => {
        if (!l || typeof l !== 'object') return;
        const lid = String(l.id || 'l' + li);
        const key = sid + '/' + uid + '/' + lid;
        const name = cleanTitle(l.title || l.name || 'درس ' + (li + 1));
        // رقم الصفحة موجود في ملف المنهج ومخزّن هنا، بس مش بيتعرض في الواجهة.
        const page = (l.page || l.page === 0) ? String(l.page) : '';
        unit.lessons.push({ key: key, name: name, page: page });
        LESSONS.set(key, {
          key: key, name: name, page: page,
          subjectId: sid, subjectName: subject.name,
          unitName: unit.name, inTotal: subject.inTotal
        });
      });
      subject.units.push(unit);
    });

    // مادة من غير وحدات: بنعمل وحدة فاضية عشان الدروس اللي هو بيضيفها يبقى ليها مكان.
    if (!subject.units.length) subject.units.push({ id: '_', name: '', lessons: [] });

    for (const unit of subject.units) {
      const unitKey = sid + '/' + unit.id;
      const customs = (state.custom && state.custom[unitKey]) || [];
      for (const c of customs) {
        const key = unitKey + '/c' + c.id;
        unit.lessons.push({ key: key, name: c.name, page: '', custom: true, customId: c.id });
        LESSONS.set(key, {
          key: key, name: c.name, page: '',
          subjectId: sid, subjectName: subject.name,
          unitName: unit.name, inTotal: subject.inTotal,
          custom: true, customId: c.id, unitKey: unitKey
        });
      }
    }

    SUBJECTS.push(subject);
  });
}

function visibleSubjects(){
  return state.settings.hideExtra ? SUBJECTS.filter(s => s.inTotal) : SUBJECTS.slice();
}

function visibleKeys(){
  const set = new Set();
  for (const s of visibleSubjects()) {
    for (const u of s.units) for (const l of u.lessons) set.add(l.key);
  }
  return set;
}

function totalLessons(){
  let n = 0;
  for (const s of visibleSubjects()) for (const u of s.units) n += u.lessons.length;
  return n;
}

/* ---------------- حساب الأرقام ---------------- */

function studiedDaysSet(){
  const set = new Set();
  for (const s of state.sessions) set.add(s.d);
  for (const t of state.times) set.add(t.d);
  return set;
}

function streak(t){
  const set = studiedDaysSet();
  let cur = t;
  if (!set.has(cur)) {
    const y = dayKey(addDays(parseDay(t), -1));
    if (!set.has(y)) return 0;
    cur = y;
  }
  let n = 0;
  while (set.has(cur)) {
    n++;
    cur = dayKey(addDays(parseDay(cur), -1));
  }
  return n;
}

function longestStreak(){
  const days = Array.from(studiedDaysSet()).sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    run = (prev && daysBetween(prev, d) === 1) ? run + 1 : 1;
    if (run > best) best = run;
    prev = d;
  }
  return best;
}

function countToday(t){
  const set = new Set();
  for (const s of state.sessions) if (s.d === t) set.add(s.k);
  return set.size;
}

/* ---------------- الوقت ---------------- */

// التايمر بيسجل وقت البداية بس، والباقي بيتحسب من ساعة الموبايل.
// كده لو التطبيق اتقفل أو الموبايل نام، الوقت لسه مظبوط لما يرجع.
const LONG_TIMER_SECONDS = 6 * 3600;   // أكتر من كده بنسأله الأول

function secondsOn(day){
  let n = 0;
  for (const t of state.times) if (t.d === day) n += t.dur;
  return n;
}

function secondsTotal(){
  let n = 0;
  for (const t of state.times) n += t.dur;
  return n;
}

function secondsForSubject(subId){
  let n = 0;
  for (const t of state.times) if (t.s === subId) n += t.dur;
  return n;
}

function hasActivity(day){
  return countToday(day) > 0 || secondsOn(day) > 0;
}

function arHours(n){
  if (n === 1) return 'ساعة';
  if (n === 2) return 'ساعتين';
  if (n <= 10) return n + ' ساعات';
  return n + ' ساعة';
}
function arMinutes(n){
  if (n === 1) return 'دقيقة';
  if (n === 2) return 'دقيقتين';
  if (n <= 10) return n + ' دقايق';
  return n + ' دقيقة';
}

// ساعات ودقايق بالعربي، من غير ثواني.
function fmtDur(sec){
  const mins = Math.round(Math.max(0, sec) / 60);
  if (mins <= 0) return sec > 0 ? 'أقل من دقيقة' : '0 دقيقة';
  const h = Math.floor(mins / 60), m = mins % 60;
  if (h === 0) return arMinutes(m);
  if (m === 0) return arHours(h);
  return arHours(h) + ' و' + arMinutes(m);
}

// عدّاد الشريط: دقايق:ثواني، ولو عدّى ساعة بيبقى ساعات:دقايق:ثواني.
function fmtClock(sec){
  const total = Math.max(0, Math.floor(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = total % 60;
  return h > 0 ? h + ':' + pad2(m) + ':' + pad2(ss) : m + ':' + pad2(ss);
}

function subjectName(subId){
  const sub = SUBJECTS.find(x => x.id === subId);
  return sub ? sub.name : '';
}

function weekStart(t){
  const d = parseDay(t);
  const dow = d.getDay();          // 0 = الأحد ... 6 = السبت
  const back = (dow + 1) % 7;      // الأسبوع يبدأ السبت
  return dayKey(addDays(d, -back));
}

function weekStats(t){
  const start = weekStart(t);
  const set = new Set();
  for (const s of state.sessions) if (s.d >= start && s.d <= t) set.add(s.d);
  return { days: set.size, of: daysBetween(start, t) + 1, start: start };
}

function subjectStats(sub, t){
  let total = 0, done = 0, review = 0, last = '';
  for (const u of sub.units) {
    for (const l of u.lessons) {
      total++;
      const st = state.lessons[l.key];
      if (!st) continue;
      if (st.state === 'done') done++;
      else if (st.state === 'review') review++;
      if (st.last && st.last > last) last = st.last;
    }
  }
  return {
    total: total, done: done, review: review,
    last: last || null,
    daysSince: last ? Math.max(0, daysBetween(last, t)) : null
  };
}

function neglectLevel(days){
  if (days === null) return '';
  const th = state.settings.neglectDays;
  if (days >= th) return 'urgent';
  if (days >= Math.max(2, Math.ceil(th / 2))) return 'warn';
  return '';
}

function reviewList(){
  const t = todayKey();
  const vis = visibleKeys();
  const out = [];
  for (const info of LESSONS.values()) {
    if (!vis.has(info.key)) continue;
    const st = state.lessons[info.key];
    if (st && st.state === 'review') {
      out.push(Object.assign({}, info, { days: st.last ? Math.max(0, daysBetween(st.last, t)) : null }));
    }
  }
  out.sort((a, b) => (b.days === null ? -1 : b.days) - (a.days === null ? -1 : a.days));
  return out;
}

function countByState(name){
  const vis = visibleKeys();
  let n = 0;
  for (const k of vis) {
    const st = state.lessons[k];
    if (st && st.state === name) n++;
  }
  return n;
}

/* ---------------- الواجهات ---------------- */

function header(title, backHref){
  return '<header class="topbar">' +
    (backHref
      ? '<button class="icon-btn" data-action="go" data-href="' + backHref + '" aria-label="رجوع">' + ICONS.back + '</button>'
      : '<span class="icon-btn ghost"></span>') +
    '<h1 class="page-title">' + esc(title) + '</h1>' +
    '<span class="icon-btn ghost"></span>' +
  '</header>';
}

function countdownCard(t){
  const exam = state.settings.examDate;
  if (!exam) {
    return '<button class="card countdown countdown-empty" data-action="go" data-href="#/settings">' +
      '<div class="cd-kicker">الامتحان</div>' +
      '<div class="cd-set">حدّد تاريخ الامتحان من الإعدادات</div>' +
    '</button>';
  }
  const diff = daysBetween(t, exam);
  const date = fmtDate(exam);

  if (diff > 0) {
    return '<div class="card countdown">' +
      '<div class="cd-kicker">فاضل</div>' +
      '<div class="cd-num">' + diff + '</div>' +
      '<div class="cd-label">' + (diff === 1 ? 'يوم على الامتحان' : 'يوم على الامتحان') + '</div>' +
      '<div class="cd-date">' + esc(date) + '</div>' +
    '</div>';
  }
  if (diff === 0) {
    return '<div class="card countdown">' +
      '<div class="cd-kicker">الامتحان</div>' +
      '<div class="cd-num sm">النهارده</div>' +
      '<div class="cd-date">' + esc(date) + '</div>' +
    '</div>';
  }
  return '<div class="card countdown">' +
    '<div class="cd-kicker">الامتحان</div>' +
    '<div class="cd-num sm">عدّى</div>' +
    '<div class="cd-label">من ' + Math.abs(diff) + ' يوم</div>' +
    '<div class="cd-date">' + esc(date) + '</div>' +
  '</div>';
}

function flameLevel(s){
  if (s <= 0) return 0;
  if (s <= 2) return 1;
  if (s <= 6) return 2;
  if (s <= 13) return 3;
  if (s <= 29) return 4;
  return 5;
}

function motivFor(day){
  let h = 0;
  for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) % 100000;
  return MOTIV[h % MOTIV.length];
}

function streakCard(t, s, done, goal){
  const lit = hasActivity(t);
  const goalMet = done > 0 && done >= goal;
  const lvl = goalMet ? 5 : flameLevel(s);
  const cls = 'flame-box ' + (lit ? 'lit l' + lvl : 'cold') + (flamePop ? ' pop' : '');
  const label = lit ? 'الشعلة مولّعة' : 'الشعلة مطفية';
  return '<div class="card stat streak">' +
    '<div class="streak-row">' +
      '<div class="' + cls + '" role="img" aria-label="' + label + '">' + FLAME_SVG +
        '<span class="flame-cap">الشعلة</span>' +
      '</div>' +
      '<div class="streak-text">' +
        '<div class="stat-num">' + s + '</div>' +
        '<div class="stat-lbl">' + (s === 0 ? 'لسه ما بدأتش' : s === 1 ? 'يوم مذاكرة' : 'أيام مذاكرة ورا بعض') + '</div>' +
      '</div>' +
    '</div>' +
    '<p class="motiv">' + esc(motivFor(t)) + '</p>' +
  '</div>';
}

function viewHome(){
  const t = todayKey();
  const s = streak(t);
  const goal = state.settings.dailyGoal;
  const done = countToday(t);
  const waiting = reviewList().length;
  const pct = Math.min(100, Math.round(done / goal * 100));
  const started = state.sessions.length > 0;
  const secsToday = secondsOn(t);

  return '' +
  '<header class="topbar">' +
    '<h1 class="brand">مذاكرتي</h1>' +
    '<button class="icon-btn" data-action="go" data-href="#/settings" aria-label="الإعدادات">' + ICONS.gear + '</button>' +
  '</header>' +

  '<div class="home-body">' +
    countdownCard(t) +

    streakCard(t, s, done, goal) +

    '<div class="card stat goal-card">' +
      '<div class="stat-num">' + done + '<span class="of">/' + goal + '</span></div>' +
      '<div class="stat-lbl">دروس النهارده</div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      (secsToday > 0
        ? '<div class="goal-time"><span>وقت النهارده</span><b>' + esc(fmtDur(secsToday)) + '</b></div>'
        : '') +
    '</div>' +

    lastStudiedLine() +

    '<button class="row-link timer-link" data-action="open-timer">' +
      '<span class="timer-link-txt">' + ICONS.clock + '<span>' +
        (state.timer ? 'التايمر شغال · ' + esc(timerLabel()) : 'ابدأ تايمر مذاكرة') +
      '</span></span>' +
      '<span class="chev" aria-hidden="true">‹</span>' +
    '</button>' +

    (waiting > 0
      ? '<button class="row-link" data-action="go" data-href="#/review">' +
          '<span>' + waiting + ' درس محتاج مراجعة</span><span class="chev" aria-hidden="true">‹</span>' +
        '</button>'
      : '') +

    (CURRICULUM_STATUS === 'loading'
      ? '<p class="hint loading-line">بنجهّز المنهج…</p>'
      : CURRICULUM_STATUS === 'error'
        ? '<p class="hint">المنهج مش عارف ينزل دلوقتي.</p>' +
          '<button class="btn ghost retry-curriculum" data-action="retry-curriculum">حاول تاني</button>'
        : '') +

    (done > 0 && done >= goal
      ? '<p class="hint done-line">عاااش. خلصت هدف النهارده، والشعلة هتفضل مولّعة لباقي اليوم.</p>'
      : done === 0 && totalLessons() > 0
        ? '<p class="hint">الشعلة مستنياك. درس واحد يولّعها.</p>'
        : '') +
  '</div>' +

  '<button class="cta dock" data-action="open-sheet">' +
    '<span class="cta-plus" aria-hidden="true">+</span><span>سجّل مذاكرة</span>' +
  '</button>';
}

function emptyCurriculumCard(){
  if (CURRICULUM_STATUS === 'loading') {
    return '<div class="card empty">' +
      '<div class="empty-t">بنجهّز المنهج…</div>' +
      '<p>ثانية واحدة وهتلاقي المواد والدروس هنا.</p>' +
    '</div>';
  }
  if (CURRICULUM_STATUS === 'error') {
    return '<div class="card empty">' +
      '<div class="empty-t">المنهج مش عارف ينزل</div>' +
      '<p>جرب تاني، ولو فضل كده اتأكد إن ملف data/curriculum.json موجود جنب التطبيق.</p>' +
      '<button class="btn ghost" data-action="retry-curriculum">حاول تاني</button>' +
    '</div>';
  }
  return '<div class="card empty">' +
    '<div class="empty-t">الدروس لسه مش متحمّلة</div>' +
    '<p>المنهج بيوصل في ملف لوحده، وأول ما ينزل هتلاقي الدروس هنا على طول. لحد ساعتها مفيش دروس تتسجل.</p>' +
  '</div>';
}

function subjectCard(sub, t){
  const st = subjectStats(sub, t);
  const pct = st.total ? Math.round(st.done / st.total * 100) : 0;
  const level = neglectLevel(st.daysSince);
  return '<button class="card subj ' + level + '" data-action="go" data-href="#/subject/' + encodeURIComponent(sub.id) + '">' +
    '<div class="subj-top">' +
      '<span class="subj-name">' + esc(sub.name) + '</span>' +
      '<span class="subj-count">' + st.done + '/' + st.total + '</span>' +
    '</div>' +
    '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="subj-foot">' +
      '<span class="age ' + level + '">' + ageLabel(st.daysSince) + '</span>' +
      (st.review ? '<span class="pill">' + st.review + ' مراجعة</span>' : '') +
      (!sub.inTotal ? '<span class="pill extra">مش في المجموع</span>' : '') +
    '</div>' +
  '</button>';
}

function viewSubjects(){
  if (!SUBJECTS.length) return header('المواد') + emptyCurriculumCard();
  if (totalLessons() === 0) return header('المواد') + emptyCurriculumCard();

  const t = todayKey();
  const vis = visibleSubjects();
  const added = vis.filter(s => s.inTotal);
  const extra = vis.filter(s => !s.inTotal);

  let html = '<div class="stack" style="margin-top:4px">' + added.map(s => subjectCard(s, t)).join('') + '</div>';

  if (extra.length) {
    html += '<div class="section-head">مواد مش داخلة المجموع</div>' +
      '<div class="stack">' + extra.map(s => subjectCard(s, t)).join('') + '</div>';
  }

  return header('المواد') + html;
}

function lessonRow(l, inSheet){
  const st = state.lessons[l.key];
  const s = st ? st.state : '';
  return '<div class="lesson ' + s + (l.custom ? ' custom' : '') + '">' +
    '<button class="lesson-main" data-action="toggle-lesson" data-key="' + esc(l.key) + '" aria-pressed="' + (s === 'done') + '">' +
      '<span class="tick" aria-hidden="true">' + (s === 'done' ? '✓' : '') + '</span>' +
      '<span class="lesson-name">' + esc(l.name) + (l.custom ? '<span class="own">من عندك</span>' : '') + '</span>' +
    '</button>' +
    '<button class="lesson-rev" data-action="review-lesson" data-key="' + esc(l.key) + '" aria-pressed="' + (s === 'review') + '">مراجعة</button>' +
    (l.custom && !inSheet
      ? '<button class="lesson-del" data-action="del-lesson" data-key="' + esc(l.key) + '" aria-label="حذف الدرس">✕</button>'
      : '') +
  '</div>';
}

function addControl(sub, u){
  const unitKey = sub.id + '/' + u.id;
  if (addFor === unitKey) {
    return '<form class="add-form" data-unit="' + esc(unitKey) + '">' +
      '<input class="add-input" type="text" maxlength="80" placeholder="اسم الدرس" autocomplete="off" enterkeyhint="done">' +
      '<button class="add-save" type="submit">ضيف</button>' +
      '<button class="add-cancel" type="button" data-action="cancel-add">إلغاء</button>' +
    '</form>';
  }
  return '<button class="add-btn" data-action="add-lesson" data-unit="' + esc(unitKey) + '">+ ضيف درس من عندك</button>';
}

function viewSubject(id){
  const sub = SUBJECTS.find(s => s.id === id);
  if (!sub) {
    return header('مش موجود', '#/subjects') + '<p class="hint">المادة دي مش في المنهج.</p>';
  }
  const t = todayKey();
  const st = subjectStats(sub, t);
  const level = neglectLevel(st.daysSince);

  const withLessons = sub.units.filter(u => u.lessons.length);
  const showUnitHead = withLessons.length > 1;

  const units = withLessons.map(u => {
    let doneInUnit = 0;
    for (const l of u.lessons) if (state.lessons[l.key] && state.lessons[l.key].state === 'done') doneInUnit++;
    // وحدة فيها صف واحد واسمه هو اسم الوحدة (زي «Review 1») بيتشال عنوانها،
    // عشان الاسم ما يتكررش مرتين ورا بعض.
    const headRepeatsRow = u.lessons.length === 1 && sameText(u.name, u.lessons[0].name);
    return '<div class="unit">' +
      (showUnitHead && !headRepeatsRow
        ? '<div class="unit-head">' +
            '<span class="unit-head-text">' +
              '<span class="unit-name" dir="auto">' + esc(u.name) + '</span>' +
              (u.group ? '<span class="unit-group" dir="auto">' + esc(u.group) + '</span>' : '') +
              (u.desc ? '<span class="unit-desc" dir="auto">' + esc(u.desc) + '</span>' : '') +
            '</span>' +
            '<span class="unit-count">' + doneInUnit + '/' + u.lessons.length + '</span>' +
          '</div>'
        : '') +
      '<div class="stack tight">' + u.lessons.map(l => lessonRow(l)).join('') + '</div>' +
      addControl(sub, u) +
    '</div>';
  }).join('');

  const subSecs = secondsForSubject(sub.id);

  return header(sub.name, '#/subjects') +
    '<div class="card subj-summary">' +
      '<span><b>' + st.done + '/' + st.total + '</b> تمام</span>' +
      '<span><b>' + st.review + '</b> محتاج مراجعة</span>' +
      (subSecs > 0 ? '<span><b>' + esc(fmtDur(subSecs)) + '</b> وقت</span>' : '') +
      '<span class="age ' + level + '">' + ageLabel(st.daysSince) + '</span>' +
    '</div>' +
    '<button class="row-link timer-link" data-action="open-timer" data-sub="' + esc(sub.id) + '">' +
      '<span class="timer-link-txt">' + ICONS.clock + '<span>' +
        (state.timer && state.timer.s === sub.id ? 'التايمر شغال على المادة دي' : 'شغّل تايمر على المادة دي') +
      '</span></span>' +
      '<span class="chev" aria-hidden="true">‹</span>' +
    '</button>' +
    (st.total
      ? '<p class="hint">دوس على الدرس عشان يتحول «تمام»، ودوس تاني عشان ترجعه. الزرار الصغير «مراجعة» لو محتاج ترجعله.</p>'
      : emptyCurriculumCard()) +
    units;
}

function viewReview(){
  const items = reviewList();
  if (!items.length) {
    return header('المراجعة') +
      '<div class="card empty"><div class="empty-t">مفيش حاجة محتاجة مراجعة</div>' +
      '<p>أي درس تحطه «مراجعة» هيظهر هنا، ولما تخلصه دوس «خلصت».</p></div>';
  }

  const groups = new Map();
  for (const it of items) {
    if (!groups.has(it.subjectName)) groups.set(it.subjectName, []);
    groups.get(it.subjectName).push(it);
  }

  let html = '';
  for (const entry of groups) {
    const name = entry[0], list = entry[1];
    html += '<div class="unit">' +
      '<div class="unit-head"><span>' + esc(name) + '</span><span class="unit-count">' + list.length + '</span></div>' +
      '<div class="stack tight">' +
        list.map(it =>
          '<div class="rev">' +
            '<div class="rev-info">' +
              '<div class="rev-name">' + esc(it.name) + '</div>' +
              '<div class="rev-sub">' + esc(it.unitName) + ' · ' + (it.days === null ? 'محتاج مراجعة' : shortAgo(it.days)) + '</div>' +
            '</div>' +
            '<button class="rev-done" data-action="clear-review" data-key="' + esc(it.key) + '">خلصت</button>' +
          '</div>'
        ).join('') +
      '</div>' +
    '</div>';
  }

  return header('المراجعة') +
    '<p class="hint">' + items.length + ' درس مستني مراجعة، الأقدم الأول.</p>' + html;
}

function viewStats(){
  const t = todayKey();
  const s = streak(t);
  const best = longestStreak();
  const week = weekStats(t);
  const total = totalLessons();
  const done = countByState('done');
  const review = countByState('review');
  const allDays = studiedDaysSet().size;

  const secsTotal = secondsTotal();
  const secsWeek = secondsBetween(week.start, t);

  const rows = [
    ['السلسلة الحالية', s + (s === 1 ? ' يوم' : ' أيام'), ''],
    ['أطول سلسلة', best + (best === 1 ? ' يوم' : ' أيام'), ''],
    ['أيام مذاكرة الأسبوع ده', week.days + ' من ' + week.of, ''],
    ['إجمالي أيام المذاكرة', allDays + (allDays === 1 ? ' يوم' : ' أيام'), ''],
    ['دروس خلصتها', done + ' من ' + total, ''],
    ['مستنية مراجعة', review + (review === 1 ? ' درس' : ' درس'), ''],
    ['إجمالي وقت المذاكرة', fmtDur(secsTotal), ''],
    ['وقت الأسبوع ده', fmtDur(secsWeek), ''],
    ['وقت النهارده', fmtDur(secondsOn(t)), '']
  ];

  const timeBySubject = visibleSubjects()
    .map(sub => ({ sub: sub, secs: secondsForSubject(sub.id) }))
    .filter(x => x.secs > 0)
    .sort((a, b) => b.secs - a.secs);

  const subjectTimeCard = timeBySubject.length
    ? '<div class="card" style="margin-top:10px;padding:4px 16px 18px">' +
        '<div class="form-t">وقت كل مادة</div>' +
        '<div class="stat-list">' +
          timeBySubject.map(x =>
            '<div class="stat-row"><span>' + esc(x.sub.name) + '</span><b>' + esc(fmtDur(x.secs)) + '</b></div>'
          ).join('') +
        '</div>' +
      '</div>'
    : '';

  // نفس فترة إحصائيات الدروس: الأسبوع اللي بيبدأ السبت.
  const dayRows = [];
  for (let k = week.start; k <= t; k = dayKey(addDays(parseDay(k), 1))) {
    const secs = secondsOn(k);
    dayRows.push('<div class="stat-row"><span>' + esc(shortDayLabel(k)) + '</span><b>' +
      (secs > 0 ? esc(fmtDur(secs)) : '—') + '</b></div>');
  }
  const weekTimeCard = '<div class="card" style="margin-top:10px;padding:4px 16px 18px">' +
      '<div class="form-t">وقت كل يوم · الأسبوع ده</div>' +
      '<div class="stat-list">' + dayRows.join('') + '</div>' +
    '</div>';

  const subChoices = visibleSubjects().map(x =>
    '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'
  ).join('');

  const manualCard = '<form class="card form" id="manual-form" style="margin-top:10px">' +
      '<div class="form-t">ضيف وقت يدوي</div>' +
      '<p class="hint small">لو نسيت تشغّل التايمر، اكتب الوقت هنا.</p>' +
      '<label class="field"><span>المادة</span>' +
        '<select id="manual-sub">' + subChoices + '</select>' +
      '</label>' +
      '<label class="field"><span>الدرس (اختياري)</span>' +
        '<select id="manual-lesson">' + lessonOptionsHtml(visibleSubjects().length ? visibleSubjects()[0].id : '', true) + '</select>' +
      '</label>' +
      '<label class="field"><span>ساعات</span>' +
        '<input type="number" inputmode="numeric" min="0" max="24" id="manual-hours" value="0">' +
      '</label>' +
      '<label class="field"><span>دقايق</span>' +
        '<input type="number" inputmode="numeric" min="0" max="59" id="manual-minutes" value="0">' +
      '</label>' +
      '<label class="field"><span>اليوم</span>' +
        '<input type="date" id="manual-day" value="' + t + '" max="' + t + '">' +
      '</label>' +
      '<button class="btn" type="submit">ضيف الوقت</button>' +
    '</form>';

  const perSubject = visibleSubjects().map(sub => {
    const st = subjectStats(sub, t);
    const pct = st.total ? Math.round(st.done / st.total * 100) : 0;
    return '<div class="unit" style="margin-top:14px">' +
      '<div class="unit-head"><span>' + esc(sub.name) + '</span><span class="unit-count">' + st.done + '/' + st.total + '</span></div>' +
      '<div class="bar" style="margin-top:2px"><i style="width:' + pct + '%"></i></div>' +
    '</div>';
  }).join('');

  return header('الإحصاء') +
    '<div class="card" style="margin-top:4px"><div class="stat-list">' +
      rows.map(r =>
        '<div class="stat-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'
      ).join('') +
    '</div></div>' +
    '<p class="hint">الأسبوع بيبدأ السبت.</p>' +
    subjectTimeCard +
    weekTimeCard +
    (total ? '<div class="card" style="margin-top:10px;padding:4px 16px 18px"><div class="form-t">نسبة كل مادة</div>' + perSubject + '</div>' : emptyCurriculumCard()) +
    manualCard;
}

function viewSettings(){
  const st = state.settings;
  const half = Math.max(2, Math.ceil(st.neglectDays / 2));
  const lessonCount = Object.keys(state.lessons).length;

  return header('الإعدادات', '#/home') +
  '<div class="card form" style="margin-top:4px">' +
    '<label class="field"><span>تاريخ الامتحان</span>' +
      '<input type="date" data-setting="examDate" value="' + esc(st.examDate) + '">' +
    '</label>' +
    '<p class="hint small">' + (st.examDate ? esc(fmtDate(st.examDate)) : 'لسه محددتش تاريخ الامتحان.') + '</p>' +
    '<label class="field"><span>هدفك اليومي (دروس)</span>' +
      '<input type="number" inputmode="numeric" min="1" max="50" data-setting="dailyGoal" value="' + st.dailyGoal + '">' +
    '</label>' +
    '<label class="field"><span>بعد كام يوم المادة تبقى حمراء</span>' +
      '<input type="number" inputmode="numeric" min="2" max="60" data-setting="neglectDays" value="' + st.neglectDays + '">' +
    '</label>' +
    '<label class="field"><span>خبّي المواد اللي مش في المجموع</span>' +
      '<input type="checkbox" data-setting="hideExtra"' + (st.hideExtra ? ' checked' : '') + '>' +
    '</label>' +
    '<p class="hint small">المادة تبقى برتقالي بعد ' + half + ' يوم من غير مذاكرة، وأحمر بعد ' + st.neglectDays + ' يوم.</p>' +
  '</div>' +

  '<div class="card form" style="margin-top:10px">' +
    '<div class="form-t">النسخة الاحتياطية</div>' +
    '<p class="hint small">صدّر نسخة كل فترة واحفظها بره الموبايل. لو الموبايل اتغير أو البيانات اتمسحت، الاستيراد بيرجّع كل حاجة.</p>' +
    '<button class="btn" data-action="export">تصدير نسخة (JSON)</button>' +
    '<label class="btn ghost">استيراد نسخة' +
      '<input type="file" accept="application/json,.json" id="import-file" hidden>' +
    '</label>' +
    '<p class="hint small">التسجيلات: ' + state.sessions.length + ' · جلسات الوقت: ' + state.times.length + ' · الدروس: ' + lessonCount + '</p>' +
  '</div>' +

  '<p class="privacy">بياناتك كلها على الموبايل ده بس. التطبيق مش بيكلم أي سيرفر ولا بيبعت أي حاجة، ومحدش تاني بيشوفها.</p>';
}

/* ---------------- الشيت ---------------- */

function subjectsWithLessons(){
  return visibleSubjects().filter(s => s.units.some(u => u.lessons.length > 0));
}

function defaultSheetSubject(){
  const withLessons = subjectsWithLessons();
  if (!withLessons.length) return null;
  const last = state.sessions.length ? state.sessions[state.sessions.length - 1].s : '';
  const found = withLessons.find(s => s.id === last);
  return found ? found.id : withLessons[0].id;
}

function openSheet(){
  hideToast(true);
  sheetSubject = defaultSheetSubject();
  renderSheet();
  const el = document.getElementById('sheet');
  el.hidden = false;
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSheet(){
  const el = document.getElementById('sheet');
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderSheet(){
  const chipsEl = document.getElementById('sheet-chips');
  const listEl = document.getElementById('sheet-lessons');
  const withLessons = subjectsWithLessons();

  if (!withLessons.length) {
    chipsEl.innerHTML = '';
    listEl.innerHTML = CURRICULUM_STATUS === 'loading'
      ? '<div class="empty"><div class="empty-t">بنجهّز المنهج…</div>' +
        '<p>ثانية واحدة والدروس تظهر هنا.</p></div>'
      : CURRICULUM_STATUS === 'error'
        ? '<div class="empty"><div class="empty-t">المنهج مش عارف ينزل</div>' +
          '<p>اقفل الشيت وجرب «حاول تاني» من الشاشة.</p></div>'
        : '<div class="empty"><div class="empty-t">مفيش دروس متحملة</div>' +
          '<p>أول ما ملف المنهج ينزل، الدروس هتظهر هنا وتسجلها بتدوسة واحدة.</p></div>';
    return;
  }

  if (!withLessons.some(s => s.id === sheetSubject)) sheetSubject = withLessons[0].id;

  chipsEl.innerHTML = withLessons.map(s =>
    '<button class="chip" data-action="sheet-subject" data-id="' + esc(s.id) + '" aria-pressed="' + (s.id === sheetSubject) + '">' + esc(s.name) + '</button>'
  ).join('');

  const sub = withLessons.find(s => s.id === sheetSubject);
  listEl.innerHTML = sub.units.filter(u => u.lessons.length).map(u =>
    '<div class="unit" style="margin-top:10px">' +
      '<div class="unit-head"><span>' + esc(u.name) + '</span><span class="unit-count">' + u.lessons.length + '</span></div>' +
      '<div class="stack tight">' + u.lessons.map(l => lessonRow(l, true)).join('') + '</div>' +
    '</div>'
  ).join('');

  const active = chipsEl.querySelector('[aria-pressed="true"]');
  if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* ---------------- التايمر ---------------- */

let timerTick = null;
let timerSheetSubject = null;

function runningSeconds(){
  return state.timer ? Math.max(0, Math.round((Date.now() - state.timer.start) / 1000)) : 0;
}

function timerLabel(){
  if (!state.timer) return '';
  const info = state.timer.k ? LESSONS.get(state.timer.k) : null;
  const name = subjectName(state.timer.s) || 'مذاكرة';
  return info ? name + ' · ' + info.name : name;
}

function renderTimerStrip(){
  const strip = document.getElementById('timer-strip');
  if (!strip) return;
  const running = !!state.timer;
  strip.hidden = !running;
  document.body.classList.toggle('timer-on', running);
  if (!running) { stopTimerTick(); return; }
  const label = document.getElementById('ts-label');
  if (label) label.textContent = timerLabel();
  const time = document.getElementById('ts-time');
  if (time) time.textContent = fmtClock(runningSeconds());
  startTimerTick();
}

function startTimerTick(){
  if (timerTick) return;
  timerTick = setInterval(function(){
    const el = document.getElementById('ts-time');
    if (!el || !state.timer) { stopTimerTick(); return; }
    el.textContent = fmtClock(runningSeconds());
  }, 1000);
}
function stopTimerTick(){
  if (timerTick) { clearInterval(timerTick); timerTick = null; }
}

function lessonOptionsHtml(subId, withUnit){
  let opts = '<option value="">بدون درس</option>';
  const sub = SUBJECTS.find(x => x.id === subId);
  if (!sub) return opts;
  for (const u of sub.units) {
    for (const l of u.lessons) {
      opts += '<option value="' + esc(l.key) + '">' +
        (withUnit ? esc(u.name) + ' · ' : '') + esc(l.name) + '</option>';
    }
  }
  return opts;
}

function shortDayLabel(key){
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long', day: 'numeric', month: 'long', numberingSystem: 'latn'
    }).format(parseDay(key));
  } catch (e) {
    return key;
  }
}

function secondsBetween(fromKey, toKey){
  let n = 0;
  for (const t of state.times) if (t.d >= fromKey && t.d <= toKey) n += t.dur;
  return n;
}

function openTimerSheet(subId){
  hideToast(true);
  const list = subjectsWithLessons();
  if (!list.length) {
    toast(CURRICULUM_STATUS === 'ready' ? 'مفيش دروس متحملة' : 'المنهج لسه ما نزلش');
    return;
  }
  const last = state.times.length ? state.times[state.times.length - 1].s
    : (state.sessions.length ? state.sessions[state.sessions.length - 1].s : '');
  timerSheetSubject = subId && list.some(x => x.id === subId) ? subId
    : (list.some(x => x.id === last) ? last : list[0].id);
  renderTimerSheet();
  const el = document.getElementById('timer-sheet');
  if (!el) return;
  el.hidden = false;
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeTimerSheet(){
  const el = document.getElementById('timer-sheet');
  if (!el) return;
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function renderTimerSheet(){
  const chipsEl = document.getElementById('timer-chips');
  const sel = document.getElementById('timer-lesson');
  if (!chipsEl || !sel) return;
  const list = subjectsWithLessons();
  if (!list.some(x => x.id === timerSheetSubject)) timerSheetSubject = list.length ? list[0].id : null;

  chipsEl.innerHTML = list.map(x =>
    '<button class="chip" data-action="timer-subject" data-id="' + esc(x.id) + '" aria-pressed="' + (x.id === timerSheetSubject) + '">' + esc(x.name) + '</button>'
  ).join('');

  const sub = list.find(x => x.id === timerSheetSubject);
  let opts = '<option value="">بدون درس</option>';
  if (sub) {
    for (const u of sub.units) {
      for (const l of u.lessons) {
        opts += '<option value="' + esc(l.key) + '">' + esc(u.name) + ' · ' + esc(l.name) + '</option>';
      }
    }
  }
  sel.innerHTML = opts;

  const active = chipsEl.querySelector('[aria-pressed="true"]');
  if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function maybeMilestone(day){
  const n = streak(day);
  if (MILESTONES.indexOf(n) >= 0 && !state.milestones[n]) {
    state.milestones[n] = day;
    save();
    showMilestone(n);
  }
}

function startTimer(subId, lessonKey){
  if (!subId) return;
  if (state.timer) {
    const ok = window.confirm('فيه تايمر شغال على ' + timerLabel() + '. أوقفه وأسجّل وقته وأبدأ واحد جديد؟');
    if (!ok) return;
    stopTimer(true);   // بيسجّل الوقت القديم من غير رسالة
  }
  state.timer = { s: subId, k: lessonKey || '', start: Date.now() };
  if (!save()) { state.timer = null; renderTimerStrip(); return; }
  closeTimerSheet();
  renderTimerStrip();
  render();
  toast('التايمر شغال على ' + (subjectName(subId) || 'مذاكرة'));
}

function stopTimer(silent){
  const t = state.timer;
  if (!t) return null;
  const dur = Math.max(0, Math.round((Date.now() - t.start) / 1000));
  state.timer = null;
  stopTimerTick();

  let saved = null;
  if (dur >= 60) {
    saved = {
      id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      d: dayKey(new Date(t.start)), s: t.s, k: t.k || '',
      start: t.start, dur: dur, m: 0
    };
    state.times.push(saved);
  }
  if (!save()) { renderTimerStrip(); return null; }

  renderTimerStrip();
  render();
  if (silent) return saved;

  if (saved) {
    toast('اتسجل: ' + (subjectName(saved.s) || 'مذاكرة') + ' · ' + fmtDur(saved.dur),
      { label: 'تراجع', fn: function(){ undoTime(saved.id); } });
    maybeMilestone(saved.d);
  } else {
    toast('الوقت كان أقل من دقيقة، مش هيتحسب');
  }
  return saved;
}

function undoTime(id){
  const i = state.times.findIndex(t => t.id === id);
  if (i < 0) return;
  state.times.splice(i, 1);
  save();
  render();
  toast('اتشال');
}

function addManualTime(subId, lessonKey, hours, minutes, day){
  const secs = Math.round((Math.max(0, Number(hours) || 0) * 3600) + (Math.max(0, Number(minutes) || 0) * 60));
  if (!subId || secs < 60) { toast('حدد الوقت الأول'); return false; }
  const t = todayKey();
  let d = /^\d{4}-\d{2}-\d{2}$/.test(String(day)) ? day : t;
  if (d > t) d = t;
  const rec = {
    id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    d: d, s: subId, k: lessonKey || '',
    start: parseDay(d).getTime() + 12 * 3600000, dur: secs, m: 1
  };
  state.times.push(rec);
  if (!save()) return false;
  render();
  toast('اتضاف: ' + fmtDur(secs) + ' · ' + (subjectName(subId) || ''), { label: 'تراجع', fn: function(){ undoTime(rec.id); } });
  if (d === t) maybeMilestone(d);
  return true;
}

function askLongTimer(){
  if (!state.timer) return;
  const secs = runningSeconds();
  if (secs < LONG_TIMER_SECONDS) return;
  const el = document.getElementById('timer-ask');
  if (!el) return;
  const num = document.getElementById('ta-num');
  const line = document.getElementById('ta-line');
  if (num) num.textContent = fmtDur(secs);
  if (line) line.textContent = 'التايمر شغال على ' + timerLabel() + ' من ' + fmtDur(secs) + '. أحسب الوقت ده ولا ألغيه؟';
  el.hidden = false;
  el.setAttribute('aria-hidden', 'false');
}

function closeTimerAsk(){
  const el = document.getElementById('timer-ask');
  if (!el) return;
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
}

/* ---------------- تسجيل ---------------- */

function logLesson(key, st){
  const info = LESSONS.get(key);
  if (!info) return;
  const d = todayKey();
  const prev = state.lessons[key] ? Object.assign({}, state.lessons[key]) : null;

  const firstToday = countToday(d) === 0;
  state.lessons[key] = { state: st, last: d };
  state.sessions.push({ d: d, ts: Date.now(), k: key, s: info.subjectId, st: st });

  if (!save()) return;
  lastLog = { key: key, prev: prev };

  closeSheet();
  flamePop = firstToday;
  render();
  flamePop = false;

  maybeMilestone(d);
  toast((st === 'done' ? 'تمام · ' : 'مراجعة · ') + info.subjectName + ' · ' + info.name,
    { label: 'تراجع', fn: undoLog });
}

function undoLog(){
  if (!lastLog) return;
  const key = lastLog.key;
  if (lastLog.prev) state.lessons[key] = lastLog.prev;
  else delete state.lessons[key];

  for (let i = state.sessions.length - 1; i >= 0; i--) {
    if (state.sessions[i].k === key && state.sessions[i].d === todayKey()) {
      state.sessions.splice(i, 1);
      break;
    }
  }
  lastLog = null;
  save();
  render();
}

function setLessonState(key, st){
  if (!LESSONS.has(key)) return;
  const d = todayKey();
  state.lessons[key] = { state: st, last: d };
  state.sessions.push({ d: d, ts: Date.now(), k: key, s: LESSONS.get(key).subjectId, st: st });
  lastLog = null;
  save();
  render();
}

function clearLesson(key){
  if (!state.lessons[key]) return;
  delete state.lessons[key];
  save();
  render();
}

/* ---------------- الشعلة والرسايل ---------------- */

function showMilestone(n){
  const el = document.getElementById('overlay');
  if (!el) return;
  el.querySelector('.overlay-num').textContent = n + ' ' + (n === 1 ? 'يوم' : 'أيام');
  el.querySelector('.overlay-line').textContent = MILESTONE_LINES[n] || '';
  el.hidden = false;
  el.setAttribute('aria-hidden', 'false');
}

function hideMilestone(){
  const el = document.getElementById('overlay');
  if (!el) return;
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
}

function checkStreakBreak(){
  const t = todayKey();
  const days = Array.from(studiedDaysSet()).sort();
  if (!days.length) return;
  const last = days[days.length - 1];
  if (daysBetween(last, t) < 2) return;

  let run = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (daysBetween(days[i - 1], days[i]) === 1) run++;
    else break;
  }
  if (run < 2) return;
  if (state.noticeDay === t) return;

  state.noticeDay = t;
  save();
  toast(BREAK_LINE);
}

/* ---------------- دروس من عند الطالب ---------------- */

function findUnit(unitKey){
  const parts = String(unitKey).split('/');
  const sub = SUBJECTS.find(s => s.id === parts[0]);
  if (!sub) return null;
  const unit = sub.units.find(u => u.id === parts[1]);
  return unit ? { sub: sub, unit: unit } : null;
}

function addCustomLesson(unitKey, rawName){
  const name = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const found = findUnit(unitKey);
  if (!name || !found) { addFor = null; render(); return; }

  // لو نفس الاسم موجود في نفس الوحدة، مش بنضيف نسخة تانية.
  const dup = found.unit.lessons.some(l => sameText(l.name, name));
  if (dup) {
    addFor = null;
    render();
    toast('الدرس ده موجود خلاص');
    return;
  }

  const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (!state.custom[unitKey]) state.custom[unitKey] = [];
  state.custom[unitKey].push({ id: id, name: name, addedAt: Date.now() });

  addFor = null;
  if (!save()) return;
  buildIndex();
  render();
  toast('اتضاف: ' + name);
}

function removeCustomLesson(key){
  const info = LESSONS.get(key);
  if (!info || !info.custom) return;
  const ok = window.confirm('هتحذف «' + info.name + '» وكل علاماته؟');
  if (!ok) return;

  const list = state.custom[info.unitKey] || [];
  state.custom[info.unitKey] = list.filter(c => c.id !== info.customId);
  if (!state.custom[info.unitKey].length) delete state.custom[info.unitKey];

  delete state.lessons[key];
  state.sessions = state.sessions.filter(s => s.k !== key);

  save();
  buildIndex();
  render();
  toast('اتحذف: ' + info.name);
}

/* ---------------- توست ---------------- */

function toast(msg, action){
  const el = document.getElementById('toast');
  el.innerHTML = '<span class="toast-msg">' + esc(msg) + '</span>' +
    (action ? '<button class="toast-btn" type="button">' + esc(action.label) + '</button>' : '');
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));

  if (action) {
    el.querySelector('.toast-btn').addEventListener('click', () => {
      hideToast();
      action.fn();
    });
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, action ? 6000 : 2600);
}

function hideToast(instant){
  const el = document.getElementById('toast');
  el.classList.remove('show');
  clearTimeout(toastTimer);
  if (instant) { el.hidden = true; return; }
  toastTimer = setTimeout(() => { el.hidden = true; }, 200);
}

/* ---------------- نسخ احتياطي ---------------- */

function exportBackup(){
  const payload = {
    app: 'mazkrati',
    v: 1,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    lessons: state.lessons,
    sessions: state.sessions,
    times: state.times,
    timer: state.timer,
    custom: state.custom
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mazkrati-backup-' + todayKey() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('اتنزلت نسخة احتياطية');
}

function importBackup(file){
  const reader = new FileReader();
  reader.onload = function(){
    let parsed;
    try {
      parsed = JSON.parse(String(reader.result));
    } catch (e) {
      toast('الملف ده مش JSON سليم');
      return;
    }
    const src = parsed && parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed;
    if (!src || typeof src !== 'object' || (!src.lessons && !src.sessions && !src.times)) {
      toast('الملف ده مش نسخة احتياطية من مذاكرتي');
      return;
    }
    const next = normalize(src);
    const ok = window.confirm('هيتم استبدال كل البيانات اللي على الموبايل بالنسخة دي. نكمل؟');
    if (!ok) return;

    try { safeSet(LS_BAK, JSON.stringify(state)); } catch (e) {}
    state = next;
    if (!save()) return;
    buildIndex();
    closeSheet();
    location.hash = '#/home';
    render();
    toast('اتعمل استيراد النسخة');
  };
  reader.onerror = function(){ toast('مش قادر أقرا الملف'); };
  reader.readAsText(file);
}

/* ---------------- الراوتر ---------------- */

function currentRoute(){
  return location.hash || '#/home';
}

function render(){
  const hash = currentRoute();
  const screen = document.getElementById('screen');
  let html;

  if (hash.indexOf('#/subject/') === 0) {
    html = viewSubject(decodeURIComponent(hash.slice('#/subject/'.length)));
  } else if (hash === '#/subjects') {
    html = viewSubjects();
  } else if (hash === '#/review') {
    html = viewReview();
  } else if (hash === '#/stats') {
    html = viewStats();
  } else if (hash === '#/settings') {
    html = viewSettings();
  } else {
    html = viewHome();
  }

  screen.innerHTML = html;
  const addInput = screen.querySelector('.add-input');
  if (addInput) addInput.focus();
  screen.classList.toggle('home', !(hash.indexOf('#/subject/') === 0 || hash === '#/subjects' || hash === '#/review' || hash === '#/stats' || hash === '#/settings'));
  updateTabs(hash);
  document.title = 'مذاكرتي';
}

function updateTabs(hash){
  let tab = 'home';
  if (hash === '#/subjects' || hash.indexOf('#/subject/') === 0) tab = 'subjects';
  else if (hash === '#/review') tab = 'review';
  else if (hash === '#/stats') tab = 'stats';

  document.querySelectorAll('.tab').forEach(function(b){
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

/* ---------------- الأحداث ---------------- */

document.addEventListener('click', function(e){
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'go') {
    const href = el.dataset.href;
    if (href) location.hash = href;
    return;
  }

  if (action === 'open-sheet') { openSheet(); return; }
  if (action === 'close-sheet') { closeSheet(); return; }

  if (action === 'open-timer') { openTimerSheet(el.dataset.sub || null); return; }
  if (action === 'close-timer-sheet') { closeTimerSheet(); return; }
  if (action === 'timer-subject') { timerSheetSubject = el.dataset.id; renderTimerSheet(); return; }
  if (action === 'timer-start') {
    const sel = document.getElementById('timer-lesson');
    startTimer(timerSheetSubject, sel ? sel.value : '');
    return;
  }
  if (action === 'timer-stop') { stopTimer(false); return; }
  if (action === 'timer-ask-keep') { closeTimerAsk(); stopTimer(false); return; }
  if (action === 'timer-ask-drop') {
    closeTimerAsk();
    state.timer = null;
    save();
    renderTimerStrip();
    render();
    toast('اتلغى التايمر');
    return;
  }

  if (action === 'sheet-subject') {
    sheetSubject = el.dataset.id;
    renderSheet();
    return;
  }

  if (action === 'toggle-lesson') {
    const key = el.dataset.key;
    const st = state.lessons[key];
    if (st && st.state === 'done') { clearLesson(key); toast('اتشال من «تمام»'); }
    else logLesson(key, 'done');
    return;
  }

  if (action === 'review-lesson') {
    const key = el.dataset.key;
    const st = state.lessons[key];
    if (st && st.state === 'review') { setLessonState(key, 'done'); toast('تمام · اتراجع'); }
    else logLesson(key, 'review');
    return;
  }

  if (action === 'add-lesson') {
    addFor = el.dataset.unit;
    render();
    return;
  }

  if (action === 'cancel-add') {
    addFor = null;
    render();
    return;
  }

  if (action === 'del-lesson') {
    removeCustomLesson(el.dataset.key);
    return;
  }

  if (action === 'close-overlay') {
    hideMilestone();
    return;
  }

  if (action === 'clear-review') {
    const key = el.dataset.key;
    setLessonState(key, 'done');
    toast('خلصت المراجعة');
    return;
  }

  if (action === 'retry-curriculum') {
    CURRICULUM_STATUS = 'loading';
    render();
    loadCurriculum().then(function(ok){
      render();
      if (!ok) toast('لسه مش عارف ينزل. جرب تاني بعد شوية.');
    });
    return;
  }

  if (action === 'export') { exportBackup(); return; }
});

document.addEventListener('submit', function(e){
  const addForm = e.target.closest('.add-form');
  if (addForm) {
    e.preventDefault();
    const input = addForm.querySelector('.add-input');
    addCustomLesson(addForm.dataset.unit, input ? input.value : '');
    return;
  }

  if (e.target && e.target.id === 'manual-form') {
    e.preventDefault();
    const sub = document.getElementById('manual-sub');
    const lesson = document.getElementById('manual-lesson');
    const hours = document.getElementById('manual-hours');
    const minutes = document.getElementById('manual-minutes');
    const day = document.getElementById('manual-day');
    addManualTime(
      sub ? sub.value : '',
      lesson ? lesson.value : '',
      hours ? hours.value : 0,
      minutes ? minutes.value : 0,
      day ? day.value : ''
    );
  }
});

document.addEventListener('change', function(e){
  const input = e.target.closest('[data-setting]');
  if (input) {
    const key = input.dataset.setting;
    if (key === 'examDate') {
      state.settings.examDate = input.value || '';
    } else if (key === 'dailyGoal') {
      state.settings.dailyGoal = clamp(parseInt(input.value, 10) || DEFAULTS.dailyGoal, 1, 50);
      input.value = state.settings.dailyGoal;
    } else if (key === 'neglectDays') {
      state.settings.neglectDays = clamp(parseInt(input.value, 10) || DEFAULTS.neglectDays, 2, 60);
      input.value = state.settings.neglectDays;
    } else if (key === 'hideExtra') {
      state.settings.hideExtra = !!input.checked;
    }
    save();
    render();
    return;
  }

  if (e.target && e.target.id === 'manual-sub') {
    const lesson = document.getElementById('manual-lesson');
    if (lesson) lesson.innerHTML = lessonOptionsHtml(e.target.value, true);
    return;
  }

  if (e.target && e.target.id === 'import-file') {
    const file = e.target.files && e.target.files[0];
    if (file) importBackup(file);
  }
});

document.addEventListener('keydown', function(e){
  if (e.key !== 'Escape') return;
  const timerSheet = document.getElementById('timer-sheet');
  if (timerSheet && !timerSheet.hidden) { closeTimerSheet(); return; }
  if (!document.getElementById('sheet').hidden) closeSheet();
});

window.addEventListener('hashchange', function(){
  render();
  window.scrollTo(0, 0);
});

/* ---------------- التشغيل ---------------- */

async function init(){
  render();
  await loadCurriculum();
  render();

  renderTimerStrip();
  askLongTimer();

  // لما يرجع للتطبيق بعد ما الموبايل نام، الوقت بيتحسب من الساعة على طول.
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden) renderTimerStrip();
  });

  checkStreakBreak();

  if ('serviceWorker' in navigator) {
    try { await navigator.serviceWorker.register('./sw.js'); }
    catch (err) { console.warn('service worker', err); }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
