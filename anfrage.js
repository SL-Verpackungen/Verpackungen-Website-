/* Anfrageformular (Startseite und Kontaktseite).
   Wie auf der ersten Website: name, company, email und message gehen über FormSubmit
   direkt an info@sl-verpackungen.de, danach öffnet sich danke.html. */
(function(){
var f=document.querySelector('form[data-anfrage]');if(!f)return;
var q=function(s){return f.querySelector(s)},qa=function(s){return [].slice.call(f.querySelectorAll(s))},er=q('.er'),knopf=q('[type=submit]'),text=knopf.textContent,fotos=q('#fotos'),liste=q('#fotoliste'),msg=f.elements.message,art=f.elements.Anfrage;
function versteckt(n){var i=document.createElement('input');i.type='hidden';i.name=n;f.appendChild(i);return i}

/* Ausgewählte Artikel stehen in der E-Mail in einer Zeile */
var wahl=versteckt('Artikel');qa('[data-k]').forEach(function(c){c.removeAttribute('name')});
function artikel(){return qa('[data-k]:checked').map(function(c){return c.getAttribute('data-n')})}

/* Vorbelegung aus Links wie kontakt.html?v=1&p=stretchfolie&n=... */
var m='';try{m=sessionStorage.getItem('slq')||'';sessionStorage.removeItem('slq')}catch(x){}
var P=new URLSearchParams(location.search.length>1?location.search:m);
(P.get('p')||'').split(',').forEach(function(k){qa('[data-k]').forEach(function(c){if(c.getAttribute('data-k')===k)c.checked=true})});
if(P.get('v'))art.value='Vergleichsangebot';
if(P.get('n'))msg.value=P.get('n').slice(0,3800);
if(P.get('q'))msg.value=(msg.value.trim()+'\nBestellrhythmus: '+P.get('q').slice(0,60)).trim();
/* Vorschlag aus dem Verpackungsplaner geht nur an uns mit */
if(P.get('plan'))try{var v=sessionStorage.getItem('slplan');if(v)versteckt('Planer_Vorschlag').value=v.slice(0,4000)}catch(x){}

function zeigen(){
 var a=artikel(),w=q('.wahl'),kh=document.getElementById('kh'),kl=document.getElementById('kl');
 wahl.value=a.join(', ');wahl.disabled=!a.length;
 if(w)w.textContent=a.length?a.join(', '):'Noch nichts ausgewählt';
 if(kh&&art.value==='Vergleichsangebot'){kh.textContent='Vergleichsangebot anfordern';kl.textContent='Ein Foto vom Etikett oder der Artikel und die Menge genügen. Den Rest klären wir mit Ihnen.'}
}
f.addEventListener('change',function(e){zeigen();er.textContent='';if(e.target===fotos)liste.textContent=fotos.files.length?(fotos.files.length===1?'1 Foto ausgewählt':fotos.files.length+' Fotos ausgewählt'):''});
zeigen();

/* Fotos verkleinern: schneller Versand, und Standortangaben im Bild fallen weg */
function kleiner(d){return new Promise(function(ok){
 if(!/^image\//.test(d.type))return ok(d);
 var u=URL.createObjectURL(d),i=new Image();
 i.onload=function(){var k=Math.min(1,1800/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){ok(b?new File([b],d.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):d)},'image/jpeg',.82)};
 i.onerror=function(){URL.revokeObjectURL(u);ok(d)};i.src=u})}

var laeuft=false;
function sperren(){laeuft=true;knopf.disabled=true;knopf.textContent='Wird gesendet …';er.textContent=''}
function frei(){laeuft=false;knopf.disabled=false;knopf.textContent=text}
f.addEventListener('submit',function(e){
 if(laeuft){e.preventDefault();return}
 if(!artikel().length&&!msg.value.trim()&&!fotos.files.length){e.preventDefault();er.textContent='Bitte schreiben Sie kurz, was Sie benötigen.';msg.focus();return}
 if(!/(^|\.)sl-verpackungen\.de$/.test(location.hostname)){e.preventDefault();er.textContent='Das ist die Vorschau. Auf www.sl-verpackungen.de wird die Anfrage jetzt direkt abgeschickt.';return}
 /* ohne Foto: ganz normal absenden, genau wie beim ersten Formular */
 if(!fotos.files.length){fotos.disabled=true;sperren();return}
 /* mit Foto: erst verkleinern, dann mit Anhang absenden */
 e.preventDefault();sperren();
 Promise.all([].slice.call(fotos.files,0,4).map(kleiner)).then(function(d){
  if(d.reduce(function(s,x){return s+x.size},0)>9e6)throw new Error('gross');
  qa('.foto-teil').forEach(function(x){x.remove()});
  d.forEach(function(x,n){var t=new DataTransfer(),i=document.createElement('input');t.items.add(x);i.type='file';i.name=n?'attachment'+(n+1):'attachment';i.className='foto-teil';i.hidden=true;i.files=t.files;f.appendChild(i)});
  fotos.disabled=true;f.enctype='multipart/form-data';HTMLFormElement.prototype.submit.call(f);
 }).catch(function(x){fotos.disabled=false;frei();er.textContent=x.message==='gross'?'Die Fotos sind zusammen zu groß. Bitte wählen Sie weniger Fotos aus oder schicken Sie sie per WhatsApp.':'Das hat nicht geklappt. Bitte rufen Sie uns an oder schreiben Sie an info@sl-verpackungen.de.'});
});
/* Zurück-Taste nach dem Absenden */
addEventListener('pageshow',function(){qa('.foto-teil').forEach(function(x){x.remove()});fotos.disabled=false;f.enctype='application/x-www-form-urlencoded';frei();zeigen()});
})();
/* Der schwebende WhatsApp-Knopf soll das Formular nicht verdecken */
(function(){var w=document.querySelector('a.wa'),f=document.querySelector('form[data-anfrage]');if(!w||!f||!('IntersectionObserver'in window))return;
 new IntersectionObserver(function(e){var z=e[0].isIntersecting;w.style.visibility=z?'hidden':'';},{rootMargin:'0px 0px -10% 0px'}).observe(f);})();
