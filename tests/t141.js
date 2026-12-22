// rendu et interface : trois niveaux de qualité, surfaces des protéines, réglage de l'écran d'accueil, fiche et barre d'échelle (gfx.js, proteins.js, hero.js, ui.js, loop.js).
//  1. protéines : chacune se décode (sommets, versions allégées plus légères, version subdivisée quatre fois plus fine, taille plausible, aucune valeur invalide) ;
//  2. chaque niveau 0, 1, 2 : image non vide, aucune erreur WebGL, dans le cytoplasme puis à l'intérieur de la mitochondrie (ou du sarcomère) ;
//  3. vue guidée loin de la cellule : les protéines y sont bien dans le champ (cardiomyocyte) ;
//  4. interface : nom du lieu et barre d'échelle, fiche qui se déplie, icônes sans perte du texte, commandes masquées sous l'écran d'accueil ;
//  5. réglage de qualité : imposé par l'adresse (#…q1), enregistré, automatique sinon.
// Arguments : langue (fr|en), cellules (ex. 03 ; 0123 par défaut)
const {open}=require('./tl.js');const lang=process.argv[2]||'fr',CS=(process.argv[3]||'0123').split('').map(Number);
(async()=>{let bad=0;const ok=(n,c,x)=>{c||bad++;console.log((c?'ok  ':'FAIL')+' '+n+(x==null?'':' : '+JSON.stringify(x)))};
 // moyenne et écart-type de l'image affichée, calculés dans la page juste après un dessin
 const px=ev=>ev(()=>{draw();let w=cv.width,h=cv.height,a=new Uint8Array(w*h*4),s=0,q=0,n=0;gl.bindFramebuffer(36160,null);gl.readPixels(0,0,w,h,6408,5121,a);for(let i=0;i<a.length;i+=64){let v=(a[i]+a[i+1]+a[i+2])/3;s+=v;q+=v*v;n++}s/=n;return{m:+s.toFixed(1),sd:+Math.sqrt(q/n-s*s).toFixed(1),e:gl.getError(),GQ}});
 for(const CT of CS){const{b,pg,errs,ev}=await open(CT,{vp:{width:640,height:360},lang:lang+(CT==1?'q1':''),go:'cyt'});await pg.waitForTimeout(1500);
  if(CT==1)ok('réglage imposé par l\'adresse : niveau 1, sans automatisme',await ev(()=>GQ==1&&GA==0),await ev(()=>[GQ,GA]));
  else if(CT==CS[0])ok('réglage automatique par défaut',await ev(()=>GA==1&&[0,1,2].includes(GQ)),await ev(()=>[GQ,GA,hero.ms()|0]));
  if(CT==CS[0]){const o=await ev(()=>{const run=(f,n)=>{let s=[0,0,0,0,0,0,9],m=0;for(let i=0;i<n;i++){let k=s[0];s=adQ(f(...QL_[k]),s);i>n/2&&s[0]!=k&&m++}return[...QL_[s[0]],m]};
     // f : durée d'une image (ms) selon le niveau et la résolution. Machine rapide ; cadence bridée à 30 images/s ; lente partout ; assez rapide au niveau 1 seulement ; juste trop lente en pleine résolution
     return{rapide:run(()=>16.7,60),bride:run(()=>33.3,60),lente:run(()=>90,60),moyenne:run(g=>g>1?40:16.7,60),juste:run((g,q)=>g>1&&q>.9?24:16.7,60)}});
   ok('adaptation : rapide et bridée = 2 en pleine résolution, lente = 0, moyenne = 1, juste = 2 en résolution réduite ; sans va-et-vient',o.rapide+''=='2,1,0'&&o.bride+''=='2,1,0'&&o.lente[0]==0&&o.moyenne[0]==1&&o.juste[0]==2&&o.juste[1]<1&&Object.values(o).every(x=>x[2]<3),o)}
  {const o=await ev(()=>{const k=[p,reg,ORG,ct,LU,z,DM,cp0,cf0];reg=0;ORG=0;ct=-1;p=ma(TC,nm([1,.2,.4]),TR+25);phys();const r={d:+ds(p,TC).toFixed(1),TR,hors:[S0[0],e0,...(TCY?[TCY]:[]),...SY.map(s=>s.cc)].filter(q=>ds(q,TC)>TR).length};[p,reg,ORG,ct,LU,z,DM,cp0,cf0]=k;return r});
   ok('cellule '+CT+' : le vaisseau ne sort pas du tissu construit, aucun lieu au-delà',o.d<=o.TR+3&&o.hors==0,o)}
  if(CT==CS[0]){const o=await ev(()=>Object.keys(PRD).map(k=>{let m=PRM(k),h=m.hi();return[k,m.n,m.lod[0].n,m.lod[1].n,h.n,+(m.br*1e3).toFixed(1),+(h.br*1e3).toFixed(1)]})),w=o.filter(([k,n,a,b,h,r,R])=>!(n>300&&a<n&&b<=a&&h==4*n&&r>2&&r<120&&Math.abs(R-r)<r*.12));
   ok(o.length+' protéines décodées ; versions allégées et subdivisées cohérentes',o.length>30&&!w.length,w)}
  await ev(()=>{GA=0});
  for(const g of[0,1,2]){await ev(g=>{GQ=g;AQ=0},g);const o=await px(ev);ok('cellule '+CT+', cytoplasme, niveau '+g,o.e==0&&o.sd>8&&o.m>4&&o.m<200&&o.GQ==g,o)}
  await ev(()=>{GQ=0;goD(CT>2?'myf':'mit')});await pg.waitForTimeout(900);await ev(()=>{for(let i=0;i<60&&AP;i++)apS(1)});await pg.waitForTimeout(900);
  for(const g of[0,2]){await ev(g=>{GQ=g;AQ=0},g);const o=await px(ev);o.org=await ev(()=>ORG&&ORG.i);ok('cellule '+CT+', intérieur d\'organite, niveau '+g,o.e==0&&o.sd>8&&!!o.org,o)}
  await ev(()=>{GQ=0});
  if(CT==CS[0]){let o=await pg.evaluate(()=>{let s=document.getElementById('st'),i=document.getElementById('inf'),a=getComputedStyle(document.getElementById('ix')).webkitLineClamp;i.click();let b=getComputedStyle(document.getElementById('ix')).display;i.click();
     return{lieu:s.querySelector('b')&&s.querySelector('b').textContent,st:s.textContent,ech:document.getElementById('sb').textContent,larg:parseFloat(document.querySelector('#sb u').style.width),a,b,rx:document.getElementById('rxb').textContent,svg:!!document.querySelector('#rxb svg'),vis:getComputedStyle(document.getElementById('hr')).visibility}});
   ok('nom du lieu, barre d\'échelle, fiche repliée puis dépliée, icône et texte du bouton',o.st.startsWith(o.lieu+' · ')&&/\d ?(nm|µm)$/.test(o.ech)&&o.larg>20&&o.larg<=112&&o.a>1&&o.b=='block'&&o.svg&&/⚗/.test(o.rx)&&o.vis=='visible',o);
   await pg.evaluate(()=>{document.getElementById('ov').style.display='grid'});ok('écran d\'accueil rouvert : commandes masquées',await pg.evaluate(()=>['hr','joy','bt','hl'].every(i=>getComputedStyle(document.getElementById(i)).visibility=='hidden')));
   await pg.evaluate(()=>{let s=document.getElementById('gqs');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('ov').style.display='none'});ok('choix de qualité enregistré',await pg.evaluate(()=>localStorage.oc_gq=='0'))}
  if(CT==3){await ev(()=>{ORG=0;OC=[];sxGo('hb');for(let i=0;i<60;i++)sxS(.05)});await pg.waitForTimeout(1200);const o=await ev(()=>DPL.filter(h=>h.L.sx&&h.n).map(h=>[h.n,vis(h)]));ok('vue guidée : sept canaux et pompes dans le champ',o.length>=7&&o.every(q=>q[1]),o)}
  ok('cellule '+CT+' : aucune erreur de page',!errs.length,errs.length?errs:null);await b.close()}
 console.log(bad?bad+' ÉCHEC(S)':'TOUT EST BON');process.exit(bad?1:0)})();
