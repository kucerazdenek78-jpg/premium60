/* PREMIUM 60 – úvod: dekory, otevírání a zamykání dveří, výběr prodejce (data z prodejci.js) */
{
const $=i=>document.getElementById(i),all=(s,f)=>document.querySelectorAll(s).forEach(f);
const D=[['cerna','Černá perleť','#a9cbea','#4d83b3','#0b263c'],['antracit','Antracit','#eeb49c','#a8644a','#1d120d'],['orech','Ořech','#ecc04a','#a87a14','#1f1604'],['dub','Dub','#164a43','#0c2f2a','#ffffff'],['wenge','Světlé wenge','#7a1f33','#4d1020','#ffffff'],['bila','Bílá','#1f46d8','#142f96','#ffffff']];
const img=k=>`img/dvere/${k}.webp`;D.forEach(d=>{new Image().src=img(d[0])});
document.querySelector('.sw').innerHTML=D.map((d,i)=>`<button type="button" data-i="${i}" aria-label="${d[1]}" style="background-image:url(${img(d[0])})"></button>`).join('')+'<span id="nm"></span>';
$('oD').innerHTML=D.map((d,i)=>`<label><input type="radio" id="d${i}" name="d" value="${i}" ${i?'':'checked'}><i style="background-image:url(${img(d[0])})"></i><span>${d[1]}</span></label>`).join('');
const val=()=>+document.querySelector('[name=d]:checked').value;
const draw=()=>{const d=D[val()],s=document.documentElement.style;s.setProperty('--wall',d[2]);s.setProperty('--floor',d[3]);s.setProperty('--ink',d[4]);
 all('[data-d]',e=>e.src=img(d[0]));all('.sw button',b=>b.setAttribute('aria-pressed',D[b.dataset.i]===d));$('nm').textContent=d[1]+', skladem'};
const pins=[13,20,42.5,46.5,50.5,80,87],fix=[8,24,40,57,74,91];
$('cut').innerHTML=pins.map(y=>`<i class="pin a" style="top:${y}%"></i>`).join('')+'<i class="pin t"></i>'+fix.map(y=>`<i class="pin p" style="top:${y}%"></i>`).join('')+'<span class="leaf"><img data-d alt="Křídlo dveří se zamykacími čepy"></span>';
$('lock').onclick=()=>{$('lock').textContent=$('cut').classList.toggle('free')?'Zamknout':'Odemknout'};
/* silvestrovské video je první jen do 1. 1. 2027, pak se zařadí na konec */
if(new Date()>=new Date(2027,0,2)){const s=document.querySelector('[data-v=silvestr]').closest('figure');s.parentNode.append(s)}
all('[data-v]',b=>b.onclick=()=>{all('.vids video',x=>x.pause());const v=document.createElement('video'),n=b.dataset.v;v.controls=v.playsInline=true;v.poster=`video/${n}-2.webp`;v.src=`video/${n}-2.mp4`;v.setAttribute('aria-label',b.getAttribute('aria-label').replace('Přehrát v','V'));v.onplay=()=>all('.vids video',x=>x!==v&&x.pause());b.replaceWith(v);v.focus();v.play().catch(()=>{})});
$('door').onclick=$('hint').onclick=()=>{const o=$('door').classList.toggle('open');$('door').setAttribute('aria-pressed',o);$('door').setAttribute('aria-label',o?'Zavřít dveře':'Otevřít dveře');$('hint').textContent=o?'Zavři je':'Otevři je'};
all('.sw button',b=>b.onclick=()=>{$('d'+b.dataset.i).checked=true;draw()});
$('f').onchange=draw;$('f').onsubmit=e=>e.preventDefault();
/* prodejci: stejný seznam jako prodejci.js na dnešním webu */
const P=window.PRODEJCI,A=(h,t)=>`<a href="${h}"${/^http/.test(h)?' target="_blank" rel="noopener"':''}>${t}</a>`,num=s=>s.replace(/[^+0-9]/g,'');
$('pick').innerHTML=P.map((p,i)=>`<button type="button" data-p="${i}">${p.kraj}${p.krajPozn?' '+p.krajPozn:''}<small>${p.nazev}</small></button>`).join('');
const pick=i=>{const p=P[i];all('#pick button',b=>b.setAttribute('aria-pressed',+b.dataset.p===i));
 all('.p-map path',e=>e.classList.toggle('sel',(p.mapa_kraje||[p.kraj]).includes(e.dataset.kraj)));
 const r=[['Adresa',A(p.mapa,p.adresa)],['Telefon',A('tel:'+num(p.telefon),p.telefon)+'<br>'+p.telefonDoba],p.whatsapp&&['WhatsApp',A('https://wa.me/'+p.whatsapp,'Napsat zprávu')],['E-mail',A('mailto:'+p.email,p.email)],p.oblast&&['Montáž',p.oblast.join(', ')],['Provozuje',p.provozovatel]].filter(Boolean);
 $('dealer').innerHTML=`<div><h3>${p.nazev}</h3><p>${p.podtitul}</p><dl>${r.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></div><div>${p.vyhody?`<h3 style="font-size:19px">Služby prodejce</h3><ul class="free4">${p.vyhody.map(v=>`<li>${v}</li>`).join('')}</ul>`:''}<p style="margin-top:${p.vyhody?20:0}px">Místní akční cenu najdeš ${A(p.akce,'na webu prodejce')}.</p><div class="go"><a class="btn" href="${p.poptavka}" target="_blank" rel="noopener">Poptávka u prodejce</a><a class="btn l" href="tel:${num(p.telefon)}">Zavolat</a></div></div>`};
all('#pick button',b=>b.onclick=()=>pick(+b.dataset.p));
all('.p-map path.on',e=>{const i=P.findIndex(p=>(p.mapa_kraje||[p.kraj]).includes(e.dataset.kraj)),go=()=>pick(i);e.onclick=go;e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();go()}}});
pick(0);draw();
}
