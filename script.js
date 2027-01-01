(function(){var mb=document.getElementById('mb'),nv=document.getElementById('nv');
if(mb)mb.addEventListener('click',function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="kontakt.html?"]');if(a)try{sessionStorage.setItem('slq',a.getAttribute('href').split('?')[1])}catch(x){}});
document.querySelectorAll('form.sel').forEach(function(s){s.addEventListener('submit',function(e){e.preventDefault();
var c=[].slice.call(document.querySelectorAll('form.sel input:checked')),o=s.querySelector('.selm');if(!c.length){o.textContent='Bitte wählen Sie mindestens einen Artikel aus.';return}
var k=[];c.forEach(function(i){var v=i.getAttribute('data-c');if(k.indexOf(v)<0)k.push(v)});
var u='v=1&p='+k.join(',')+'&n='+encodeURIComponent('Branche: '+s.getAttribute('data-b')+'\n\nArtikel und Menge:\n'+c.map(function(i){return i.value+': '}).join('\n'));
try{sessionStorage.setItem('slq',u)}catch(x){}location.href='kontakt.html?'+u})});
var ph=document.getElementById('ph');if(ph)ph.addEventListener('submit',function(e){e.preventDefault();var o=ph.querySelector('.er'),q=null;
['l','b','h','kg'].forEach(function(k){var x=ph.elements[k],s=!/[1-9]/.test(x.value);x.setAttribute('aria-invalid',s);if(s)q=q||x});
if(q){o.textContent='Bitte alle drei Maße und das Gewicht eintragen.';q.focus();return}o.textContent='';
var u=['art','weg','l','b','h','kg'].map(function(k){return k+'='+encodeURIComponent(ph.elements[k].value.trim())}).join('&');try{sessionStorage.setItem('slp',u)}catch(x){}location.href='verpackungsplaner.html?'+u});
})();
