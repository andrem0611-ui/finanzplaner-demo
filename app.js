const $=id=>document.getElementById(id);
const euro=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n||0);
const today=new Date(); $('today').textContent=today.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
let invoices=JSON.parse(localStorage.getItem('mueller-invoices')||'null')||[
{id:1,name:'Stadtwerke – Strom',amount:128.50,due:addDays(3),payee:'Stadtwerke',iban:'DE00 0000 0000 0000 0000 00',reference:'K-2026-1182',kind:'invoice',paid:false},
{id:2,name:'Internet',amount:49.99,due:addDays(5),payee:'Telekommunikation',iban:'',reference:'Kundennummer 12345',kind:'invoice',paid:false},
{id:3,name:'Hausratversicherung',amount:86.40,due:addDays(-2),payee:'Versicherung',iban:'',reference:'VS-2026',kind:'invoice',paid:true}
];
let recurring=[{name:'Miete',amount:1320,cycle:'Monatlich'},{name:'Kfz-Versicherung',amount:620,cycle:'Jährlich'},{name:'Internet',amount:49.99,cycle:'Monatlich'}];
let selectedInvoiceId=null;
function addDays(n){let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function date(s){return s?new Date(s+'T12:00:00').toLocaleDateString('de-DE',{day:'2-digit',month:'short'}):'—'}
function save(){localStorage.setItem('mueller-invoices',JSON.stringify(invoices));render()}
function render(){
 const open=invoices.filter(x=>!x.paid),paid=invoices.filter(x=>x.paid),soon=open.filter(x=>(new Date(x.due)-new Date())/86400000<=7);
 $('openTotal').textContent=euro(open.reduce((a,x)=>a+x.amount,0));$('openCount').textContent=`${open.length} offene Rechnungen`;$('dueSoon').textContent=`${soon.length} bald fällig`;
 $('paidTotal').textContent=euro(paid.reduce((a,x)=>a+x.amount,0));$('dueTotal').textContent=euro(soon.reduce((a,x)=>a+x.amount,0));
 $('invoiceList').innerHTML=open.slice().sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4).map(x=>invoiceCard(x)).join('')||'<p class="muted">Keine offenen Rechnungen. Sehr gut!</p>';
 const recentPaid=paid.slice().sort((a,b)=>(b.paidDate||'').localeCompare(a.paidDate||'')).slice(0,2);
 $('recentPaidList').innerHTML=recentPaid.map(x=>invoiceCard(x)).join('')||'<p class="empty-state">Noch keine bezahlten Rechnungen</p>';
 $('recentPaidSection').classList.toggle('hidden',recentPaid.length===0);
 $('recurringList').innerHTML=recurring.map(x=>`<article class="invoice"><div class="invoice-icon">↻</div><div class="invoice-info"><strong>${esc(x.name)}</strong><small>${esc(x.cycle)}</small></div><div class="invoice-amount">${euro(x.amount)}</div></article>`).join('');
 const modalOpen=invoices.filter(x=>!x.paid).sort((a,b)=>a.due.localeCompare(b.due));
 const modalPaid=invoices.filter(x=>x.paid).sort((a,b)=>(b.paidDate||'').localeCompare(a.paidDate||''));
 $('modalOpenTotal').textContent=euro(modalOpen.reduce((a,x)=>a+x.amount,0));
 $('modalPaidTotal').textContent=euro(modalPaid.reduce((a,x)=>a+x.amount,0));
 $('modalOpenCount').textContent=`${modalOpen.length} ${modalOpen.length===1?'Rechnung':'Rechnungen'}`;
 $('modalPaidCount').textContent=`${modalPaid.length} ${modalPaid.length===1?'Rechnung':'Rechnungen'}`;
 $('modalOpenList').innerHTML=modalOpen.map(x=>invoiceCard(x)).join('')||'<p class="empty-state">Keine offenen Rechnungen</p>';
 $('modalPaidList').innerHTML=modalPaid.map(x=>invoiceCard(x)).join('')||'<p class="empty-state">Noch keine bezahlten Rechnungen</p>';
}
function invoiceCard(x){return `<article class="invoice" data-id="${x.id}" role="button" tabindex="0"><div class="invoice-icon">${x.paid?'✓':'▤'}</div><div class="invoice-info"><strong>${esc(x.name)}</strong><small>${x.paid?'Bezahlt am '+date(x.paidDate):'Fällig am '+date(x.due)}</small></div><div class="invoice-amount">${euro(x.amount)}<small>${esc(x.payee||'')}</small></div></article>`}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){$('toast').textContent=s;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2600)}
function openDetails(id){const x=invoices.find(v=>String(v.id)===String(id));if(!x)return;selectedInvoiceId=x.id;$('detailTitle').textContent=x.name;$('detailAmount').textContent=euro(x.amount);$('detailDue').textContent=x.paid?'Bezahlt am '+date(x.paidDate):'Fällig am '+date(x.due);$('detailPayee').textContent=x.payee||'—';$('detailIban').textContent=x.iban||'—';$('detailReference').textContent=x.reference||'—';$('detailKind').textContent=kindLabel(x.paymentMethod||x.kind);$('detailStatus').textContent=x.paid?'Bezahlt':'Noch offen';$('detailStatus').classList.toggle('is-paid',x.paid);$('paidBtn').textContent=x.paid?'Wieder als offen markieren':'Als bezahlt markieren';$('paidDateLabel').classList.toggle('hidden',x.paid);$('paymentMethodLabel').classList.toggle('hidden',x.paid);$('paidDate').value=x.paidDate||new Date().toISOString().slice(0,10);$('paymentMethod').value=x.paymentMethod||'transfer';$('detailModal').classList.remove('hidden')}
function kindLabel(k){return ({invoice:'Rechnung',direct_debit:'Lastschrift',standing_order:'Dauerauftrag',transfer:'Überweisung'})[k]||'Rechnung'}
$('themeBtn').onclick=()=>document.body.classList.toggle('dark');
$('addBtn').onclick=()=>{$('modal').classList.remove('hidden');$('due').value=addDays(14)};
$('closeModal').onclick=()=>$('modal').classList.add('hidden');
$('saveBtn').onclick=()=>{const name=$('name').value.trim(),amount=Number($('amount').value),due=$('due').value;if(!name||!amount||!due){toast('Bitte Bezeichnung, Betrag und Fälligkeit eintragen.');return}invoices.push({id:Date.now(),name,amount,due,payee:$('payee').value,iban:$('iban').value,reference:$('reference').value,kind:$('kind').value,paid:false});save();$('modal').classList.add('hidden');['name','amount','payee','iban','reference'].forEach(id=>$(id).value='');toast('Rechnung lokal gespeichert.')};
$('invoiceList').onclick=e=>{let card=e.target.closest('.invoice');if(card)openDetails(card.dataset.id)};
$('invoiceList').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){let card=e.target.closest('.invoice');if(card){e.preventDefault();openDetails(card.dataset.id)}}};
$('recentPaidList').onclick=e=>{const card=e.target.closest('.invoice');if(card)openDetails(card.dataset.id)};
$('closeDetail').onclick=()=>$('detailModal').classList.add('hidden');
$('paidBtn').onclick=()=>{const x=invoices.find(v=>v.id===selectedInvoiceId);if(!x)return;if(x.paid){x.paid=false;delete x.paidDate;delete x.paymentMethod;toast('Rechnung wieder als offen markiert.')}else{x.paid=true;x.paidDate=$('paidDate').value||new Date().toISOString().slice(0,10);x.paymentMethod=$('paymentMethod').value;toast('Rechnung als bezahlt gespeichert.')}save();$('detailModal').classList.add('hidden')};
$('copyDetailBtn').onclick=()=>{const x=invoices.find(v=>v.id===selectedInvoiceId);if(!x)return;const msg=`${x.name}\nBetrag: ${euro(x.amount)}\nEmpfänger: ${x.payee||'—'}\nIBAN: ${x.iban||'—'}\nVerwendungszweck: ${x.reference||'—'}`;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(msg).then(()=>toast('Zahlungsdaten kopiert.')).catch(()=>toast('Kopieren nicht verfügbar.'));else toast('Kopieren wird von diesem Browser nicht unterstützt.')};
$('allBtn').onclick=()=>showPage('invoices');
$('recentPaidAllBtn').onclick=()=>showPage('invoices');
$('closeInvoices').onclick=()=>$('invoicesModal').classList.add('hidden');
$('modalOpenList').onclick=e=>{const card=e.target.closest('.invoice');if(card)openDetails(card.dataset.id)};
$('modalPaidList').onclick=e=>{const card=e.target.closest('.invoice');if(card)openDetails(card.dataset.id)};
function setActiveNav(id){['navHome','navInvoices','navRecurring','navSettings'].forEach(k=>$(k).classList.toggle('active',k===id))}
function showPage(page){
 const titles={invoices:'Rechnungen',recurring:'Wiederkehrende Ausgaben',settings:'Einstellungen'};
 $('subpageTitle').textContent=titles[page]||'Rechnungen';
 $('subpageContent').innerHTML='';
 if(page==='invoices'){
   const open=invoices.filter(x=>!x.paid).sort((a,b)=>a.due.localeCompare(b.due));
   const paid=invoices.filter(x=>x.paid).sort((a,b)=>(b.paidDate||'').localeCompare(a.paidDate||''));
   $('subpageContent').innerHTML=`<div class="invoice-overview"><div><small>Insgesamt offen</small><strong>${euro(open.reduce((a,x)=>a+x.amount,0))}</strong></div><div><small>Bereits bezahlt</small><strong>${euro(paid.reduce((a,x)=>a+x.amount,0))}</strong></div></div><section class="invoice-group"><div class="group-heading"><h3>Offen</h3><span>${open.length} ${open.length===1?'Rechnung':'Rechnungen'}</span></div><div id="pageOpenList" class="invoice-list">${open.map(invoiceCard).join('')||'<p class="empty-state">Keine offenen Rechnungen</p>'}</div></section><section class="invoice-group"><div class="group-heading"><h3>Bezahlt</h3><span>${paid.length} ${paid.length===1?'Rechnung':'Rechnungen'}</span></div><div id="pagePaidList" class="invoice-list">${paid.map(invoiceCard).join('')||'<p class="empty-state">Noch keine bezahlten Rechnungen</p>'}</div></section><button class="add-btn" id="pageAddInvoice">＋ Rechnung hinzufügen</button>`;
   $('pageAddInvoice').onclick=()=>{$('modal').classList.remove('hidden');$('due').value=addDays(14)};
 } else if(page==='recurring'){
   $('subpageContent').innerHTML=`<div class="group-heading"><h3>Regelmäßige Kosten</h3><span>${recurring.length} Positionen</span></div><div class="recurring">${recurring.map(x=>`<article class="invoice"><div class="invoice-icon">↻</div><div class="invoice-info"><strong>${esc(x.name)}</strong><small>${esc(x.cycle)}</small></div><div class="invoice-amount">${euro(x.amount)}</div></article>`).join('')}</div><p class="hint">Die Verwaltung und automatische Erzeugung von Fälligkeiten wird in einem späteren Schritt ergänzt.</p>`;
 } else {
   $('subpageContent').innerHTML=`<section class="settings-card"><h3>Haushalt</h3><p>Gemeinsamer Finanzplaner für zwei persönliche Benutzerkonten.</p></section><section class="settings-card"><h3>Synchronisierung</h3><p>Cloud-Synchronisierung ist noch nicht eingerichtet. Aktuell liegen Rechnungen lokal auf diesem iPhone.</p><span class="settings-status">Noch nicht verbunden</span></section><section class="settings-card"><h3>Sicherheit</h3><p>Face ID, Passkeys und Rollenverwaltung folgen mit der Cloud-Anbindung.</p></section><section class="settings-card"><h3>Darstellung</h3><button class="secondary-action" id="pageThemeBtn">Hell-/Dunkelmodus wechseln</button></section>`;
   $('pageThemeBtn').onclick=()=>$('themeBtn').click();
 }
 $('subpage').classList.remove('hidden');document.querySelector('main').classList.add('page-hidden');setActiveNav(page==='invoices'?'navInvoices':page==='recurring'?'navRecurring':'navSettings');
}
function showHome(){$('subpage').classList.add('hidden');document.querySelector('main').classList.remove('page-hidden');setActiveNav('navHome')}
$('navHome').onclick=showHome;$('backHome').onclick=showHome;$('navInvoices').onclick=()=>showPage('invoices');$('navRecurring').onclick=()=>showPage('recurring');$('navSettings').onclick=()=>showPage('settings');
$('subpageContent').onclick=e=>{const card=e.target.closest('.invoice');if(card&&card.dataset.id)openDetails(card.dataset.id)};

if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
