'use strict';
/* =====================================================================
   ELECHAM – Factures & Devis
   Application 100 % navigateur : les données sont stockées dans le
   navigateur (localStorage). Pensez à faire des sauvegardes (Réglages).
   ===================================================================== */

/* ---------------- Utilitaires ---------------- */
const STORE_KEY = 'elecham-gestion-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const V = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const EUR = new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' });
const eur = n => EUR.format(n || 0);
const eurPdf = n => eur(n).replace(/[  ]/g, ' '); // espaces spéciaux non gérés par les polices PDF
const fmtQty = v => String(num(v)).replace('.', ',');
const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };
const fmtDate = iso => iso ? iso.split('-').reverse().join('/') : '';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const svg = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  bolt: svg('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>'),
  file: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>'),
  quote: svg('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>'),
  users: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  box: svg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>'),
  eye: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
  download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
  copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  trash: svg('<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'),
  x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>'),
};

const TYPES = {
  facture: { label: 'Facture', le: 'la facture', plural: 'Factures', prefix: 'F', to: 'Facturé à', nouveau: 'Nouvelle facture', aucun: 'Aucune facture', statuses: ['brouillon', 'envoyée', 'payée'], sent: 'envoyée' },
  devis: { label: 'Devis', le: 'le devis', plural: 'Devis', prefix: 'D', to: 'Devis pour', nouveau: 'Nouveau devis', aucun: 'Aucun devis', statuses: ['brouillon', 'envoyé', 'accepté', 'refusé'], sent: 'envoyé' },
};

/* ---------------- Données (reprises du fichier Excel) ---------------- */
const DEFAULT_STATE = () => ({
  settings: {
    company: {
      name: 'ELECHAM', address: 'Rue Ernest Solvay 91', city: '6221 Mellet',
      phone: '0498/38.77.39', phone2: '0679.988.212', email: 'info@elecham.be',
      iban: '', bic: '', vat: '',
    },
    tva: 21, paymentDays: 15, quoteDays: 30,
    next: { facture: 1, devis: 1 },
    logo: null,
    thanks: 'Merci pour votre confiance !',
    mailSubject: '{Type} {numero} – {entreprise}',
    mailBody: 'Bonjour {client},\n\nVeuillez trouver ci-joint {le_type} {numero} d\'un montant de {total} TVAC.\n\nN\'hésitez pas à me contacter pour toute question.\n\nCordialement,\n{entreprise}',
  },
  products: [
    { code: '0001', category: 'Disjoncteurs', desc: 'Disjoncteur 4A', price: 20 },
    { code: '0002', category: 'Disjoncteurs', desc: 'Disjoncteur 6A', price: 24 },
    { code: '0003', category: 'Disjoncteurs', desc: 'Disjoncteur 16A', price: 30 },
    { code: '0004', category: 'Disjoncteurs', desc: 'Disjoncteur 20A', price: 40 },
    { code: '0005', category: 'Disjoncteurs', desc: 'Disjoncteur 32A', price: 60 },
  ],
  // Les clients ne sont pas dans le code (données personnelles) : ils sont importés
  // depuis l'Excel (Réglages) et stockés dans le compte en ligne.
  clients: [],
  docs: [],
});

// Catégorie déduite du premier mot de la description : « Disjoncteur 16A » → « Disjoncteurs ».
function guessCategory(desc) {
  const w = String(desc || '').trim().split(/\s+/)[0] || '';
  if (!w || /\d/.test(w)) return 'Autres';
  const c = w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  return /[sxz]$/i.test(c) ? c : c + 's';
}
const categoryOf = p => (p.category || '').trim() || 'Autres';
// Produits rangés par catégorie (ordre alphabétique, « Autres » à la fin), puis par code.
function productsByCategory(list = state.products) {
  const groups = new Map();
  [...list].sort((a, b) => String(a.code).localeCompare(String(b.code), 'fr', { numeric: true }))
    .forEach(p => { const c = categoryOf(p); if (!groups.has(c)) groups.set(c, []); groups.get(c).push(p); });
  return [...groups.entries()].sort(([a], [b]) => (a === 'Autres') - (b === 'Autres') || a.localeCompare(b, 'fr'));
}

function normalize(s) {
  const d = DEFAULT_STATE();
  if (!s || typeof s !== 'object' || !s.settings) return d;
  const st = s.settings;
  s.settings = { ...d.settings, ...st, company: { ...d.settings.company, ...st.company }, next: { ...d.settings.next, ...st.next } };
  s.products = Array.isArray(s.products) ? s.products : [];
  s.products.forEach(p => { if (!p.category) p.category = guessCategory(p.desc); }); // anciennes données sans catégorie
  s.clients = Array.isArray(s.clients) ? s.clients : [];
  s.docs = Array.isArray(s.docs) ? s.docs : [];
  return s;
}

/* ---------------- Stockage : compte en ligne (Supabase) + copie sur l'appareil ----------------
   - Mode en ligne : config.js renseigné → connexion obligatoire, données partagées PC / téléphone.
   - Mode local    : config.js vide → tout reste dans ce navigateur (pratique pour tester).        */
const CFG = window.APP_CONFIG || {};
const INITIAL_HASH = location.hash;
const ONLINE = !!(window.supabase && /^https:\/\//.test(CFG.supabaseUrl || '') && CFG.supabaseAnonKey && !/VOTRE/i.test(CFG.supabaseAnonKey));
const sb = ONLINE ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
let user = null;           // utilisateur connecté
let remoteVersion = null;  // n° de version des données en ligne
let dirty = false;         // modifications pas encore envoyées au serveur
let started = false;
let state = DEFAULT_STATE();
const S = () => state.settings;

const cacheKey = () => (user ? `${STORE_KEY}:${user.id}` : STORE_KEY);
function readCache(key = cacheKey()) {
  try {
    const c = JSON.parse(localStorage.getItem(key));
    if (!c) return null;
    return c.state ? c : { state: c, version: null, dirty: false }; // ancien format
  } catch (e) { return null; }
}
function writeCache() {
  try { localStorage.setItem(cacheKey(), JSON.stringify({ state, version: remoteVersion, dirty })); }
  catch (e) { toast('Mémoire du navigateur pleine (logo trop lourd ?)', true); }
}

function save() {
  dirty = true;
  writeCache();
  if (sb && user) pushRemote();
}
let saveTimer = null;
function saveSoon(cb) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; save(); cb && cb(); }, 350);
}
function flushSave() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; save(); } }

function setSync(s) {
  const el = $('#sync'); if (!el) return;
  const txt = { ok: 'Synchronisé', saving: 'Enregistrement…', error: 'Hors ligne – envoi dès que possible', local: 'Mode local (cet appareil)' };
  el.className = 'sync ' + s; el.textContent = txt[s] || '';
}

// Envoi des données au serveur, avec contrôle de version pour ne rien écraser
// si l'autre appareil a modifié entre-temps.
let pushing = false, pushAgain = false, retryTimer = null;
async function writeRemote() {
  if (remoteVersion == null) {
    const { data, error } = await sb.from('app_data').insert({ user_id: user.id, data: state, version: 1 }).select('version');
    if (error) { if (error.code === '23505') return false; throw error; }
    remoteVersion = data[0].version; return true;
  }
  const { data, error } = await sb.from('app_data')
    .update({ data: state, version: remoteVersion + 1, updated_at: new Date().toISOString() })
    .eq('user_id', user.id).eq('version', remoteVersion).select('version');
  if (error) throw error;
  if (!data.length) return false;
  remoteVersion = data[0].version; return true;
}
async function pushRemote() {
  if (!sb || !user) return;
  if (pushing) { pushAgain = true; return; }
  pushing = true; setSync('saving');
  try {
    if (!(await writeRemote())) {           // conflit : l'autre appareil a enregistré entre-temps
      await mergeFromRemote();
      if (!(await writeRemote())) throw new Error('Conflit de synchronisation');
    }
    if (!pushAgain) dirty = false;
    writeCache(); setSync('ok');
  } catch (e) {
    console.error(e); setSync('error');
    clearTimeout(retryTimer); retryTimer = setTimeout(pushRemote, 30000);
  } finally {
    pushing = false;
    if (pushAgain) { pushAgain = false; pushRemote(); }
  }
}
async function fetchRemote() {
  const { data, error } = await sb.from('app_data').select('data, version').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data;
}
// Fusion : on garde tout ce qui existe des deux côtés ; en cas de doublon, la version de cet appareil gagne.
function mergeStates(r, l) {
  const by = (a, b, k) => { const m = new Map(a.map(x => [x[k], x])); b.forEach(x => m.set(x[k], x)); return [...m.values()]; };
  return {
    ...r,
    settings: { ...l.settings, next: { facture: Math.max(r.settings.next.facture, l.settings.next.facture), devis: Math.max(r.settings.next.devis, l.settings.next.devis) } },
    docs: by(r.docs, l.docs, 'id'), clients: by(r.clients, l.clients, 'id'), products: by(r.products, l.products, 'code'),
  };
}
async function mergeFromRemote() {
  const r = await fetchRemote();
  if (!r) { remoteVersion = null; return; }
  state = mergeStates(normalize(r.data), state);
  remoteVersion = r.version;
}
// Récupère les changements faits sur l'autre appareil (au retour sur l'appli).
async function pullRemote() {
  if (!sb || !user || !started || pushing || dirty || saveTimer) return;
  try {
    const r = await fetchRemote();
    if (r && r.version !== remoteVersion && !dirty && !saveTimer) {
      state = normalize(r.data); remoteVersion = r.version; writeCache();
      if (!location.hash.startsWith('#/nouveau') && !dlg.open) route();
    }
    setSync('ok');
  } catch (e) { setSync('error'); }
}
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); else pullRemote(); });
window.addEventListener('online', () => { if (dirty) pushRemote(); else pullRemote(); });

/* ---------------- UI génériques ---------------- */
let toastTimer;
function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 2600);
}
const dlg = $('#modal');
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
function modal(html) {
  dlg.innerHTML = `<div class="modal-body">${html}</div>`;
  if (!dlg.open) dlg.showModal();
  return dlg;
}
function downloadBlob(blob, name) {
  const u = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 10000);
}

/* ---------------- Métier ---------------- */
const clientById = id => state.clients.find(c => c.id === id);
const docClient = d => clientById(d.clientId) || d.client || null;
const blankLine = () => ({ code: '', desc: '', qty: '1', price: '' });
const findProduct = code => state.products.find(p => String(p.code).toLowerCase() === String(code).trim().toLowerCase());
const sortedClients = () => [...state.clients].sort((a, b) => a.name.localeCompare(b.name, 'fr'));

function nextNumber(type) {
  return `${TYPES[type].prefix}${new Date().getFullYear()}-${String(S().next[type]).padStart(3, '0')}`;
}
function newDoc(type) {
  const date = today();
  return {
    id: uid(), type, number: nextNumber(type), date,
    dueDate: addDays(date, type === 'facture' ? S().paymentDays : S().quoteDays),
    clientId: '', client: null, ref: '', conditions: '', lines: [blankLine()],
    tva: S().tva, notes: '', status: 'brouillon', _new: true,
  };
}
function totals(d) {
  const ht = round2(d.lines.reduce((a, l) => a + round2(num(l.qty) * num(l.price)), 0));
  const tva = round2(ht * num(d.tva) / 100);
  return { ht, tva, ttc: round2(ht + tva) };
}
const isLate = d => d.type === 'facture' && d.status !== 'payée' && d.dueDate && d.dueDate < today();
const usedLines = d => d.lines.filter(l => String(l.code).trim() || String(l.desc).trim() || num(l.price));
function fileName(d) {
  const c = docClient(d);
  return `${TYPES[d.type].label} ${d.number}${c ? ' - ' + c.name : ''}.pdf`.replace(/[\\/:*?"<>|]/g, '-');
}
function fillTemplate(tpl, d) {
  const T = TYPES[d.type], c = docClient(d);
  const map = {
    type: T.label.toLowerCase(), Type: T.label, le_type: T.le, numero: d.number,
    client: c ? c.name : '', total: eur(totals(d).ttc), echeance: fmtDate(d.dueDate), entreprise: S().company.name,
  };
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
}

/* ---------------- Navigation ---------------- */
const NAV = [
  ['factures', 'Factures', ICON.file], ['devis', 'Devis', ICON.quote], ['clients', 'Clients', ICON.users],
  ['produits', 'Produits', ICON.box], ['parametres', 'Réglages', ICON.gear],
];
function renderNav() {
  $('#nav').innerHTML = `<div class="brand">${ICON.bolt}<span>${esc(S().company.name || 'ELECHAM')}</span></div>` +
    NAV.map(([v, l, i]) => `<a href="#/${v}" data-v="${v}">${i}<span>${l}</span></a>`).join('') +
    `<div class="sync" id="sync"></div>`;
}

let current = null; // document en cours d'édition

function route() {
  if (!started) return;
  flushSave();
  dlg.open && dlg.close();
  const [v, a] = (location.hash.replace(/^#\/?/, '') || 'factures').split('/');
  let nav = v;
  setMobileBar(null);
  switch (v) {
    case 'factures': case 'devis': viewList(v === 'factures' ? 'facture' : 'devis'); break;
    case 'nouveau':
      current = newDoc(a === 'devis' ? 'devis' : 'facture');
      nav = current.type === 'facture' ? 'factures' : 'devis';
      viewEditor(); break;
    case 'doc': {
      const d = state.docs.find(x => x.id === a);
      if (!d) { location.hash = '#/factures'; return; }
      current = d; nav = d.type === 'facture' ? 'factures' : 'devis';
      viewEditor(); break;
    }
    case 'clients': viewClients(); break;
    case 'produits': viewProducts(); break;
    case 'parametres': viewSettings(); break;
    default: location.hash = '#/factures'; return;
  }
  $$('.nav a').forEach(x => x.classList.toggle('active', x.dataset.v === nav));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

function setMobileBar(html) {
  const b = $('#mbar');
  b.hidden = !html; b.innerHTML = html || '';
  document.body.classList.toggle('has-mbar', !!html);
}

/* ======================= LISTES FACTURES / DEVIS ======================= */
function viewList(type) {
  const T = TYPES[type];
  const docs = state.docs.filter(d => d.type === type)
    .sort((a, b) => (b.date + b.number).localeCompare(a.date + a.number));
  const year = String(new Date().getFullYear());
  let stats;
  if (type === 'facture') {
    const yearDocs = docs.filter(d => d.date.startsWith(year));
    const unpaid = docs.filter(d => d.status !== 'payée');
    const late = docs.filter(isLate);
    stats = [
      [`Facturé en ${year} (TVAC)`, eur(yearDocs.reduce((a, d) => a + totals(d).ttc, 0)), ''],
      [`À encaisser (${unpaid.length})`, eur(unpaid.reduce((a, d) => a + totals(d).ttc, 0)), ''],
      [`En retard (${late.length})`, eur(late.reduce((a, d) => a + totals(d).ttc, 0)), late.length ? 'warn' : ''],
    ];
  } else {
    const open = docs.filter(d => d.status === 'brouillon' || d.status === 'envoyé');
    const ok = docs.filter(d => d.status === 'accepté');
    stats = [
      [`Devis ${year}`, String(docs.filter(d => d.date.startsWith(year)).length), ''],
      [`En attente (${open.length})`, eur(open.reduce((a, d) => a + totals(d).ttc, 0)), ''],
      [`Acceptés (${ok.length})`, eur(ok.reduce((a, d) => a + totals(d).ttc, 0)), ''],
    ];
  }
  V.innerHTML = `
    <div class="page-head">
      <h1 class="grow">${T.plural}</h1>
      <a class="btn primary" href="#/nouveau/${type}" aria-label="${T.nouveau}">${ICON.plus}<span>${T.nouveau}</span></a>
    </div>
    <div class="stats">${stats.map(([l, v, c]) => `<div class="stat ${c}"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="toolbar">
      <input class="search" id="q" type="search" placeholder="Rechercher (n°, client…)">
      <select id="fs"><option value="">Tous les statuts</option>${T.statuses.map(s => `<option>${s}</option>`).join('')}${type === 'facture' ? '<option value="late">en retard</option>' : ''}</select>
    </div>
    <div class="list" id="list"></div>`;
  const render = () => {
    const q = $('#q').value.trim().toLowerCase(), fs = $('#fs').value;
    const rows = docs.filter(d => {
      const c = docClient(d);
      if (q && !(`${d.number} ${c ? c.name : ''} ${d.ref}`.toLowerCase().includes(q))) return false;
      if (fs === 'late') return isLate(d);
      return !fs || d.status === fs;
    });
    $('#list').innerHTML = rows.length ? rows.map(d => {
      const c = docClient(d);
      return `<a class="item" href="#/doc/${d.id}">
        <div class="item-main"><b>${esc(d.number)}</b><span>${esc(c ? c.name : 'Sans client')} · ${fmtDate(d.date)}</span></div>
        <div class="item-side"><b>${eur(totals(d).ttc)}</b>
          <span>${isLate(d) ? '<span class="badge late">en retard</span> ' : ''}<span class="badge st-${esc(d.status)}">${esc(d.status)}</span></span></div>
      </a>`;
    }).join('') : `<div class="empty">${docs.length ? 'Aucun résultat.' : `${T.aucun} pour le moment.<br><br><a class="btn primary" href="#/nouveau/${type}">${ICON.plus}<span>Créer ${type === 'facture' ? 'la première facture' : 'le premier devis'}</span></a>`}</div>`;
  };
  $('#q').addEventListener('input', render);
  $('#fs').addEventListener('change', render);
  render();
}

/* ======================= ÉDITEUR ======================= */
function touch() {
  const d = current;
  if (d._new) {
    delete d._new;
    S().next[d.type]++;
    state.docs.push(d);
    history.replaceState(null, '', '#/doc/' + d.id);
  }
  const c = clientById(d.clientId);
  d.client = c ? { ...c } : (d.clientId ? d.client : null); // copie de sécurité si le client est supprimé plus tard
  saveSoon(() => {
    const s = $('#saved');
    if (s) { s.textContent = 'Enregistré ✓'; s.classList.add('flash'); setTimeout(() => { s.classList.remove('flash'); s.textContent = 'Enregistré automatiquement'; }, 1400); }
  });
}

function viewEditor() {
  const d = current, T = TYPES[d.type];
  const opt = (v, l, sel) => `<option value="${esc(v)}" ${sel ? 'selected' : ''}>${esc(l)}</option>`;
  V.innerHTML = `
    <div class="page-head">
      <a class="btn ghost icon-only" href="#/${d.type === 'facture' ? 'factures' : 'devis'}" aria-label="Retour">${ICON.back}</a>
      <div class="grow">
        <h1>${T.label} <span class="muted" id="hNum">${esc(d.number)}</span></h1>
        <div class="saved" id="saved">${d._new ? 'Nouveau – enregistré automatiquement dès la première modification' : 'Enregistré automatiquement'}</div>
      </div>
    </div>
    <div class="editor">
      <div class="col-main">
        <section class="card c-client">
          <h2>Client</h2>
          <div class="row">
            <select id="clientSel" aria-label="Client">${opt('', '— Choisir un client —')}${sortedClients().map(c => opt(c.id, c.name, c.id === d.clientId)).join('')}</select>
            <button class="btn" id="btnNewClient" type="button">${ICON.plus}<span>Nouveau</span></button>
          </div>
          <div id="clientBox" class="client-box"></div>
        </section>
        <section class="card c-lines">
          <h2>Articles</h2>
          <div class="lines-head"><span>Article du catalogue</span><span>Description</span><span>Qté</span><span>Prix/u HT</span><span>Total HT</span><span></span></div>
          <div id="lines"></div>
          <button class="btn ghost" id="addLine" type="button">${ICON.plus}<span>Ajouter une ligne</span></button>
        </section>
        <section class="card c-notes">
          <h2>Remarques</h2>
          <textarea data-f="notes" rows="3" placeholder="Texte imprimé sur le document (facultatif)">${esc(d.notes)}</textarea>
        </section>
      </div>
      <div class="col-side">
        <section class="card c-meta form-grid">
          <label>N° <input data-f="number" value="${esc(d.number)}"></label>
          <label>Statut <select data-f="status">${T.statuses.map(s => opt(s, cap(s), s === d.status)).join('')}</select></label>
          <label>Date <input type="date" data-f="date" value="${esc(d.date)}"></label>
          <label>${d.type === 'facture' ? 'Échéance' : 'Valable jusqu’au'} <input type="date" data-f="dueDate" value="${esc(d.dueDate)}"></label>
          <label>Réf. client <input data-f="ref" value="${esc(d.ref)}"></label>
          <label>Conditions <input data-f="conditions" value="${esc(d.conditions)}" placeholder="ex. 15 jours"></label>
        </section>
        <section class="card c-totals totals" id="totals"></section>
        <section class="card c-actions actions">
          <button class="btn primary" id="btnMail" type="button">${ICON.mail}<span>Envoyer par mail</span></button>
          <button class="btn" id="btnPreview" type="button">${ICON.eye}<span>Aperçu PDF</span></button>
          <button class="btn" id="btnDownload" type="button">${ICON.download}<span>Télécharger le PDF</span></button>
          ${d.type === 'facture' ? `<button class="btn" id="btnUbl" type="button">${ICON.download}<span>Fichier Peppol (UBL)</span></button>` : ''}
          ${d.type === 'devis' ? `<button class="btn" id="btnConvert" type="button">${ICON.file}<span>Transformer en facture</span></button>` : ''}
          <button class="btn" id="btnDup" type="button">${ICON.copy}<span>Dupliquer</span></button>
          <button class="btn ghost danger" id="btnDel" type="button">${ICON.trash}<span>Supprimer</span></button>
        </section>
      </div>
    </div>
    `;

  setMobileBar(`<button class="btn" id="mbPrev" type="button">${ICON.eye}<span>Aperçu</span></button>
    <button class="btn primary" id="mbMail" type="button">${ICON.mail}<span>Envoyer</span></button>`);

  renderClientBox(); renderLines(); renderTotals();

  // Champs simples
  $$('[data-f]', V).forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
    const f = el.dataset.f;
    d[f] = el.value;
    if (f === 'number') $('#hNum').textContent = el.value;
    if (f === 'date' && el.value) {
      d.dueDate = addDays(el.value, d.type === 'facture' ? S().paymentDays : S().quoteDays);
      $('[data-f="dueDate"]').value = d.dueDate;
    }
    touch();
  }));

  $('#clientSel').addEventListener('change', e => { d.clientId = e.target.value; renderClientBox(); touch(); });
  $('#btnNewClient').addEventListener('click', () => clientModal(null, c => {
    d.clientId = c.id; touch(); viewEditor();
  }));

  const lines = $('#lines');
  lines.addEventListener('input', e => {
    const inp = e.target.closest('[data-l]'); if (!inp) return;
    const row = inp.closest('.line'), i = +row.dataset.i, l = d.lines[i], f = inp.dataset.l;
    l[f] = inp.value;
    $('.c-total b', row).textContent = eur(num(l.qty) * num(l.price));
    renderTotals(); touch();
  });
  // Choix d'un article dans la liste déroulante → code, description et prix remplis
  lines.addEventListener('change', e => {
    const sel = e.target.closest('select.pick'); if (!sel) return;
    const row = sel.closest('.line'), l = d.lines[+row.dataset.i];
    const p = findProduct(sel.value);
    if (p) { l.code = p.code; l.desc = p.desc; l.price = String(p.price); }
    else { l.code = ''; } // « Article libre » : on garde la description saisie
    $('[data-l="desc"]', row).value = l.desc; $('[data-l="price"]', row).value = l.price;
    $('.c-total b', row).textContent = eur(num(l.qty) * num(l.price));
    renderTotals(); touch();
    if (!p) $('[data-l="desc"]', row).focus();
  });
  lines.addEventListener('click', e => {
    const b = e.target.closest('.del'); if (!b) return;
    d.lines.splice(+b.closest('.line').dataset.i, 1);
    if (!d.lines.length) d.lines.push(blankLine());
    renderLines(); renderTotals(); touch();
  });
  $('#addLine').addEventListener('click', () => {
    d.lines.push(blankLine()); renderLines();
    const last = $$('.line', lines).pop(); $('select.pick', last).focus();
  });

  $('#totals').addEventListener('change', e => { if (e.target.id === 'tvaSel') { d.tva = num(e.target.value); renderTotals(); touch(); } });

  const mail = () => mailModal(d);
  const preview = () => previewPdf(d);
  $('#btnMail').addEventListener('click', mail);
  $('#mbMail').addEventListener('click', mail);
  $('#btnPreview').addEventListener('click', preview);
  $('#mbPrev').addEventListener('click', preview);
  $('#btnDownload').addEventListener('click', () => { const pdf = buildPdf(d); if (pdf) downloadBlob(pdf.output('blob'), fileName(d)); });
  $('#btnUbl')?.addEventListener('click', () => downloadUbl(d));
  $('#btnDup').addEventListener('click', () => {
    const n = newDoc(d.type);
    Object.assign(n, { clientId: d.clientId, client: d.client, conditions: d.conditions, notes: d.notes, tva: d.tva, lines: d.lines.map(l => ({ ...l })) });
    current = n; touch(); flushSave(); toast(`${T.label} dupliqué${d.type === 'facture' ? 'e' : ''} : ${n.number}`);
    location.hash = '#/doc/' + n.id;
  });
  $('#btnConvert')?.addEventListener('click', () => {
    if (!confirm(`Créer une facture à partir du devis ${d.number} ?`)) return;
    d.status = 'accepté'; touch();
    const f = newDoc('facture');
    Object.assign(f, { clientId: d.clientId, client: d.client, ref: d.ref || `Devis ${d.number}`, conditions: d.conditions, notes: d.notes, tva: d.tva, lines: d.lines.map(l => ({ ...l })) });
    current = f; touch(); flushSave(); toast(`Facture ${f.number} créée`);
    location.hash = '#/doc/' + f.id;
  });
  $('#btnDel').addEventListener('click', () => {
    if (d._new) { location.hash = `#/${d.type === 'facture' ? 'factures' : 'devis'}`; return; }
    const warn = d.type === 'facture' ? '\n\nAttention : en Belgique la numérotation des factures doit rester continue. Préférez corriger la facture ou établir une note de crédit.' : '';
    if (!confirm(`Supprimer définitivement ${T.le} ${d.number} ?${warn}`)) return;
    state.docs = state.docs.filter(x => x.id !== d.id); save();
    toast('Supprimé'); location.hash = `#/${d.type === 'facture' ? 'factures' : 'devis'}`;
  });
}

function renderClientBox() {
  const c = docClient(current), box = $('#clientBox');
  if (!c) { box.innerHTML = ''; return; }
  box.innerHTML = `<b>${esc(c.name)}</b><br>${[c.address, [c.zip, c.city].filter(Boolean).join(' '), c.phone, c.email, c.vat && 'TVA ' + c.vat].filter(Boolean).map(esc).join('<br>')}
    ${clientById(c.id) ? `<br><a href="#" id="editClient">Modifier la fiche client</a>` : ''}`;
  $('#editClient')?.addEventListener('click', e => { e.preventDefault(); clientModal(clientById(c.id), () => { touch(); viewEditor(); }); });
}

// Liste déroulante : un titre par catégorie (Disjoncteurs, Sectionneurs…), les articles en dessous.
function pickOptions(code) {
  const groups = productsByCategory().map(([cat, items]) => `<optgroup label="${esc(cat)}">${items.map(p =>
    `<option value="${esc(p.code)}" ${String(p.code) === String(code) ? 'selected' : ''}>${esc(p.desc)} – ${esc(eur(p.price))}</option>`).join('')}</optgroup>`).join('');
  const orphan = code && !findProduct(code) ? `<option value="${esc(code)}" selected>${esc(code)} (hors catalogue)</option>` : '';
  return `<option value="" ${code ? '' : 'selected'}>Choisir un article…</option>${orphan}${groups}`;
}
function renderLines() {
  $('#lines').innerHTML = current.lines.map((l, i) => `
    <div class="line" data-i="${i}">
      <label class="c-code"><span>Article du catalogue</span><select class="pick" aria-label="Article du catalogue">${pickOptions(l.code)}</select></label>
      <label class="c-desc"><span>Description</span><input data-l="desc" value="${esc(l.desc)}" autocomplete="off" placeholder="Description (modifiable)"></label>
      <label class="c-qty"><span>Qté</span><input data-l="qty" inputmode="decimal" value="${esc(l.qty)}"></label>
      <label class="c-price"><span>Prix/u HT</span><input data-l="price" inputmode="decimal" value="${esc(l.price)}" placeholder="0,00"></label>
      <div class="c-total"><span>Total HT</span><b>${eur(num(l.qty) * num(l.price))}</b></div>
      <button type="button" class="del" aria-label="Supprimer la ligne">${ICON.x}</button>
    </div>`).join('');
}

function renderTotals() {
  const d = current, t = totals(d);
  const rates = [21, 12, 6, 0];
  if (!rates.includes(num(d.tva))) rates.push(num(d.tva));
  $('#totals').innerHTML = `
    <div class="t-row"><span>Total HT</span><b>${eur(t.ht)}</b></div>
    <div class="t-row"><span>TVA <select id="tvaSel" aria-label="Taux de TVA">${rates.map(r => `<option value="${r}" ${r === num(d.tva) ? 'selected' : ''}>${r} %</option>`).join('')}</select></span><b>${eur(t.tva)}</b></div>
    <div class="t-row t-total"><span>Total TVAC</span><span>${eur(t.ttc)}</span></div>`;
}

/* ======================= PDF ======================= */
function buildPdf(d) {
  if (!window.jspdf || !window.jspdf.jsPDF) { toast('Module PDF non chargé (vérifiez la connexion internet)', true); return null; }
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const st = S(), C = st.company, T = TYPES[d.type], cl = docClient(d) || {}, t = totals(d);
  const W = 210, H = 297, M = 15, A = [29, 78, 216], G = [100, 116, 139], INK = [15, 23, 42];

  // En-tête entreprise
  let y = 18;
  if (st.logo) {
    try {
      const p = pdf.getImageProperties(st.logo);
      let h = 22, w = h * p.width / p.height;
      if (w > 60) { w = 60; h = w * p.height / p.width; }
      pdf.addImage(st.logo, M, 12, w, h);
      y = 12 + h + 7;
    } catch (e) { console.warn(e); }
  }
  pdf.setFont('helvetica', 'bold').setFontSize(16).setTextColor(...INK).text(C.name || '', M, y);
  y += 6;
  pdf.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(60);
  [C.address, C.city,
    C.phone && 'Tél. : ' + C.phone + (C.phone2 ? '  –  ' + C.phone2 : ''),
    C.email, C.vat && 'N° TVA : ' + C.vat,
    C.iban && 'IBAN : ' + C.iban + (C.bic ? '   BIC : ' + C.bic : ''),
  ].filter(Boolean).forEach(s => { pdf.text(s, M, y); y += 4.6; });

  // Titre + infos document
  pdf.setFont('helvetica', 'bold').setFontSize(26).setTextColor(...A).text(T.label.toUpperCase(), W - M, 24, { align: 'right' });
  const meta = [[`N° de ${T.label.toLowerCase()}`, d.number], ['Date', fmtDate(d.date)],
    [d.type === 'facture' ? 'Échéance' : 'Valable jusqu\'au', fmtDate(d.dueDate)]];
  if (d.ref) meta.push(['Réf. client', d.ref]);
  if (d.conditions) meta.push(['Conditions', d.conditions]);
  let my = 33;
  pdf.setFontSize(9.5);
  meta.forEach(([k, v]) => {
    pdf.setFont('helvetica', 'normal').setTextColor(...G).text(k, W - M - 62, my);
    pdf.setFont('helvetica', 'bold').setTextColor(...INK).text(String(v || '—'), W - M, my, { align: 'right' });
    my += 5.5;
  });

  // Bloc client
  const cy = Math.max(y, my) + 5, bw = 88, bx = W - M - bw;
  const cLines = [cl.address, [cl.zip, cl.city].filter(Boolean).join(' '), cl.phone, cl.email, cl.vat && 'N° TVA : ' + cl.vat].filter(Boolean);
  const bh = 15 + cLines.length * 4.8;
  pdf.setFillColor(241, 245, 249).roundedRect(bx, cy, bw, bh, 2, 2, 'F');
  pdf.setFont('helvetica', 'bold').setFontSize(8).setTextColor(...G).text(T.to.toUpperCase(), bx + 5, cy + 6);
  pdf.setFontSize(11).setTextColor(...INK).text(cl.name || '—', bx + 5, cy + 11.5);
  pdf.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(50);
  cLines.forEach((s, i) => pdf.text(String(s), bx + 5, cy + 16.5 + i * 4.8));

  // Tableau des articles
  const body = usedLines(d).map(l => [l.code, l.desc, fmtQty(l.qty), eurPdf(num(l.price)), eurPdf(num(l.qty) * num(l.price))]);
  pdf.autoTable({
    startY: cy + bh + 8,
    head: [['Code', 'Description', 'Qté', 'Prix/u HT', 'Total HT']],
    body: body.length ? body : [['', '—', '', '', '']],
    theme: 'striped',
    margin: { left: M, right: M, bottom: 25 },
    styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 2.6, textColor: INK },
    headStyles: { fillColor: A, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 0: { cellWidth: 22 }, 2: { cellWidth: 16, halign: 'right' }, 3: { cellWidth: 30, halign: 'right' }, 4: { cellWidth: 32, halign: 'right' } },
    didParseCell: h => { if (h.section === 'head' && h.column.index >= 2) h.cell.styles.halign = 'right'; },
  });

  // Totaux
  let ty = pdf.lastAutoTable.finalY + 8;
  if (ty > H - 75) { pdf.addPage(); ty = 20; }
  const tx = W - M - 80;
  const trow = (label, val, yy) => {
    pdf.text(label, tx + 4, yy); pdf.text(val, W - M - 4, yy, { align: 'right' });
  };
  pdf.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...INK);
  trow('Total HT', eurPdf(t.ht), ty + 4);
  trow(`TVA ${String(num(d.tva)).replace('.', ',')} %`, eurPdf(t.tva), ty + 10);
  pdf.setFillColor(...A).roundedRect(tx, ty + 14, 80, 10, 2, 2, 'F');
  pdf.setFont('helvetica', 'bold').setFontSize(11.5).setTextColor(255);
  trow('Total TVAC', eurPdf(t.ttc), ty + 20.6);

  // Bas de page : paiement, remarques, remerciements
  let ly = ty + 4;
  const lw = W - 2 * M - 90;
  pdf.setTextColor(...INK).setFontSize(9.5);
  const para = (txt, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    const parts = pdf.splitTextToSize(txt, lw);
    pdf.text(parts, M, ly); ly += parts.length * 4.4 + 2;
  };
  if (d.type === 'facture') {
    para('Conditions de paiement', true);
    para(`Paiement à effectuer avant le ${fmtDate(d.dueDate)}${C.iban ? ` sur le compte ${C.iban}` : ''}, avec en communication : ${d.number}.`);
  } else {
    para(`Devis valable jusqu'au ${fmtDate(d.dueDate)}.`, true);
  }
  if (d.notes) { ly += 1; para(d.notes); }
  ly = Math.max(ly, ty + 30) + 4;
  if (d.type === 'devis') {
    pdf.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...G).text('Bon pour accord (date et signature) :', M, ly);
    pdf.setDrawColor(203, 213, 225).roundedRect(M, ly + 2, 80, 24, 2, 2, 'S');
    ly += 32;
  }
  if (st.thanks) pdf.setFont('helvetica', 'bolditalic').setFontSize(11).setTextColor(...A).text(st.thanks, W / 2, Math.min(ly + 4, H - 30), { align: 'center' });

  // Pied de page sur chaque page
  const n = pdf.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(226, 232, 240).line(M, H - 18, W - M, H - 18);
    pdf.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...G);
    pdf.text(`Pour toute question concernant ${T.le}, contactez ${[C.name, C.phone, C.email].filter(Boolean).join(' – ')}`, W / 2, H - 12.5, { align: 'center' });
    if (n > 1) pdf.text(`Page ${i}/${n}`, W - M, H - 8, { align: 'right' });
  }
  pdf.setProperties({ title: `${T.label} ${d.number}`, author: C.name || '' });
  return pdf;
}

function previewPdf(d) {
  const pdf = buildPdf(d); if (!pdf) return;
  const blob = pdf.output('blob');
  const url = URL.createObjectURL(blob);
  const w = window.open(url, '_blank');
  if (!w) downloadBlob(blob, fileName(d));
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ======================= PEPPOL (UBL BIS Billing 3.0) ======================= */
// N° d'entreprise belge (10 chiffres) à partir d'un n° TVA « BE 0123.456.789 »
function beEnterprise(v) {
  const s = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^BE/, '');
  if (!/^\d{9,10}$/.test(s)) return null;
  const n = s.padStart(10, '0');
  return 97 - (+n.slice(0, 8) % 97) === +n.slice(8) ? n : null; // clé de contrôle modulo 97
}
// Vérifie la facture et renvoie la liste des problèmes bloquants
function peppolProblems(d) {
  const C = S().company, cl = docClient(d), p = [];
  if (d.type !== 'facture') p.push('Seules les factures peuvent être envoyées par Peppol.');
  if (!beEnterprise(C.vat)) p.push('Votre n° de TVA (BE0…) manque ou est incomplet : Réglages → Entreprise.');
  if (!cl) p.push('Aucun client choisi.');
  else if (!beEnterprise(cl.vat)) p.push(`Le client « ${cl.name} » n’a pas de n° de TVA belge valable (fiche client). Peppol ne sert qu’entre entreprises.`);
  if (!usedLines(d).length) p.push('La facture ne contient aucun article.');
  if (!d.date) p.push('La date de la facture manque.');
  return p;
}
function buildUbl(d, pdfBase64) {
  const C = S().company, cl = docClient(d), t = totals(d), rate = num(d.tva);
  const x = s => esc(String(s ?? '').trim());
  const a = n => round2(n).toFixed(2);
  const qn = n => String(+num(n).toFixed(4));
  const sellerNo = beEnterprise(C.vat), buyerNo = beEnterprise(cl.vat);
  // Catégorie TVA : taux normal (S) ; 0 % entre entreprises = autoliquidation (AE)
  const cat = rate > 0 ? 'S' : 'AE';
  const exempt = cat === 'AE' ? '<cbc:TaxExemptionReasonCode>VATEX-EU-AE</cbc:TaxExemptionReasonCode><cbc:TaxExemptionReason>Autoliquidation – TVA due par le cocontractant</cbc:TaxExemptionReason>' : '';
  const taxCat = tag => `<cac:${tag}><cbc:ID>${cat}</cbc:ID><cbc:Percent>${a(rate)}</cbc:Percent>${tag === 'TaxCategory' ? exempt : ''}<cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:${tag}>`;
  const sellerZip = (String(C.city).match(/^\s*(\d{4,5})\s+(.*)$/) || []);
  const address = (street, zip, city) => `<cac:PostalAddress>${street ? `<cbc:StreetName>${x(street)}</cbc:StreetName>` : ''}${city ? `<cbc:CityName>${x(city)}</cbc:CityName>` : ''}${zip ? `<cbc:PostalZone>${x(zip)}</cbc:PostalZone>` : ''}<cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>`;
  const party = (no, name, addr, contact) => `<cac:Party>
      <cbc:EndpointID schemeID="0208">${no}</cbc:EndpointID>
      <cac:PartyName><cbc:Name>${x(name)}</cbc:Name></cac:PartyName>
      ${addr}
      <cac:PartyTaxScheme><cbc:CompanyID>BE${no}</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
      <cac:PartyLegalEntity><cbc:RegistrationName>${x(name)}</cbc:RegistrationName><cbc:CompanyID schemeID="0208">${no}</cbc:CompanyID></cac:PartyLegalEntity>
      ${contact}
    </cac:Party>`;
  const contact = (phone, email) => (phone || email) ? `<cac:Contact>${phone ? `<cbc:Telephone>${x(phone)}</cbc:Telephone>` : ''}${email ? `<cbc:ElectronicMail>${x(email)}</cbc:ElectronicMail>` : ''}</cac:Contact>` : '';
  const iban = String(C.iban || '').replace(/\s/g, '').toUpperCase(), bic = String(C.bic || '').replace(/\s/g, '').toUpperCase();
  const lines = usedLines(d).map((l, i) => {
    let q = num(l.qty), pr = num(l.price);
    if (pr < 0) { pr = -pr; q = -q; } // prix négatif interdit : on inverse la quantité (remise)
    const name = String(l.desc || l.code || 'Article').trim().split('\n')[0].slice(0, 200);
    return `<cac:InvoiceLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">${qn(q)}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">${a(num(l.qty) * num(l.price))}</cbc:LineExtensionAmount>
    <cac:Item>
      ${String(l.desc || '').trim() && String(l.desc).trim() !== name ? `<cbc:Description>${x(l.desc)}</cbc:Description>` : ''}
      <cbc:Name>${x(name)}</cbc:Name>
      ${String(l.code || '').trim() ? `<cac:SellersItemIdentification><cbc:ID>${x(l.code)}</cbc:ID></cac:SellersItemIdentification>` : ''}
      ${taxCat('ClassifiedTaxCategory')}
    </cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">${String(+pr.toFixed(4))}</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>`;
  }).join('\n  ');
  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>${x(d.number)}</cbc:ID>
  <cbc:IssueDate>${x(d.date)}</cbc:IssueDate>
  ${d.dueDate ? `<cbc:DueDate>${x(d.dueDate)}</cbc:DueDate>` : ''}
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  ${String(d.notes || '').trim() ? `<cbc:Note>${x(d.notes)}</cbc:Note>` : ''}
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>${x(d.ref || d.number)}</cbc:BuyerReference>
  ${pdfBase64 ? `<cac:AdditionalDocumentReference>
    <cbc:ID>${x(d.number)}</cbc:ID>
    <cbc:DocumentDescription>Facture PDF</cbc:DocumentDescription>
    <cac:Attachment><cbc:EmbeddedDocumentBinaryObject mimeCode="application/pdf" filename="${x(fileName(d))}">${pdfBase64}</cbc:EmbeddedDocumentBinaryObject></cac:Attachment>
  </cac:AdditionalDocumentReference>` : ''}
  <cac:AccountingSupplierParty>
    ${party(sellerNo, C.name, address(C.address, sellerZip[1], sellerZip[2] || C.city), contact(C.phone, C.email))}
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    ${party(buyerNo, cl.name, address(cl.address, cl.zip, cl.city), contact(cl.phone, cl.email))}
  </cac:AccountingCustomerParty>
  ${iban ? `<cac:PaymentMeans>
    <cbc:PaymentMeansCode>30</cbc:PaymentMeansCode>
    <cbc:PaymentID>${x(d.number)}</cbc:PaymentID>
    <cac:PayeeFinancialAccount><cbc:ID>${x(iban)}</cbc:ID><cbc:Name>${x(C.name)}</cbc:Name>${bic ? `<cac:FinancialInstitutionBranch><cbc:ID>${x(bic)}</cbc:ID></cac:FinancialInstitutionBranch>` : ''}</cac:PayeeFinancialAccount>
  </cac:PaymentMeans>` : ''}
  ${String(d.conditions || '').trim() ? `<cac:PaymentTerms><cbc:Note>${x(d.conditions)}</cbc:Note></cac:PaymentTerms>` : ''}
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">${a(t.tva)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">${a(t.ht)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">${a(t.tva)}</cbc:TaxAmount>
      ${taxCat('TaxCategory')}
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">${a(t.ht)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">${a(t.ht)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">${a(t.ttc)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">${a(t.ttc)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  ${lines}
</Invoice>
`;
}
function downloadUbl(d) {
  const p = peppolProblems(d);
  if (p.length) {
    modal(`<h2>Facture Peppol</h2><p>Impossible de créer le fichier Peppol :</p><ul>${p.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="modal-actions"><button class="btn primary" data-close type="button">OK</button></div>`);
    return;
  }
  const pdf = buildPdf(d);
  const b64 = pdf ? pdf.output('datauristring').split(',')[1] : '';
  const xml = buildUbl(d, b64);
  downloadBlob(new Blob([xml], { type: 'application/xml' }), fileName(d).replace(/\.pdf$/i, '.xml'));
  toast('Fichier Peppol créé : chargez-le dans votre service Peppol');
}

/* ======================= ENVOI PAR MAIL ======================= */
function mailModal(d) {
  const T = TYPES[d.type], c = docClient(d);
  if (!c) { toast('Choisissez d’abord un client', true); return; }
  const pdf = buildPdf(d); if (!pdf) return;
  const file = new File([pdf.output('blob')], fileName(d), { type: 'application/pdf' });
  let canShare = false;
  try { canShare = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { /* non supporté */ }
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const mobile = isIOS || /Android/i.test(ua);
  const inApp = /FBAN|FBAV|Instagram|Messenger|Snapchat|; wv\)/i.test(ua); // navigateur intégré à une appli

  // Téléphone : partage (PDF joint) en premier, puis l'appli mail ; jamais Gmail web.
  // Ordinateur : messagerie par défaut + Gmail (navigateur).
  modal(`
    <h2>Envoyer ${T.le} ${esc(d.number)}</h2>
    <label>Destinataire <input id="mTo" type="email" value="${esc(c.email)}" placeholder="adresse@exemple.be"></label>
    <label>Objet <input id="mSubj" value="${esc(fillTemplate(S().mailSubject, d))}"></label>
    <label>Message <textarea id="mBody" rows="7">${esc(fillTemplate(S().mailBody, d))}</textarea></label>
    <div class="mail-opts">
      ${canShare ? `
        <button class="btn primary" id="mShare" type="button">${ICON.share}<span>Envoyer avec le PDF joint (Gmail, Outlook…)</span></button>
        <p class="hint">Choisissez l'appli <b>Gmail</b> dans le menu qui s'ouvre : le PDF est déjà joint. L'adresse du client est copiée : appuyez longuement dans « À » puis « Coller ».</p>`
      : mobile ? `<p class="hint"><b>Pour joindre le PDF automatiquement</b>, ouvrez ce site dans ${isIOS ? 'Safari' : 'Chrome'}${inApp ? ' (pas dans le navigateur de Messenger, Facebook ou Instagram)' : ''}.</p>` : ''}
      ${mobile ? `
        <p class="hint" style="margin-top:6px"><b>Autre méthode</b> (le PDF est à joindre soi-même) :</p>
        <button class="btn" id="mSavePdf" type="button">${ICON.download}<span>1. Enregistrer le PDF${isIOS ? ' (« Enregistrer dans Fichiers »)' : ''}</span></button>
        <button class="btn" id="mOpenMail" type="button">${ICON.mail}<span>2. Ouvrir ${isIOS ? 'l’appli Gmail' : 'l’appli mail'} (destinataire et message remplis)</span></button>
        <p class="hint">3. Dans le mail, touchez le trombone 📎 et choisissez le PDF ${isIOS ? 'dans Fichiers' : 'dans Téléchargements'}.</p>`
      : `
        <button class="btn ${canShare ? '' : 'primary'}" id="mMailto" type="button">${ICON.mail}<span>Télécharger le PDF + ouvrir ma messagerie</span></button>
        <button class="btn" id="mGmail" type="button">${ICON.mail}<span>Télécharger le PDF + ouvrir Gmail (navigateur)</span></button>
        <p class="hint">Sur ordinateur, un site ne peut pas joindre un fichier à un mail : le PDF est téléchargé, glissez-le ensuite dans le message.</p>`}
    </div>
    <div class="modal-actions"><button class="btn ghost" data-close type="button">Fermer</button></div>`);

  const vals = () => ({ to: $('#mTo').value.trim(), subj: $('#mSubj').value, body: $('#mBody').value });
  const markSent = () => {
    if (d.status === 'brouillon') { d.status = T.sent; touch(); const s = $('[data-f="status"]'); if (s) s.value = d.status; }
  };
  $('#mShare')?.addEventListener('click', async () => {
    const { to, subj, body } = vals();
    if (to && navigator.clipboard) navigator.clipboard.writeText(to).catch(() => {});
    try {
      // Gmail sur iPhone supprime les retours à la ligne classiques (\n) : le séparateur de ligne
      // Unicode U+2028 est, lui, conservé (testé sur iPhone le 08/12/2026).
      await navigator.share({ files: [file], title: subj, text: isIOS ? body.replace(/\r?\n/g, String.fromCharCode(0x2028)) : body });
      markSent(); dlg.close(); toast('PDF partagé');
    } catch (e) {
      if (e.name !== 'AbortError') toast('Partage impossible : utilisez une autre option', true);
    }
  });
  const mailtoUrl = ({ to, subj, body }) => `mailto:${encodeURI(to)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  // Téléphone : enregistrer le PDF et ouvrir le mail sont deux boutons séparés
  // (sur iPhone, un téléchargement affiche le PDF et bloque l'ouverture de l'appli mail).
  $('#mSavePdf')?.addEventListener('click', async () => {
    if (isIOS && canShare) {
      try { await navigator.share({ files: [file] }); } catch (e) { /* annulé */ }
    } else { downloadBlob(file, file.name); toast('PDF enregistré dans Téléchargements'); }
  });
  $('#mOpenMail')?.addEventListener('click', () => {
    const v = vals();
    location.href = isIOS
      ? `googlegmail:///co?to=${encodeURIComponent(v.to)}&subject=${encodeURIComponent(v.subj)}&body=${encodeURIComponent(v.body)}`
      : mailtoUrl(v);
    markSent();
  });
  $('#mMailto')?.addEventListener('click', () => {
    downloadBlob(file, file.name);
    const url = mailtoUrl(vals());
    setTimeout(() => { location.href = url; }, 300);
    markSent(); dlg.close(); toast('PDF téléchargé – joignez-le au mail');
  });
  $('#mGmail')?.addEventListener('click', () => {
    const { to, subj, body } = vals();
    downloadBlob(file, file.name);
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`, '_blank');
    markSent(); dlg.close(); toast('PDF téléchargé – joignez-le au mail');
  });
}

/* ======================= CLIENTS ======================= */
function clientModal(c, onSaved) {
  const isNew = !c;
  c = c || { id: uid(), name: '', address: '', zip: '', city: '', phone: '', email: '', vat: '' };
  const f = (k, l, type = 'text', cls = '') => `<label class="${cls}">${l}<input data-c="${k}" type="${type}" value="${esc(c[k])}"></label>`;
  modal(`
    <h2>${isNew ? 'Nouveau client' : 'Modifier le client'}</h2>
    <div class="form-grid">
      ${f('name', 'Nom *', 'text', 'full')}
      ${f('address', 'Adresse', 'text', 'full')}
      ${f('zip', 'Code postal')}${f('city', 'Ville')}
      ${f('phone', 'Téléphone', 'tel')}${f('email', 'E-mail', 'email')}
      ${f('vat', 'N° TVA (si entreprise)', 'text', 'full')}
    </div>
    <div class="modal-actions">
      ${isNew ? '' : `<button class="btn ghost danger left" id="cDel" type="button">${ICON.trash}<span>Supprimer</span></button>`}
      <button class="btn ghost" data-close type="button">Annuler</button>
      <button class="btn primary" id="cSave" type="button">Enregistrer</button>
    </div>`);
  $('[data-c="name"]', dlg).focus();
  $('#cSave').addEventListener('click', () => {
    const data = {};
    $$('[data-c]', dlg).forEach(i => data[i.dataset.c] = i.value.trim());
    if (!data.name) { toast('Le nom est obligatoire', true); return; }
    Object.assign(c, data);
    if (isNew) state.clients.push(c);
    save(); dlg.close(); toast('Client enregistré');
    onSaved && onSaved(c);
  });
  $('#cDel')?.addEventListener('click', () => {
    const n = state.docs.filter(d => d.clientId === c.id).length;
    if (!confirm(`Supprimer le client « ${c.name} » ?${n ? `\n${n} document(s) le concernent : ils garderont une copie de ses coordonnées.` : ''}`)) return;
    state.docs.forEach(d => { if (d.clientId === c.id) d.client = { ...c }; });
    state.clients = state.clients.filter(x => x.id !== c.id);
    save(); dlg.close(); toast('Client supprimé');
    onSaved && onSaved(null);
  });
}

function viewClients() {
  V.innerHTML = `
    <div class="page-head"><h1 class="grow">Clients</h1>
      <button class="btn primary" id="add" type="button" aria-label="Nouveau client">${ICON.plus}<span>Nouveau client</span></button></div>
    <input class="search" id="q" type="search" placeholder="Rechercher un client…">
    <div class="list" id="list"></div>`;
  const render = () => {
    const q = $('#q').value.trim().toLowerCase();
    const rows = sortedClients().filter(c => !q || Object.values(c).join(' ').toLowerCase().includes(q));
    $('#list').innerHTML = rows.length ? rows.map(c => {
      const n = state.docs.filter(d => d.clientId === c.id).length;
      return `<button class="item" data-id="${c.id}" type="button">
        <div class="item-main"><b>${esc(c.name)}</b><span>${esc([c.address, [c.zip, c.city].filter(Boolean).join(' ')].filter(Boolean).join(', ') || '—')}</span></div>
        <div class="item-side"><small>${esc(c.phone)}</small><small>${esc(c.email)}</small><small>${n} document${n > 1 ? 's' : ''}</small></div>
      </button>`;
    }).join('') : '<div class="empty">Aucun client.</div>';
  };
  $('#q').addEventListener('input', render);
  $('#list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) clientModal(clientById(b.dataset.id), render); });
  $('#add').addEventListener('click', () => clientModal(null, render));
  render();
}

/* ======================= PRODUITS ======================= */
function nextProductCode() {
  const nums = state.products.map(p => parseInt(p.code, 10)).filter(n => !isNaN(n));
  return String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, '0');
}
function productModal(p, onSaved) {
  const isNew = !p;
  p = p || { code: nextProductCode(), category: '', desc: '', price: '' };
  const oldCode = p.code;
  const cats = productsByCategory().map(([c]) => c);
  modal(`
    <h2>${isNew ? 'Nouveau produit' : 'Modifier le produit'}</h2>
    <div class="form-grid">
      <label class="full">Catégorie (titre dans la liste)<input id="pCat" list="dlCat" value="${esc(p.category)}" placeholder="ex. Disjoncteurs, Sectionneurs…" autocomplete="off"></label>
      <label class="full">Description / type *<input id="pDesc" value="${esc(p.desc)}" placeholder="ex. Disjoncteur 16A"></label>
      <label>Code *<input id="pCode" value="${esc(p.code)}"></label>
      <label>Prix HT (€)<input id="pPrice" inputmode="decimal" value="${esc(p.price)}"></label>
    </div>
    <datalist id="dlCat">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <div class="modal-actions">
      ${isNew ? '' : `<button class="btn ghost danger left" id="pDel" type="button">${ICON.trash}<span>Supprimer</span></button>`}
      <button class="btn ghost" data-close type="button">Annuler</button>
      <button class="btn primary" id="pSave" type="button">Enregistrer</button>
    </div>`);
  $('#pDesc').focus();
  $('#pSave').addEventListener('click', () => {
    const code = $('#pCode').value.trim(), desc = $('#pDesc').value.trim(), price = round2(num($('#pPrice').value));
    if (!code || !desc) { toast('Code et description obligatoires', true); return; }
    const dup = findProduct(code);
    if (dup && (isNew || code.toLowerCase() !== String(oldCode).toLowerCase())) { toast('Ce code existe déjà', true); return; }
    Object.assign(p, { code, desc, price, category: $('#pCat').value.trim() || guessCategory(desc) });
    if (isNew) state.products.push(p);
    save(); dlg.close(); toast('Produit enregistré'); onSaved && onSaved();
  });
  $('#pDel')?.addEventListener('click', () => {
    if (!confirm(`Supprimer « ${p.desc} » du catalogue ?\n(Les factures existantes ne sont pas modifiées.)`)) return;
    state.products = state.products.filter(x => x !== p);
    save(); dlg.close(); toast('Produit supprimé'); onSaved && onSaved();
  });
}
function viewProducts() {
  V.innerHTML = `
    <div class="page-head"><h1 class="grow">Produits</h1>
      <button class="btn primary" id="add" type="button" aria-label="Nouveau produit">${ICON.plus}<span>Nouveau produit</span></button></div>
    <input class="search" id="q" type="search" placeholder="Rechercher (code, description)…">
    <div class="list" id="list"></div>`;
  const render = () => {
    const q = $('#q').value.trim().toLowerCase();
    const groups = productsByCategory(state.products.filter(p => !q || `${p.code} ${p.desc} ${categoryOf(p)}`.toLowerCase().includes(q)));
    $('#list').innerHTML = groups.length ? groups.map(([cat, items]) => `
      <h2 class="cat-title">${esc(cat)} <span class="muted">(${items.length})</span></h2>
      ${items.map(p => `
      <button class="item" data-code="${esc(p.code)}" type="button">
        <div class="item-main"><b>${esc(p.desc)}</b><span>Code ${esc(p.code)}</span></div>
        <div class="item-side"><b>${eur(p.price)}</b><small>HT</small></div>
      </button>`).join('')}`).join('') : '<div class="empty">Aucun produit.</div>';
  };
  $('#q').addEventListener('input', render);
  $('#list').addEventListener('click', e => { const b = e.target.closest('[data-code]'); if (b) productModal(findProduct(b.dataset.code), render); });
  $('#add').addEventListener('click', () => productModal(null, render));
  render();
}

/* ======================= RÉGLAGES ======================= */
function viewSettings() {
  const st = S(), C = st.company;
  const f = (path, label, val, type = 'text', cls = '') => `<label class="${cls}">${label}<input data-s="${path}" type="${type}" value="${esc(val)}"></label>`;
  V.innerHTML = `
    <div class="page-head"><h1 class="grow">Réglages</h1></div>
    <section class="card"><h2>Mon entreprise</h2>
      <div class="form-grid">
        ${f('company.name', 'Nom', C.name, 'text', 'full')}
        ${f('company.address', 'Adresse', C.address)}${f('company.city', 'Code postal + ville', C.city)}
        ${f('company.phone', 'Téléphone', C.phone, 'tel')}${f('company.phone2', 'Téléphone 2', C.phone2, 'tel')}
        ${f('company.email', 'E-mail', C.email, 'email')}${f('company.vat', 'N° TVA / entreprise', C.vat)}
        ${f('company.iban', 'IBAN', C.iban)}${f('company.bic', 'BIC', C.bic)}
        <label class="full">Logo (facultatif)
          <div class="row">${st.logo ? `<img class="logo-prev" src="${st.logo}" alt="Logo">` : ''}
            <input id="logo" type="file" accept="image/*">
            ${st.logo ? '<button class="btn ghost danger" id="logoDel" type="button">Retirer</button>' : ''}</div>
        </label>
      </div>
    </section>
    <section class="card"><h2>Documents</h2>
      <div class="form-grid">
        ${f('tva', 'TVA par défaut (%)', st.tva, 'number')}
        ${f('paymentDays', 'Délai de paiement (jours)', st.paymentDays, 'number')}
        ${f('quoteDays', 'Validité des devis (jours)', st.quoteDays, 'number')}
        ${f('thanks', 'Message de remerciement', st.thanks)}
        ${f('next.facture', `Prochain n° de facture (→ ${nextNumber('facture')})`, st.next.facture, 'number')}
        ${f('next.devis', `Prochain n° de devis (→ ${nextNumber('devis')})`, st.next.devis, 'number')}
      </div>
    </section>
    <section class="card"><h2>Modèle d'e-mail</h2>
      <div class="form-grid">
        ${f('mailSubject', 'Objet', st.mailSubject, 'text', 'full')}
        <label class="full">Message<textarea data-s="mailBody" rows="7">${esc(st.mailBody)}</textarea></label>
      </div>
      <p class="hint">Variables : {Type} {type} {le_type} {numero} {client} {total} {echeance} {entreprise}</p>
    </section>
    <section class="card"><h2>Compte</h2>
      ${user ? `<p style="margin:0 0 12px">Connecté : <b>${esc(user.email)}</b><br><span class="hint">Les données sont enregistrées en ligne et identiques sur le PC et le téléphone.</span></p>
        <button class="btn" id="logout" type="button">Se déconnecter</button>`
      : `<p class="hint" style="margin:0">Mode local : les données restent dans ce navigateur, sur cet appareil. Renseignez <b>config.js</b> pour activer la connexion et le partage PC / téléphone.</p>`}
    </section>
    <section class="card"><h2>Données</h2>
      <p class="hint" style="margin:0 0 12px">Conseil : exportez régulièrement une copie (Excel ou sauvegarde complète) et gardez-la en lieu sûr.</p>
      <div class="settings-actions">
        <label class="btn">${ICON.file}<span>Importer le fichier Excel</span><input id="impXlsx" type="file" accept=".xlsx,.xls" hidden></label>
        <button class="btn" id="expXlsx" type="button">${ICON.download}<span>Exporter en Excel</span></button>
        <button class="btn" id="exp" type="button">${ICON.download}<span>Sauvegarde complète (.json)</span></button>
        <label class="btn">${ICON.copy}<span>Restaurer une sauvegarde</span><input id="impJson" type="file" accept=".json,application/json" hidden></label>
        <button class="btn ghost danger" id="reset" type="button">${ICON.trash}<span>Tout effacer</span></button>
      </div>
      <p class="hint">Import Excel : reprend les onglets « Base de données » (code, description, prix) et « Liste des clients » ; les éléments existants sont mis à jour.</p>
    </section>`;

  $$('[data-s]', V).forEach(el => el.addEventListener('input', () => {
    const keys = el.dataset.s.split('.');
    let o = st; while (keys.length > 1) o = o[keys.shift()];
    o[keys[0]] = el.type === 'number' ? num(el.value) : el.value;
    if (el.dataset.s === 'company.name') $('.brand span').textContent = el.value || 'ELECHAM';
    saveSoon();
  }));

  $('#logo').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 600 / img.width, 300 / img.height);
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      st.logo = cv.toDataURL('image/png'); save(); URL.revokeObjectURL(img.src); viewSettings(); toast('Logo enregistré');
    };
    img.onerror = () => toast('Image illisible', true);
    img.src = URL.createObjectURL(file);
  });
  $('#logoDel')?.addEventListener('click', () => { st.logo = null; save(); viewSettings(); });

  $('#impXlsx').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (!window.XLSX) { toast('Module Excel non chargé (connexion internet ?)', true); return; }
    try {
      const r = importWorkbook(window.XLSX.read(await file.arrayBuffer()));
      save(); toast(`Import : ${r.p} produit(s), ${r.c} client(s)`);
    } catch (err) { console.error(err); toast('Fichier Excel illisible', true); }
  });
  $('#exp').addEventListener('click', () => {
    flushSave();
    downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), `elecham-sauvegarde-${today()}.json`);
  });
  $('#impJson').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.settings || !Array.isArray(data.docs)) throw new Error('format');
      if (!confirm('Remplacer TOUTES les données actuelles par cette sauvegarde ?')) return;
      state = normalize(data); save(); renderNav(); setSync(user ? 'saving' : 'local');
      toast('Sauvegarde restaurée'); viewSettings();
    } catch (err) { toast('Fichier de sauvegarde invalide', true); }
  });
  $('#expXlsx').addEventListener('click', exportExcel);
  $('#reset').addEventListener('click', () => {
    if (!confirm(`Effacer toutes les factures, devis, clients et produits${user ? ' (sur tous les appareils)' : ' de cet appareil'} ?`)) return;
    if (!confirm('Dernière confirmation : cette action est irréversible (sauf si vous avez une sauvegarde).')) return;
    state = DEFAULT_STATE(); save(); renderNav(); setSync(user ? 'saving' : 'local'); toast('Données réinitialisées'); viewSettings();
  });
  $('#logout')?.addEventListener('click', logout);
}

function exportExcel() {
  const X = window.XLSX;
  if (!X) { toast('Module Excel non chargé (connexion internet ?)', true); return; }
  const docs = type => state.docs.filter(d => d.type === type).sort((a, b) => a.number.localeCompare(b.number)).map(d => {
    const t = totals(d), c = docClient(d) || {};
    return { 'N°': d.number, Date: fmtDate(d.date), [type === 'facture' ? 'Échéance' : 'Valable jusqu’au']: fmtDate(d.dueDate),
      Client: c.name || '', 'Total HT': t.ht, 'TVA %': num(d.tva), TVA: t.tva, 'Total TVAC': t.ttc, Statut: d.status };
  });
  const wb = X.utils.book_new();
  // Mêmes noms d'onglets et colonnes que le fichier d'origine : l'export peut être ré-importé.
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(docs('facture')), 'Factures');
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(docs('devis')), 'Devis');
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(state.products.map(p => ({ Code: p.code, Description: p.desc, 'Prix HT': num(p.price), 'Catégorie': categoryOf(p) }))), 'Base de données');
  X.utils.book_append_sheet(wb, X.utils.json_to_sheet(state.clients.map(c => ({ Nom: c.name, Adresse: c.address, 'Code postal': c.zip, Ville: c.city, 'Numéro de téléphone': c.phone, Mail: c.email, 'N° TVA': c.vat }))), 'Liste des clients');
  X.writeFile(wb, `elecham-export-${today()}.xlsx`);
}

/* ======================= CONNEXION ======================= */
function authScreen(title, inner) {
  started = false; document.body.classList.add('auth'); setMobileBar(null);
  V.innerHTML = `<div class="auth-box card">
    <div class="auth-logo">${ICON.bolt}<b>${esc(S().company.name || 'ELECHAM')}</b></div>
    <h1>${title}</h1>${inner}</div>`;
}
function viewLogin(msg = '', ok = false) {
  authScreen('Connexion', `
    <form id="fAuth" class="auth-form">
      <label>E-mail<input id="aEmail" type="email" autocomplete="email" required></label>
      <label>Mot de passe<input id="aPass" type="password" autocomplete="current-password" required></label>
      <p class="auth-msg ${ok ? 'ok' : ''}" id="aMsg">${esc(msg)}</p>
      <button class="btn primary" type="submit">Se connecter</button>
      <button class="btn ghost" type="button" id="aForgot">Mot de passe oublié ?</button>
    </form>`);
  const m = $('#aMsg');
  $('#fAuth').addEventListener('submit', async e => {
    e.preventDefault(); m.className = 'auth-msg'; m.textContent = 'Connexion…';
    const { data, error } = await sb.auth.signInWithPassword({ email: $('#aEmail').value.trim(), password: $('#aPass').value });
    if (error) { m.textContent = /invalid/i.test(error.message) ? 'E-mail ou mot de passe incorrect.' : /fetch|network/i.test(error.message) ? 'Serveur injoignable : vérifiez la connexion internet.' : 'Connexion impossible : ' + error.message; return; }
    enter(data.user);
  });
  $('#aForgot').addEventListener('click', async () => {
    const email = $('#aEmail').value.trim();
    if (!email) { m.className = 'auth-msg'; m.textContent = 'Indiquez d’abord votre e-mail.'; return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    m.className = 'auth-msg' + (error ? '' : ' ok');
    m.textContent = error ? 'Envoi impossible : ' + error.message : 'Si ce compte existe, un e-mail vient d’être envoyé pour choisir un nouveau mot de passe.';
  });
}
function viewSetPassword() {
  authScreen('Choisissez votre mot de passe', `
    <form id="fAuth" class="auth-form">
      <p class="hint" style="margin:0">Compte : <b>${esc(user.email)}</b></p>
      <label>Nouveau mot de passe (8 caractères min.)<input id="aPass" type="password" autocomplete="new-password" minlength="8" required></label>
      <label>Confirmer<input id="aPass2" type="password" autocomplete="new-password" minlength="8" required></label>
      <p class="auth-msg" id="aMsg"></p>
      <button class="btn primary" type="submit">Enregistrer et continuer</button>
    </form>`);
  $('#fAuth').addEventListener('submit', async e => {
    e.preventDefault();
    const m = $('#aMsg'), p = $('#aPass').value;
    if (p !== $('#aPass2').value) { m.textContent = 'Les deux mots de passe sont différents.'; return; }
    m.textContent = 'Enregistrement…';
    const { error } = await sb.auth.updateUser({ password: p });
    if (error) { m.textContent = 'Erreur : ' + error.message; return; }
    toast('Mot de passe enregistré'); enter(user);
  });
}
async function enter(u) {
  user = u;
  document.body.classList.remove('auth');
  V.innerHTML = '<div class="empty">Synchronisation…</div>';
  const c = readCache();
  if (c) { state = normalize(c.state); remoteVersion = c.version; dirty = !!c.dirty; } else { state = DEFAULT_STATE(); remoteVersion = null; dirty = false; }
  let r;
  try { r = await fetchRemote(); } catch (e) { r = undefined; }
  if (r === undefined) {                       // serveur injoignable : on travaille sur la copie locale
    started = true; renderNav(); setSync('error'); route();
    toast('Serveur injoignable : données de cet appareil affichées', true);
    return;
  }
  if (!r) {                                    // tout premier lancement du compte
    if (!c) { const old = readCache(STORE_KEY); if (old && old.state && old.state.settings) state = normalize(old.state); }
    remoteVersion = null; dirty = true;
  } else if (c && c.dirty) {                   // modifs locales non envoyées : on fusionne
    if (c.version !== r.version) { state = mergeStates(normalize(r.data), state); remoteVersion = r.version; }
  } else {
    state = normalize(r.data); remoteVersion = r.version; dirty = false; writeCache();
  }
  started = true; renderNav(); setSync('ok'); route();
  if (dirty) pushRemote();
}
async function logout() {
  flushSave();
  if (dirty && !confirm('Des modifications ne sont pas encore envoyées au serveur. Se déconnecter quand même ?')) return;
  if (!dirty) localStorage.removeItem(cacheKey());
  await sb.auth.signOut();
  user = null; remoteVersion = null; dirty = false; state = DEFAULT_STATE();
  viewLogin();
}

function importWorkbook(wb) {
  let p = 0, c = 0;
  const str = v => String(v ?? '').trim();
  for (const name of wb.SheetNames) {
    const key = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' }).slice(1);
    if (key.includes('base') || key.includes('produit') || key.includes('article')) {
      rows.forEach(r => {
        const code = str(r[0]); if (!code || !str(r[1])) return;
        // Colonne D facultative : « Catégorie » ; sinon déduite de la description
        const ex = findProduct(code);
        const item = { code, desc: str(r[1]), price: round2(num(r[2])), category: str(r[3]) || (ex && ex.category) || guessCategory(str(r[1])) };
        ex ? Object.assign(ex, item) : state.products.push(item); p++;
      });
    } else if (key.includes('client')) {
      rows.forEach(r => {
        const nm = str(r[0]); if (!nm) return;
        const item = { name: nm, address: str(r[1]), zip: str(r[2]), city: str(r[3]), phone: str(r[4]), email: str(r[5]) };
        const ex = state.clients.find(x => x.name.toLowerCase() === nm.toLowerCase());
        ex ? Object.assign(ex, item) : state.clients.push({ id: uid(), vat: '', ...item }); c++;
      });
    }
  }
  return { p, c };
}

/* ---------------- Badge « Powered by Netlify » ----------------
   Imposé par l'offre gratuite de Netlify (non masquable) : on réserve sa place
   en bas de l'écran pour qu'il ne recouvre pas le menu ni les boutons. */
const watchBadge = () => document.body.classList.toggle('nl-badge', !!document.getElementById('nl-badge-frame'));
new MutationObserver(watchBadge).observe(document.body, { childList: true });
watchBadge();

/* ---------------- Démarrage ---------------- */
async function boot() {
  if (!sb) {                                   // mode local
    const c = readCache();
    state = normalize(c && c.state);
    started = true; renderNav(); setSync('local'); route();
    return;
  }
  V.innerHTML = '<div class="empty">Chargement…</div>';
  const { data: { session } } = await sb.auth.getSession();  // lit aussi le lien d'invitation / de réinitialisation
  const flow = (INITIAL_HASH.match(/[#&]type=(\w+)/) || [])[1];
  const err = (INITIAL_HASH.match(/error_description=([^&]+)/) || [])[1];
  if (flow || err) history.replaceState(null, '', location.pathname + location.search);
  if (session && (flow === 'invite' || flow === 'recovery')) { user = session.user; viewSetPassword(); return; }
  if (!session) { viewLogin(err ? 'Lien invalide ou expiré : ' + decodeURIComponent(err.replace(/\+/g, ' ')) : ''); return; }
  enter(session.user);
}
boot();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
