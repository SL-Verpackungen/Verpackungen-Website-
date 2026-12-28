(function(){var mb=document.getElementById('mb'),nv=document.getElementById('nv');
if(mb)mb.addEventListener('click',function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
var f=document.getElementById('f');if(!f)return;
var m={stretchfolie:'Stretchfolie',klebeband:'Klebeband',kartons:'Kartons und Kartonagen',kartonagen:'Kartons und Kartonagen',zubehoer:'Verpackungszubehör'},q=new URLSearchParams(location.search).get('p');
if(q&&m[q])f.elements.p.value=m[q];
f.addEventListener('submit',function(e){e.preventDefault();var x=function(k){return f.elements[k].value.trim()};if(x('web'))return;
location.href='mailto:info@sl-verpackungen.de?subject='+encodeURIComponent('Angebotsanfrage über die Website')+'&body='+encodeURIComponent('Unternehmen: '+x('u')+'\nAnsprechpartner: '+x('a')+'\nE-Mail: '+x('m')+'\nTelefon: '+x('t')+'\nProdukt: '+x('p')+'\nMenge: '+x('q')+'\nBisheriger Einkaufspreis: '+x('e')+'\n\n'+x('n'))})})();
