/* PAKETDIENSTE: Grenzen Stand Dezember 2026, Maße in cm, Gewicht in kg.
   Ändert ein Dienst seine Regeln, hier und auf paketdienste.html anpassen. */
(function(){
function fmt(n,d){return n.toLocaleString('de-DE',{maximumFractionDigits:d||0})}
window.SL_DIENSTE=function(a,b,c,kg){
 var s=[a,b,c].sort(function(x,y){return y-x}),L=s[0],B=s[1],H=s[2],G=L+2*B+2*H,V=L*B*H/1000,R=[];
 function r(n,ok,zu,why){R.push({n:n,s:ok?(zu?'zuschlag':'ja'):'nein',w:why})}
 var mini=L<15||B<11,ok=mini?'Passt, Mindestmaß bitte beim Dienst prüfen':'Passt als normales Paket',std=L<=120&&B<=60&&H<=60;
 /* DHL */
 if(kg>31.5)r('DHL',0,0,'Höchstens 31,5 kg');
 else if(L<15||B<11||H<1)r('DHL',0,0,'Mindestens 15 × 11 × 1 cm');
 else if(L>200||G>360)r('DHL',0,0,'Höchstens 200 cm lang und 360 cm Gurtmaß');
 else r('DHL',1,!std,std?'Passt als normales Paket':'Gilt als Sperrgut');
 /* DPD */
 if(kg>31.5)r('DPD',0,0,'Höchstens 31,5 kg');
 else if(L>175||G>300)r('DPD',0,0,'Höchstens 175 cm lang und 300 cm Gurtmaß');
 else r('DPD',1,V>150,V>150?'Zuschlag ab 150 Litern Volumen':ok);
 /* GLS */
 if(kg>40)r('GLS',0,0,'Höchstens 40 kg');
 else if(L>200||B>80||H>60||G>300)r('GLS',0,0,'Höchstens 200 × 80 × 60 cm und 300 cm Gurtmaß');
 else r('GLS',1,L>=150,L>=150?'Gilt ab 150 cm als Überlänge':ok);
 /* UPS */
 if(kg>70)r('UPS',0,0,'Höchstens 70 kg');
 else if(L>274||G>400)r('UPS',0,0,'Höchstens 274 cm lang und 400 cm Gurtmaß');
 else if(G>300)r('UPS',1,1,'Gilt als großes Paket, Abrechnung mit mindestens 40 kg');
 else if(L>100||B>76||kg>=25)r('UPS',1,1,'Zuschlag für zusätzliche Handhabung');
 else r('UPS',1,0,ok);
 /* Hermes */
 if(kg>31.5)r('Hermes',0,0,'Höchstens 31,5 kg');
 else if(L<15||B<10||H<1)r('Hermes',0,0,'Mindestens 15 × 10 × 1 cm');
 else if(V>450||L>200||B>80||H>80)r('Hermes',0,0,'Höchstens 200 × 80 × 80 cm und 450 Liter');
 else r('Hermes',1,!std,std?'Passt als normales Paket':'Gilt als Sperrgut');
 return{R:R,G:G,V:V};
};
var T={ja:'Passt',zuschlag:'Mit Zuschlag',nein:'Zu groß oder zu schwer'};
window.SL_DIENSTE_HTML=function(x){return '<ul class="pdl">'+x.R.map(function(d){var t=d.s==='nein'&&d.w.indexOf('Mindestens')===0?'Zu klein':T[d.s];return '<li class="'+d.s+'"><strong>'+d.n+'</strong><b>'+t+'</b><span>'+d.w+'</span></li>'}).join('')+'</ul>'};
var f=document.getElementById('pc');if(!f)return;var o=document.getElementById('pco');
f.addEventListener('submit',function(e){
 e.preventDefault();
 var v=['l','b','h','kg'].map(function(k){return parseFloat(String(f.elements[k].value).replace(',','.'))||0});
 if(v.some(function(q){return !(q>0)})){o.innerHTML='<div class="info"><strong>Es fehlt noch etwas</strong><p>Bitte alle drei Maße und das Gewicht eintragen.</p></div>';return}
 var x=window.SL_DIENSTE(v[0],v[1],v[2],v[3]);
 o.innerHTML='<p style="margin:0 0 16px">Gurtmaß <strong>'+fmt(x.G,1)+' cm</strong>, Volumen <strong>'+fmt(x.V,1)+' Liter</strong></p>'+window.SL_DIENSTE_HTML(x);
});
})();
