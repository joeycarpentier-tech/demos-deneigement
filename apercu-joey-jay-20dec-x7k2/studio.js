(()=>{
const el=id=>document.getElementById(id), root=el('configurateur'), decor=el('decor'), options=root.querySelector('.settings'), tv=el('tailleTv'), pivot=el('pivot'), led=el('led');
const price=n=>(n/100).toFixed(2).replace('.',',')+' $';
const range=slider=>slider.style.setProperty('--remplissage',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
const val=name=>root.querySelector('[name='+name+']:checked').value;
/* Prix du catalogue de Jay — aucun palier inventé. null = « Sur demande ». */
const SUPPORTS={petit:[13999,14999,15999],xxl:[14999,15999,18999],grand:[19999,20999,24999]};
function prixSupport(po,type){
 const i={fixe:0,inclinable:1,rotatif:2}[type];
 if(po<=65)return SUPPORTS.petit[i];
 if(po<=80)return SUPPORTS.xxl[i];
 if(po>=85)return (type==='rotatif'&&po>100)?null:SUPPORTS.grand[i];
 return null; /* 81 à 84 po : aucun palier au catalogue */
}
function prixLed(po){return po<=65?4999:po>=75?6999:null;} /* 66 à 74 po : aucun palier */
let request='',previous='';
function refresh(){
 const po=Number(tv.value), mur=val('wall'), corner=val('place')==='coin', fire=el('fire').checked, swing=el('swing').checked;
 const supportJay=val('supportQui')==='jay', typeSupport=val('typeSupport');
 const yaw=swing?Number(pivot.value):0;
 const angle=yaw===0?'Centré':Math.abs(yaw)+'° à '+(yaw>0?'droite':'gauche');
 const murNom={gypse:'Gypse',beton:'Béton',brique:'Brique',ceramique:'Céramique'}[mur];
 const room=[murNom,corner?'En coin':'De face',fire?'Au-dessus du foyer':''].filter(Boolean).join(' · ');
 el('roomName').textContent=room;
 el('sizeOut').value=el('screenSize').textContent=po+' po';
 el('pivotBox').hidden=!swing;el('degrees').value=angle;
 range(tv);range(pivot);
 el('typeSupportBox').hidden=!supportJay;
 el('ductColor').hidden=!el('duct').checked;
 el('speakerSupport').hidden=!el('speaker').checked;
 decor.className=Object.entries({corner,concrete:mur==='beton',fire,bar:el('speaker').checked,cable:el('duct').checked,led:led.checked}).filter(([,v])=>v).map(([k])=>k).join(' ');
 decor.style.setProperty('--width',po*(corner?.48:fire?.50:.56)+'%');
 decor.style.setProperty('--drop',corner?(fire?18.5:19.5):(fire?19:22));
 decor.style.setProperty('--yaw',yaw+'deg');
 decor.style.setProperty('--offset',(Math.abs(yaw)/35*(po/100)**2*2)+'cqw');
 const lignes=[];let surDemande=false;
 const installation=po>=85?13999:10999;
 lignes.push(['Installation TV '+(po>=85?'85 po et plus':'standard'),(po>=85?'dès ':'')+price(installation),installation]);
 if(supportJay){
  const p=prixSupport(po,typeSupport);
  const nom={fixe:'Support fixe',inclinable:'Support fixe inclinable',rotatif:'Support mobile rotatif'}[typeSupport]+' fourni par Jay';
  el('supportPrice').textContent=p?nom+' : '+price(p)+' pour une TV de '+po+' po.':nom+' : prix confirmé par Jay pour une TV de '+po+' po.';
  if(p===null)surDemande=true;
  lignes.push([nom,p?price(p):'Sur demande',p||0]);
 }
 if(el('duct').checked){
  const noir=val('ductColor')==='noir',p=noir?3999:3499;
  lignes.push(['Cache-fils extérieur '+(noir?'noir':'blanc'),price(p),p]);
 }
 const lp=prixLed(po);
 el('ledPrice').textContent=lp?price(lp):'Sur demande';
 if(led.checked){
  if(lp===null)surDemande=true;
  lignes.push(['Éclairage LED',lp?price(lp):'Sur demande',lp||0]);
 }
 if(el('speaker').checked){
  const avecSupport=val('speakerSupport')==='jay',p=avecSupport?8999:4999;
  lignes.push(['Barre de son + branchement'+(avecSupport?' + support':''),price(p),p]);
 }
 const sum=lignes.reduce((n,l)=>n+l[2],0);
 const total=surDemande?'Sur demande':(po>=85?'Dès ':'')+price(sum);
 el('total').textContent=total;
 el('detailPrix').innerHTML=lignes.map(l=>'<li style="display:flex;justify-content:space-between;gap:12px;padding:3px 0"><span>'+l[0]+'</span><b>'+l[1]+'</b></li>').join('');
 el('fineNote').innerHTML=(supportJay?'Support fourni et installé par Jay. ':'Avec votre support. ')+'Jay confirmera le prix et la faisabilité selon votre installation. <a href="#prix">Voir les tarifs</a>';
 const supportConseil=corner||swing?'Support articulé':fire?'Support inclinable ou abaissable':'Support fixe ou inclinable';
 const width=Math.round(po*2.54*16/Math.hypot(16,9));
 const advice=['Un écran 16:9 de '+po+' po mesure environ '+width+' cm de large, hors cadre.',
  corner?'Jay vérifiera le dégagement de chaque côté et la portée du bras dans le coin.':swing?'Le dégagement derrière la TV détermine son angle de rotation.':'',
  mur==='beton'?'Précisez si le béton est massif ou s’il s’agit d’un revêtement.':mur==='brique'?'Jay vérifiera l’état de la brique et du mortier avant de percer.':mur==='ceramique'?'Jay percera la céramique avec les mèches adaptées, sans la fissurer.':'Jay vérifiera la position des montants derrière le gypse.',
  fire?'La hauteur dépend du foyer et des dégagements indiqués par le fabricant.':''].filter(Boolean).join(' ');
 el('recommend').textContent=(supportJay?{fixe:'Support fixe',inclinable:'Support fixe inclinable',rotatif:'Support mobile rotatif'}[typeSupport]:supportConseil)+' à valider';
 el('explain').textContent=advice;
 el('mobileAdvice').innerHTML=root.querySelector('.advies').innerHTML;
 request=['TV de '+po+' po',room,swing?'Plusieurs angles, aperçu '+angle.toLowerCase():'',
  supportJay?'support '+typeSupport+' fourni par Jay':'support fourni par le client',
  ...lignes.slice(1).map(l=>l[0].toLowerCase()+' '+l[1])].filter(Boolean).join(', ')+' — estimation '+total+'.';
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
