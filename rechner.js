(function(){
function num(v){v=parseFloat(String(v||'').replace(',','.'));return isFinite(v)?v:NaN}
function fmt(n,d){return n.toLocaleString('de-DE',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?0:d})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- Stretchfolien-Rechner ---------- */
var sf=document.getElementById('sf');
if(sf){
 var sout=document.getElementById('sout'),D=0.92;
 function calc(p){
  var e=function(k){return num(sf.elements[p+k].value)};
  var pr=e('p'),w=e('w')/1000,t=e('t'),L=e('l'),g=e('g');
  if(!(pr>0&&w>0&&t>0)||!(L>0||g>0))return null;
  var calcd='';
  if(!(g>0)){g=L*w*t*D/1000;calcd='Gewicht'}
  if(!(L>0)){L=g*1000/(w*t*D);calcd='Länge'}
  return{pr:pr,w:w,t:t,L:L,g:g,kg:pr/g,m:pr/L,m2:pr/(L*w),calcd:calcd};
 }
 function col(n,r){
  if(!r)return '<div class="opt"><h3>Angebot '+n+'</h3><p class="note">Bitte Preis, Breite, Dicke und Länge oder Nettogewicht eintragen.</p></div>';
  return '<div class="opt"><h3>Angebot '+n+'</h3><div class="tw" style="margin:0"><table class="cmp" style="min-width:0"><tbody><tr><th scope="row">Kilopreis</th><td><strong>'+fmt(r.kg,2)+' € je kg</strong></td></tr><tr><th scope="row">Meterpreis</th><td>'+fmt(r.m,3)+' € je m</td></tr><tr><th scope="row">Preis je m²</th><td>'+fmt(r.m2,3)+' €</td></tr><tr><th scope="row">Länge</th><td>'+fmt(r.L,0)+' m'+(r.calcd==='Länge'?' (berechnet)':'')+'</td></tr><tr><th scope="row">Nettogewicht</th><td>'+fmt(r.g,2)+' kg'+(r.calcd==='Gewicht'?' (berechnet)':'')+'</td></tr></tbody></table></div></div>';
 }
 function srun(e){
  if(e)e.preventDefault();
  var a=calc('a'),b=calc('b'),h=col('A',a)+col('B',b);
  if(a&&b){
   var d=(a.kg-b.kg)/Math.max(a.kg,b.kg)*100;
   h+='<div class="info"><strong>Vergleich</strong><p>'+(Math.abs(d)<1?'Beide Angebote kosten pro Kilo praktisch dasselbe.':'Angebot '+(d<0?'A':'B')+' ist pro Kilo etwa '+fmt(Math.abs(d),0)+' % günstiger.')+' Der Kilopreis vergleicht das Material. Ob die Folie auf Ihrer Palette gleich gut hält, hängt von Dicke und Dehnung ab.</p></div>';
  }
  h+='<p class="note">Berechnete Werte sind Näherungen mit 0,92 g/cm³ Foliendichte. Maßgeblich sind die Angaben des Herstellers.</p>';
  if(a||b)h+='<div class="acts" style="margin-top:24px"><a class="btn" href="kontakt.html?p=stretchfolie&n='+encodeURIComponent('Anfrage aus dem Kilopreis-Rechner.'+(a?'\nAngebot A: '+fmt(a.pr,2)+' EUR je Rolle, '+fmt(a.w*1000)+' mm, '+fmt(a.t)+' my, '+fmt(a.kg,2)+' EUR/kg':'')+(b?'\nAngebot B: '+fmt(b.pr,2)+' EUR je Rolle, '+fmt(b.w*1000)+' mm, '+fmt(b.t)+' my, '+fmt(b.kg,2)+' EUR/kg':'')+'\nBitte prüfen Sie, ob Sie günstiger liefern können.')+'">Vergleichsangebot anfragen</a></div>';
  sout.innerHTML=h;
 }
 sf.addEventListener('submit',srun);
}
})();
