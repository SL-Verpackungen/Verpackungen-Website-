(function(){
var f=document.getElementById('vp');if(!f)return;
var out=document.getElementById('vpo'),K=window.SL_KARTONS||[],TA=window.SL_TASCHEN||[],ran=false;
var ART={
 flach:{n:'Bücher, Papier, flache Ware',pad:10},
 textil:{n:'Textilien, weiche Ware',pad:0},
 robust:{n:'Robuste Ware',pad:10},
 normal:{n:'Normal empfindliche Ware',pad:20},
 klein:{n:'Schüttgut und Kleinteile',pad:10},
 metall:{n:'Metall- und Maschinenteile',pad:20},
 elektronik:{n:'Elektronik, Technik',pad:50},
 glas:{n:'Glas, Keramik, Zerbrechliches',pad:50},
 flaschen:{n:'Flaschen, Flüssigkeiten',pad:50}};
var WEG={paket:'Paketdienst',palette:'Palette, Spedition',selbst:'eigener Transport'};
function num(v,k){var m=/^\s*(\d[\d.,\s]*?)\s*(mm|cm|m|kg|g)?\s*$/i.exec(String(v||''));if(!m)return 0;
 var z=m[1].replace(/\s/g,''),u=(m[2]||'').toLowerCase();
 if(z.indexOf(',')>=0&&z.indexOf('.')>=0)z=z.lastIndexOf(',')>z.lastIndexOf('.')?z.replace(/\./g,'').replace(',','.'):z.replace(/,/g,'');
 else if(!k&&/^\d{1,3}(\.\d{3})+$/.test(z))z=z.replace(/\./g,'');
 else z=z.replace(',','.');
 if(!/^\d+(\.\d+)?$/.test(z))return 0;z=parseFloat(z);
 if(k){if(u&&u!=='kg'&&u!=='g')return 0;return u==='g'?z/1000:z}
 if(u==='kg'||u==='g')return 0;return u==='cm'?z*10:u==='m'?z*1000:z}
function fmt(n,d){return n.toLocaleString('de-DE',{maximumFractionDigits:d||0})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function val(n){var e=f.querySelector('[name='+n+']:checked');return e?e.value:''}
function on(n){return f.elements[n].checked}
function desc(a,b){return b-a}

function plan(d){
 var a=ART[d.art],S=[],hint=[],bruch=d.art==='glas'||d.art==='flaschen'||d.art==='elektronik',fl=d.art==='flaschen';
 var need=[d.l+2*a.pad,d.b+2*a.pad].sort(desc),nh=d.h+2*a.pad,nv=need[0]*need[1]*nh;
 function add(t,items,note){if(items.length)S.push({t:t,items:items,note:note})}
 function it(n,w,o){o=o||{};return{n:n,w:w,off:!!o.off,r:o.r||'',q:o.q||n,d:o.d||''}}

 /* Außenmaß geschätzt: Innenmaß plus Wandstärke */
 function aus(l,b,h,z){var w=z?14:8;return[l+w,b+w,h+2*w].join()}
 /* 1 Schützen */
 var p=[];
 if(d.art==='elektronik')p.push(it('Antistatische Luftpolsterfolie','Ware rundum mehrlagig einwickeln. Schützt vor Stößen und verhindert, dass sich die Folie auflädt.'),it('Rollenwellpappe','Als feste Zwischenlage, wenn mehrere Teile im Karton liegen.',{off:true}));
 if(d.art==='glas')p.push(it('Luftpolsterfolie','Jedes Teil einzeln und mehrlagig einwickeln.'),it('Rollenwellpappe','Als zweite Lage oder Trennung zwischen den Teilen.'),it('Seidenpapier','Direkt an der Oberfläche, damit nichts verkratzt.',{off:true}));
 if(fl)p.push(it('Rollenwellpappe','Jede Flasche einzeln, damit sich die Flaschen nicht berühren.'),it('Folienbeutel als Auslaufschutz','Falls eine Flasche undicht wird, bleibt der Karton trocken.'));
 if(d.art==='metall')p.push(it('Rollenwellpappe','Kanten und Ecken einwickeln, damit sie den Karton nicht durchstoßen.'),it('Ölpapier','Zwischenlage bei blanken Metallflächen.',{off:true}));
 if(d.art==='normal')p.push(it('Luftpolsterfolie','Ware einmal rundum einwickeln.'));
 if(d.art==='klein')p.push(it('Druckverschlussbeutel','Lose Teile zuerst in Beutel packen. Lose Ware drückt den Karton auf.'));
 if(d.nass&&!fl)p.push(it('Folienbeutel','Hält die Ware auch dann trocken, wenn der Karton nass wird.'));
 add('Ware schützen',p);

 /* 2 Verpacken: Tasche oder Karton */
 var v=[],typ=d.art==='textil'?'folie':d.art==='flach'?'wellpappe':(d.art==='klein'||d.art==='normal'||d.art==='robust')?'luftpolster':'';
 var maxH=typ==='folie'?80:typ==='wellpappe'?50:30,maxKg=typ==='luftpolster'?1:typ==='folie'?2:3;
 if(typ&&d.weg!=='palette'&&d.h<=maxH&&d.kg<=maxKg){
  var x=[d.l+d.h+10,d.b+d.h+10].sort(desc);
  var t=TA.filter(function(k){var s=[k.a,k.b].sort(desc);return k.t===typ&&s[0]>=x[0]&&s[1]>=x[1]}).sort(function(m,n){return m.a*m.b-n.a*n.b})[0];
  var nm={folie:'Folientasche',wellpappe:'Versandtasche aus Wellpappe',luftpolster:'Luftpolstertasche'}[typ];
  if(t)v.push(it(nm+' '+t.a+' × '+t.b+' mm','Schneller gepackt als ein Karton, spart Füllmaterial.',{r:'tasche',d:[t.a,t.b,Math.max(10,d.h+4)].join()}));
 }
 if(fl&&d.kg<=30)v.push(it('Flaschenversandkarton, geprüft','Hält jede Flasche an ihrem Platz. Schreiben Sie dazu, wie viele Flaschen in ein Paket sollen, dann suchen wir die Ausführung heraus.',{r:'karton',d:aus(need[0],need[1],nh,1)}));
 var stark=bruch||d.kg>15;
 var c=K.filter(function(k){
  if(stark&&k.w!=='zweiwellig')return false;if(d.kg>30)return false;
  if(d.oben){var s=[k.l,k.b].sort(desc);return s[0]>=need[0]&&s[1]>=need[1]&&k.h>=nh}
  var q=[k.l,k.b,k.h].sort(desc),n=need.concat(nh).sort(desc);return q[0]>=n[0]&&q[1]>=n[1]&&q[2]>=n[2]
 }).map(function(k){var o=k.l*k.b*k.h;return{k:k,o:o}}).sort(function(m,n){return m.o-n.o}).slice(0,v.length?2:3);
 c.forEach(function(z){v.push(it('Karton '+z.k.l+' × '+z.k.b+' × '+z.k.h+' mm',z.k.w.charAt(0).toUpperCase()+z.k.w.slice(1)+(z.k.i?', '+z.k.i:'')+'. Innenmaß.',{r:'karton',d:aus(z.k.l,z.k.b,z.k.h,z.k.w==='zweiwellig')}))});
 v.push(it('Karton nach Maß',(c.length&&c[0].o>nv*1.6?'Lohnt sich hier, die Standardkartons sind deutlich größer als nötig. ':'')+'Innenmaß mindestens '+need.map(function(q){return fmt(q)}).join(' × ')+' × '+fmt(nh)+' mm, '+(stark?'zweiwellig':'einwellig')+'.',{r:'karton',d:aus(need[0],need[1],nh,stark),q:'Sonderanfrage Karton nach Maß, Innenmaß mind. '+need.join(' x ')+' x '+nh+' mm, '+(stark?'zweiwellig':'einwellig')}));
 if(d.weg!=='paket')v.push(it(d.weg==='palette'?'Ohne Karton direkt auf die Palette':'Ohne Karton transportieren','Für große, stabile Teile, die nichts abbekommen können.',{r:'ohne'}));
 if(v[0].r==='tasche'||(fl&&d.kg<=30))v[0].best='Passt am besten';else if(c.length)v[0].best=c[0].o<=nv*1.6?'Passt am besten':'Kleinste passende Größe';
 add('Verpacken',v,'Wählen Sie eine Verpackung. Unser Vorschlag steht oben, das nötige Polster ist schon eingerechnet.');

 /* 3 Auffüllen */
 var u=[];
 if(d.art==='textil')u=[];
 else if(d.art==='elektronik')u.push(it('Luftpolsterfolie oder Papier zum Ausfüllen','Bis sich nichts mehr bewegt. DPD rät bei Elektronik von Polystyrol-Chips ab.'));
 else if(bruch||d.kg>10)u.push(it('Packpapier, fest geknüllt','Trägt auch schwere Ware. Lose Chips geben unter Gewicht nach.'));
 else u.push(it('Schrenzpapier','Günstiges Recyclingpapier zum Ausstopfen.'),it('Verpackungschips','Schneller, wenn viel Hohlraum übrig ist.',{off:true}));
 u.forEach(function(z){z.k=1});add('Hohlräume füllen',u,'Rütteltest: Im Karton darf sich nichts bewegen.');

 /* 4 Verschließen */
 var s=[];
 if(d.kg>25)s.push(it('PVC-Klebeband, 75 mm','Verstärkter H-Verschluss: Mitte, beide Seitenkanten und Querstreifen, oben und unten.'),it('Filamentklebeband','Zusätzlich um den Karton, nimmt den Zug auf.'));
 else if(d.kg>12)s.push(it('PVC-Klebeband, 50 mm','H-Verschluss: Mitte und beide Seitenkanten verkleben, oben und unten.'));
 else s.push(it('PP-Klebeband, 50 mm',bruch?'H-Verschluss: Mitte und beide Seitenkanten verkleben, oben und unten.':'Ein Streifen über die Mitte, oben und unten, auf jeder Seite über die Kante gezogen.'));
 if(d.logo)s.push(it('Bedrucktes Klebeband mit Ihrem Logo','Statt des neutralen Bandes, ab 48 Rollen.'));
 s.forEach(function(z){z.k=1});add('Verschließen',s);

 /* 5 Kennzeichnen */
 var e=[];
 if(d.art==='glas'||fl)e.push(it('Hinweis „Vorsicht Glas!“','Als rotes Warnklebeband, gut sichtbar außen.'));
 if(d.art==='elektronik')e.push(it('Hinweis „Vorsicht zerbrechlich!“','Als rotes Warnklebeband, gut sichtbar außen.'));
 if(d.oben||fl)e.push(it('Hinweis „Nicht stürzen, oben“','Zeigt mit Pfeilen, wo oben ist.'));
 if(d.nass)e.push(it('Hinweis „Vor Nässe schützen!“','Als rotes Warnklebeband, gut sichtbar außen.'));
 add('Kennzeichnen',e,'Hinweise ersetzen kein Polster. In automatischen Sortieranlagen werden sie nicht immer beachtet.');

 /* 6 Palette */
 var g=[];
 if(d.weg==='palette'){
  g.push(it('Handstretchfolie '+(d.wert?'schwarz, ':'')+(d.kg>15||d.art==='metall'||d.wert?'23 µm':'20 µm')+', 500 mm',d.wert?'Hält die Ladung und verdeckt die Ware.':'Unten beginnen und die Palette mit einwickeln.'));
  var hv=d.kg>15||d.art==='metall';
  g.push(it('Umreifungsband aus PP',hv?'Bei schwerer Ladung zusätzlich zur Folie.':'Nur nötig, wenn die Ladung hoch oder schwer wird.',{off:!hv}),it('Kantenschutzwinkel','Damit das Band nicht in den Karton schneidet.',{off:!hv}));
 }else if(d.weg==='selbst')g.push(it('Bündelfolie, 100 mm','Mehrere Kartons oder lange Teile zusammenhalten.',{off:true}));
 add(d.weg==='palette'?'Palette sichern':'Bündeln',g);

 /* 7 Papiere */
 if(d.schein)add('Papiere',[it('Begleitpapiertasche','Außen aufkleben, damit Lieferschein oder Rechnung sofort zur Hand sind.')]);

 if(d.kg/(d.l*d.b*d.h/1e6)>12)hint.push('Das Gewicht passt nicht zur Größe. Bitte prüfen Sie Maße und Gewicht noch einmal.');
 if(d.weg==='paket'&&d.kg>31.5)hint.push(d.kg>70?'Mit '+fmt(d.kg,1)+' kg nimmt kein großer Paketdienst die Sendung an. Wählen Sie den Versand auf Palette oder teilen Sie die Ware auf.':'DHL, DPD und Hermes nehmen Pakete nur bis 31,5 kg an, GLS bis 40 kg und UPS bis 70 kg. Vielleicht lässt sich die Ware aufteilen.');
 if(fl)hint.push('Enthält die Ware brennbare oder ätzende Stoffe, gelten Gefahrgutregeln. Das klären Sie bitte vor dem Versand mit dem Transportdienst.');
 if(d.kg>30&&!fl)hint.push('Über 30 kg schlagen wir keinen Standardkarton vor, sondern prüfen die Verpackung mit Ihnen.');
 return{S:S,hint:hint}
}

function read(){return{art:val('art'),weg:val('weg'),l:num(f.elements.l.value),b:num(f.elements.b.value),h:num(f.elements.h.value),kg:num(f.elements.kg.value,1),q:f.elements.q.value.trim(),oben:on('oben'),nass:on('nass'),wert:on('wert'),schein:on('schein'),logo:on('logo')}}

function run(e){
 if(e&&e.preventDefault)e.preventDefault();
 var d=read();
 var fe=[];if(!ART[d.art])fe.push('was Sie verschicken');if(!(d.l>0))fe.push('die Länge');if(!(d.b>0))fe.push('die Breite');if(!(d.h>0))fe.push('die Höhe');if(!(d.kg>0))fe.push('das Gewicht');if(!WEG[d.weg])fe.push('den Versandweg');
 function stop(t,x){ran=false;out.innerHTML='<div class="info"><strong>'+t+'</strong><p>'+x+'</p></div>';if(e)out.scrollIntoView({block:'center'})}
 if(fe.length)return stop('Es fehlt noch etwas','Bitte geben Sie noch an: '+fe.join(', ')+'.');
 if(Math.max(d.l,d.b,d.h)>3000||d.kg>2000)return stop('Das ist sehr groß','Über 3 Meter oder 2.000 kg planen wir lieber persönlich mit Ihnen. Rufen Sie uns an: 01639 602938.');
 ran=true;
 var r=plan(d),h='<h2>Ihr Verpackungsplan</h2><p style="margin:16px 0 0">'+esc(ART[d.art].n)+', '+fmt(d.l)+' × '+fmt(d.b)+' × '+fmt(d.h)+' mm, '+fmt(d.kg,1)+' kg, '+WEG[d.weg]+'. Haken raus bei allem, was Sie nicht brauchen.</p>';

 if(Math.max(d.l,d.b,d.h)<=60)h+='<div class="tip"><strong>Meinten Sie Zentimeter?</strong><p>Wir haben '+fmt(d.l,1)+' × '+fmt(d.b,1)+' × '+fmt(d.h,1)+' Millimeter gelesen. <button type="button" class="lnk" id="vpcm">In Zentimeter ändern</button></p></div>';
 r.hint.forEach(function(x){h+='<div class="tip"><strong>Bitte beachten</strong><p>'+esc(x)+'</p></div>'});
 h+='<ol class="vps">';
 r.S.forEach(function(s,i){
  var first=true;
  h+='<li data-s="'+i+'"><h3>'+s.t+'</h3>'+(s.note?'<p class="note">'+esc(s.note)+'</p>':'');
  s.items.forEach(function(x,j){
   var id='v'+i+'_'+j,rad=!!x.r,ck=rad?first:!x.off;if(rad)first=false;
   h+='<label class="pick" for="'+id+'"><input id="'+id+'" type="'+(rad?'radio':'checkbox')+'" name="'+(rad?'vpk':id)+'" data-r="'+x.r+'" data-k="'+(x.k||'')+'" data-d="'+x.d+'" data-q="'+esc(x.q)+'"'+(ck?' checked':'')+'><span><strong>'+esc(x.n)+'</strong>'+(x.best?'<em>'+x.best+'</em>':'')+'<br>'+esc(x.w)+'</span></label>';
  });
  h+='</li>';
 });
 h+='</ol><div id="vpd"></div><div class="inl"><p><strong id="vpn"></strong><br>Alles landet in Ihrer Anfrage. Dort tragen Sie nur noch Ihre Kontaktdaten ein.</p><div class="vpb"><a class="btn" id="vpa" href="kontakt.html">Diesen Plan anfragen</a><a class="lnk" id="vpw" target="_blank" rel="noopener" href="https://wa.me/491639602938">Per WhatsApp senden</a></div></div><div class="tip"><strong>Packen bei Ihnen verschiedene Leute?</strong><p>Drucken Sie eine Packkarte dazu. Karton, Polster und Verschluss sind schon eingetragen. <a id="vpp" href="packkarte.html">Packkarte drucken</a></p></div>'+
 '<p class="note">Der Plan ist eine Orientierung und keine Verpackungsprüfung. Es gelten die Bedingungen Ihres Transportdienstes. Für Leerraum in Versandverpackungen gilt in der EU künftig eine Grenze von 50 %, frühestens ab 2030. <a href="leerraum-verpackung-ppwr.html">Mehr dazu</a></p>';
 out.innerHTML=h;upd();var cm=document.getElementById('vpcm');if(cm)cm.addEventListener('click',function(){['l','b','h'].forEach(function(k){f.elements[k].value=String(Math.round(num(f.elements[k].value)*100)/10).replace('.',',')});run(1)});
 if(e)out.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
/* Tasche oder ohne Karton gewählt: Füllmaterial und Klebeband ausblenden */
function upd(){
 var v=out.querySelector('[name=vpk]:checked'),nk=v&&v.getAttribute('data-r')!=='karton',L=[],d=read();
 out.querySelectorAll('.vps>li').forEach(function(li){
  var k=li.querySelectorAll('[data-k="1"]');if(k.length)li.hidden=!!nk;
  if(li.hidden)return;
  var a=[];li.querySelectorAll('input:checked').forEach(function(i){a.push(i.getAttribute('data-q'))});
  if(a.length)L.push(li.querySelector('h3').textContent+': '+a.join('; '));
 });
 var pd=document.getElementById('vpd'),dm=v&&v.getAttribute('data-d');
 if(pd){pd.innerHTML='';if(d.weg==='paket'&&dm&&window.SL_DIENSTE){dm=dm.split(',').map(function(q){return q/10});
  pd.innerHTML='<h3 style="margin-bottom:8px">Welcher Paketdienst nimmt das?</h3><p class="note">Mit der gewählten Verpackung etwa '+dm.map(function(q){return fmt(q,1)}).join(' × ')+' cm außen, geschätzt. Beim Gewicht zählt die Verpackung mit.</p>'+window.SL_DIENSTE_HTML(window.SL_DIENSTE(dm[0],dm[1],dm[2],d.kg))+'<p class="note"><a href="paketdienste.html">Alle Vorgaben der Paketdienste</a></p>'}}
 var n=0;out.querySelectorAll('.vps>li:not([hidden]) input:checked').forEach(function(){n++});
 var ex=[];if(d.oben)ex.push('muss aufrecht stehen');if(d.nass)ex.push('vor Nässe schützen');if(d.wert)ex.push('wertvoll');if(d.logo)ex.push('mit eigenem Logo');
 var m='Anfrage aus dem Verpackungsplaner\nWare: '+ART[d.art].n+'\nMaße (L x B x H): '+fmt(d.l)+' x '+fmt(d.b)+' x '+fmt(d.h)+' mm\nGewicht: '+fmt(d.kg,1)+' kg\nVersand: '+WEG[d.weg]+(ex.length?'\nBesonderes: '+ex.join(', '):'')+'\n\nGewünschtes Material\n'+L.join('\n').replace(/×/g,'x');
 document.getElementById('vpn').textContent=n+(n===1?' Artikel ausgewählt':' Artikel ausgewählt');
 document.getElementById('vpw').setAttribute('href','https://wa.me/491639602938?text='+encodeURIComponent(m+(d.q?'\nMenge: '+d.q+' Sendungen im Monat':'')+'\n\nFirma: \nLieferort: '));
 var A=L.join('\n'),pk={po:[]},km=/Karton (\d+ × \d+ × \d+)/.exec(v?v.getAttribute('data-q'):'');
 if(v){var vt=v.parentNode.textContent;pk.kg=km?km[1]:v.getAttribute('data-r')==='karton'?'nach Maß':v.parentNode.querySelector('strong').textContent;if(km)pk.kw=/[Zz]weiwellig/.test(vt)?'zweiwellig':/[Ee]inwellig/.test(vt)?'einwellig':''}
 if(/Luftpolster(folie|kissen)/.test(A))pk.po.push('Luftpolsterfolie');if(/papier/i.test(A.replace(/Papiere:.*|Begleitpapier\w*/g,'')))pk.po.push('Papier');if(/Rollenwellpappe/.test(A))pk.po.push('Wellpappe');if(/chips/i.test(A))pk.po.push('Chips');
 var az=[];if(d.oben)az.push('Muss aufrecht stehen');if(d.nass)az.push('Vor Nässe schützen');if(d.schein)az.push('Lieferschein außen');az.forEach(function(t,q){pk['ac'+(q?q+1:'')]=t});
 if(!nk){pk.v=d.kg<=12?'nur Mitte':d.kg<=25?'Mitte und Kanten':'plus quer'}
 var pj=JSON.stringify(pk),pp=document.getElementById('vpp');pp.setAttribute('href','packkarte.html?d='+encodeURIComponent(pj));pp.onclick=function(){try{sessionStorage.setItem('slpk',pj)}catch(x){}};
 document.getElementById('vpa').setAttribute('href','kontakt.html?p=sonstiges'+(d.q?'&q='+encodeURIComponent(d.q+' Sendungen im Monat'):'')+'&n='+encodeURIComponent(m));
}
f.addEventListener('submit',run);
f.addEventListener('change',function(){if(ran)run()});
out.addEventListener('change',upd);
window.SL_PLAN=plan;window.SL_NUM=num;
/* Start von der Startseite: Angaben übernehmen und Plan sofort zeigen */
var sq='';try{sq=sessionStorage.getItem('slp')||'';sessionStorage.removeItem('slp')}catch(x){}
var P=new URLSearchParams(location.search.length>1?location.search:sq);
if(P.get('art')){['art','weg'].forEach(function(n){[].slice.call(f.querySelectorAll('[name='+n+']')).forEach(function(r){r.checked=r.value===P.get(n)})});['l','b','h','kg'].forEach(function(k){f.elements[k].value=(P.get(k)||'').slice(0,12)});setTimeout(function(){run(1)},60)}
})();
