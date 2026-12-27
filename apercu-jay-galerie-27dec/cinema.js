(()=>{
const $=s=>document.querySelector(s),stage=$('#cinema'),wall=$('.wall'),full=$('#full'),audio=$('#audio'),build=$('#build'),caption=$('#caption'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
for(let i=0;i<48;i++){
 let star=document.createElement('i');star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*6+'s';$('.dust').append(star)
}
document.querySelectorAll('.lights button').forEach((b,i)=>b.onclick=()=>{
 document.querySelectorAll('.lights button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.documentElement.style.setProperty('--tone',b.dataset.tone);
 wall.style.filter='hue-rotate('+[0,188,245,326][i]+'deg) saturate(1.2)';
});
full.onclick=()=>{
 let on=stage.classList.toggle('big');document.documentElement.style.overflow=on?'hidden':'';
 full.setAttribute('aria-pressed',on);full.setAttribute('aria-label',on?'Quitter le mode immersif':'Mode immersif');
 document.querySelectorAll('header,main>.section,footer').forEach(e=>e.inert=on)
};
addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('big'))full.click()});
let ctx,gain;
audio.onclick=async()=>{
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  [73.42,110,146.83,220.4,277.18,329.63].forEach((hz,i)=>{
   const osc=ctx.createOscillator(),v=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
   osc.frequency.value=hz;v.gain.value=.17/(1+i*.4);lfo.frequency.value=.047+i*.023;depth.gain.value=v.gain.value*.86;
   lfo.connect(depth).connect(v.gain);osc.connect(v).connect(gain);lfo.start();osc.start()
  })
 }
 await ctx.resume();let on=audio.getAttribute('aria-pressed')!=='true';audio.setAttribute('aria-pressed',on);
 gain.gain.setTargetAtTime(on?.39:0,ctx.currentTime,on?.38:.06);
 $('#wave').setAttribute('d',on?'M16 8q4 4 0 8M19 5q6 7 0 14':'m16 10 5 5m0-5-5 5')
};
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&audio.getAttribute('aria-pressed')==='true')audio.click()}).observe(stage);
let animations=[],timers=[];
function reset(){
 timers.forEach(clearTimeout);animations.forEach(a=>a.cancel());animations=[];timers=[];caption.textContent='';build.querySelector('span').textContent='Voir la pose';
}
build.onclick=()=>{
 if(animations.length)return reset();
 build.querySelector('span').textContent='Terminer';
 function move(selector,frames){
 let a=$(selector).animate(frames,{duration:5400,easing:'linear',fill:'both'});animations.push(a)
 }
 let hidden={opacity:0},visible={opacity:1},fly=reduced.matches?'none':'translateZ(160px) rotateY(-24deg) translateY(-8%)';
 move('.mount',[hidden,{...hidden,offset:.15},{...visible,offset:.26},visible]);
 move('.screen',[visible,{...hidden,offset:.09},{...hidden,transform:fly,offset:.38},{...visible,transform:'none',offset:.56},visible]);
 move('.soundbar',[visible,{...hidden,offset:.09},{...hidden,offset:.62,transform:'translateY(25px)'},{...visible,offset:.76,transform:'none'},visible]);
 move('.movie',[visible,{...hidden,offset:.08},{...hidden,offset:.81},{...visible,offset:.93},visible]);
 for(let [ms,txt] of [[530,'Fixation du support'],[1970,'Pose de la TV'],[2890,'Barre de son'],[4230,'']]){
 timers.push(setTimeout(()=>{caption.textContent=txt;caption.style.top=ms<1970?'10%':'20%'},ms))
 }
 timers.push(setTimeout(reset,5400))
}
})();
