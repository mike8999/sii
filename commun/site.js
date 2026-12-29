{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],nf=(x,d=2)=>x.toLocaleString('fr-FR',{maximumFractionDigits:d});
/* Schémas */
const w=d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
t=(x,y,s,c='currentColor',a='middle')=>{const[b,i]=s.split('_');return`<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c}">${b}${i?`<tspan dy="5" font-size="12">${i}</tspan>`:''}</text>`},
rh=(x,y,s='')=>`<rect x="${x-32}" y="${y-13}" width="64" height="26" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+(s?t(x,y+6,s):''),
rv=(x,y,s='')=>`<rect x="${x-15}" y="${y-32}" width="30" height="64" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+(s?t(x,y+6,s):''),
fl=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),p=(k,o)=>`${x2-k*Math.cos(a)+o*Math.sin(a)},${y2-k*Math.sin(a)-o*Math.cos(a)}`;return`<path d="M${x1} ${y1}L${p(9,0)}" stroke="${c}" stroke-width="2.5"/><path d="M${x2},${y2}L${p(12,6)}L${p(12,-6)}Z" fill="${c}"/>`},
U='var(--u)',I='var(--i)',pt=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.5"/>`,
gnd=(x,y)=>w(`M${x} ${y}v10M${x-14} ${y+10}h28M${x-9} ${y+16}h18M${x-4} ${y+22}h8`),
svg=(vb,s,l)=>`<svg viewBox="0 0 ${vb}" role="img" aria-label="${l}">${s}</svg>`;
const F={
noeud:svg('420 200',w('M50 40L210 100L370 40M50 160L210 100L370 160')+`<circle cx="210" cy="100" r="8"/>`+fl(100,58.75,140,73.75,I)+fl(100,141.25,140,126.25,I)+fl(280,73.75,320,58.75,I)+fl(280,126.25,320,141.25,I)+t(112,48,'I_1',I)+t(112,168,'I_2',I)+t(308,48,'I_3',I)+t(308,168,'I_4',I),'Nœud avec deux courants entrants et deux sortants'),
mailles:svg('440 220',w('M70 30H380V190H70ZM225 30V190')+`<circle cx="70" cy="110" r="28" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+fl(70,126,70,92,'currentColor')+rh(150,30)+`<path d="M207 126h36l-18-32z"/>`+w('M207 94h36')+`<circle cx="380" cy="110" r="28" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+t(380,117,'M')+pt(225,30)+pt(225,190),'Générateur, résistance, diode et moteur'),
recep:svg('300 140',w('M20 85H280')+rh(150,85)+fl(30,85,75,85,I)+t(55,70,'I',I)+fl(205,48,95,48,U)+t(150,38,'U',U),'Convention récepteur'),
gene:svg('300 140',w('M20 85H143M157 85H280M143 70v30M157 55v60')+fl(30,85,75,85,I)+t(55,70,'I',I)+fl(95,38,205,38,U)+t(150,28,'U',U)+t(128,76,'−')+t(174,76,'+'),'Convention générateur'),
tour:svg('460 270',w('M110 60H350V220H110V148M110 128V60M82 128h56M96 148h28')+rh(230,60)+`<circle cx="350" cy="140" r="27" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+w('M331 121l38 38M369 121l-38 38')+fl(280,28,180,28,U)+t(230,20,'3 V',U)+fl(400,185,400,95,U)+t(424,145,'6 V',U)+fl(58,185,58,95,U)+t(34,145,'9 V',U),'Pile de 9 V, résistance 3 V et lampe 6 V'),
bandes:svg('420 110',w('M20 55H400')+`<rect x="90" y="25" width="240" height="60" rx="22" fill="#e9cf9c" stroke="currentColor" stroke-width="2.5"/>`+[[125,'#d3232f'],[165,'#d3232f'],[205,'#7a4a1f'],[285,'#c9971c']].map(b=>`<rect x="${b[0]}" y="26" width="16" height="58" fill="${b[1]}"/>`).join(''),'Résistance rouge, rouge, marron, or'),
pull:svg('480 250',[[110,1],[360,0]].map(([x,d])=>t(x,22,'+5 V')+w(`M${x} 30V${d?56:210}M${x} ${d?92:210}V210M${x} 125h70`)+(d?w(`M${x} 56l20 34`)+pt(x,56)+pt(x,92)+rv(x,165,'R'):`<rect x="${x-9}" y="150" width="32" height="38" fill="#fff"/>`+w(`M${x} 150l20 36`)+pt(x,150)+pt(x,188)+rv(x,76,'R'))+gnd(x,210)+pt(x,125)+t(x+92,131,'D2')).join(''),'Bouton en pull-down à gauche, en pull-up à droite'),
pont:svg('420 270',w('M60 40H210V230H60M210 135H320M210 230H320')+rv(210,88,'R_1')+rv(210,182,'R_2')+pt(210,135)+pt(210,230)+fl(60,215,60,55,U)+t(34,140,'U_e',U)+fl(320,218,320,147,U)+t(348,188,'U_s',U)+fl(262,118,262,58,U)+t(290,92,'U_1',U)+fl(110,40,150,40,I)+t(130,28,'I',I),'Pont diviseur de tension'),
courbe:(()=>{const X=r=>60+r*110,Y=u=>230-u*190,L=f=>'M'+Array.from({length:31},(_,k)=>X(k/10).toFixed(1)+' '+Y(f(k/10)).toFixed(1)).join('L');return svg('480 275',w('M60 20V230H430')+`<path d="M60 135H170V230" fill="none" stroke="#8886a0" stroke-dasharray="5 5" stroke-width="2"/><path d="${L(r=>r/(1+r))}" fill="none" stroke="#c2570c" stroke-width="4"/><path d="${L(r=>1/(1+r))}" fill="none" stroke="#6d4be0" stroke-width="4"/>`+t(32,46,'U_0')+t(30,141,'U_0/2')+t(170,256,'R_0')+t(442,236,'R')+t(320,66,'capteur en bas','#c2570c')+t(320,212,'capteur en haut','#6d4be0'),'Tension en fonction de la résistance du capteur')})(),
potar:svg('420 170',w('M40 110H380')+`<rect x="130" y="95" width="160" height="30" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+w('M210 30V80')+fl(210,60,210,93,'currentColor')+t(40,95,'pôle 1')+t(380,95,'pôle 2')+t(224,42,'curseur','currentColor','start')+t(210,152,'résistance constante'),'Symbole du potentiomètre'),
potino:svg('420 240',`<rect x="20" y="25" width="150" height="190" rx="12" fill="#19b5a5"/>`+t(95,125,'Arduino')+w('M170 55H310V200H170')+w('M170 128H285')+rv(310,128)+fl(255,128,294,128,'currentColor')+t(200,46,'+5 V')+t(200,119,'A0')+t(200,191,'GND')+t(365,134,'10 kΩ'),'Potentiomètre relié à 5 V, A0 et GND'),
led:svg('460 160',w('M50 90H400V100')+rh(150,90,'R')+`<path d="M255 70v40l34-20z" fill="var(--elec)" stroke="currentColor" stroke-width="2.5"/>`+w('M289 70v40')+fl(276,62,294,38,'currentColor')+fl(292,66,310,42,'currentColor')+gnd(400,100)+t(30,96,'D2')+t(240,128,'A')+t(304,128,'K')+fl(60,90,95,90,I)+t(80,76,'I',I),'LED en série avec une résistance entre D2 et GND'),
ex1:svg('460 230',w('M80 50H400V190H80ZM240 50V190')+`<circle cx="80" cy="120" r="28" fill="#fff" stroke="currentColor" stroke-width="2.5"/>`+fl(80,136,80,102,'currentColor')+rh(160,50,'R_1')+rh(320,50,'R_3')+rv(240,125,'R_2')+pt(240,50)+pt(240,190)+fl(36,160,36,85,U)+t(18,128,'E',U)+fl(92,50,120,50,I)+t(106,32,'I_1',I)+fl(362,50,390,50,I)+t(376,32,'I_3',I)+fl(240,58,240,88,I)+t(262,84,'I_2',I)+['A 66 206','B 66 44','C 240 36','D 414 44','E 414 206','F 240 212'].map(s=>{const[a,b,c]=s.split(' ');return t(b,c,a,'#6b6984')}).join(''),'Générateur E, R1 en série, R2 et R3 en parallèle')};
$$('[data-f]').forEach(f=>f.insertAdjacentHTML('afterbegin',F[f.dataset.f]||''));
if($('#bandes'))$('#bandes').innerHTML=['#111','#7a4a1f','#d3232f','#f08a1d','#ffe03a','#2e9e4f','#2563eb','#8b45c9','#8b8b93','#fff'].map((c,i)=>`<div style="background:${c};color:${[3,4,8,9].includes(i)?'#111':'#fff'}">${i}</div>`).join('');

/* Manipulations : i = réglages [nom, min, max, départ, pas, affichage] ou [nom, [options]] ; d = dessin et phrase */
const jauge=(x,p,l,c=U)=>`<rect x="${x}" y="40" width="44" height="190" rx="8" fill="#ecebf3"/><rect x="${x}" y="${230-190*p}" width="44" height="${190*p}" rx="8" fill="${c}"/>`+t(x+22,258,l,c),
dpont=(e,a,b)=>{const u=e*b/(a+b);return[svg('460 270',w('M50 40H170V235H50M170 137H275M170 235H275')+rv(170,88,'R_1')+rv(170,187,'R_2')+pt(170,137)+pt(170,235)+fl(50,222,50,53,U)+t(76,142,e+' V',U)+fl(275,224,275,149,U)+t(302,192,'U_s',U)+jauge(345,u/e,nf(u)+' V')+t(398,50,e+' V','currentColor','start')+t(398,232,'0 V','currentColor','start'),'Pont diviseur réglable'),`R₂ prend ${nf(100*b/(a+b),0)} % de la tension : la sortie donne ${nf(u)} V.`]},
kO=x=>x+' kΩ',E12=[47,100,150,220,330,470,1000,2200],COU=[['Rouge',2,'#f0312f'],['Verte',2.2,'#17b257'],['Bleue',3.2,'#2f6bff']],
LAB={hero:{i:[['R₁',1,20,10,1,kO],['R₂',1,20,10,1,kO]],d:(a,b)=>dpont(5,a,b)},pont:{i:[['R₁',1,20,10,1,kO],['R₂',1,20,10,1,kO]],d:(a,b)=>dpont(10,a,b)},
noeud:{i:[['Arrive I₁',0,5,1,.5,x=>nf(x)+' A'],['Arrive I₂',0,5,1,.5,x=>nf(x)+' A']],d:(a,b)=>{const g=(d,v)=>v?`<path d="${d}" fill="none" stroke="var(--i)" stroke-width="${3+v*2.4}" stroke-linecap="round"/>`:w(d);return[svg('420 200',g('M50 40L210 100',a)+g('M50 160L210 100',b)+g('M210 100H370',a+b)+`<circle cx="210" cy="100" r="16"/>`+t(110,28,'I_1',I)+t(110,186,'I_2',I)+t(300,68,'I_3',I)+(a+b?`<path d="M368 76L404 100L368 124Z" fill="${I}"/>`:''),'Deux courants se rejoignent en un seul'),`Il repart ${nf(a)} + ${nf(b)} = ${nf(a+b)} A.`]}},
ohm:{i:[['Tension U',1,12,5,1,x=>x+' V'],['Résistance R',100,1000,250,50,x=>nf(x,0)+' Ω']],d:(u,r)=>{const i=1000*u/r;return[svg('460 270',w('M30 150H300')+rh(180,150,'R')+fl(235,105,125,105,U)+t(180,92,u+' V',U)+`<path d="M40 150H95" stroke="var(--i)" stroke-width="${3+i/6}"/>`+t(66,120,'I',I)+jauge(345,i/120,nf(i,1)+' mA',I),'Résistance traversée par un courant'),`${u} V / ${nf(r,0)} Ω = ${nf(i/1000,3)} A, soit ${nf(i,1)} mA.`]}},
pot:{i:[['Position',0,100,50,1,x=>x+' %']],d:p=>{const y=220-p*1.7,u=p/20,v=Math.round(1023*p/100);return[svg('460 270',w('M120 25V245')+`<rect x="104" y="50" width="32" height="170" fill="#fff" stroke="currentColor" stroke-width="2.5"/><rect x="106" y="${y}" width="28" height="${Math.max(0,219-y)}" fill="var(--elec)"/>`+t(80,34,'+5 V')+t(78,250,'GND')+fl(250,y,140,y,'currentColor')+t(272,y+6,'A0')+jauge(345,p/100,nf(u)+' V'),'Potentiomètre dont le curseur se déplace'),`La carte reçoit ${nf(u)} V et lit ${v}.`]}},
led:{i:[['Couleur',COU.map(c=>c[0]+' ('+nf(c[1])+' V)')],['Résistance',0,7,1,1,k=>nf(E12[k],0)+' Ω']],d:(c,k)=>{const[,s,f]=COU[c],i=1000*(5-s)/E12[k],m=i>20.01?`${nf(i,0)} mA : trop de courant, la LED risque de griller. Augmente R.`:i>=10?`${nf(i,0)} mA : parfait, elle éclaire bien et ne risque rien.`:`${nf(i,1)} mA : aucun danger, mais elle éclaire moins. Tu peux réduire R.`,o=Math.min(1,.15+i/16);return[svg('460 170',(i>=4?`<circle cx="292" cy="85" r="${Math.min(64,34+i*1.3)}" fill="${f}" opacity="${o*.28}"/>`:'')+w('M50 85H410V95')+rh(160,85,'R')+`<path d="M272 57v56l44-28z" fill="#fff"/><path d="M272 57v56l44-28z" fill="${f}" fill-opacity="${o}" stroke="currentColor" stroke-width="2.5"/>`+w('M316 57v56')+gnd(410,95)+t(28,91,'5 V')+fl(62,85,62+34,85,I)+t(80,68,'I',I),'LED en série avec une résistance'),m]}}};
Object.assign(LAB,window.MONTAGES?.({svg,t,w,rh,rv,fl,pt,gnd,jauge,nf,U,I}));
$$('[data-lab]').forEach((b,n)=>{const L=LAB[b.dataset.lab],id=j=>'m'+n+'_'+j;if(!L){b.hidden=true;return}b.classList.add('labo');b.innerHTML=`<div class="des"></div><p class="dit" role="status"></p>`+L.i.map((x,j)=>Array.isArray(x[1])?`<label for="${id(j)}"><span>${x[0]}</span><select id="${id(j)}">${x[1].map((o,k)=>`<option value="${k}"${k===(x[2]||0)?' selected':''}>${o}</option>`).join('')}</select></label>`:`<label for="${id(j)}"><span>${x[0]}</span><input id="${id(j)}" type="range" min="${x[1]}" max="${x[2]}" value="${x[3]}" step="${x[4]}"><output></output></label>`).join('');
const maj=()=>{const v=L.i.map((x,j)=>+$('#'+id(j)).value),[d,m]=L.d(...v);b.querySelector('.des').innerHTML=d;b.querySelector('.dit').textContent=m;L.i.forEach((x,j)=>{if(x[5])$('#'+id(j)).nextElementSibling.textContent=x[5](v[j])})};b.oninput=maj;maj()});

/* Question de contrôle : chaque réponse a son explication */
const QZ={lois:['0,5 A entre dans une lampe allumée. Combien en ressort ?',0,[['0,5 A','Oui. La lampe utilise l\'énergie, pas le courant.'],['Un peu moins','Le courant n\'est pas « usé ». Il n\'y a qu\'un chemin : tout ce qui entre ressort.'],['0 A','S\'il ne ressortait rien, le circuit serait ouvert et la lampe éteinte.']]],
resistances:['Tu gardes la même pile et tu doubles R. Que fait le courant ?',1,[['Il double','C\'est l\'inverse : une résistance freine le courant.'],['Il est divisé par deux','Oui. I = U / R : si R double, I est divisé par deux.'],['Il ne change pas','Une pile impose sa tension, pas son courant. Le courant dépend de R.']]],
diviseur:['R₂ est beaucoup plus grande que R₁. La sortie vaut…',2,[['presque 0 V','Ce serait le cas si R₂ était toute petite.'],['la moitié de l\'entrée','La moitié, c\'est quand R₁ et R₂ sont égales.'],['presque la tension d\'entrée','Oui. La plus grosse résistance prend la plus grosse part.']]],
potentiometre:['Le curseur est au milieu. Que renvoie analogRead ?',1,[['2,5','2,5 V, c\'est la tension. La carte renvoie un nombre entier de 0 à 1023.'],['environ 512','Oui. La moitié de 1023, à une unité près.'],['1023','1023 correspond à 5 V, donc au curseur tout en haut.']]],
led:['Ta LED ne s\'allume pas. Le montage a bien une résistance de 220 Ω. Que vérifier d\'abord ?',0,[['Le sens de la LED','Oui. À l\'envers, le courant ne passe pas : c\'est la panne la plus courante.'],['Enlever la résistance','Surtout pas : si le circuit fonctionne, la LED grille.'],['Mettre 10 kΩ','Le courant serait encore plus faible, la LED éclairerait à peine.']]]};
$$('[data-quiz]').forEach(b=>{const Q=b.dataset.q?JSON.parse(b.dataset.q):QZ[b.dataset.quiz];if(!Q){b.hidden=true;return}const[q,r,c]=Q;b.className='quiz';b.innerHTML=`<h2>As-tu compris ?</h2><p>${q}</p><div class="rep">${c.map((x,k)=>`<button type="button" class="choix" data-k="${k}">${x[0]}</button>`).join('')}</div><p class="avis" role="status"></p>`;
b.onclick=e=>{const B=e.target.closest('.choix');if(!B)return;const k=B.dataset.k;b.querySelectorAll('.choix').forEach(x=>x.classList.toggle('sel',x===B));const p=b.querySelector('.avis');p.className='avis '+(+k===r?'ok':'ko');p.innerHTML=c[k][1]}});

/* Exercices : n = réponse numérique, c = choix */
if($('#exos')){const NIV={0:'Pour démarrer',3:'J\'applique',7:'Je maîtrise'},E=[
{q:'Au nœud',e:'2 A et 3 A arrivent au même nœud. Un fil emporte 1 A. Combien emporte l\'autre ?',n:4,u:'A',a:'Compte tout ce qui arrive, puis retire ce qui est déjà reparti.',s:'2 + 3 − 1 = 4 A.'},
{q:'Dans la boucle',e:'Une pile de 9 V alimente une résistance et une lampe en série. La lampe prend 6 V. Que reste-t-il pour la résistance ?',n:3,u:'V',a:'Les deux tensions, ajoutées, doivent donner 9 V.',s:'9 − 6 = 3 V.'},
{q:'La loi d\'Ohm',e:'Une résistance de 1 kΩ a 4,3 V à ses bornes. Quel courant la traverse ?',n:4.3,u:'mA',a:'I = U / R avec R = 1 000 Ω. Tu obtiens des ampères : multiplie par 1 000 pour avoir des mA.',s:'4,3 / 1 000 = 0,0043 A = 4,3 mA.'},
{q:'Un bouton en pull-up',e:'La résistance relie l\'entrée au +5 V, le bouton la relie à GND. Que lit la carte quand tu appuies ?',c:['0','1','Une valeur au hasard'],r:0,a:'Quand tu appuies, à quoi l\'entrée est-elle reliée directement ?',s:'L\'entrée touche GND : la carte lit 0.'},
{q:'Un capteur en haut du pont',e:'La résistance du capteur augmente. Que fait la tension de sortie ?',c:['Elle monte','Elle descend','Elle ne change pas'],r:1,a:'Le capteur prend une plus grosse part. Que reste-t-il pour la résistance du bas ?',s:'La part du bas diminue, donc la sortie descend.'},
{q:'Un pont diviseur',f:'pont',e:'Uₑ = 12 V, R₁ = 2,2 kΩ et R₂ = 1 kΩ. Calcule Uₛ.',n:3.75,u:'V',tol:.01,a:'Commence par la résistance totale, puis cherche la part de R₂.',s:'1 / 3,2 × 12 = 3,75 V.'},
{q:'Du nombre à la tension',e:'analogRead() renvoie 512. Quelle tension arrive sur A0 ?',n:2.5,u:'V',tol:.01,a:'1023 correspond à 5 V. 512, c\'est environ la moitié.',s:'512 × 5 / 1023 ≈ 2,5 V.'},
{q:'Protéger une LED verte',f:'led',e:'Alimentation 5 V, LED de 2,2 V, courant voulu 10 mA. Calcule R.',n:280,u:'Ω',a:'Trouve d\'abord la tension qui reste pour la résistance. Puis convertis 10 mA en ampères.',s:'(5 − 2,2) / 0,010 = 280 Ω.'},
{q:'Choisir dans la série E12',e:'Le calcul donne 280 Ω. Laquelle prends-tu ?',c:['220 Ω','270 Ω','330 Ω'],r:2,a:'Avec moins de 280 Ω, le courant dépasserait la valeur voulue.',s:'330 Ω, la valeur juste au-dessus.'},
{q:'Tout combiner',f:'ex1',e:'E = 9 V, R₁ = R₂ = 100 Ω. Trouve R₃ pour que I₃ soit égal à 30 mA.',n:100,u:'Ω',tol:.01,a:'Appelle U₂ la tension aux bornes de R₂ : c\'est aussi celle de R₃. Écris la loi des nœuds en C : (9 − U₂) / 100 = U₂ / 100 + 0,030.',s:'U₂ = 3 V, donc R₃ = 3 / 0,030 = 100 Ω.'}];
let S={};try{S=JSON.parse(localStorage.siiElec2||'{}')}catch(e){}
const garde=()=>{try{localStorage.siiElec2=JSON.stringify(S)}catch(e){}$('#score').textContent=`Réussis : ${E.filter((_,i)=>S[i]?.ok).length} sur ${E.length}.`},
avis=(i,k)=>{const p=$('#av'+i),e=E[i];p.className='avis '+(k===1?'ok':'ko');p.textContent=k===1?'Juste. '+e.s:k===2?'Écris un nombre pour vérifier.':'Pas encore. '+e.a+(S[i]?.ko>1?' Solution : '+e.s:'')},
juge=(i,v)=>{const e=E[i];let ok;if(e.c)ok=v===e.r;else{const x=/^\s*-?\d+([.,]\d+)?\s*$/.test(v)?parseFloat(v.replace(',','.')):NaN;if(isNaN(x))return avis(i,2);ok=Math.abs(x-e.n)<=Math.abs(e.n)*(e.tol||.001)+1e-9}S[i]={v,ok,ko:(S[i]?.ko||0)+(ok?0:1)};avis(i,ok?1:0);garde()},
dessine=()=>{$('#exos').innerHTML=E.map((e,i)=>(NIV[i]?`<h2 class="niv">${NIV[i]}</h2>`:'')+`<section class="exo"><h3>${i+1}. ${e.q}</h3>${e.f?`<figure>${F[e.f]}</figure>`:''}<p>${e.e}</p><div class="rep">${e.c?e.c.map((c,k)=>`<button type="button" class="choix" data-i="${i}" data-k="${k}">${c}</button>`).join(''):`<input id="ex${i}" inputmode="decimal" autocomplete="off" aria-label="Réponse en ${e.u}"><span>${e.u}</span><button type="button" class="v" data-i="${i}">Vérifier</button>`}</div><p class="avis" id="av${i}" role="status"></p></section>`).join('');
E.forEach((e,i)=>{const s=S[i];if(!s)return;if(e.c)$(`.choix[data-i="${i}"][data-k="${s.v}"]`)?.classList.add('sel');else $('#ex'+i).value=s.v;avis(i,s.ok?1:0)});garde()};
$('#exos').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const i=+b.dataset.i;if(b.dataset.k){$$(`.choix[data-i="${i}"]`).forEach(x=>x.classList.toggle('sel',x===b));juge(i,+b.dataset.k)}else juge(i,$('#ex'+i).value)};
$('#exos').onkeydown=ev=>{if(ev.key==='Enter'&&ev.target.id.startsWith('ex'))juge(+ev.target.id.slice(2),ev.target.value)};
$('#raz').onclick=()=>{S={};dessine();scrollTo(0,0)};dessine();

}

/* Applis ouvertes dans la page : cadre sous le bouton sur ordinateur, plein écran sur téléphone */
let ouverte=null;
const fermer=()=>{if(!ouverte)return;const{b,c}=ouverte;ouverte=null;if(document.fullscreenElement)document.exitFullscreen();c.remove();document.documentElement.classList.remove('appli');b.setAttribute('aria-expanded','false');b.focus({preventScroll:true})},
ouvrir=a=>{const deja=ouverte;if(deja){const meme=deja.b===a;fermer();if(meme)return}
const c=document.createElement('div');c.className='cadre';c.innerHTML='<div class="barre"><button type="button" class="ret">← Retour au cours</button><b></b><button type="button" class="ple">Plein écran</button></div><iframe allow="fullscreen; clipboard-write; serial; bluetooth; usb"></iframe>';
const nom=a.querySelector('b').textContent,f=c.querySelector('iframe');c.querySelector('b').textContent=nom;f.title=nom;f.src=a.href;
c.querySelector('.ret').onclick=()=>history.state?.appli?history.back():fermer();
const p=c.querySelector('.ple');if(c.requestFullscreen)p.onclick=()=>document.fullscreenElement?document.exitFullscreen():c.requestFullscreen();else p.hidden=true;
a.closest('.apps').after(c);ouverte={b:a,c};a.setAttribute('aria-expanded','true');document.documentElement.classList.add('appli');if(!history.state?.appli)history.pushState({appli:1},'');
if(matchMedia('(min-width:761px)').matches)c.scrollIntoView({block:'start'});c.querySelector('.ret').focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[data-appli]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();ouvrir(a)});
addEventListener('popstate',fermer);

/* Retour vers la classe d'où vient l'élève */
const R=document.body.dataset.racine;let cl=document.body.dataset.classe;
try{if(cl)sessionStorage.siiClasse=cl;else cl=sessionStorage.siiClasse}catch(e){}
if(cl&&/^[\w-]+$/.test(cl))$$('[data-retour]').forEach(a=>a.href=R+cl+'/');

/* Chapitre précédent et suivant : ceux de la classe de l'élève */
const su=$('.suite[data-suite]');if(su&&cl){const l=JSON.parse(su.dataset.suite)[cl];if(l)su.innerHTML=l}

/* Un lien de recherche vers un bloc replié l'ouvre */
const deplie=()=>{const e=document.getElementById(location.hash.slice(1));if(e?.tagName==='DETAILS'){e.open=true;e.scrollIntoView()}};addEventListener('hashchange',deplie);deplie();

/* Recherche : un résultat par partie de cours */
const N=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/’/g,"'"),Z=$('#res'),Q=$('#q');let idx=null;
const charge=()=>idx??=fetch(R+'commun/recherche.json').then(r=>r.json()).then(l=>l.map(o=>({...o,x:N(o.x),n:N(o.t)}))),
cherche=async()=>{const m=N(Q.value).split(/\s+/).filter(Boolean);if(!m.length){Z.hidden=true;return}const v=Q.value;let l;try{l=await charge()}catch(e){idx=null;Z.hidden=false;Z.innerHTML='<p>La recherche ne répond pas. Vérifie ta connexion.</p>';return}if(v!==Q.value)return;
const r=l.filter(o=>m.every(k=>o.x.includes(k))).map(o=>({o,p:m.filter(k=>o.n.includes(k)).length})).sort((a,b)=>b.p-a.p).slice(0,8);
Z.hidden=false;Z.replaceChildren(...(r.length?r.map(({o})=>{const a=document.createElement('a'),s=document.createElement('small');a.href=R+o.u;a.textContent=o.t;s.textContent=o.c;a.append(s);a.onclick=()=>{Z.hidden=true;Q.value=''};return a}):[Object.assign(document.createElement('p'),{textContent:'Aucun résultat. Essaie un mot plus court.'})]))};
if(Q){Q.onfocus=()=>charge().catch(()=>{idx=null});Q.oninput=cherche;Q.onkeydown=e=>{if(e.key==='Enter')Z.querySelector('a')?.click();if(e.key==='Escape')Z.hidden=true};document.addEventListener('click',e=>{if(!e.target.closest('#rech'))Z.hidden=true})}
}
