const main=document.querySelector('main');
const pages=[...document.querySelectorAll('.page')];
const dots=[...document.querySelectorAll('[data-page]')];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let navigationFrame=0;
function cancelNavigation(){cancelAnimationFrame(navigationFrame);navigationFrame=0;}
function go(index){
 const page=pages[index];if(!page)return;
 cancelNavigation();
 const start=main.scrollTop;
 const end=index===0?0:page.getBoundingClientRect().top-main.getBoundingClientRect().top+start;
 if(reduced){main.scrollTop=end;return;}
 const begin=performance.now();
 main.style.scrollBehavior='auto';
 function animate(now){
  const t=Math.min(1,(now-begin)/950);
  const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  main.scrollTop=start+(end-start)*ease;
  if(t<1)navigationFrame=requestAnimationFrame(animate);else navigationFrame=0;
 }
 navigationFrame=requestAnimationFrame(animate);
}
main.addEventListener('touchstart',cancelNavigation,{passive:true});
main.addEventListener('wheel',cancelNavigation,{passive:true});
document.querySelectorAll('[data-next]').forEach(button=>button.addEventListener('click',()=>go(Number(button.dataset.next))));
dots.forEach(button=>button.addEventListener('click',()=>go(Number(button.dataset.page))));
if('IntersectionObserver' in window){
 document.documentElement.classList.add('js');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)entry.target.classList.add('visible');}},{root:main,threshold:.08});
 pages.forEach(page=>observer.observe(page));
}
let pendingUpdate=false;
function updateActive(){
 const center=main.getBoundingClientRect().top+main.clientHeight*.5;
 let index=0,smallest=Infinity;
 pages.forEach((page,i)=>{const rect=page.getBoundingClientRect();const distance=Math.abs(rect.top+rect.height*.5-center);if(distance<smallest){smallest=distance;index=i;}});
 dots.forEach((dot,i)=>{dot.classList.toggle('active',i===index);if(i===index)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current');});
 pendingUpdate=false;
}
main.addEventListener('scroll',()=>{if(!pendingUpdate){pendingUpdate=true;requestAnimationFrame(updateActive);}},{passive:true});
window.addEventListener('resize',updateActive,{passive:true});
updateActive();

document.querySelector('#share').addEventListener('click',async()=>{const status=document.querySelector('#share-status');try{if(navigator.share){await navigator.share({title:'Margherita & Omar · 24 aprile 2027',text:'Sei invitato al nostro viaggio più bello… Apri l’invito e scorri con il dito.',url:location.href.split('#')[0]});}else{await navigator.clipboard.writeText(location.href.split('#')[0]);status.textContent='Link copiato!';}}catch(error){if(error.name!=='AbortError')status.textContent='Copia il link dalla barra degli indirizzi.';}});
const openingTrack=document.querySelector('.opening-track');
const stage=document.querySelector('.opening-stage');
const letter=document.querySelector('.letter-card');
const letterWindow=document.querySelector('.letter-window');
const envelopePieces=[...document.querySelectorAll('.envelope-piece')];
const flap=document.querySelector('.envelope-flap');
const flapWrap=document.querySelector('.envelope-flap-wrap');
const openingHint=document.querySelector('.opening-hint');
const openingTitle=document.querySelector('.opening-title');
const clamp=value=>Math.min(1,Math.max(0,value));
const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
let openingScheduled=false;
function updateEnvelope(){
 const height=stage.clientHeight;
 const distance=openingTrack.offsetHeight-height;
 const p=clamp((main.scrollTop-openingTrack.offsetTop)/Math.max(1,distance));
 const unfold=smooth(p/.3);
 const extract=smooth((p-.12)/.55);
 const expand=smooth((p-.57)/.36);
 const exit=smooth((p-.62)/.32);
 const envelopeWidth=envelopePieces[0].offsetWidth;
 const envelopeHeight=envelopeWidth/1.6;
 const smallScale=envelopeWidth*.76/stage.clientWidth;
 const startY=height*.58-envelopeHeight*.5+12;
 const letterY=(startY*(1-extract)+height*.03*extract)*(1-expand);
 const scale=smallScale+(1-smallScale)*expand;
 if(reduced){letter.style.transform='none';letter.style.opacity=String(smooth((p-.2)/.65));letterWindow.style.clipPath='none';flap.style.transform='none';}
 else{letter.style.transform=`translate3d(0,${letterY}px,0) scale(${scale})`;letter.style.opacity=String(smooth((p-.08)/.12));const bottom=height*(1-expand)-(height*.58+envelopeHeight*.5)*(1-expand);letterWindow.style.clipPath=`inset(0 0 ${Math.max(0,bottom)}px 0)`;flap.style.transform=`rotateX(${unfold*-180}deg)`;}
 stage.style.setProperty('--envelope-drop',`${reduced?0:exit*height*.28}px`);
 envelopePieces.forEach(piece=>piece.style.opacity=String(1-exit));
 flapWrap.style.zIndex=unfold>.48?'1':'5';
 stage.style.setProperty('--wax-opacity',String(1-smooth(p/.18)));
 openingTitle.style.opacity=String(1-smooth(p/.28));
 openingHint.style.opacity=String(1-smooth(p/.36));
 openingHint.style.pointerEvents=p>.35?'none':'auto';
 document.documentElement.classList.toggle('envelope-open',p>.93);
 openingScheduled=false;
}
main.addEventListener('scroll',()=>{if(!openingScheduled){openingScheduled=true;requestAnimationFrame(updateEnvelope);}},{passive:true});
window.addEventListener('resize',updateEnvelope,{passive:true});
document.documentElement.classList.add('envelope-enabled');
main.scrollTop=0;
updateEnvelope();
document.querySelector('[data-open-envelope]').addEventListener('click',()=>{
 cancelNavigation();
 const start=main.scrollTop;
 const target=openingTrack.offsetTop+openingTrack.offsetHeight-stage.clientHeight;
 if(reduced){main.scrollTop=target;return;}
 main.style.scrollBehavior='auto';
 const begin=performance.now();
 function open(now){const t=clamp((now-begin)/2200);main.scrollTop=start+(target-start)*smooth(t);if(t<1)navigationFrame=requestAnimationFrame(open);else navigationFrame=0;}
 navigationFrame=requestAnimationFrame(open);
});

document.querySelector("#copy-iban").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.querySelector("#iban").textContent);document.querySelector("#iban-status").textContent="IBAN copiato";}catch{document.querySelector("#iban-status").textContent="Seleziona e copia manualmente l’IBAN.";}});

const guest=new URLSearchParams(location.search).get("nome");if(guest)document.querySelector(".guest-name-line").textContent=guest;
