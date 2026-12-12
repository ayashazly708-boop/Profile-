const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* split text into words for the reveal animation */
let n=0;
function split(el){
  [...el.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t=>{
        if(!t.trim()){f.append(' ');return}
        const w=document.createElement('span'),i=document.createElement('span');
        w.className='w';i.textContent=t;i.style.transitionDelay=(n++*.07)+'s';w.append(i);f.append(w);
      });
      c.replaceWith(f);
    }else split(c);
  });
}
$$('[data-split]').forEach(e=>{n=0;e.setAttribute('aria-label',e.textContent.trim());split(e);e.classList.add('split')});

/* optional images: remove broken ones so placeholders show */
$$('img[data-opt]').forEach(i=>{const rm=()=>i.remove();i.addEventListener('error',rm);if(i.complete&&!i.naturalWidth)rm()});

/* header, menu */
const hd=$('.hd'),bt=$('#bt'),nv=$('#nv');
addEventListener('scroll',()=>hd.classList.toggle('sc',scrollY>20),{passive:true});
bt.onclick=()=>{const o=nv.classList.toggle('open');bt.setAttribute('aria-expanded',o)};
$$('#nv a').forEach(a=>a.addEventListener('click',()=>{nv.classList.remove('open');bt.setAttribute('aria-expanded','false')}));
$('#yr').textContent=new Date().getFullYear();

/* scroll-triggered reveals and counters */
function count(el){
  const to=+el.dataset.count,s=el.dataset.sfx||'',t0=performance.now();
  (function f(t){const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+s;if(p<1)requestAnimationFrame(f)})(t0);
}
function start(){
  const els=$$('.rv,.split'),cs=$$('[data-count]');
  if(!('IntersectionObserver' in window)||calm){els.forEach(e=>e.classList.add('in'));cs.forEach(c=>c.textContent=c.dataset.count+(c.dataset.sfx||''));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);
    $$('[data-count]',e.target).forEach(count);
  }),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  els.forEach(e=>io.observe(e));
}

/* page loader */
let go=false;
function ready(){if(go)return;go=true;$('#ld').classList.add('done');document.body.classList.add('ready');start()}
const boot=()=>setTimeout(ready,calm?0:1300);
document.readyState==='complete'?boot():addEventListener('load',boot);
setTimeout(ready,4500);

/* ripple on buttons */
$$('.btn').forEach(b=>b.addEventListener('click',e=>{
  const r=b.getBoundingClientRect(),s=document.createElement('span');
  s.className='rip';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.append(s);setTimeout(()=>s.remove(),700);
}));

/* desktop-only effects: cursor, magnetic buttons, 3D tilt */
if(fine&&!calm){
  document.body.classList.add('cur-on');
  const dot=$('.dot'),ring=$('.ring');let x=-100,y=-100,rx=-100,ry=-100;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;dot.style.transform=`translate(${x}px,${y}px)`});
  (function loop(){rx+=(x-rx)*.16;ry+=(y-ry)*.16;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop)})();
  document.addEventListener('pointerover',e=>document.body.classList.toggle('hv',!!e.target.closest('a,button,input,textarea')));
  $$('.mag').forEach(m=>{
    m.addEventListener('pointermove',e=>{const r=m.getBoundingClientRect();m.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});
    m.addEventListener('pointerleave',()=>{m.style.transition='transform .5s cubic-bezier(.2,.7,.2,1)';m.style.transform='';setTimeout(()=>m.style.transition='',500)});
  });
  $$('.tilt').forEach(c=>{
    c.addEventListener('pointermove',e=>{
      const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      c.style.setProperty('--mx',px*100+'%');c.style.setProperty('--my',py*100+'%');
      if(c.classList.contains('in'))c.style.transform=`perspective(900px) rotateY(${(px-.5)*9}deg) rotateX(${(.5-py)*9}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave',()=>c.style.transform='');
  });
}

/* contact form: opens the visitor's email app with the message filled in */
$('#fm').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,ok=$('#ok');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=new FormData(f),body=`${d.get('m')}\n\n— ${d.get('n')} (${d.get('e')})`;
  location.href=`mailto:ayashazly708@gmail.com?subject=${encodeURIComponent('Project inquiry from '+d.get('n'))}&body=${encodeURIComponent(body)}`;
  ok.textContent='Opening your email app. If nothing opens, write to ayashazly708@gmail.com directly.';ok.classList.add('show');
});
