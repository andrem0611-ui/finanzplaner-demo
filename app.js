const $=id=>document.getElementById(id);
const euro=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n||0);
const today=new Date(); $('today').textContent=today.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
let invoices=JSON.parse(localStorage.getItem('mueller-invoices')||'null')||[
{id:1,name:'Stadtwerke – Strom',amount:128.50,due:addDays(3),payee:'Stadtwerke',iban:'DE00 0000 0000 0000 0000 00',reference:'K-2026-1182',kind:'invoice',paid:false},
{id:2,name:'Internet',amount:49.99,due:addDays(5),payee:'Telekommunikation',iban:'',reference:'Kundennummer 12345',kind:'invoice',paid:false},
{id:3,name:'Hausratversicherung',amount:86.40,due:addDays(-2),payee:'Versicherung',iban:'',reference:'VS-2026',kind:'invoice',paid:true}
];
let recurring=[{name:'Miete',amount:1320,cycle:'Monatlich'},{name:'Kfz-Versicherung',amount:620,cycle:'Jährlich'},{name:'Internet',amount:49.99,cycle:'Monatlich'}];
function addDays(n){let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function date(s){return new Date(s+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'short'})}
function save(){localStorage.setItem('mueller-invoices',JSON.stringify(invoices));render()}
function render(){
 const open=invoices.filter(x=>!x.paid),paid=invoices.filter(x=>x.paid),soon=open.filter(x=>(new Date(x.due)-new Date())/86400000<=7);
 $('openTotal').textContent=euro(open.reduce((a,x)=>a+x.amount,0));$('openCount').textContent=`${open.length} offene Rechnungen`;$('dueSoon').textContent=`${soon.length} bald fällig`;
 $('paidTotal').textContent=euro(paid.reduce((a,x)=>a+x.amount,0));$('dueTotal').textContent=euro(soon.reduce((a,x)=>a+x.amount,0));
 $('invoiceList').innerHTML=open.slice().sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4).map(x=>`<article class="invoice" data-id="${x.id}"><div class="invoice-icon">▤</div><div class="invoice-info"><strong>${esc(x.name)}</strong><small>Fällig am ${date(x.due)}</small></div><div class="invoice-amount">${euro(x.amount)}<small>${esc(x.payee||'')}</small></div></article>`).join('')||'<p class="muted">Keine offenen Rechnungen. Sehr gut!</p>';
 $('recurringList').innerHTML=recurring.map(x=>`<article class="invoice"><div class="invoice-icon">↻</div><div class="invoice-info"><strong>${x.name}</strong><small>${x.cycle}</small></div><div class="invoice-amount">${euro(x.amount)}</div></article>`).join('');
}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){$('toast').textContent=s;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2600)}
$('themeBtn').onclick=()=>document.body.classList.toggle('dark');
$('addBtn').onclick=()=>{$('modal').classList.remove('hidden');$('due').value=addDays(14)};
$('closeModal').onclick=()=>$('modal').classList.add('hidden');
$('saveBtn').onclick=()=>{const name=$('name').value.trim(),amount=Number($('amount').value),due=$('due').value;if(!name||!amount||!due){toast('Bitte Bezeichnung, Betrag und Fälligkeit eintragen.');return}invoices.push({id:Date.now(),name,amount,due,payee:$('payee').value,iban:$('iban').value,reference:$('reference').value,kind:$('kind').value,paid:false});save();$('modal').classList.add('hidden');['name','amount','payee','iban','reference'].forEach(id=>$(id).value='');toast('Rechnung lokal gespeichert.')};
$('invoiceList').onclick=e=>{let card=e.target.closest('.invoice');if(!card)return;let x=invoices.find(v=>v.id==card.dataset.id);if(!x)return;let msg=`${x.name}\nBetrag: ${euro(x.amount)}\nEmpfänger: ${x.payee||'—'}\nIBAN: ${x.iban||'—'}\nVerwendungszweck: ${x.reference||'—'}\nFällig: ${date(x.due)}`;if(confirm(msg+'\n\nZahlungsdaten kopieren?'))navigator.clipboard?.writeText(msg).then(()=>toast('Zahlungsdaten kopiert.')).catch(()=>toast('Kopieren nicht verfügbar.'))};
$('allBtn').onclick=()=>{let list=invoices.map(x=>`${x.paid?'✓':'○'} ${x.name} – ${euro(x.amount)} – ${date(x.due)}`).join('\n');alert(list||'Keine Rechnungen')};
$('navInvoices').onclick=$('allBtn').onclick;$('navRecurring').onclick=()=>toast('Wiederkehrende Ausgaben: Demo-Ansicht');$('navSettings').onclick=()=>toast('Konten, Sicherheit und Synchronisierung folgen in der Cloud-Version.');
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();