/* Navrhni si zahradu – Pierre design
   Vložení na web: <div id="navrhni-zahradu"></div> + tento skript.
   Skript se spustí jen na stránce, kde ten <div> je. */
(function(){
const root=document.getElementById('navrhni-zahradu');
if(!root||root.dataset.nzReady)return;root.dataset.nzReady='1';
const me=document.currentScript&&document.currentScript.src;
const BASE=root.dataset.base||(me?me.replace(/[^/]*$/,''):'./');
const SHOP='https://www.pierre-design.cz';
const onShop=/(^|\.)pierre-design\.cz$/.test(location.hostname);
const DATA=root.dataset.data||'https://raw.githubusercontent.com/civinzdenek-netizen/navrhni-zahradu/main/products.json';
// anonymní statistiky: náhodné číslo návštěvy jen v paměti stránky, nic se neukládá do prohlížeče
const SB='https://zaliddeklnhfpzkvtgfd.supabase.co/rest/v1/events',SBK='sb_publishable_o2-sv1z8tfvC0Mbi5oR4rQ_MnkX_YA-';
const SID=Math.random().toString(36).slice(2,12)+Date.now().toString(36);
const DEV=matchMedia('(pointer:coarse)').matches?(Math.min(screen.width,screen.height)>=600?'tablet':'mobil'):'pocitac';
function track(type,o){if(!onShop||/[?&]nztest/.test(location.search))return;try{fetch(SB,{method:'POST',keepalive:true,headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(Object.assign({session:SID,type,device:DEV},o||{}))}).catch(()=>{})}catch(e){}}
track('open');

const css=`
#navrhni-zahradu{--nz-bg:#f4f3ee;--nz-panel:#fff;--nz-ink:#1f2a1c;--nz-mute:#5d6758;--nz-line:#dcdcd2;--nz-moss:#3f6b2f;--nz-accent:#c8642a;--nz-soft:#eef0e8;color:var(--nz-ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}
#navrhni-zahradu *{box-sizing:border-box;min-width:0}
#navrhni-zahradu button,#navrhni-zahradu input{font:inherit;font-size:16px;color:inherit}
#navrhni-zahradu button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--nz-line);background:var(--nz-panel);cursor:pointer;line-height:1.2}
#navrhni-zahradu button:focus-visible,#navrhni-zahradu input:focus-visible{outline:3px solid var(--nz-accent);outline-offset:2px}
#navrhni-zahradu button.nz-pri{background:var(--nz-moss);color:#fff;border-color:var(--nz-moss);font-weight:600}
#navrhni-zahradu button[disabled]{opacity:.45;cursor:default}
#navrhni-zahradu .nz-wrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px}
@media(max-width:900px){#navrhni-zahradu .nz-wrap{grid-template-columns:minmax(0,1fr)}}
#navrhni-zahradu .nz-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center}
#navrhni-zahradu label.nz-btn{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;background:var(--nz-moss);color:#fff;font-weight:600;cursor:pointer;margin:0}
#navrhni-zahradu label.nz-btn:focus-within{outline:3px solid var(--nz-accent)}
#navrhni-zahradu .nz-file{position:absolute;opacity:0;width:1px;height:1px}
#navrhni-zahradu .nz-stage{position:relative;isolation:isolate;width:100%;background:#cfd6c5;border-radius:14px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
#navrhni-zahradu .nz-bg{display:block;width:100%;height:auto;pointer-events:none;margin:0;max-width:none}
#navrhni-zahradu .nz-item{position:absolute;transform-origin:50% 100%;cursor:grab;touch-action:none}
#navrhni-zahradu .nz-item img{display:block;width:100%;height:100%;pointer-events:none;max-width:none;margin:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
#navrhni-zahradu .nz-shadow{position:absolute;left:5%;right:5%;bottom:-4%;height:12%;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),rgba(0,0,0,0) 70%);pointer-events:none}
#navrhni-zahradu .nz-item.nz-sel{outline:2px dashed var(--nz-accent);outline-offset:3px}
#navrhni-zahradu .nz-h{display:none;position:absolute;right:-20px;top:-20px;width:40px;height:40px;border-radius:50%;background:var(--nz-accent);border:3px solid #fff;cursor:nwse-resize;touch-action:none}
#navrhni-zahradu .nz-sel .nz-h{display:block}
#navrhni-zahradu .nz-ref{position:absolute;inset:0;pointer-events:none;width:100%;height:100%}
#navrhni-zahradu .nz-hint{position:absolute;left:12px;right:12px;top:12px;padding:10px 14px;border-radius:10px;background:rgba(31,42,28,.9);color:#fff;font-size:15px;display:none}
#navrhni-zahradu .nz-hint.nz-on{display:block}
#navrhni-zahradu .nz-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center;min-height:44px}
#navrhni-zahradu .nz-lbl{color:var(--nz-mute);font-size:15px;margin-right:4px}
#navrhni-zahradu .nz-side{background:var(--nz-panel);border:1px solid var(--nz-line);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:12px;align-self:start}
@media(min-width:901px){#navrhni-zahradu .nz-side{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}}
#navrhni-zahradu h2,#navrhni-zahradu h3{font-size:18px;margin:0;line-height:1.2}
#navrhni-zahradu .nz-search{width:100%;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--nz-line);background:var(--nz-bg)}
#navrhni-zahradu .nz-cats{display:flex;gap:6px;flex-wrap:wrap}
#navrhni-zahradu .nz-cats button{min-height:34px;padding:0 11px;font-size:14px;border-radius:999px}
#navrhni-zahradu .nz-cats button[aria-pressed=true]{background:var(--nz-ink);color:#fff;border-color:var(--nz-ink)}
#navrhni-zahradu .nz-grid{flex:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));grid-auto-rows:min-content;align-content:start;gap:8px;max-height:520px;overflow:auto;padding-right:2px}
#navrhni-zahradu .nz-prod{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;height:auto;min-height:128px;border-radius:12px;background:var(--nz-soft);border:1px solid transparent;text-align:center}
#navrhni-zahradu .nz-prod:hover{border-color:var(--nz-moss)}
#navrhni-zahradu .nz-th{width:72px;height:72px;display:grid;place-items:center}
#navrhni-zahradu .nz-th img{max-width:72px;max-height:72px;margin:0}
#navrhni-zahradu .nz-prod b{font-size:13px;font-weight:600;line-height:1.2}
#navrhni-zahradu .nz-prod span{font-size:13px;color:var(--nz-mute);white-space:nowrap}
#navrhni-zahradu .nz-sum{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:flex-end;justify-content:space-between;margin-top:12px;padding:14px 16px;background:var(--nz-panel);border:2px solid var(--nz-moss);border-radius:14px}
#navrhni-zahradu .nz-sumL{flex:1 1 260px}#navrhni-zahradu .nz-sumL h3{margin-bottom:6px}
#navrhni-zahradu .nz-sumR{flex:0 1 300px;display:flex;flex-direction:column;gap:8px;width:100%}
#navrhni-zahradu .nz-sumR .nz-total{margin:0}#navrhni-zahradu #nz-cart{width:100%;min-height:50px;font-size:17px}
#navrhni-zahradu .nz-sum ul{list-style:none;margin:0;padding:0;font-size:15px;max-height:150px;overflow:auto}
#navrhni-zahradu .nz-sum li{display:flex;justify-content:space-between;gap:8px;padding:3px 0;margin:0}
#navrhni-zahradu .nz-num{white-space:nowrap;font-variant-numeric:tabular-nums}
#navrhni-zahradu .nz-total{display:flex;justify-content:space-between;font-weight:700;font-size:20px;margin-bottom:10px}
#navrhni-zahradu .nz-note{font-size:13px;color:var(--nz-mute)}
#navrhni-zahradu .nz-dlg{position:fixed;inset:0;background:rgba(0,0,0,.6);display:none;place-items:center;padding:16px;z-index:99999}
#navrhni-zahradu .nz-dlg.nz-on{display:grid}
#navrhni-zahradu .nz-dlg>div{background:#fff;color:var(--nz-ink);border-radius:14px;max-width:760px;width:100%;max-height:90vh;overflow:auto;padding:18px}
#navrhni-zahradu .nz-dlg img{width:100%;border-radius:10px}
#navrhni-zahradu .nz-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
#navrhni-zahradu .nz-row input[type=number]{width:110px;min-height:44px;padding:0 10px;border-radius:10px;border:1px solid var(--nz-line)}
#navrhni-zahradu .nz-links li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--nz-line)}
#navrhni-zahradu .nz-links a{white-space:nowrap;color:var(--nz-moss);font-weight:600}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

root.innerHTML=`<div class="nz-wrap"><section>
 <div class="nz-bar"><label class="nz-btn">Nahrát fotku zahrady<input class="nz-file" id="nz-photo" type="file" accept="image/*"></label>
 <button id="nz-calib">Nastavit měřítko</button><button id="nz-snap">Uložit jako obrázek</button><button id="nz-clear">Vyčistit</button></div>
 <div class="nz-stage" id="nz-stage"><img class="nz-bg" id="nz-bg" alt="Fotka zahrady"><svg class="nz-ref" id="nz-ref"></svg><div class="nz-hint" id="nz-hint"></div></div>
 <div class="nz-tools" id="nz-tools"></div>
 <div class="nz-sum"><div class="nz-sumL"><h3>Vaše sestava</h3><ul id="nz-list"></ul></div>
 <div class="nz-sumR"><div class="nz-total"><span>Celkem</span><span class="nz-num" id="nz-total">0 Kč</span></div>
 <button class="nz-pri" id="nz-cart">Vložit vše do košíku</button></div></div></section>
 <aside class="nz-side"><h2>Dekorace</h2><input class="nz-search" id="nz-q" type="search" placeholder="Hledat (sova, trpaslík…)" aria-label="Hledat dekoraci">
 <div class="nz-cats" id="nz-cats"></div><div class="nz-grid" id="nz-grid"><span class="nz-note">Načítám výrobky…</span></div></aside></div>
 <div class="nz-dlg" id="nz-dlg" role="dialog" aria-modal="true"><div id="nz-dlgIn"></div></div>`;

const $=id=>document.getElementById(id);
const stage=$('nz-stage'),bg=$('nz-bg'),ref=$('nz-ref'),hint=$('nz-hint'),tools=$('nz-tools');
const kc=n=>Math.round(n).toLocaleString('cs-CZ')+' Kč';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imgUrl=p=>BASE+'img/'+encodeURIComponent(p.id)+'.webp'+(p.v?'?v='+p.v:'');

// ukázková zahrada
const demo=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cde6"/><stop offset="1" stop-color="#e6efe0"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fae62"/><stop offset="1" stop-color="#4f7a35"/></linearGradient></defs><rect width="1200" height="320" fill="url(#s)"/><g fill="#5e874a"><circle cx="120" cy="250" r="110"/><circle cx="260" cy="220" r="90"/><circle cx="1050" cy="230" r="130"/><circle cx="920" cy="260" r="80"/></g><rect y="300" width="1200" height="500" fill="url(#l)"/><g fill="#b98a5a">${Array.from({length:40},(_,i)=>`<rect x="${i*30+4}" y="250" width="22" height="80" rx="3"/>`).join('')}<rect y="270" width="1200" height="8"/><rect y="305" width="1200" height="8"/></g><path d="M520 800 Q560 520 600 330 L640 330 Q690 520 760 800 Z" fill="#c9bea8"/><g fill="#3f6b2f" opacity=".5">${Array.from({length:60},(_,i)=>`<circle cx="${(i*197)%1200}" cy="${340+(i*83)%440}" r="${2+(i%3)}"/>`).join('')}</g><ellipse cx="230" cy="560" rx="150" ry="40" fill="#6b4a2e"/><g fill="#d9577a">${[170,215,260,300].map(x=>`<circle cx="${x}" cy="540" r="12"/>`).join('')}</g></svg>`;
const DEMO='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(demo);

let P=[],items=[],sel=null,natW=1200,natH=800;
// měřítko: ppm = výška 1 m jako podíl výšky fotky v hloubce yRef; yH = obzor
let scale={yRef:.9,ppm:.4,yH:.33};
function setBg(src){bg.onload=()=>{natW=bg.naturalWidth||1200;natH=bg.naturalHeight||800;scale={yRef:.9,ppm:.4,yH:.33};ref.innerHTML='';layout()};bg.src=src}
setBg(DEMO);
function mAt(y){return Math.max(.02,scale.ppm*(y-scale.yH)/(scale.yRef-scale.yH))}

function layout(){const W=stage.clientWidth,H=stage.clientHeight;for(const it of items){const h=it.p.h/100*mAt(it.y)*it.k*H,w=h*it.p.ar,el=it.el;
 el.style.width=w+'px';el.style.height=h+'px';el.style.left=(it.x*W-w/2)+'px';el.style.top=(it.y*H-h)+'px';
 el.style.transform=`rotate(${it.r}deg) scaleX(${it.f?-1:1})`;el.style.zIndex=Math.round(it.y*1000)}}
const ro=new ResizeObserver(layout);ro.observe(stage);

function add(p,x,y){const el=document.createElement('div');el.className='nz-item';
 el.innerHTML=`<div class="nz-shadow"></div><img alt="${esc(p.name)}" src="${imgUrl(p)}" crossorigin="anonymous" draggable="false"><div class="nz-h" title="Zvětšit / zmenšit"></div>`;
 stage.appendChild(el);const it={p,x,y,k:1,r:0,f:false,el};items.push(it);track('add',{product:p.id,value:p.price});bind(it);select(it);layout();summary()}

function bind(it){const el=it.el;
 el.addEventListener('pointerdown',e=>{e.preventDefault();select(it);const h=e.target.classList.contains('nz-h'),r=stage.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=it.x,oy=it.y,ok=it.k;el.setPointerCapture(e.pointerId);
  const mv=ev=>{if(h){const d=((ev.clientX-sx)-(ev.clientY-sy))/200;it.k=Math.min(10,Math.max(.1,ok*(1+d)))}
   else{it.x=Math.min(1,Math.max(0,ox+(ev.clientX-sx)/r.width));it.y=Math.min(1,Math.max(scale.yH+.03,oy+(ev.clientY-sy)/r.height));it.k=Math.min(10,Math.max(.1,ok*mAt(oy)/mAt(it.y)))}layout();if(h)renderTools()};
  const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})}

function select(it){sel=it;for(const i of items)i.el.classList.toggle('nz-sel',i===it);renderTools()}
stage.addEventListener('pointerdown',e=>{if(!calibrating&&(e.target===stage||e.target===bg))select(null)});
function renderTools(){if(!sel){tools.innerHTML='<span class="nz-lbl">Klepněte na dekoraci vpravo a vloží se do fotky. Posouváte ji tažením, velikost měníte oranžovým kolečkem v rohu.</span>';return}
 tools.innerHTML=`<span class="nz-lbl">${esc(sel.p.name)} · skutečná výška ${sel.p.h} cm</span>
 <button data-a="rl" aria-label="Otočit doleva">↺</button><button data-a="rr" aria-label="Otočit doprava">↻</button><button data-a="f">Zrcadlit</button><button data-a="d">Přidat další kus</button><button data-a="x">Odebrat</button>`}
renderTools();
function removeSel(){sel.el.remove();items=items.filter(i=>i!==sel);sel=null;summary();renderTools()}
tools.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(!a||!sel)return;
 if(a==='rl')sel.r-=8;if(a==='rr')sel.r+=8;if(a==='f')sel.f=!sel.f;
 if(a==='d'){const s=sel;add(s.p,Math.min(1,s.x+.06),s.y);items[items.length-1].k=s.k;layout();return}
 if(a==='x'){removeSel();return}layout()});
document.addEventListener('keydown',e=>{if(!sel||e.target.matches('input,textarea')||!root.contains(document.activeElement)&&document.activeElement!==document.body)return;if(e.key==='Delete')removeSel()});

// katalog
let cat='Vše',q='';const catsEl=$('nz-cats'),grid=$('nz-grid');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function renderCat(){const cats=['Vše',...new Set(P.map(p=>p.cat))];
 catsEl.innerHTML=cats.map(c=>`<button aria-pressed="${c===cat}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
 const list=P.filter(p=>(cat==='Vše'||p.cat===cat)&&(!q||norm(p.name).includes(q)));
 grid.innerHTML=list.length?list.map(p=>`<button class="nz-prod" data-id="${esc(p.id)}"><span class="nz-th"><img loading="lazy" alt="" src="${imgUrl(p)}"></span><b>${esc(p.name)}</b><span>${kc(p.price)} · ${p.h} cm</span></button>`).join(''):'<span class="nz-note">Nic nenalezeno.</span>'}
catsEl.addEventListener('click',e=>{const c=e.target.closest('button')?.dataset.c;if(c){cat=c;renderCat()}});
$('nz-q').addEventListener('input',e=>{q=norm(e.target.value.trim());renderCat()});
grid.addEventListener('click',e=>{const id=e.target.closest('.nz-prod')?.dataset.id;const p=P.find(x=>x.id===id);if(p)add(p,.3+Math.random()*.4,.62+Math.random()*.25)});
fetch(DATA,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r}).catch(()=>fetch(BASE+'products.json')).then(r=>r.json()).then(d=>{P=d.filter(p=>!p.hidden);renderCat()}).catch(()=>{grid.innerHTML='<span class="nz-note">Výrobky se nepodařilo načíst. Zkuste stránku obnovit.</span>'});

// souhrn
function groups(){const m=new Map();for(const i of items)m.set(i.p.id,{p:i.p,n:(m.get(i.p.id)?.n||0)+1});return[...m.values()]}
function summary(){const g=groups();$('nz-list').innerHTML=g.length?g.map(({p,n})=>`<li><span>${n}× ${esc(p.name)}</span><span class="nz-num">${kc(p.price*n)}</span></li>`).join(''):'<li class="nz-note">Zatím nic. Vyberte dekoraci.</li>';
 $('nz-total').textContent=kc(g.reduce((s,{p,n})=>s+p.price*n,0));$('nz-cart').disabled=!g.length;$('nz-snap').disabled=!g.length}
summary();

$('nz-photo').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{setBg(rd.result);track('photo');setTimeout(startCalib,300)};rd.readAsDataURL(f);e.target.value=''});
$('nz-clear').addEventListener('click',()=>{for(const i of items)i.el.remove();items=[];sel=null;summary();renderTools()});

// měřítko
let calibrating=false,pts=[];
function startCalib(){calibrating=true;pts=[];ref.innerHTML='';hint.textContent='Měřítko: klepněte na spodní a pak horní okraj něčeho se známou výškou, co stojí na zemi (dveře, sloupek plotu, člověk).';hint.classList.add('nz-on')}
$('nz-calib').addEventListener('click',startCalib);
stage.addEventListener('click',e=>{if(!calibrating)return;const r=stage.getBoundingClientRect();pts.push({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height});
 ref.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);ref.innerHTML=pts.map(p=>`<circle cx="${p.x*r.width}" cy="${p.y*r.height}" r="7" fill="#f0915a" stroke="#fff" stroke-width="3"/>`).join('')+(pts.length===2?`<line x1="${pts[0].x*r.width}" y1="${pts[0].y*r.height}" x2="${pts[1].x*r.width}" y2="${pts[1].y*r.height}" stroke="#f0915a" stroke-width="4"/>`:'');
 if(pts.length===2){calibrating=false;hint.classList.remove('nz-on');askLen()}});
function askLen(){openDlg(`<h3>Jak vysoké je to, co jste označili?</h3><p class="nz-note">Dveře mají obvykle kolem 200 cm, sloupek plotu 100–150 cm.</p>
 <div class="nz-row"><input id="nz-len" type="number" min="10" max="1000" value="200" inputmode="numeric"> cm</div>
 <p class="nz-note">Posuňte modrou čáru na úroveň obzoru (výška očí fotografa).</p><div class="nz-row"><input id="nz-hz" type="range" min="5" max="80" value="${Math.round(scale.yH*100)}" style="width:100%"></div>
 <div class="nz-row"><button class="nz-pri" id="nz-ok">Použít měřítko</button><button id="nz-cancel">Zrušit</button></div>`);
 const hz=$('nz-hz');const showH=()=>{const r=stage.getBoundingClientRect(),y=hz.value/100*r.height;ref.querySelector('.hz')?.remove();ref.insertAdjacentHTML('beforeend',`<line class="hz" x1="0" x2="${r.width}" y1="${y}" y2="${y}" stroke="#a9cde6" stroke-width="2" stroke-dasharray="8 6"/>`)};hz.addEventListener('input',showH);showH();
 $('nz-ok').onclick=()=>{const cm=Number($('nz-len').value)||200,[a,b]=pts,base=Math.max(a.y,b.y),yH=Math.min(hz.value/100,base-.02);scale={yRef:base,ppm:Math.abs(a.y-b.y)/(cm/100),yH};track('scale');for(const i of items){i.y=Math.max(i.y,yH+.03);i.k=1}closeDlg();setTimeout(()=>{ref.innerHTML=''},1500);layout()};
 $('nz-cancel').onclick=()=>{ref.innerHTML='';closeDlg()}}

const dlg=$('nz-dlg'),dlgIn=$('nz-dlgIn');
function openDlg(h){dlgIn.innerHTML=h;dlg.classList.add('nz-on');dlgIn.querySelector('input,button')?.focus()}
function closeDlg(){dlg.classList.remove('nz-on')}
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.dataset.close!==undefined)closeDlg()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDlg()});

// košík Upgates: <adresa výrobku>?addtocart=1&quantity=N&return=cart
const cartUrl=(p,n,ret)=>(onShop?'':SHOP)+p.url+'?addtocart=1&quantity='+n+'&return='+ret;
function manualList(g,msg){openDlg(`<h3>${msg}</h3><p class="nz-note">Klepněte postupně na „Do košíku“ u každého výrobku.</p><ul class="nz-links" style="list-style:none;padding:0">${g.map(({p,n})=>`<li><span>${n}× ${esc(p.name)} · ${kc(p.price*n)}</span><a href="${esc(cartUrl(p,n,'back'))}" target="_blank" rel="noopener">Do košíku</a></li>`).join('')}</ul><div class="nz-row"><button class="nz-pri" data-close>Zavřít</button></div>`)}
$('nz-cart').addEventListener('click',async e=>{const g=groups();if(!g.length)return;const btn=e.currentTarget;track('cart',{qty:g.reduce((s,x)=>s+x.n,0),value:g.reduce((s,{p,n})=>s+p.price*n,0),product:g.map(x=>x.p.id).join(',').slice(0,500)});
 if(!onShop){manualList(g,'Do košíku vložíte tyto výrobky');return}
 btn.disabled=true;
 try{for(let k=0;k<g.length-1;k++){btn.textContent=`Vkládám ${k+1}/${g.length}…`;const r=await fetch(cartUrl(g[k].p,g[k].n,'back'),{credentials:'include'});if(!r.ok)throw new Error(r.status)}
  location.href=cartUrl(g[g.length-1].p,g[g.length-1].n,'cart')}
 catch(err){btn.disabled=false;btn.textContent='Vložit vše do košíku';manualList(g,'Hromadné vložení se nepovedlo')}});

// uložení obrázku
const load=src=>new Promise((ok,ko)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=ko;i.src=src});
$('nz-snap').addEventListener('click',async()=>{select(null);try{const W=Math.min(natW,1600),H=Math.round(W*natH/natW),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.drawImage(await load(bg.src),0,0,W,H);const f=W/stage.getBoundingClientRect().width;
 for(const it of [...items].sort((a,b)=>a.y-b.y)){const el=it.el,w=el.offsetWidth*f,h=el.offsetHeight*f,l=el.offsetLeft*f,t=el.offsetTop*f,im=await load(imgUrl(it.p));
  x.save();x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(l+w/2,t+h,w*.45,h*.06,0,0,Math.PI*2);x.fill();x.translate(l+w/2,t+h);x.rotate(it.r*Math.PI/180);x.scale(it.f?-1:1,1);x.drawImage(im,-w/2,-h,w,h);x.restore()}
 track('snap',{qty:items.length});openDlg(`<h3>Váš návrh zahrady</h3><p class="nz-note">Obrázek uložíte podržením prstu na něm (mobil) nebo pravým tlačítkem myši → Uložit obrázek.</p><img src="${cv.toDataURL('image/jpeg',.9)}" alt="Návrh zahrady"><div class="nz-row"><button class="nz-pri" data-close>Zavřít</button></div>`)}
 catch(err){openDlg('<h3>Obrázek se nepodařilo vytvořit</h3><p>Zkuste to prosím znovu.</p><div class="nz-row"><button class="nz-pri" data-close>Zavřít</button></div>')}});
})();
