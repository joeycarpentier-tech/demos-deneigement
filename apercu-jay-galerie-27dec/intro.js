(()=>{
const intro=document.querySelector('#premiere'), skip=document.querySelector('#skip'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
let timer,done;
function finish(){
 if(done)return;
 done=true;clearTimeout(timer);
 intro.classList.add('exit');
 setTimeout(()=>{
 intro.hidden=true;intro.classList.remove('exit');
 document.body.classList.add('playing');
 document.querySelectorAll('header,main,footer').forEach(el=>el.inert=false);
 document.documentElement.style.overflow='';
 },reduce.matches?0:475)
}
function start(){
 done=false;intro.hidden=false;
 document.body.classList.remove('playing');
 document.documentElement.style.overflow='hidden';
 document.querySelectorAll('header,main,footer').forEach(el=>el.inert=true);
 skip.focus({preventScroll:true});
 timer=setTimeout(finish,reduce.matches?800:2040)
}
skip.onclick=finish;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!intro.hidden)finish()});
document.querySelector('#replay').onclick=()=>{window.scrollTo({top:0,behavior:'instant'});start()};
if(!location.hash&&!reduce.matches)start();else intro.hidden=true;
})();
