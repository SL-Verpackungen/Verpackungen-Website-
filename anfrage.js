/* Anfrageformular (Startseite und Kontaktseite).
   Ohne Schlüssel: Der Kunde sendet die fertig ausgefüllte Anfrage per E-Mail oder WhatsApp.
   Mit Schlüssel von web3forms.com: Die Anfrage geht direkt an info@sl-verpackungen.de, danach öffnet
   sich danke.html. Klappt das einmal nicht, erscheinen automatisch wieder E-Mail und WhatsApp.
   Vor dem Eintragen die Datenschutzerklärung um Web3Forms ergänzen. */
var WEB3FORMS_SCHLUESSEL='';

(function(){
var f=document.querySelector('form[data-anfrage]');if(!f)return;
var MAIL='info@sl-verpackungen.de',WA='491639602938';
var q=function(s){return f.querySelector(s)},qa=function(s){return [].slice.call(f.querySelectorAll(s))},E=f.elements,er=q('.er'),knopf=q('[type=submit]'),text=knopf.textContent,art='Angebot',plan='';
if(E.Anfrage)art=E.Anfrage.value;
function artikel(){return qa('[data-k]:checked').map(function(c){return c.getAttribute('data-n')})}

/* Vorbelegung aus Links wie kontakt.html?v=1&p=stretchfolie&n=... */
var m='';try{m=sessionStorage.getItem('slq')||'';sessionStorage.removeItem('slq')}catch(x){}
var P=new URLSearchParams(location.search.length>1?location.search:m);
(P.get('p')||'').split(',').forEach(function(k){qa('[data-k]').forEach(function(c){if(c.getAttribute('data-k')===k)c.checked=true})});
if(P.get('v'))art='Vergleichsangebot';
if(P.get('n'))E.message.value=P.get('n').slice(0,1400);
if(P.get('q'))E.message.value=(E.message.value.trim()+'\nBestellrhythmus: '+P.get('q').slice(0,60)).trim();
if(P.get('plan'))try{plan=(sessionStorage.getItem('slplan')||'').slice(0,4000)}catch(x){}

function zeigen(){
 var a=artikel(),w=q('.wahl'),kh=document.getElementById('kh'),kl=document.getElementById('kl');
 if(w)w.textContent=a.length?a.join(', '):'Noch nichts ausgewählt';
 if(kh&&art==='Vergleichsangebot'){kh.textContent='Vergleichsangebot anfordern';kl.textContent='Ein Foto vom Etikett oder der Artikel und die Menge genügen. Den Rest klären wir mit Ihnen.'}
}
zeigen();

/* Fertiger Text für E-Mail und WhatsApp */
function anfrage(){
 var a=artikel(),n=E.message.value.trim(),u=E.company.value.trim();
 return 'Hallo Herr Sobenko,\n\nich bitte um ein '+art+'.\n\n'+(a.length?'Artikel: '+a.join(', ')+'\n':'')+(n?n+'\n':'')+'\nName: '+E.name.value.trim()+(u?'\nUnternehmen: '+u:'')+'\nE-Mail: '+E.email.value.trim();
}
var wege=document.createElement('div');wege.className='wege';wege.hidden=true;wege.tabIndex=-1;
wege.innerHTML='<strong></strong><p>Ihre Angaben sind schon eingetragen. Fotos hängen Sie dort einfach an.</p><div><a class="btn" data-w="mail">Per E-Mail senden</a><a class="btn wab" data-w="wa" target="_blank" rel="noopener">Per WhatsApp senden</a></div><p class="k2">Öffnet sich nichts? <button type="button">Text kopieren</button> und an <span class="nb">'+MAIL+'</span> schicken.</p>';
knopf.parentNode.insertBefore(wege,knopf.nextSibling);
function fuellen(){
 var t=anfrage();
 wege.querySelector('[data-w=mail]').href='mailto:'+MAIL+'?subject='+encodeURIComponent('Neue Anfrage über sl-verpackungen.de')+'&body='+encodeURIComponent(t.replace(/\n/g,'\r\n'));
 wege.querySelector('[data-w=wa]').href='https://wa.me/'+WA+'?text='+encodeURIComponent(t);
}
function auswahl(titel){fuellen();wege.querySelector('strong').textContent=titel;wege.hidden=false;wege.focus({preventScroll:true});wege.scrollIntoView({block:'center',behavior:'smooth'})}
function kopieren(fertig){
 var t=anfrage();
 function alt(){var x=document.createElement('textarea'),ok=false;x.value=t;x.style.position='fixed';x.style.opacity=0;document.body.appendChild(x);x.select();try{ok=document.execCommand('copy')}catch(y){}x.remove();if(ok)fertig()}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(fertig,alt);else alt();
}
var k2=wege.querySelector('.k2'),K2=k2.innerHTML;
k2.addEventListener('click',function(e){var b=e.target.closest('button');if(b)kopieren(function(){b.textContent='Kopiert'})});
/* Ohne eingerichtetes E-Mail-Programm öffnet sich nichts: Text gleich mit kopieren und das sagen */
wege.querySelector('[data-w=mail]').addEventListener('click',function(){kopieren(function(){k2.innerHTML='Kein E-Mail-Programm geöffnet? Der Text ist schon kopiert. Fügen Sie ihn in eine neue E-Mail an <span class="nb">'+MAIL+'</span> ein.'})});
/* Ändert der Kunde noch etwas, wird der Text neu erzeugt */
f.addEventListener('input',function(){zeigen();er.textContent='';k2.innerHTML=K2;if(!wege.hidden)fuellen()});

var laeuft=false;
f.addEventListener('submit',function(e){
 e.preventDefault();if(laeuft||E.botcheck.checked)return;
 if(!artikel().length&&!E.message.value.trim()){er.textContent='Bitte schreiben Sie kurz, was Sie benötigen.';E.message.focus();return}
 er.textContent='';
 if(!WEB3FORMS_SCHLUESSEL)return auswahl('Fast fertig. Wie möchten Sie senden?');
 laeuft=true;knopf.disabled=true;knopf.textContent='Wird gesendet …';
 var d={access_key:WEB3FORMS_SCHLUESSEL,subject:'Neue Anfrage über sl-verpackungen.de',from_name:'Website S&L Verpackungen',replyto:E.email.value.trim(),name:E.name.value.trim(),company:E.company.value.trim(),email:E.email.value.trim(),message:E.message.value.trim()||'-',Artikel:artikel().join(', '),Anfrage:art,Seite:E.Seite.value};
 if(plan)d.Planer_Vorschlag=plan;
 var ab=new AbortController(),uhr=setTimeout(function(){ab.abort()},15000);
 fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d),signal:ab.signal}).then(function(r){if(!r.ok)throw 0;location.href='danke.html'}).catch(function(){auswahl('Das automatische Senden klappt gerade nicht. Bitte senden Sie so:')}).then(function(){clearTimeout(uhr);laeuft=false;knopf.disabled=false;knopf.textContent=text});
});
})();
/* Der schwebende WhatsApp-Knopf soll das Formular nicht verdecken */
(function(){var w=document.querySelector('a.wa'),f=document.querySelector('form[data-anfrage]');if(!w||!f||!('IntersectionObserver'in window))return;
 new IntersectionObserver(function(e){var z=e[0].isIntersecting;w.style.visibility=z?'hidden':'';},{rootMargin:'0px 0px -10% 0px'}).observe(f);})();
