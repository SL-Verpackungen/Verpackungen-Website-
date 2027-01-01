(function(){var f=document.getElementById('mf'),o=document.getElementById('ms');if(!f)return;
function z(n){var v=f.elements[n].value.replace(/\s|mm|Stück|\.(?=\d{3}(\D|$))/gi,'').replace(',','.');return /^\d+(\.\d+)?$/.test(v)?Math.round(parseFloat(v)):0}
f.addEventListener('submit',function(e){e.preventDefault();
var N={l:'die Länge',b:'die Breite',h:'die Höhe',st:'die Stückzahl'},w=[],q=null;
Object.keys(N).forEach(function(k){var x=f.elements[k],s=z(k)<1;x.setAttribute('aria-invalid',s?'true':'false');if(s){w.push(N[k]);q=q||x}});
if(q){o.textContent='Bitte geben Sie noch '+(w.length>1?w.slice(0,-1).join(', ')+' und '+w[w.length-1]:w[0])+' als Zahl an.';q.focus();return}
o.textContent='';var a=f.elements.wa.value.trim().slice(0,200);
var t='Karton nach Maß\nInnenmaß: '+z('l')+' × '+z('b')+' × '+z('h')+' mm (L × B × H)\nBauart: '+(f.elements.fc.value.indexOf('0')===0?'FEFCO ':'')+f.elements.fc.value+'\nStärke: '+f.elements.we.value+'\nStückzahl: '+z('st')+(a?'\nInhalt: '+a:'');
var u='p=kartons&n='+encodeURIComponent(t);try{sessionStorage.setItem('slq',u)}catch(x){}location.href='kontakt.html?'+u});
})();

(function(){var f=document.getElementById('mf');if(!f)return;var M=[].map.call(f.querySelectorAll('[data-mehr]'),function(x){return x.closest('label')});if(!M.length)return;
M.forEach(function(l){l.hidden=true});var b=document.createElement('button');b.type='button';b.className='lnk mehr';b.textContent='Weitere '+M.length+' Bauarten zeigen';
var w=f.querySelectorAll('.fx');w=w[w.length-1];w=w.closest('.fxl')||w.parentNode;w.insertAdjacentElement('afterend',b);
b.addEventListener('click',function(){M.forEach(function(l){l.hidden=false});b.remove();var i=M[0].querySelector('input');if(i)i.focus()})})();
