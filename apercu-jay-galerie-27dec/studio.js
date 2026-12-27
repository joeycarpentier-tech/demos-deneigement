(()=>{
const el=id=>document.getElementById(id), root=el('configurateur'), decor=el('decor'), options=root.querySelector('.settings'), tv=el('tailleTv'), pivot=el('pivot'), led=el('led');
const price=n=>(n/100).toFixed(2).replace('.',',')+' $';
const range=slider=>slider.style.setProperty('--remplissage',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
// Read the displayed price list once, keeping all arithmetic in cents.
const rates={};
document.querySelectorAll('#prix [data-rate]').forEach(row=>{
 const [,dollars,cents]=row.textContent.match(/(\d+),(\d{2})/);
 rates[row.dataset.rate]=Number(dollars)*100+Number(cents);
});
el('shelfPrice').textContent=price(rates.shelf);
for(const color of ['blanc','noir']){
 const label=options.querySelector('[name=cover][value='+color+'] + span');
 label.textContent=(color==='noir'?'Noir':'Blanc')+' · '+price(rates[color]);
}
let request='',previous='';
function refresh(){
 const value=name=>options.querySelector('[name='+name+']:checked')?.value;
 const wall=value('wall'),wallName={gypse:'Gypse',beton:'Béton',brique:'Brique',ceramique:'Céramique'}[wall];
 const supplier=value('supplier'),jay=supplier==='jay',mount=jay?value('mount'):null;
 const po=Number(tv.value),concrete=wall==='beton'||wall==='ceramique',corner=root.querySelector('[name=place]:checked').value==='coin',fire=el('fire').checked, swing=el('swing').checked;
 const yaw=swing?Number(pivot.value):0,wire=el('duct').checked,bar=el('speaker').checked;
 el('mountGroup').hidden=!jay;
 el('coverGroup').hidden=!wire;
 el('barGroup').hidden=!bar;
 const cover=wire?value('cover'):null,barMount=bar?value('barMount'):null;
 const angle=yaw===0?'Centré':Math.abs(yaw)+'° à '+(yaw>0?'droite':'gauche');
 const room=[wallName,corner?'En coin':'De face',fire?'Au-dessus du foyer':''].filter(Boolean).join(' · ');
 el('roomName').textContent=room;
 el('sizeOut').value=el('screenSize').textContent=po+' po';
 el('pivotBox').hidden=!swing;el('degrees').value=angle;
 range(tv);range(pivot);
 decor.className=Object.entries({alt:['brique','ceramique'].includes(wall),black:cover==='noir',corner,concrete,fire,bar,cable:wire,led:led.checked,hasShelf:el('shelf').checked}).filter(([,v])=>v).map(([k])=>k).join(' ');
 decor.style.setProperty('--width',po*(corner?.48:fire?.50:.56)+'%');
 decor.style.setProperty('--drop',corner?(fire?18.5:19.5):(fire?19:22));
 decor.style.setProperty('--yaw',yaw+'deg');
 decor.style.setProperty('--offset',(Math.abs(yaw)/35*(po/100)**2*2)+'cqw');
 const tier=po<42?null:po<=65?1:po<=80?2:po>=85?3:null;
 const installation=po>=85?rates.large:rates.standard;
 const mountPrice=jay?(tier&&mount?rates[mount+tier]:null):0;
 const light=po<=65?rates.led1:po>=75?rates.led2:null;
 const barCost=barMount==='jay'?rates.barJay:barMount==='client'?rates.barClient:0;
 const shelf=el('shelf').checked;
 el('ledPrice').textContent=light===null?'À confirmer':price(light);
 el('barPrice').textContent=barCost?price(barCost):'';
 const unpriced=[mountPrice===null?'support TV':'',led.checked&&light===null?'éclairage LED':''].filter(Boolean);
 const sum=unpriced.length?null:(jay?mountPrice:installation)+(cover?rates[cover]:0)+barCost+(led.checked?light:0)+(shelf?rates.shelf:0);
 const missing=!supplier?'Précisez qui fournit le support TV.':jay&&!mount?'Choisissez le support TV.':wire&&!cover?'Choisissez la couleur du cache-fils.':bar&&!barMount?'Précisez qui fournit le support de la barre de son.':'';
 const total=missing?'À compléter':sum===null?'À confirmer':(po>=85&&!jay?'À partir de ':'')+price(sum);
 el('total').textContent=total;
 el('priceInfo').textContent=missing||(unpriced.length?'Tarif à confirmer pour cette taille ('+unpriced.join(', ')+').':jay?'Pose et support de Jay inclus.':'Pose avec votre support.');
 const type={fixe:'fixe',inclinable:'fixe inclinable',rotatif:'mobile rotatif'}[mount];
 const support=jay?'Support TV '+(type||'à choisir'):(supplier?'Votre support TV':'Support TV');
 const names=[wire?'Cache-fils extérieur '+(cover||'à préciser'):'Sans cache-fils',led.checked?'Éclairage LED':'',shelf?'Tablette double':'',bar?'Pose de barre de son, support '+(barMount==='jay'?'fourni par Jay':'fourni par le client'):''].filter(Boolean);
 const width=Math.round(po*2.54*16/Math.hypot(16,9));
 const advice=['Un écran 16:9 de '+po+' po mesure environ '+width+' cm de large, hors cadre.',
 corner?'Jay vérifiera le dégagement de chaque côté et la portée du bras dans le coin.':swing?'Le dégagement derrière la TV détermine son angle de rotation.':'',
 {beton:'Précisez si le béton est massif ou s’il s’agit d’un revêtement.',gypse:'Jay vérifiera la position des montants derrière le gypse.',brique:'Précisez si la brique est pleine ou décorative.',ceramique:'Jay vérifiera la surface derrière la céramique.'}[wall],
 (swing||corner)&&type&&mount!=='rotatif'?'Un modèle mobile pourrait être nécessaire pour cet angle.':'',
 fire?'La hauteur dépend du foyer et des dégagements indiqués par le fabricant.':''].filter(Boolean).join(' ');
 el('recommend').textContent=support+(jay&&!type||!supplier?'':' à valider');
 el('explain').textContent=advice;
 el('mobileAdvice').innerHTML=root.querySelector('.advies').innerHTML.replace(/ id="[^"]+"/g,'');
 request=['TV de '+po+' po',jay?'Support TV '+(type||'à préciser')+' fourni par Jay':supplier?'Support TV fourni par le client':'Support TV à préciser',room,swing?'Plusieurs angles, aperçu '+angle.toLowerCase():'',...names].filter(Boolean).join(', ')+' — '+total+'.';
 el('sendSetup').dataset.pending=missing;
 decor.setAttribute('aria-label',request);
}
const slides=document.querySelectorAll('#projects button');
slides.forEach((btn,i)=>btn.onclick=()=>{
 slides.forEach(item=>item.setAttribute('aria-pressed',btn===item));
 const a=el('avantApres'),imgs=a.querySelectorAll('img');
 const paires=[['foyer-avant.jpg','foyer-apres.jpg','Mur vide avant les travaux','Mur TV avec foyer électrique et éclairage'],['8.jpg?v=2','9.jpg?v=2','Support posé sur le mur à lattes','Téléviseur et barre de son installés'],['gazebo-avant.jpg','gazebo-apres.jpg','Terrasse vide avant l’installation du gazebo','Gazebo assemblé sur la terrasse']];
 imgs[0].src=paires[i][0];imgs[1].src=paires[i][1];
 imgs[0].alt=paires[i][2];imgs[1].alt=paires[i][3];
 a.setAttribute('aria-valuenow','50');el('aaApres').style.clipPath='inset(0 0 0 50%)';el('aaPoignee').style.left=el('aaFleches').style.left='50%';
});
options.addEventListener('input',refresh);options.addEventListener('change',refresh);refresh();
el('sendSetup').onclick=e=>{
 if(el('sendSetup').dataset.pending){
  e.preventDefault();
  const name=['supplier','mount','cover','barMount'].find(n=>options.querySelector('[name='+n+']').closest('fieldset').hidden===false&&!options.querySelector('[name='+n+']:checked'));
  const input=options.querySelector('[name='+name+']');
  input.focus({preventScroll:true});input.scrollIntoView({block:'center'});return
 }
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
