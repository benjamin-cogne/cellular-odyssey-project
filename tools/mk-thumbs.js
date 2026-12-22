// Vignettes de l'écran d'accueil (src/thumbs/N.webp), prises dans le jeu, sans interface : node tools/mk-thumbs.js, après node build.js. Il faut Playwright et Python avec Pillow.
const{open}=require('../tests/tl.js'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),D=fs.mkdtempSync(path.join(os.tmpdir(),'th'));
const V=[[0,'cyt',''],[1,'cyt','p=ma(Nc,nm([1,.5,.3]),Rn+2.1);f=nm(sb(Nc,p));u=pp(f);z=.09'],[2,'cyt',''],[3,'cyt',''],[2,'cyt','bnGo(0)']];
(async()=>{const q=V.map((v,i)=>[i,...v]).filter(v=>process.argv.length<3||process.argv.includes(''+v[0]));await Promise.all([0,1,2].map(async()=>{while(q.length){const[i,ct,go,js]=q.shift(),{b,pg,ev}=await open(ct,{vp:{width:588,height:336},lang:'fr',go});
  await ev(()=>{GA=0;GQ=0},0);await pg.waitForTimeout(3500);if(js)await ev('()=>{'+js+'}'),await pg.waitForTimeout(6000);
  await pg.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'});await ev(()=>{GQ=2;Q=1;[Lhu,Lhn,Lsh,Lsha].forEach(L=>L.ch.forEach(h=>h.A=0));dE.n=0},0);await pg.waitForTimeout(4000);
  const f=path.join(D,i+'.png');await pg.screenshot({path:f});await b.close();
  execFileSync('python3',['-c','import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");w,h=im.size;c=float(sys.argv[3]);im=im.crop((int(w*(1-c)/2),int(h*(1-c)*.32),int(w*(1+c)/2),int(h*(1-c)*.32)+int(h*c)));im.resize((294,168),Image.LANCZOS).save(sys.argv[2],quality=78,method=6)',f,path.join(__dirname,'../src/thumbs/'+i+'.webp'),i==4?'.62':'1']);console.log(i,'ok')}}))})();
