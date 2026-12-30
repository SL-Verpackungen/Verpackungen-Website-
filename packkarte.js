/* Packkarte am Bildschirm ausfuellen. Es wird nichts uebertragen. */
(function(){
var d={},q='';try{q=sessionStorage.getItem('slpk')||'';sessionStorage.removeItem('slpk')}catch(e){}
try{d=JSON.parse(new URLSearchParams(location.search).get('d')||q||'{}')||{}}catch(e){}
var N={p:'Produkt, Set oder Auftrag',ac:'Achtung',ac2:'Achtung, zweite Zeile',ac3:'Achtung, dritte Zeile',ac4:'Achtung, vierte Zeile',ac5:'Achtung, fünfte Zeile',kg:'Innenmaß',ko:'Lagerplatz des Kartons',pw:'Wohin kommt das Polster',von:'Erstellt von',am:'Datum'};;
document.querySelectorAll('[data-k]').forEach(function(x){var k=x.getAttribute('data-k');x.contentEditable='true';x.spellcheck=false;x.setAttribute('role','textbox');x.setAttribute('aria-label',N[k]||k);if(d[k])x.textContent=String(d[k]).slice(0,80);
 x.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();x.blur()}});
 x.addEventListener('paste',function(e){e.preventDefault();var t=((e.clipboardData||{}).getData?e.clipboardData.getData('text'):'').replace(/\s+/g,' ').slice(0,80);document.execCommand('insertText',false,t)})});
var eins={kw:1,v:1};
document.querySelectorAll('.k').forEach(function(x){var g=x.getAttribute('data-g'),t=x.getAttribute('data-t');x.tabIndex=0;x.setAttribute('role','checkbox');x.setAttribute('aria-label',(g==='v'?'Zukleben: ':'')+t);
 function z(a){x.classList.toggle('an',a);x.setAttribute('aria-checked',a)}z([].concat(d[g]||[]).indexOf(t)>=0);
 function um(){var a=!x.classList.contains('an');if(a&&eins[g])document.querySelectorAll('.k[data-g="'+g+'"]').forEach(function(y){y.classList.remove('an');y.setAttribute('aria-checked',false)});z(a)}
 x.addEventListener('click',um);x.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();um()}})});
var am=document.querySelector('[data-k=am]');if(am&&!am.textContent)am.textContent=new Date().toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
document.getElementById('fo').addEventListener('change',function(){var f=this.files[0],i=document.getElementById('fi');if(!f)return;i.src=URL.createObjectURL(f);i.hidden=false;document.getElementById('ft').hidden=true});
document.getElementById('dr').addEventListener('click',function(){window.print()});
var bl=document.getElementById('bl');function gr(){bl.style.zoom=Math.min(1,(document.documentElement.clientWidth-16)/794)}gr();addEventListener('resize',gr);
})();
