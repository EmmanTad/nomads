/* NOMADS 3D gallery walk-through. Menu items read name, price and image from data/menu.json. */
(function(){
var P='images/gallery/';
var COLS=[
['The Space',[
 {src:P+'counter.webp',r:1.333,name:'The counter',cat:'The café',desc:'Pendant lamps over the order counter.'},
 {src:P+'lounge.webp',r:.737,name:'Concrete lounge',cat:'The café',desc:'Raw concrete walls and low seating.'},
 {src:P+'bar.webp',r:.778,name:'The bar',cat:'The café',desc:'The NOMADS bar and espresso station.'},
 {src:P+'neon-wall.webp',r:.819,name:'Neon wall',cat:'The café',desc:'Neon sign above the bar stools.'},
 {src:P+'moon-lounge.webp',r:.75,name:'The moon light lounge',cat:'Inside NOMADS',desc:'The back lounge under the glowing moon light.'},
 {src:P+'order-counter.webp',r:1.501,name:'Order & Pay counter',cat:'Inside NOMADS',desc:'Order and pay at the concrete counter.'},
 {src:P+'veined-wall.webp',r:1.501,name:'Veined concrete wall',cat:'Inside NOMADS',desc:'Hand-finished concrete wall with natural veining.'},
 {src:P+'lamps-stools.webp',r:1.501,name:'Lamps and stools',cat:'Inside NOMADS',desc:'Glass pendant lamps over the stools along the wall.'}]],
['Moments',[
 {src:P+'porthole-mirrors.webp',r:1.499,name:'Porthole mirror wall',cat:'Inside NOMADS',desc:'Evening at the lit porthole mirrors.'},
 {src:P+'evening-rush.webp',r:1.501,name:'Evening rush',cat:'Inside NOMADS',desc:'A full house under the glowing moon light.'},
 {src:P+'friends-counter.webp',r:1.501,name:'Friends at the counter',cat:'Inside NOMADS',desc:'Friends catching up in front of the mirrors.'},
 {src:P+'choosing-menu.webp',r:1.501,name:'Choosing from the menu',cat:'Inside NOMADS',desc:'Reading the menu at the counter.'},
 {src:P+'team-table.webp',r:1.501,name:'A table for the team',cat:'Inside NOMADS',desc:'A group sharing a table by the perforated wall.'}]],
['Coffee & Drinks',[
 {src:P+'iced-coffee.webp',r:.803,name:'Iced coffee',cat:'Coffee & Drinks',desc:'Layered iced coffee in a tall glass.'},
 {src:P+'nmds-latte.webp',r:.807,name:'NMDS iced latte',cat:'Coffee & Drinks',desc:'Iced latte in a NMDS cup.'},
 {menu:'nomads-classic-latte',r:1.792},{menu:'spanish-latte',r:1.792},{menu:'ube-cream',r:1.339},{menu:'strawberries-cream-frappe',r:1.792}]],
['Food & Desserts',[
 {menu:'classic-cheeseburger',r:1.792},{menu:'double-cheeseburger',r:1.792},{menu:'hot-honey-chicken-burger',r:1.792},
 {menu:'nachofries-overload',r:1.792},{menu:'tiramisu',r:1.792},{menu:'dreamy-chocolate-cake',r:1.792}]]];
var view=document.getElementById('g3d-view');if(!view)return;
var stage=document.getElementById('g3d-stage'),detail=document.getElementById('g3d-detail'),STEP=19,R=1050;
var items=[],nodes=[],s=0,target=0,focus=-1,k=1,dx=null,moved=0,startS=0,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var $=function(id){return document.getElementById(id)};
function peso(m){return typeof m.price==='number'?'\u20B1'+m.price:(m.price_tbd?'':(m.price||''))}
function build(menu){
 COLS.forEach(function(c,ci){items.push({t:1,col:ci,name:c[0]});c[1].forEach(function(p){
  if(p.menu){var m=menu[p.menu]||{};p={src:m.image||'images/menu/'+p.menu+'.webp',r:p.r,name:m.name||p.menu.replace(/-/g,' '),cat:m.category||'Menu',desc:m.description||'',price:peso(m)}}
  p.col=ci;items.push(p)})});
 items.forEach(function(it,i){var b=document.createElement('button');b.className='g3d-it'+(it.t?' t':'');b.dataset.i=i;b.type='button';
  if(it.t)b.innerHTML='<strong></strong><span>NOMADS CAF\u00C9</span>',b.firstChild.textContent=it.name;
  else{var L=it.r>=1;b.style.setProperty('--mat',L?'0px':'12px');
   b.innerHTML='<div class="g3d-lamp"></div><div class="g3d-frame"><img decoding="async" draggable="false"></div><div class="g3d-plq"></div>';
   var im=b.querySelector('img');im.dataset.src=it.src;im.alt=it.name;var q=b.querySelector('.g3d-plq');q.textContent=it.name;var c=document.createElement('i');c.textContent=it.cat;q.appendChild(c)}
  b.setAttribute('aria-label',it.name);stage.appendChild(b);nodes.push(b)});
 size();last='';requestAnimationFrame(frame)}
function size(){k=Math.max(.62,Math.min(1,view.clientWidth/1000));
 items.forEach(function(it,i){var n=nodes[i],w,h;
  if(it.t){w=300;h=220}else{var L=it.r>=1;w=L?330:Math.round(300*it.r);h=L?Math.round(330/it.r):300}
  w=Math.round(w*k);h=Math.round(h*k);n.style.width=w+'px';n.style.height=h+'px';n.style.margin=(-h/2)+'px 0 0 '+(-w/2)+'px';
  var l=n.querySelector('.g3d-lamp');if(l)l.style.setProperty('--h',h+'px')})}
var last='',lastCol=-1,vis=true;
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(view);
function frame(){requestAnimationFrame(frame);if(!vis)return;
 if(Math.abs(target-s)<.001)s=target;else s+=(target-s)*(rm?1:.12);
 var key=s+'|'+focus+'|'+k;if(key===last)return;last=key;
 stage.style.transform='translateZ('+(R-380)+'px)';view.style.backgroundPositionX=(-s*STEP*14)+'px';
 for(var i=0;i<nodes.length;i++){var n=nodes[i],d=Math.abs(s-i);
  if(d<=6&&!n._l){var im=n.querySelector('img');if(im){im.src=im.dataset.src}n._l=1}
  if(d>4.2){if(n._h!==1){n._h=1;n.style.visibility='hidden';n.style.pointerEvents='none'}continue}
  if(n._h===1){n._h=0;n.style.visibility='visible';n.style.pointerEvents='auto'}
  var lift=i===focus?300*k:0;
  n.style.transform='rotateY('+(s-i)*STEP+'deg) translateZ('+(-R+lift)+'px)';
  n.style.opacity=focus>=0&&i!==focus?.2:1;n.style.filter='brightness('+Math.max(.35,1-d*.14)+')'}
 var c=items[Math.round(s)].col;if(c!==lastCol){lastCol=c;$('g3d-col').textContent=COLS[c][0]}}
var N=function(){return items.length-1},clamp=function(v){return Math.max(0,Math.min(N(),v))},go=function(v){target=clamp(v)},unfocus=function(){focus=-1};
view.addEventListener('wheel',function(e){var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if((d>0&&target>=N())||(d<0&&target<=0))return; /* at either end, let the page scroll */
 e.preventDefault();unfocus();go(target+d/260)},{passive:false});
view.addEventListener('pointerdown',function(e){dx=e.clientX;moved=0;startS=target});
addEventListener('pointermove',function(e){if(dx===null)return;var d=e.clientX-dx;moved=Math.max(moved,Math.abs(d));if(moved>6){view.classList.add('drag');unfocus();target=clamp(startS-d/150)}});
addEventListener('pointerup',function(){if(dx===null)return;dx=null;view.classList.remove('drag');if(moved>6)go(Math.round(target))});
stage.addEventListener('click',function(e){var n=e.target.closest('.g3d-it');if(!n||moved>6)return;var i=+n.dataset.i;
 if(items[i].t){go(i);return}if(focus===i){openDetail(i);return}focus=i;go(i)});
view.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();unfocus();go(Math.round(target)+1)}
 if(e.key==='ArrowLeft'){e.preventDefault();unfocus();go(Math.round(target)-1)}if(e.key==='Escape')unfocus()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&detail.classList.contains('on'))closeDetail()});
$('g3d-next').onclick=function(){unfocus();go(Math.round(target)+1)};
$('g3d-prev').onclick=function(){unfocus();go(Math.round(target)-1)};
$('g3d-enter').onclick=function(){unfocus();var c=items[Math.round(s)].col;go(items.findIndex(function(x){return x.col===c&&!x.t}))};
function openDetail(i){var it=items[i];$('g3d-dimg').src=it.src;$('g3d-dimg').alt=it.name;$('g3d-dcat').textContent=it.cat;$('g3d-dtitle').textContent=it.name;
 $('g3d-ddesc').textContent=it.desc||'';$('g3d-dprice').textContent=it.price||'';detail.classList.add('on');$('g3d-back').focus()}
function closeDetail(){detail.classList.remove('on');view.focus({preventScroll:true})}
$('g3d-back').onclick=closeDetail;addEventListener('resize',function(){size();last=''});
fetch('data/menu.json').then(function(r){return r.json()}).then(function(a){var m={};a.forEach(function(x){m[x.id]=x});return m}).catch(function(){return {}}).then(build);
})();
