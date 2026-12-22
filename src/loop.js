// ================= rendu =================
const MM=new Float32Array(16),VV=new Float32Array(16),TGT=[CF.fg,[.02,.08,.12],[.07,.04,.14]],
OTG={mit:[.24,.08,.06],rer:[.06,.14,.26],gol:[.21,.07,.21],lys:[.17,.19,.13],dya:[.2,.16,.09],icd:[.07,.18,.2],myf:[.15,.06,.12],nol:[.08,.05,.15]},HB=new Float32Array(24);
const ev=L=>min(L.vis,L.vz*z)*(GQ<2&&L.m.lod?.65:1);
function vis(h){if(!h.n||h.A<=0||SX&&SX.solo&&!h.L.sx||h.L.zn&&z<h.L.zn||h.L.zx&&z>=h.L.zx)return 0;let m=h.m,d=sb(m?[m[12],m[13],m[14]]:h.c,E),l=ln(d),s=l-h.r,L=h.L;h.d=d;h.k=l+h.r;
  let g=L.rg,q=ds(p,Nc);if(L.io&&(L.io>0)!=(ORG&&ORG.i=='nol')||L.tx&&TXH||!L.ex&&!h.ex&&!reg&&ct<1.5&&!NX||g==1&&reg>1&&q<Rn-.35||g==2&&reg<2&&q>Rn+.3||g==3&&(reg>1||q<Rn+.25))return 0;if(m)return 1;if(s>ev(L)||s>FAR||s>4.5*FR()||L.nl&&s<.85*ev(L.nl))return 0;
  return!(l>h.r&&acos(cl(dt(d,vf)/l,-1,1))-asin(h.r/l)>HF)}
// programme courant et réglages communs de l'image, envoyés une fois par programme
let PC=0,PL=[],UF=0,TRI=0;      // TRI : triangles de l'image, pour les mesures
function use(i){if(PC===PL[i])return PC.u;PC=PL[i];gl.useProgram(PC.p);let U=PC.u;
  if(PC.fr!=UF){PC.fr=UF;gl.uniform1i(U.X,7);gl.uniformMatrix4fv(U.V,false,VV);gl.uniform3fv(U.F,FL);gl.uniform1f(U.D,1/FR());gl.uniform1f(U.t,last/1e3%9e3);gl.uniform1f(U.px,2/(fy*cv.height));gl.uniform1f(U.N,FU.N);
    for(let k of'PCQJ')gl.uniform4fv(U[k],FU[k]);gl.uniform4fv(U.H,HB);gl.uniform4fv(U.S,SB)}
  return U}
function dr(h,i,a,cf){let L=h.L,m=h.m,d=h.d,s=GQ?L.m.s:0,U=use(s),fc=RX&&ORG&&L.sh;if(m)MM.set(m);else MM.fill(0),MM[0]=MM[5]=MM[10]=MM[15]=1;MM[12]=d[0];MM[13]=d[1];MM[14]=d[2];
  gl.uniformMatrix4fv(U.M,false,MM);gl.uniform1f(U.G,L.G);gl.uniform1f(U.A,h.A);gl.uniform1f(U.gs,L.gs==null?1:L.gs);gl.uniform1f(U.B,SX&&!L.sx?.22:RX&&!L.rx?.7:NX&&L.nxd?NX.dm:L.dim&&TG.on?.3:1);
  if(s==1&&U.ic)gl.uniform1f(U.ic,ORG||ct>=0||SX||RX||NX||PM||h.m?1:.25);
  if(s)s==1?(gl.disable(2884),gl.uniform1f(U.U,fc?1:0),gl.uniform1f(U.Z,L.pf?2:0)):(gl.enable(2884),gl.cullFace(1028),gl.uniform1f(U.Z,L.pf||0));
  else{gl.uniform1f(U.T,L.m.t);!fc&&(L.m.t||L.al&&!cf||ORG)?gl.disable(2884):gl.enable(2884);gl.cullFace(fc||cf==1?1028:1029)}
  let q=0,e=L.m.lod;if(e&&!m){q=L.m.ex*1.7/max(1e-6,ln(d)-h.r)*fy*cv.height/3.4;if(q>260&&GQ>1&&h.n*L.m.n<(q>900?3e5:6e4))e[2]||(e[2]=L.m.hi()),q=4;else q=q>(GQ>1?90:60)?0:q>(GQ>1?34:28)?2:3}      // taille à l'écran, en pixels
  TRI+=h.n*(s?s==1?2:12:(q?e[q-2].n:L.m.n)/3);vao(h,s?1:q);gl.drawArraysInstanced(4,0,s?s==1?6:36:q?e[q-2].n:L.m.n,h.n)}
const FL=[0,0,0],FU={P:0,C:0,Q:[0,0,0,0],J:0,N:0};
let TXH=0;
function draw(){TXH=reg&&(reg>1||shF(p)[1]<-2.5);let W=cv.clientWidth*Q|0,H=cv.clientHeight*Q|0,n=z*.25,fa=FAR=z*6e3,A=(fa+n)/(n-fa),B=2*fa*n/(n-fa),tl=[],L,h,a,c=vesC();
  if(cv.width!=W||cv.height!=H)cv.width=W,cv.height=H;a=W/H;fy=1.75*min(1,a)**.6;fx=fy/a;HF=Math.atan(hypot(1/fx,1/fy))+.05;
  VV.set([fx*vr[0],fy*vu[0],-A*vf[0],vf[0],fx*vr[1],fy*vu[1],-A*vf[1],vf[1],fx*vr[2],fy*vu[2],-A*vf[2],vf[2],0,0,B,0]);
  // --- réglages de l'image
  UF++;PC=0;TRI=0;FL[0]=FG[0]**2.2;FL[1]=FG[1]**2.2;FL[2]=FG[2]**2.2;if(SX&&SX.Q.bg)FL[0]+=.005,FL[1]+=.009,FL[2]+=.018;      // fond des vues guidées : un bleu nuit plutôt que du noir
  
  if(reg>1&&AT)FU.P=FU.C=[AT[0]-E[0],AT[1]-E[1],AT[2]-E[2],AT[3]];       // ADN atomique : sphère de fondu autour du vaisseau
  else FU.P=[c[0]-E[0],c[1]-E[1],c[2]-E[2],ct>=0||!reg?rv:0],FU.C=[Ce[0]-E[0],Ce[1]-E[1],Ce[2]-E[2],Re];
  HO.forEach((h,i)=>{HB[i*4]=h[0]-E[0];HB[i*4+1]=h[1]-E[1];HB[i*4+2]=h[2]-E[2];HB[i*4+3]=h[3]});       // ouvertures du soma vers les prolongements
  SY.forEach((s,i)=>{SB.set(sb(s.Cp,E),i*8);SB[i*8+3]=s.Rp+.02;SB.set(sb(s.Cs,E),i*8+4);SB[i*8+7]=.3});
  FU.N=PM?max(.8,3.4*z+.5):2.2*z+.02;FU.Q=TG.U&&!TG.auto?[TG.C[0]-E[0],TG.C[1]-E[1],TG.C[2]-E[2],TG.Rl+.1]:[0,0,0,0];       // les fibres schématiques s'effacent près de la caméra et dans la poche du locus
  {let g=ma(p,f,2*z);FU.J=[g[0]-E[0],g[1]-E[1],g[2]-E[2],(NX||SX||RX||PM?26:15)*z]}      // lampe du vaisseau
  let hq=gqOk(),rt=hq&&targets(W,H),ab=[A,B],D=1/FR(),i,o;PL=pgs(hq);
  gl.bindFramebuffer(36160,hq?rt.f:null);gl.viewport(0,0,W,H);gl.disable(3042);gl.disable(2884);gl.depthMask(true);gl.enable(2929);gl.clearColor(0,0,0,1);gl.clear(16640);
  gl.depthMask(false);gl.disable(2929);fsq(fsp('sky',FSKY),{},{V:VV,F:FL,t:last/1e3%9e3,lq:hq?0:1});gl.enable(2929);gl.depthMask(true);
  // --- opaque, puis occlusion ambiante, puis translucide (du plus lointain au plus proche)
  {let v=ev,ex=E[0],ey=E[1],ez=E[2],lim=min(FAR,4.5*FR()),so=SX&&SX.solo;for(L of LY){if(so&&!L.sx||L.zn&&z<L.zn||L.zx&&z>=L.zx||L.rg==1&&reg>1||L.rg==2&&reg<2)if(!(L.rg&&!(so&&!L.sx||L.zn&&z<L.zn||L.zx&&z>=L.zx)&&abs(ds(p,Nc)-Rn)<.5))continue;let R0=min(v(L),lim);for(h of L.ch){if(!h.n)continue;if(!h.m){let c=h.c,x=c[0]-ex,y=c[1]-ey,w=c[2]-ez,m=R0+h.r;if(x*x+y*y+w*w>m*m)continue}vis(h)&&(L.al?L.two?(tl.push([h,h.k,1]),h.k>2*h.r&&tl.push([h,h.k-2*h.r,2])):tl.push([h,h.k,0]):dr(h))}}}      // tri rapide par distance avant le test complet
  gl.disable(2884);
  if(hq>1){gl.disable(2929);gl.bindFramebuffer(36160,rt.fa);gl.viewport(0,0,rt.h[0],rt.h[1]);fsq(fsp('ao',FAO),{d:rt.d},{ab,f:[fx,fy],r:[1/W,1/H]});
    gl.bindFramebuffer(36160,rt.fc);gl.viewport(0,0,W,H);gl.enable(3042);gl.blendFunc(0,768);fsq(fsp('ap',FAP),{a:rt.a,d:rt.d},{ab,r:[1/rt.h[0],1/rt.h[1]],s:[1/W,1/H],D});gl.bindFramebuffer(36160,rt.f);gl.enable(2929)}
  gl.enable(3042);gl.blendFuncSeparate(770,771,0,1);gl.depthMask(false);PC=0;tl.sort((a,b)=>b[1]-a[1]).forEach(e=>dr(e[0],0,0,e[2]));gl.disable(2884);
  if(hq&&!RX&&!(SX&&SX.Q.bg)){let k=floor(log2(z)),q=log2(z)-k,P=fsp('pt',0)||(FP.pt=prog(VPT,FPT)),U=P.u;gl.useProgram(P.p);gl.bindVertexArray(ptv);gl.uniformMatrix4fv(U.V,false,VV);gl.uniform1f(U.t,last/1e3%9e3);gl.uniform1f(U.H,H);gl.uniform3f(U.c,FL[0]*5+.1,FL[1]*5+.12,FL[2]*5+.12);
    for(i=0;i<2;i++){let s=70*2**(k+i);gl.uniform1f(U.sz,s);gl.uniform3f(U.O,...E.map(x=>{x=-x/s;return x-floor(x)}));gl.uniform1f(U.al,.5*(i?q:1-q));gl.drawArrays(0,0,PTN)}}
  gl.depthMask(true);gl.disable(3042);if(!hq)return;
  // --- halo des sources lumineuses, flou de profondeur, image finale
  gl.disable(2929);let M=rt.m,dn=fsp('dn',FDN),upp=fsp('up',FUP),dof=hq>1&&DOF&&!(SX||NX||RX||PM)?1:0;      // les vues guidées sont des schémas : nettes partout
  
  for(i=0;i<5;i++)o=i?M[i-1]:{t:rt.c,w:W,h:H},gl.bindFramebuffer(36160,M[i].f),gl.viewport(0,0,M[i].w,M[i].h),fsq(dn,{c:o.t},{r:[1/o.w,1/o.h],h:i?0:1});
  if(dof)gl.bindFramebuffer(36160,rt.qf),gl.viewport(0,0,M[1].w,M[1].h),fsq(dn,{c:rt.c},{r:[2/W,2/H],h:0});
  gl.enable(3042);gl.blendFunc(1,1);for(i=4;i>0;i--)gl.bindFramebuffer(36160,M[i-1].f),gl.viewport(0,0,M[i-1].w,M[i-1].h),fsq(upp,{c:M[i].t},{r:[1/M[i].w,1/M[i].h]});gl.disable(3042);
  gl.bindFramebuffer(36160,rt.fl);gl.viewport(0,0,W,H);fsq(fsp('tn',FTN),{c:rt.c,b:M[0].t,d:rt.d,k:dof?rt.q:rt.c},{ab,D,zs:NX||SX||RX||PM?0:3.4*z,dof,bo:BO,t:last/1e3%9e3});
  gl.bindFramebuffer(36160,null);fsq(fsp('fx',FXA),{c:rt.l},{r:[1/W,1/H]})}
function cam(d){let k=min(1,d*8);cf=nm(lp(cf,f,k));cu=nm(lp(cu,u,k));vr=nm(cr(cf,cu));let w=cr(vr,cf),r=cr(f,u);vf=nm(ma(cf,w,NX||SX&&!SX.fly?0:-.2));vu=cr(vr,vf);
  E=ad(ma(p,cf,-3.4*z*(1+.3*BO)),ml(w,NX||SX&&!SX.fly?0:1.05*z));       // influx nerveux : caméra à la hauteur du sujet, sans plongée
  SM.splice(0,16,-r[0]*z,-r[1]*z,-r[2]*z,0,u[0]*z,u[1]*z,u[2]*z,0,f[0]*z,f[1]*z,f[2]*z,0,p[0],p[1],p[2],1)}
function ctl(d){let o=(...a)=>a.some(k=>keys[k])|0,jx=cl(o('ArrowRight','KeyD')-o('ArrowLeft','KeyA')+tjx,-1,1),jy=cl(o('ArrowUp','KeyW')-o('ArrowDown','KeyS')+tjy,-1,1),bo=o('ControlLeft','ControlRight','KeyF')|tbo,      // turbo : Ctrl, F ou le bouton ⚡ (pousse aussi vers l'avant)
  th=cl(o('Space')-o('ShiftLeft','ShiftRight','KeyX')+tth+bo,-1,1),zm=cl(o('KeyE','Equal','NumpadAdd')-o('KeyQ','Minus','NumpadSubtract')+tzm,-1,1);
  f=rot(f,u,-jx*1.5*d);let r=nm(cr(f,u));f=nm(rot(f,r,jy*1.2*d));u=cr(r,f);
  if(!reg&&ct<0){ZM=cl(ZM*2**(zm*1.5*d),.35,4);let zt=cl(.22*DM*ZM,.0032,3);z+=(zt-z)*min(1,d*(zt<z?12:4))}else z=cl(z*2**(zm*1.5*d),reg>1&&TG.nd<.03?.0005:.002,ORG?ORG.zm:.4);       // hors des cellules, la taille suit la distance au plus proche obstacle ; − + règlent un facteur
  BO+=((bo&&th>0?1:0)-BO)*min(1,d*5);TH+=(max(0,th)-TH)*min(1,d*7);$('vg').className=BO>.3?'bo':'';
  vel+=((th>0?th*(1+3*BO):th*.5)*z*7-vel)*min(1,d*(4+4*BO));
  for(let n=cl(Math.ceil(abs(vel)*d/(.3*z)),1,6),i=0;i<n;i++)p=ma(p,f,vel*d/n),phys()}       // déplacement par petits pas : même en turbo on ne traverse pas un obstacle fin

// ================= interface =================
const REG=[['Moelle osseuse','Espace de Disse','Neuropile','Myocarde'][CT],'Cytoplasme','Noyau'],RKN=CT>2?{myf:'Myofibrilles',saa:'Sarcomère, bande A',sai:'Sarcomère, bande I',saz:'Sarcomère, strie Z',mem:'Sous le sarcolemme',cyt:'Zone périnucléaire'}:{ais:'Axone, segment initial',axn:'Axone',den:'Dendrite',btn:'Bouton synaptique',cyt:'Soma'},
POI=[[()=>LU&&LU.bbb?'PASSAGE · point de transcytose':'ENTRÉE · puits à clathrine',()=>LU&&LU.bbb?TCY:e0],['Pore nucléaire',()=>ma(Nc,pore()[1],Rn)],['Gène '+G.sy,()=>[0,0,0]],['Nucléole',()=>NOL],['Corps de Cajal',()=>CBP],['Corps de Barr',()=>XI],['Centrosome et Golgi',()=>CS],['Polysomes '+G.sy,()=>PS]]
 .concat(CT>2?[['Disque intercalaire',()=>ma(Cc,A0,Rc+41.5)],['Myofibrilles',()=>ma(Cc,A0,Rc+12)],['Tubule T et dyade',()=>CDY]]:CT>1?[['Segment initial de l\'axone',()=>ma(Cc,dax,Rc+3)],['Bouton synaptique',()=>Cb],['Fente synaptique (notre bouton)',()=>SY[1].cc],['Synapse reçue (épine)',()=>SY[0].cc],['Dendrite apicale',()=>ma(Cc,A0,Rc+7)]]:CT?[['Canalicule biliaire',()=>ma(Cc,cD,Rc-.3)]]:[],[['Vaisseau sanguin',()=>VS[0].A]]),NP=POI.length,FB=[.3,.07,.06],
CDS=G.ex.map(([a,b])=>SEQ.slice(G.up+max(a,G.cs),G.up+max(min(b,G.ce),max(a,G.cs)))).join(''),
fnm=i=>{let f=ft(i);return f<2?['chromatine flanquante','promoteur'][f]:f>4?'aval du gène':f==4?'intron '+(XN[i]+1):f==2?i<G.cs?'5′UTR':'3′UTR':'exon '+(XN[i]+1)},
cp=m=>m<CM?'-'+(CM-m):m<CME?''+(m-CM+1):'*'+(m-CME+1),          // numérotation HGVS c. d'une position de l'ARNm
hg=i=>{if(i<0)return'c.-'+(CM-i);if(i>=G.L)return'+'+(i-G.L+1)+' nt après le site poly(A)';if(FT[i]!=4)return'c.'+cp(i2m(i));
  let k=XN[i],e=G.ex[k][1],d1=i-e+1,d2=G.ex[k+1][0]-i,m=i2m(e);return d1<=d2?'c.'+cp(m-1)+'+'+d1:'c.'+cp(m)+'-'+d2},
cod=i=>{let k=(i2m(i)-CM)/3|0,t=CDS.substr(k*3,3),x=c=>'TCAG'.indexOf(c);
  return' · codon '+(k+1)+' '+t+' ('+'Ala,Arg,Asn,Asp,Cys,Gln,Glu,Gly,His,Ile,Leu,Lys,Met,Phe,Pro,Ser,Thr,Trp,Tyr,Val,Stop'.split(',')['ARNDCQEGHILKMFPSTWYV*'.indexOf('FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'[x(t[0])*16+x(t[1])*4+x(t[2])])]+')'},
mk=$('mk'),cap=$('cap');
let hS,hI,hQ,hM,hB,Q=DPR,aT=0,aN=0,aF=0,GF=2,aP=0,aC=0;      // GF : meilleur niveau que la machine a pu tenir
// barre d'échelle, juste à la distance du vaisseau
function sbar(){let k=fy*cv.clientHeight/2/max(1e-9,dt(sb(p,E),vf)),m=110/k,e=10**floor(Math.log10(m)),v=m/e>=5?5*e:m/e>=2?2*e:e,s=(v>=1?v+' µm':Math.round(v*1e4)/10+' nm');if(LG!=1)s=s.replace('.',',');s=s+'|'+(v*k|0);if(s!=hB){hB=s;let[a,b]=s.split('|'),o=$('sb');o.firstChild.style.width=b+'px';o.lastChild.textContent=a}}
$('inf').onclick=()=>$('inf').classList.toggle('op');
function hud(d){
  let[na,fp]=POI[poi],T=fp(),v=sb(T,E),w=dt(v,vf),x=fx*dt(v,vr),y=fy*dt(v,vu),s,ar;
  if(w>0)x/=w,y/=w;else s=hypot(x,y)||1,x*=9/s,y*=9/s;
  s=max(abs(x),abs(y));ar=s>.84?'→↗↑↖←↙↓↘'[(Math.round(atan2(y,x)/(PI/4))+8)%8]+' ':'';if(s>.84)x*=.84/s,y*=.84/s;if(y>.6&&abs(x)>.3)y=.6;
  mk.style.left=x*50+50+'%';mk.style.top=50-y*50+'%';
  if(sayT>0&&(sayT-=d)<=0)cap.style.opacity=0;
  $('fl').style.opacity=flT>0?(flT-=d)*2:0;
  if((hT-=d)>0)return;hT=.2;
  s=ar+'◎ '+(na.call?na():na)+' · '+fm(ds(T,p));s!=hM&&(mk.textContent=hM=s);mk.className=!reg&&!poi?'go':'';
  s=(ct>=0?ENP?'Endosome précoce':'Vésicule d\'endocytose':ORG?{mit:'Mitochondrie',rer:'Réticulum endoplasmique',gol:'Appareil de Golgi',nol:'Nucléole',myf:'Sarcomère',lys:'Lysosome',dya:'Dyade',icd:'Disque intercalaire'}[ORG.pl||ORG.i]:reg==1&&CT>1?RKN[rk()]:!reg&&LU?RL:REG[reg])+' · vaisseau '+fm(z)+' ('+(z<.0012?'≈ un nucléotide':z<.0031?'≈ diamètre de l\'ADN':z<.009?'≈ une protéine':z<.016?'≈ un nucléosome':z<.036?'≈ un ribosome':z<.08?'≈ une vésicule':z<.16?'≈ un pore nucléaire':z<.3?'≈ un lysosome':z<.7?'≈ largeur d\'une mitochondrie':z<1.6?'≈ une bactérie':'≈ une plaquette')+')';
  if(s!=hS){hS=s;let i=s.indexOf(' · '),e=$('st'),b=document.createElement('b'),j=document.createElement('i');b.textContent=s.slice(0,i);j.textContent=' · ';e.replaceChildren(b,j,s.slice(i+3))}sbar();
  let k;if(ct>=0)k=ENP?'esI':'pit';else if(XK&&I[XK])k=XK;else if(nI&&(!reg||nD<(/mt|nf|sv|ifl|prt|frt/.test(nI.i)?1.5*z+.01:min(8*z+.03,.4))))k=nI.i;else if(ORG)k=(ORG.pl||ORG.i)+'I';else if(!reg){let m=ds(p,Ce)-Re,e=ds(p,e0);k=LU?'tlu':e<.13?'pit':m<.07?'mem':e<.75?'tfr':'ext'}
  else k=reg<2&&rk()!='cyt'?rk():reg<2&&ds(p,Cc)>Rc-.15-z?mdk(p):abs(ds(p,Nc)-Rn+.02)<.2+z?pore()[0]<.12?'npc':reg>1?'lam':'ne':reg<2?'cyt':'nuc';
  k=='myf'&&z<.3&&reg==1&&(k=rk());sn(k);let t=I[k],ti=t[0],tx=t[1],o=reg>1&&ct<0&&(k=='nuc'||k=='spk')&&nuI();if(o)ti=o[0],tx=o[1];let mg=mgH(pinT>0?pinK:o?0:k);if(pinT>0)pinT-=.2,ti='▸ '+pin[0],tx=pin[1];btT();
  ti+tx+mg!=hI&&($('it').textContent=ti,$('ix').textContent=tx,$('im').innerHTML=mg,hI=ti+tx+mg);
  let q='';if(reg>1&&z<.6&&ln(p)<GR){let b=1e9,j=0,i,g=GP.p,e;for(i=0;i<g.length;i++)e=g[i],x=e[0]-p[0],y=e[1]-p[1],w=e[2]-p[2],x=x*x+y*y+w*w,x<b&&(b=x,j=i);
    if(z>=.1)!PM&&sqrt(b)<.6&&(q='<b>'+G.sy+'</b><br>'+'Rétrécissez le vaisseau sous 100 nm pour lire la séquence (Q, − ou molette).');          // avertissement de taille
    else if(sqrt(b)<6*z+.012){i=j-UP;let F=ft(i),o,c,va;s='';
      for(o=-12;o<13;o++)c=SQ(i+o),s+=(CU[i+o]?'<i class="N">‖</i>':'')+'<i class="'+(c||'N')+(o?'':' m')+'">'+(c||'·')+'</i>';
      va=F&&[0,-1,1,-2,2].map(o=>VAR[i+o]||NT[i+o]).find(x=>x);
      q='<b>'+G.sy+' · '+fnm(i)+(F==4&&G.ir?' ('+fkb(G.I[XN[i]].n)+')':'')+(F?' · '+hg(i):'')+(F==3?cod(i):'')+'</b><br>5′ '+s+' 3′'+(va?'<br><u>'+va+'</u>':'')+kmQ(i)}}
  q=q||lqS();q!=hQ&&($('sq').innerHTML=hQ=q)}
// aT : durée de 40 images (s) ; aP : la même avant le dernier allègement ; aC : cadence plafonnée à 30 images par seconde (économie d'énergie), alléger n'y change rien
function adQ(aT,Q,G,GF,aF,aP,aC){
  if(aT>1.3){aF=0;if(aC&&aT<1.45)return[Q,G,GF,aF,0,aC];
    if(aP&&aT<1.45&&abs(aT-aP)<.06)return[min(DPR,Q/.8),G,GF,aF,0,1];
    if(Q>.75)return[max(.7,Q*.8),G,GF,aF,aT,0];if(GA&&G>0)return[min(DPR,1),G-1,G-1,aF,aT,0];return[Q,G,GF,aF,0,0]}
  if(aT<.75){if(Q<DPR)return[min(DPR,Q*1.15),G,GF,aF,0,0];if(GA&&G<GF&&++aF>4)return[Q,G+1,GF,0,0,0]}
  return[Q,G,GF,aF,0,aC]}
function tick(t){if(gen!=GEN)return;let d=min(.05,(t-last)/1e3)||0;last=t;
  aT+=d;if(++aN>40){       // résolution adaptative, puis niveau de rendu si elle ne suffit pas (ou s'il reste de la marge)
    [Q,GQ,GF,aF,aP,aC]=adQ(aT,Q,GQ,GF,aF,aP,aC);aT=aN=0}
  if(go&&!NV)AP?apS(d):PM?pmS(d):RX?rxS(d):NX?nxS(d):SX?sxS(d):ct<0?ctl(d):(cine(d),ctl(d));nvT(d);
  sim(d,ln(E)<GR+1.1,ds(E,PS)<4);PM&&pmD();oT();nolT();lamT();vesi(d);bcn();flm();RX&&rxD();NX&&nxD();SX&&sxD();ntD();synT();mgD();[dA.t,dA.j,dA.s,dB,dC.t,dC.j,dC.s,dD,dV,dE,dG,dF,dQa,dQb,dQe,dLm,dLb].forEach(up);DPL.forEach(up);
  cam(d);FG=lp(FG,SX&&SX.Q.bg||ORG&&OTG[ORG.pl||ORG.i]||(reg?TGT[reg]:LU?FB:TGT[0]),min(1,d*2));draw();hud(d);requestAnimationFrame(tick)}
onkeydown=e=>{if(e.target.id=='q')return;keys[e.code]=1;/Arrow|Space/.test(e.code)&&e.preventDefault()};onkeyup=e=>{keys[e.code]=0};
const PT=new Map;let pd0=0;        // mode polymérase : glisser = tourner, pincer = zoomer
cv.onpointerdown=e=>{if(PM||RX||NX||SX)cv.setPointerCapture(e.pointerId),PT.set(e.pointerId,[e.clientX,e.clientY]),pd0=0;else go&&!NV&&pick(e)};
cv.onpointermove=e=>{let a=PT.get(e.pointerId),x=e.clientX,y=e.clientY;if(!a||!(PM||RX||NX||SX))return;PT.set(e.pointerId,[x,y]);
  if(PT.size>1){let[q,r]=[...PT.values()],h=hypot(q[0]-r[0],q[1]-r[1])||1;pd0&&(z=cl(z*pd0/h,RX||NX?.0009:SX?SX.Q.zn||.0015:reg>1&&TG.nd<.03?.0005:.003,(RX||NX||SX).zx||.2),RX&&(RX.zt=0),NX&&(NX.zt=0),SX&&(SX.zt=0));pd0=h}else{let M=PM||RX||NX||SX;M.yaw+=(x-a[0])*.006;M.pit=cl(M.pit-(y-a[1])*.006,-1.2,1.2)}};
cv.onpointerup=cv.onpointercancel=e=>{PT.delete(e.pointerId);pd0=0};
onwheel=e=>{ct<0&&(reg||SX?(z=cl(z*2**(-e.deltaY*.002),RX||NX?.0009:SX?SX.Q.zn||.0015:reg>1&&TG.nd<.03?.0005:.002,(RX||NX||SX).zx||.4),RX&&(RX.zt=0),NX&&(NX.zt=0),SX&&(SX.zt=0)):ZM=cl(ZM*2**(-e.deltaY*.002),.35,4))};
{let J=$('joy'),n=J.firstChild;
 J.onpointerdown=J.onpointermove=e=>{if(e.type[7]=='d')J.setPointerCapture(e.pointerId);else if(!J.hasPointerCapture(e.pointerId))return;
   let b=J.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1,l=max(1,hypot(x,y));tjx=x/l;tjy=-y/l;n.style.transform=`translate(${tjx*34}px,${-tjy*34}px)`};
 J.onpointerup=J.onpointercancel=e=>{tjx=tjy=0;n.style.transform=''};
 document.querySelectorAll('#bt b').forEach(b=>{let v=+b.dataset.v,k=b.dataset.k;
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);k=='b'?tbo=1:k?tth=v:tzm=v;b.classList.add('on')};b.onpointerup=b.onpointercancel=e=>{k=='b'?tbo=0:k?tth=0:tzm=0;b.classList.remove('on')}});
 $('dst').onclick=()=>{do poi=(poi+1)%POI.length;while(!poi&&reg);hT=0};
}
$('ov').style.display='none';document.body.classList.add('ig');go=1;say(CF.hi,9);
if(GX){reg=2;ct=-1;chV.A=0;chG.n=chR.n=0;seenN=1;poi=2;z=.03;p=ad(ml(WX,.16),ml(t0,-.12));f=nm(ml(p,-1));u=pp(f);cf=f;cu=u;FG=TGT[2].slice();for(let i=min(9e3,G.L/3+600);i-->0;)sim(.1,0,0);say(G.hi,16)}       // gène chargé depuis UCSC : arrivée directe au locus, transcription déjà lancée
cam(1);requestAnimationFrame(tick);
