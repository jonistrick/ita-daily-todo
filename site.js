// Standalone website demo of the Better ITA Dashboard. No access to Jira, cookies or extension APIs.
const $ = sel => document.querySelector(sel);
// [dayOffset, time, ticketType, taskType, room, assignee, summary]
const entries = [
  [0, '07:30', 'Event', 'Aufbau', 'TC.0.10 Audimax', 'Lena Huber', 'Vorlesung Marketing – Technik aufbauen'],
  [0, '08:45', 'Auftrag', '', 'D4.0.039', 'Max Gruber', 'Beamer flackert im Seminarraum'],
  [0, '10:00', 'Event', 'Abbau', 'TC.0.10 Audimax', 'Lena Huber', 'Vorlesung Marketing – Technik abbauen'],
  [0, '12:15', 'Auftrag', '', 'LC.-1.038', 'Sara Novak', 'Mikrofonakku im Hörsaal tauschen'],
  [0, '14:00', 'Event', 'Aufbau', 'D2.0.392', 'Jonas Bauer', 'Podiumsdiskussion – Funkmikrofone vorbereiten'],
  [0, '17:30', 'Event', 'Abbau', 'D2.0.392', 'Jonas Bauer', 'Podiumsdiskussion – Technik abbauen'],
  [1, '08:00', 'Auftrag', '', 'EA.5.044', 'Max Gruber', 'Präsentationsrechner neu starten und testen'],
  [2, '09:30', 'Event', 'Aufbau', 'TC.4.01 Clubraum', 'Sara Novak', 'Infotag – Laptop und Beamer aufbauen'],
  [2, '13:00', 'Event', 'Abbau', 'TC.4.01 Clubraum', 'Sara Novak', 'Infotag – Technik abbauen'],
  [4, '11:00', 'Auftrag', '', 'D5.1.001', 'Lena Huber', 'Induktionsanlage prüfen']
];
// [dayOffset, time, action, borrower, key]
const reservations = [
  [0, '09:00', 'Abholung', 'Miriam Koller', 'ITA-4211'],
  [0, '16:00', 'Rückgabe', 'Miriam Koller', 'ITA-4211'],
  [3, '10:30', 'Abholung', 'Paul Steiner', 'ITA-4230']
];
const done = new Set();
let sortDir = 0;
const at = (n, t) => { const d = new Date(); d.setDate(d.getDate() + n); const [h, m] = t.split(':'); d.setHours(+h, +m, 0, 0); return d; };
const fmtDate = d => d.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDT = d => new Intl.DateTimeFormat('de-AT', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
const label = e => e[2] === 'Event' ? `Event · ${e[3]}` : e[2];
const typeClass = e => e[2] === 'Auftrag' ? 'auftrag' : e[3] === 'Aufbau' ? 'event-setup' : 'event-dismantling';
const maxDay = () => $('#periodSelect').value === 'today' ? 0 : 6;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

function draw() {
  const body = $('#entryRows'); body.replaceChildren();
  let rows = entries.map((e, i) => ({ e, i, key: 'DEMO-' + (101 + i) })).filter(r => r.e[0] <= maxDay());
  if (sortDir) rows.sort((a, b) => label(a.e).localeCompare(label(b.e), 'de') * sortDir || at(a.e[0], a.e[1]) - at(b.e[0], b.e[1]));
  for (const { e, i, key } of rows) {
    const d = at(e[0], e[1]), tr = el('tr', 'todo-row' + (done.has(i) ? ' is-done' : '') + (i === 3 ? ' is-new' : ''));
    tr.tabIndex = 0;
    const c0 = el('td', 'done-cell'), cb = el('input', 'done-checkbox'); cb.type = 'checkbox'; cb.checked = done.has(i);
    cb.setAttribute('aria-label', e[6] + ' erledigt');
    cb.onclick = ev => ev.stopPropagation();
    cb.onchange = () => { cb.checked ? done.add(i) : done.delete(i); tr.classList.toggle('is-done', cb.checked); };
    c0.append(cb);
    const c1 = el('td', 'time time-with-date'); c1.append(el('span', 'time-date', fmtDate(d)), el('span', 'time-value', e[1]));
    const c2 = el('td'); c2.append(el('span', 'type-badge type-' + typeClass(e), label(e)));
    const c5 = el('td'), a = el('a', 'entry-link', e[6]); a.href = '#vorschau';
    a.onclick = ev => { ev.preventDefault(); openDetail(e, key, d); };
    c5.append(a);
    tr.append(c0, c1, c2, el('td', 'room', e[4]), el('td', 'assignee', e[5]), c5);
    tr.onclick = ev => { if (!ev.target.closest('input,a')) openDetail(e, key, d); };
    tr.onkeydown = ev => { if (ev.key === 'Enter' && ev.target === tr) openDetail(e, key, d); };
    body.append(tr);
  }
  const res = reservations.filter(r => r[0] <= maxDay()), rb = $('#reservationRows'); rb.replaceChildren();
  for (const r of res) {
    const tr = el('tr'), k = el('td'), a = el('a', 'entry-link', r[4]); a.href = '#vorschau'; a.onclick = ev => ev.preventDefault(); k.append(a);
    tr.append(el('td', 'time', fmtDT(at(r[0], r[1]))), el('td', 'reservation-handover', r[2]), el('td', null, r[3]), k);
    rb.append(tr);
  }
  $('#reservationStatus').textContent = `${res.length} ${res.length === 1 ? 'Reservierung' : 'Reservierungen'}`;
  $('#statusText').textContent = `${rows.length} Einträge · ${new Set(res.map(r => r[4])).size} ReserWUtion-Tickets`;
}

function row(labelText, value) { const r = el('div', 'detail-row'); r.append(el('div', 'detail-label', labelText), el('div', 'detail-value', value)); return r; }
function openDetail(e, key, d) {
  const card = $('#detailContent'); card.replaceChildren();
  card.append(el('h2', null, e[6]), el('p', 'ticket-key', key + ' · Beispielticket'));
  const banner = el('div', 'event-room-banner'); banner.append(el('span', 'event-room-label', 'Raum'), el('strong', 'event-room-value', e[4]));
  card.append(el('h3', null, e[2] === 'Event' ? 'AV-Event Details' : 'Auftrag Details'), banner,
    row('Ticketart', label(e)), row('Zeit', fmtDT(d)), row('Zuständig', e[5]), row('Status', e[0] === 0 ? 'Offen' : 'Geplant'),
    row('Hinweis', 'In der Erweiterung stehen hier die echten Jira-Felder, Technik-Angaben, Kommentare und Anhänge.'));
  $('#overviewView').hidden = true; $('#detailView').hidden = false; $('#backBtn').focus();
}
$('#backBtn').onclick = () => { $('#detailView').hidden = true; $('#overviewView').hidden = false; };
$('#jiraBtn').onclick = () => openDialog('In Jira öffnen', '<p>In der Erweiterung öffnet dieser Button das Ticket direkt in WU Jira Cloud.</p>');
$('#periodSelect').onchange = draw;
$('#ticketTypeSort').onclick = () => {
  sortDir = sortDir === 0 ? 1 : sortDir === 1 ? -1 : 0;
  const b = $('#ticketTypeSort'); b.setAttribute('aria-pressed', String(sortDir !== 0));
  b.querySelector('span').textContent = sortDir === 0 ? '↕' : sortDir === 1 ? '↑' : '↓'; draw();
};
$('#refreshBtn').onclick = () => { draw(); $('#statusText').textContent += ' · Neu geladen'; };
function openDialog(title, html) { $('#dlgTitle').textContent = title; $('#dlgBody').innerHTML = html; $('#detail').showModal(); }
$('#settingsBtn').onclick = () => openDialog('Einstellungen', '<p>In der Erweiterung legst du hier Basis-URL, Zeitfelder und JQL-Presets fest. Die Vorschau hat keine Einstellungen.</p>');
$('#copy').onclick = async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText('edge://extensions'); b.textContent = 'Kopiert'; } catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Markiert: Strg+C'; } };
draw();
