// Vues guidées ouvertes depuis l'accueil, vaisseau encore dans le sang (ct < 1,5) : ce que la vue dessine doit se voir.
// Bouton « Cerveau », puis « Naissance du cortex », par de vrais clics ; les pixels de l'image sont comptés à chaque étape. Argument : langue
const{chromium}=require('playwright'),path=require('path'),lang=process.argv[2]||'fr';let bad=0;const ok=(t,c,v)=>{console.log((c?'ok   ':'FAIL ')+t+(v===undefined?'':' : '+JSON.stringify(v)));c||bad++};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']}),pg=await b.newPage({viewport:{width:960,height:540}}),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const ev=(fn,a)=>pg.evaluate(([s,a])=>__ev('('+s+')('+JSON.stringify(a===undefined?null:a)+')'),[fn.toString(),a]);
 await pg.goto('file://'+path.resolve(__dirname,'../dist/dev.html')+'#'+lang);await pg.waitForTimeout(800);await pg.click('#cc button[data-b]');await pg.waitForSelector('#pmo button[data-r="Sibd"]',{timeout:60000});
 await pg.click('#pmo button[data-r="Sibd"]');await pg.waitForTimeout(200);await pg.click('#pmo button[data-r="Sgbd"]');await pg.waitForTimeout(600);
 let o=await ev(()=>({q:SX&&SX.q,ct}));ok('ouverte depuis le sang',o.q=='bd'&&o.ct<1.5,o);
 // part de l'image, à droite du panneau, qui n'est pas le fond ; on compare avec la même image sans les surfaces ni les cellules
 for(let k=0;k<13;k++){o=await ev(k=>{GA=0;GQ=0;if(k){SX.st=k-1;sxN(1)}let S=SX.Q.S[k],r=[];for(let i=0;i<40;i++){SX.t=S.T*.6-(40-i)*.001;SX.pz=0;sxS(.05);sxD();cam(.05)}
    const shot=()=>{draw();let W=cv.width,H=cv.height,a=new Uint8Array(W*H*4);gl.bindFramebuffer(36160,null);gl.readPixels(0,0,W,H,6408,5121,a);return a},A=shot(),L=[NDM.tu.h,NDM.ve.h,NDM.br.h,NDM.cb,NDM.st,NDM.sh,...Object.values(NDM.c)].filter(h=>h.n),n=L.map(h=>h.n);L.forEach(h=>h.n=0);let B=shot(),d=0;L.forEach((h,i)=>h.n=n[i]);
    for(let i=0;i<A.length;i+=4)abs(A[i]-B[i])+abs(A[i+1]-B[i+1])+abs(A[i+2]-B[i+2])>24&&d++;return{pc:+(400*d/A.length).toFixed(1),blocs:L.length,vus:L.filter(h=>vis(h)).length}},k);
  ok('étape '+(k+1)+' : surfaces et cellules à l\'image',o.pc>2&&o.vus==o.blocs,o)}
 // toutes les vues guidées : une couche de vue visible depuis l'intérieur de la cellule l'est aussi depuis le sang
 o=await ev(()=>{let r=[],n=0,c0=ct;for(let q in SXQ){try{sxGo(q)}catch(e){r.push(q+' '+e.message);continue}let m=(SXQ[q].S||[]).length||1;for(let k=0;k<m;k++){if(!SXQ[q].fs||SXQ[q].S){SX.st=k-1;sxN(1)}for(let i=0;i<6;i++){sxS(.05);sxD();cam(.05)}LY.forEach(L=>L.sx&&L.ch.forEach(h=>{if(!h.n||h.A<=0)return;ct=2;let a=!!vis(h);ct=c0;n++;a&&!vis(h)&&r.push(q+':'+k)}))}}return{vues:Object.keys(SXQ).length,blocs:n,r:[...new Set(r)]}});
 ok('aucune vue guidée ne perd ses objets depuis le sang',o.blocs>50&&!o.r.length,o);
 ok('aucune erreur de page',!errs.length,errs.slice(0,3));console.log(bad?bad+' ÉCHEC(S)':'TOUT EST BON');await b.close();process.exit(bad?1:0)})();
