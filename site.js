// Standalone website demo. No access to Jira, cookies or extension APIs.
const rows = [
  [-6,'15:45',0,'Wartet auf Support','Technik für den Infotag aufbauen'],
  [-5,'14:00',1,'Declined','Leihgeräte für einen Workshop'],
  [-4,'09:00',1,'In Rental','Notebooks im Seminarraum ausgeben'],
  [-4,'15:45',0,'On Hold','Mikrofone für die Diskussion aufbauen'],
  [-4,'17:00',2,'Offen','Induktionsanlage einschalten'],
  [-4,'19:30',2,'Offen','Induktionsanlage ausschalten'],
  [-4,'21:30',3,'On Hold','Mikrofone nach der Diskussion abbauen'],
  [0,'07:30',0,'On Hold','Hörsaal für die Vorlesung vorbereiten'],
  [0,'08:15',1,'In Rental','Notebook abholen lassen'],
  [0,'09:00',2,'Offen','Beamer im Seminarraum prüfen'],
  [0,'10:00',3,'On Hold','Technik nach der Vorlesung abbauen'],
  [1,'08:30',2,'Offen','Präsentationsrechner testen']
];
const types=['Event - Aufbau','ReserWUtion','Auftrag','Event - Abbau'];
const fields=['Assembly Time Start (Aufbau)','Start Time','Einsatzzeit','Dismantling Time (Abbau)'];
const $=sel=>document.querySelector(sel), done=new Set();
let mode='range', bounds=[-14,3], showFields=true;
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('de-AT',{day:'2-digit',month:'2-digit',year:'numeric'})};
const signed=n=>n>0?'+'+n:String(n);
function draw(){
  const body=$('#rows');body.replaceChildren();
  rows.forEach(([n,t,k,status,summary],i)=>{
    if(n<bounds[0]||n>bounds[1])return;
    const key='DEMO-'+String(101+i),date=day(n)+', '+t,tr=document.createElement('tr');
    tr.className='todo-row'+(done.has(i)?' is-done':'');
    tr.innerHTML=`<td class="done-cell"><label class="done-toggle"><input class="done-checkbox" type="checkbox" aria-label="${summary} erledigt" ${done.has(i)?'checked':''}><span class="done-ui"></span></label></td><td class="time-cell"><span class="time-main">${date}</span>${showFields?`<span class="source-note">${fields[k]}</span>`:''}</td><td class="ticket-type-cell"><span class="ticket-type-badge ticket-type-${k===1?'gray':'red'}">${types[k]}</span></td><td class="key-cell"><button class="key-link">${key}</button></td><td class="status-cell"><span class="status-badge status-${n<0?'overdue':n===0?'upcoming':'normal'}" title="${status}">${status}</span></td><td class="summary-cell"><button class="row-link" title="${summary}">${summary}</button></td>`;
    tr.querySelector('input').onchange=e=>{const checked=e.target.checked;checked?done.add(i):done.delete(i);tr.classList.toggle('is-done',checked)};
    tr.querySelectorAll('button').forEach(b=>b.onclick=()=>openDialog(key,`<p><strong>${summary}</strong></p><p>${date} · ${types[k]} · ${status}</p><p>Beispielticket ohne Verbindung zu Jira.</p>`));body.append(tr)
  });
  $('#statusText').textContent=body.children.length+' Tickets geladen';
  const label=mode==='range'?'-14 Tage bis +3':mode==='today'?'Heute':`${signed(bounds[0])} bis ${signed(bounds[1])}`;
  $('#metaText').textContent=`Ansicht: ${label} | Basis-URL: https://wuvienna.atlassian.net · Demo`;
}
function select(next){
  mode=next;bounds=next==='today'?[0,0]:next==='range'?[-14,3]:[+$('#from').value,+$('#to').value];
  document.querySelectorAll('[data-mode]').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active))});
  $('#advanced').hidden=true;$('[data-mode=custom]').setAttribute('aria-expanded','false');draw();$('.table-wrap').scrollTop=0;
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(b.dataset.mode!=='custom')select(b.dataset.mode);else {$('#advanced').hidden=!$('#advanced').hidden;b.setAttribute('aria-expanded',String(!$('#advanced').hidden))}});
['from','to'].forEach(id=>$('#'+id).oninput=e=>e.target.nextElementSibling.value=signed(+e.target.value));
$('#apply').onclick=()=>select('custom');
$('#refresh').onclick=()=>{draw();$('#metaText').textContent+=' · Neu geladen'};
function openDialog(title,html){$('#dlgTitle').textContent=title;$('#dlgBody').innerHTML=html;$('#detail').showModal()}
$('#settings').onclick=()=>{openDialog('Einstellungen der Vorschau',`<label><input id="show-fields" type="checkbox" ${showFields?'checked':''}> Zeitfeld unter der Uhrzeit anzeigen</label><p>Diese Einstellung gilt nur für die Beispieltabelle.</p>`);$('#show-fields').onchange=e=>{showFields=e.target.checked;draw()}};
$('#copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('edge://extensions');b.textContent='Kopiert'}catch{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Markiert: Strg+C'}};
draw();
