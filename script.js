const CUR='₸';
const CARS=[
{id:1,n:'Kia Rio',c:'Эконом',e:'🚗',p:25,f:82,d:120,x:22,y:34},
{id:2,n:'Hyundai Solaris',c:'Эконом',e:'🚗',p:25,f:64,d:300,x:60,y:48},
{id:3,n:'Skoda Octavia',c:'Комфорт',e:'🚘',p:35,f:91,d:240,x:40,y:72},
{id:4,n:'Toyota Camry',c:'Комфорт',e:'🚘',p:45,f:55,d:420,x:78,y:30},
{id:5,n:'Tesla Model 3',c:'Электро',e:'⚡',p:55,f:73,d:180,x:50,y:24,ev:1},
{id:6,n:'Nissan Leaf',c:'Электро',e:'⚡',p:32,f:48,d:510,x:14,y:66,ev:1},
{id:7,n:'Hyundai Creta',c:'Кроссовер',e:'🚙',p:40,f:77,d:350,x:84,y:66},
{id:8,n:'Kia Sportage',c:'Кроссовер',e:'🚙',p:48,f:88,d:90,x:34,y:48}];
const PROMO={STUDENT:.25,REIS20:.2};
let S={user:null,trips:[],theme:null};
try{Object.assign(S,JSON.parse(localStorage.getItem('reis')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('reis',JSON.stringify(S))}catch(e){}};
const $=id=>document.getElementById(id);
let filt='Все',sort='d',cur=null,pick=null;
const cats=['Все',...new Set(CARS.map(c=>c.c))];

function applyTheme(){if(S.theme)document.documentElement.dataset.theme=S.theme}
$('theme').onclick=()=>{const dark=matchMedia('(prefers-color-scheme:dark)').matches;const now=S.theme||(dark?'dark':'light');S.theme=now==='dark'?'light':'dark';applyTheme();save()};

const COL=['#e8431f','#2f6fed','#eceef2','#2b2f3a','#c4c8d0','#16a47a','#d9a521','#8a5cf6'];
const SH={'Эконом':['M12 56L18 42Q22 36 32 34L62 32L80 16Q84 12 92 12L132 12Q140 12 146 18L160 32L180 36Q190 38 190 48L190 56Z','M84 18H94V32H70ZM100 18H132L148 32H100Z'],'Комфорт':['M8 56L14 42Q18 36 30 34L66 31L84 15Q88 11 96 11L136 11Q144 11 150 17L166 31L184 36Q194 38 194 48L194 56Z','M88 17H98V31H74ZM104 17H136L152 31H104Z'],'Электро':['M10 56L16 44Q22 38 36 36L70 30Q86 14 104 14L128 14Q142 16 152 28L176 34Q192 38 192 48L192 56Z','M84 30Q92 19 106 19L126 19Q136 20 144 30Z'],'Кроссовер':['M10 58L14 40Q18 34 28 33L50 31L62 12L150 12Q158 12 162 20L170 32L186 36Q192 38 192 48L192 58Z','M66 17H96V32H56ZM102 17H148L158 32H102Z']};
function carSvg(c){const s=SH[c.c],k=COL[c.id-1];const w=cx=>`<circle cx="${cx}" cy="58" r="12" fill="#1c2233"/><circle cx="${cx}" cy="58" r="5" fill="#aab2c5"/>`;
return `<svg viewBox="0 0 200 76" aria-hidden="true"><ellipse cx="100" cy="71" rx="84" ry="4" fill="#000" opacity=".12"/><path d="${s[0]}" fill="${k}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><path d="${s[1]}" fill="#cfe3f5" stroke="rgba(0,0,0,.2)"/>${w(52)}${w(152)}<rect x="184" y="42" width="8" height="5" rx="2" fill="#ffe9a8"/></svg>`}
function carImg(c){return `<img src="photos/car-${c.id}.jpg" alt="" onerror="this.remove()">`}
function list(){let a=CARS.filter(c=>filt==='Все'||c.c===filt);
a.sort((x,y)=>sort==='p'?x.p-y.p:sort==='f'?y.f-x.f:x.d-y.d);return a}
function renderChips(){$('chips').innerHTML=cats.map(c=>`<button class="chip" aria-pressed="${c===filt}" data-c="${c}">${c}</button>`).join('')+
`<select aria-label="Сортировка" id="so"><option value="d"${sort==='d'?' selected':''}>Сначала ближайшие</option><option value="p"${sort==='p'?' selected':''}>Сначала дешёвые</option><option value="f"${sort==='f'?' selected':''}>Больше топлива</option></select>`;
$('chips').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{filt=b.dataset.c;render()});
$('so').onchange=e=>{sort=e.target.value;render()}}
function renderGrid(){$('grid').innerHTML=list().map(c=>`<div class="card"><div class="car" role="img" aria-label="${c.n}">${carSvg(c)}${carImg(c)}</div>
<h3>${c.n}</h3><div class="row"><span>${c.c}</span><span>${c.d} м от вас</span></div>
<div class="row"><span>${c.ev?'Заряд':'Топливо'}</span><span>${c.f}%</span></div><div class="bar"><i style="width:${c.f}%"></i></div>
<div class="price">${c.p} ${CUR}<small> / мин</small></div><button class="btn" data-b="${c.id}">Забронировать</button></div>`).join('');
document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>book(+b.dataset.b))}
function renderMap(){const m=$('map');m.querySelectorAll('.pin').forEach(p=>p.remove());
list().forEach(c=>{const b=document.createElement('button');b.className='pin'+(c.ev?' ev':'')+(pick===c.id?' on':'');
b.style.left=c.x+'%';b.style.top=c.y+'%';b.textContent=c.p+' '+CUR;b.setAttribute('aria-label',c.n);b.onclick=()=>{pick=c.id;renderMap();showSel()};m.insertBefore(b,$('sel'))});
$('st-n').textContent=list().length;showSel()}
function showSel(){const c=CARS.find(x=>x.id===pick),s=$('sel');if(!c||(filt!=='Все'&&c.c!==filt)){s.hidden=true;return}
s.hidden=false;s.innerHTML=`<span class="thumb">${carSvg(c)}${carImg(c)}</span><div><b>${c.n}</b><small>${c.d} м · ${c.f}% · ${c.p} ${CUR}/мин</small></div><button class="btn" id="selB">Забронировать</button>`;$('selB').onclick=()=>book(c.id)}
function renderTrips(){const t=S.trips;$('tripList').innerHTML=t.length?t.map((x,i)=>`<div class="trip"><div><b>${x.car}</b><br><small>${x.date} · ${x.tf} · ${x.sum} ${CUR}</small></div><span style="color:var(--ok)">${x.st}</span>${x.st==='Забронировано'?`<button class="btn g" data-x="${i}">Отменить</button>`:''}</div>`).join(''):
'<div class="empty">Поездок пока нет. Выберите автомобиль и забронируйте первую.</div>';
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{S.trips[+b.dataset.x].st='Отменено';save();renderTrips()})}
function render(){renderChips();renderGrid();renderMap();renderTrips();$('auth').textContent=S.user?S.user.name:'Войти'}

const RNG={m:[10,10,180,'Время в пути: '],h:[1,1,24,'Часов: '],d:[1,1,7,'Суток: ']},UN={m:' мин',h:' ч',d:' сут'};
function calc(){const c=cur,tf=$('tf').value,r=RNG[tf],v=+$('du').value;
$('du').min=r[0];$('du').max=r[2];$('du').step=tf==='m'?5:1;
$('dul').textContent=r[3]+v+UN[tf];
let s=tf==='m'?c.p*v:tf==='h'?Math.round(c.p*45*v):c.p*600*v;
if($('ins').checked)s+=500;if($('kid').checked)s+=300;
const code=$('pr').value.trim().toUpperCase(),d=PROMO[code];
$('pmsg').textContent=d?`Промокод применён: −${d*100}%`:code?'Такого промокода нет':'';
if(d)s=Math.round(s*(1-d));$('sum').textContent=s+' '+CUR;return s}
function book(id){if(!S.user){$('dLogin').showModal();return}
cur=CARS.find(c=>c.id===id);$('bt').textContent=cur.n;$('tf').value='m';$('du').value=30;$('ins').checked=$('kid').checked=false;$('pr').value='';calc();$('dBook').showModal()}
$('tf').onchange=()=>{$('du').value=RNG[$('tf').value][0]*($('tf').value==='m'?3:1);calc()};
['du','ins','kid','pr'].forEach(i=>$(i).addEventListener('input',calc));
$('doBook').onclick=()=>{const s=calc(),tf=$('tf').value,v=$('du').value;
S.trips.unshift({car:cur.n,date:new Date().toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),tf:v+UN[tf],sum:s,st:'Забронировано'});
save();$('dBook').close();renderTrips();location.hash='trips'};
$('auth').onclick=()=>{if(S.user){if(confirm('Выйти из аккаунта?')){S.user=null;save();render()}}else $('dLogin').showModal()};
$('doLogin').onclick=()=>{const n=$('nm').value.trim(),p=$('ph').value.replace(/\D/g,'');
if(!n||p.length<10){$('lerr').textContent='Введите имя и телефон не короче 10 цифр.';return}
S.user={name:n,phone:p};save();$('lerr').textContent='';$('dLogin').close();render()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
applyTheme();render();
