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
