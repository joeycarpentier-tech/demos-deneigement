(()=>{
const el=id=>document.getElementById(id), root=el('configurateur'), decor=el('decor'), options=root.querySelector('.settings'), tv=el('tailleTv'), pivot=el('pivot'), led=el('led');
const price=n=>(n/100).toFixed(2).replace('.',',')+' $';
const range=slider=>slider.style.setProperty('--remplissage',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
let request='',previous='';
function refresh(){
 const po=Number(tv.value),concrete=root.querySelector('[name=wall]:checked').value==='beton',corner=root.querySelector('[name=place]:checked').value==='coin',fire=el('fire').checked, swing=el('swing').checked;
 const yaw=swing?Number(pivot.value):0,wire=el('duct').checked,bar=el('speaker').checked;
 const angle=yaw===0?'Centré':Math.abs(yaw)+'° à '+(yaw>0?'droite':'gauche');
 const room=[concrete?'Béton':'Gypse',corner?'En coin':'De face',fire?'Au-dessus du foyer':''].filter(Boolean).join(' · ');
 el('roomName').textContent=room;
 el('sizeOut').value=el('screenSize').textContent=po+' po';
 el('pivotBox').hidden=!swing;el('degrees').value=angle;
 range(tv);range(pivot);
 decor.className=Object.entries({corner,concrete,fire,bar,cable:wire,led:led.checked}).filter(([,v])=>v).map(([k])=>k).join(' ');
 decor.style.setProperty('--width',po*(corner?.48:fire?.50:.56)+'%');
 decor.style.setProperty('--drop',corner?(fire?18.5:19.5):(fire?19:22));
 decor.style.setProperty('--yaw',yaw+'deg');
 decor.style.setProperty('--offset',(Math.abs(yaw)/35*(po/100)**2*2)+'cqw');
 led.value=po<=65?4999:po>=75?6999:0;
 el('ledPrice').textContent=+led.value?price(+led.value):'Sur demande';
 const checked=[...root.querySelectorAll('#extras input:checked')],names=checked.map(n=>n.nextSibling.textContent);
 const sum=checked.reduce((n,x)=>n+Number(x.value),po>=85?13999:10999);
 const total=led.checked&&!+led.value?'Sur demande':(po>=85?'Dès ':'')+price(sum);
 el('total').textContent=total;
 const support=corner||swing?'Support articulé':fire?'Support inclinable ou abaissable':'Support fixe ou inclinable';
 const width=Math.round(po*2.54*16/Math.hypot(16,9));
 const advice=['Un écran 16:9 de '+po+' po mesure environ '+width+' cm de large, hors cadre.',
 corner?'Jay vérifiera le dégagement de chaque côté et la portée du bras dans le coin.':swing?'Le dégagement derrière la TV détermine son angle de rotation.':'',
 concrete?'Précisez si le béton est massif ou s’il s’agit d’un revêtement.':'Jay vérifiera la position des montants derrière le gypse.',
 fire?'La hauteur dépend du foyer et des dégagements indiqués par le fabricant.':''].filter(Boolean).join(' ');
 el('recommend').textContent=support+' à valider';
 el('explain').textContent=advice;
 el('mobileAdvice').innerHTML=root.querySelector('.advies').innerHTML;
 request=['TV de '+po+' po',room,swing?'Plusieurs angles, aperçu '+angle.toLowerCase():'',support.toLowerCase()+' à valider','support fourni par le client',...names].filter(Boolean).join(', ')+' — '+total+'.';
 decor.setAttribute('aria-label',request);
}
options.addEventListener('input',refresh);options.addEventListener('change',refresh);refresh();
el('sendSetup').onclick=()=>{
 const field=el('fBesoin');
 const notes=previous&&field.value.startsWith(previous)?field.value.slice(previous.length).trimStart():field.value;
 field.value=request+'\n'+notes;
 previous=request;
 el('fService').selectedIndex=0;
 el('formResume').classList.remove('visible')
};
el('fService').addEventListener('change',()=>{
 const field=el('fBesoin');
 if(el('fService').selectedIndex&&previous&&field.value.startsWith(previous))field.value=field.value.slice(previous.length).trimStart()
})
})();
