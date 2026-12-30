(function(){var mb=document.getElementById('mb'),nv=document.getElementById('nv');
if(mb)mb.addEventListener('click',function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="kontakt.html?"]');if(a)try{sessionStorage.setItem('slq',a.getAttribute('href').split('?')[1])}catch(x){}});
document.querySelectorAll('form.sel').forEach(function(s){s.addEventListener('submit',function(e){e.preventDefault();
var c=[].slice.call(s.querySelectorAll('input:checked')),o=s.querySelector('.selm');if(!c.length){o.textContent='Bitte wählen Sie mindestens einen Artikel aus.';return}
var k=[];c.forEach(function(i){var v=i.getAttribute('data-c');if(k.indexOf(v)<0)k.push(v)});
var u='v=1&p='+k.join(',')+'&n='+encodeURIComponent('Branche: '+s.getAttribute('data-b')+'\n\nArtikel und Menge:\n'+c.map(function(i){return i.value+': '}).join('\n'));
try{sessionStorage.setItem('slq',u)}catch(x){}location.href='kontakt.html?'+u})});
var ph=document.getElementById('ph');if(ph)ph.addEventListener('submit',function(e){e.preventDefault();var o=ph.querySelector('.er'),q=null;
['l','b','h','kg'].forEach(function(k){var x=ph.elements[k],s=!/[1-9]/.test(x.value);x.setAttribute('aria-invalid',s);if(s)q=q||x});
if(q){o.textContent='Bitte alle drei Maße und das Gewicht eintragen.';q.focus();return}o.textContent='';
var u=['art','weg','l','b','h','kg'].map(function(k){return k+'='+encodeURIComponent(ph.elements[k].value.trim())}).join('&');try{sessionStorage.setItem('slp',u)}catch(x){}location.href='verpackungsplaner.html?'+u});
var f=document.getElementById('f');if(!f)return;var sq='';try{sq=sessionStorage.getItem('slq')||'';sessionStorage.removeItem('slq')}catch(x){}
var m={stretchfolie:'Stretchfolie',klebeband:'Klebeband',kartons:'Kartons',kartonagen:'Kartons',zubehoer:'Füllmaterial und Zubehör',versandtaschen:'Versandtaschen',sonstiges:'Sonstiges'},P=new URLSearchParams(location.search||sq);
var B=[].slice.call(f.querySelectorAll('[name=p]'));
(P.get('p')||'').split(',').forEach(function(k){B.forEach(function(c){if(c.value===m[k])c.checked=true})});
if(P.get('v'))f.querySelector('[value=Vergleichsangebot]').checked=true;
function art(){return f.querySelector('[name=w]:checked').value}
function kopf(){var v=art()==='Vergleichsangebot';document.getElementById('kh').textContent=v?'Vergleichsangebot anfragen':'Sagen Sie uns, was Sie brauchen.';document.getElementById('kl').textContent=v?'Wählen Sie die Artikel aus, die Sie regelmäßig brauchen. Je genauer Sie Größe und Menge angeben, desto besser können Sie vergleichen.':'Wählen Sie die Artikel aus und nennen Sie eine ungefähre Menge. Den Rest klären wir mit Ihnen.'}
kopf();f.querySelectorAll('[name=w]').forEach(function(r){r.addEventListener('change',kopf)});
if(P.get('n'))f.elements.n.value=P.get('n').slice(0,2500);
if(P.get('q'))f.elements.q.value=P.get('q').slice(0,60);
f.addEventListener('submit',function(e){e.preventDefault();var x=function(k){return f.elements[k].value.trim()};if(x('web'))return;
var ps=B.filter(function(c){return c.checked}).map(function(c){return c.value}).join(', ');
var bt=art()+' über die Website';
var body='Anfrage: '+art()+'\nUnternehmen: '+x('u')+'\nAnsprechpartner: '+x('a')+'\nLieferort: '+x('o')+'\nE-Mail: '+x('m')+(x('t')?'\nTelefon: '+x('t'):'')+(ps?'\nArtikel: '+ps:'')+(x('q')?'\nBestellung: '+x('q'):'')+'\n\n'+x('n');
var fb=document.getElementById('fb'),ft=document.getElementById('fbt');
if(fb&&ft){ft.value='An: info@sl-verpackungen.de\nBetreff: '+bt+'\n\n'+body;fb.hidden=false}
location.href='mailto:info@sl-verpackungen.de?subject='+encodeURIComponent(bt)+'&body='+encodeURIComponent(body)});
var c=document.getElementById('fbc');if(c)c.addEventListener('click',function(){var t=document.getElementById('fbt');t.select();try{navigator.clipboard.writeText(t.value);c.textContent='Kopiert'}catch(x){document.execCommand('copy');c.textContent='Kopiert'}});
})();
