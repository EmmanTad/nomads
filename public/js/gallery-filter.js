/* Category filter for the "All photos" grid */
(function(){
var bar=document.querySelector('#all-photos .filters'),grid=document.getElementById('gal2'),count=document.getElementById('gal-count');
if(!bar||!grid)return;
var figs=[].slice.call(grid.children),names={};
[].forEach.call(bar.querySelectorAll('button'),function(b){names[b.dataset.f]=b.firstChild.textContent.trim()});
function apply(f,push){var n=0;
 figs.forEach(function(el){var show=f==='all'||el.dataset.cat===f;el.hidden=!show;if(show){n++;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}});
 [].forEach.call(bar.querySelectorAll('button'),function(b){var on=b.dataset.f===f;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});
 count.textContent=n+' photo'+(n===1?'':'s')+(f==='all'?'':' in '+names[f]);
 if(push)history.replaceState(null,'',f==='all'?location.pathname+location.search+'#all-photos':'#photos-'+f)}
bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b)apply(b.dataset.f,true)});
var h=(location.hash.match(/^#photos-(\w+)$/)||[])[1];
apply(h&&names[h]?h:'all',false);
if(h&&names[h])document.getElementById('all-photos').scrollIntoView();
})();
