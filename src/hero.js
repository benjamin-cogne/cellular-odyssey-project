// ================= écran d'accueil : un spécimen réel, dessiné par le moteur du jeu =================
// Chaque cellule proposée a le sien (globule rouge, ribosome, récepteur…). Survoler une carte l'appelle ; sinon ils défilent.
// Le temps de calcul de ces images sert aussi de mesure : tier() en tire la qualité de départ quand elle est automatique.
const hero=(()=>{
  const SP=()=>[
    {n:'Globules rouges',x:'7,8 µm de diamètre. Profil mesuré par Evans et Fung (1972).',s:7.8,F:[.3,.06,.06],k:[[MRB,[.93,.2,.17,1]]],m:22,e:1.5},
    {n:'Ribosome',x:'25 à 30 nm. Structure humaine, PDB 4UG0.',s:.03,F:[.07,.12,.2],k:[['r60'],['r40']],m:9,e:1.25},
    {n:'Récepteur NMDA',x:'Détecteur de coïncidence des synapses. Structure PDB 7EOS.',s:.017,F:[.08,.09,.24],k:[['nmd']],m:9,e:1.35},
    {n:'Récepteur de la ryanodine',x:'Il libère le calcium qui fait battre le cœur. Structure PDB 7UA5.',s:.03,F:[.2,.1,.06],k:[['ryr']],m:7,e:1.3},
    {n:'V-ATPase',x:'La pompe à protons des vésicules synaptiques. Structure PDB 6WM2.',s:.026,F:[.05,.16,.17],k:[['vat']],m:9,e:1.25}],
  B=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches,g=lcgN(11),PO=Array.from({length:24},(_,i)=>[g(),g(),g(),g()*6.28,g()*6.28,g()]),nov=$('ov');
  let cur=0,nxt=-1,hold=0,fade=0,on=1,t0=0,tl=0,T=[],q=min(devicePixelRatio||1,1.5),lang=-1,lq=2,sw=0;
  const mob=matchMedia('(pointer:coarse)').matches,
  load=i=>B[i]||(B[i]=SP()[i].k.map(([m,c])=>({h:mkch({m:typeof m=='string'?PRM(m).hi():m,ch:[]},0,24,[0,0,0],1),c:c||[1,1,1,1]}))),
  label=()=>{let s=SP()[cur];$('hsn').textContent=s.n;$('hsx').textContent=s.x;lang=LG},
  frame=t=>{
    if(!on)return;if(GEN||nov.style.display=='none'){on=0;return}
    if(document.hidden){tl=0;return requestAnimationFrame(frame)}
    let dt_=tl?t-tl:0;if(dt_&&t0>1){T.push(dt_);T.length>24&&T.shift()}tl=t;t0++;
    let d=min(.05,dt_/1e3),W=innerWidth,H=innerHeight,s;
    // appel d'un autre spécimen : fondu
    if(!still&&(sw+=d)>9&&!hold&&nxt<0)nxt=(cur+1)%5;
    if(nxt>=0&&nxt!=cur){fade-=still?1:d*3;if(fade<=0){cur=nxt;nxt=-1;sw=0;fade=0;label()}}else{nxt=-1;fade=min(1,fade+(still?1:d*1.6))}
    $('hs').style.opacity=fade;if(lang!=LG)label();
    // trop lent : on allège, puis on s'arrête sur une image fixe
    let av=T.length>5?tier.ms():0;if(av>45&&t0%8==0){if(q>.8)q=max(.75,q*.75),T=[];else if(lq>1)lq=1,T=[];else if(av>120)on=2}
    s=SP()[cur];let b=load(cur),z=s.s,wide=W>H*1.05,w=W*q|0,h=H*q|0,a=w/h,fy=2.6,fx=fy/a,ox=wide?.42:0,oy=wide?0:.52,tt=(still?4e3:t)/1e3,
      n=z*.05,fa=z*60,A=(fa+n)/(n-fa),C=2*fa*n/(n-fa),V=[fx,0,0,0,0,fy,0,0,-ox,-oy,A,-1,0,0,C,0],D0=z*3.1*s.e*(wide?1:1.35);
    for(let e of b)e.h.n=0;
    for(let i=0;i<s.m;i++){let P=PO[i],k,r,y,x,p;
      if(!i)k=[0,sin(tt*.5)*z*.03,-D0];
      else{let u=(P[2]+tt*.006*(1+P[5]))%1,l=z*(16-u*13.5);k=[(P[0]*2-1)*l*.75/fy*max(1,a)+(wide?-ox*l/fx*.3:0),(P[1]*2-1)*l*1.05/fy-oy*l/fy*.3,-l];if(hypot(k[0]/k[2],k[1]/k[2])<.17&&l<D0*1.7||l<D0*.8&&hypot(k[0]/k[2],k[1]/k[2])<.5)continue}
      r=tt*(i?.12+.1*P[5]:.22)+P[3];y=[sin(P[4]+tt*.09)*(i?.9:.3),1,cos(P[4]+tt*.07)*(i?.9:.25)];if(cur==0&&!i)y=[.35,.75,.62+.2*sin(tt*.4)];p=prF(y,[cos(r),0,sin(r)]);
      for(let{h,c}of b){let f=h.f,o=h.n++*16;for(let j=0;j<3;j++)f[o+j*4]=p[0][j],f[o+j*4+1]=p[1][j],f[o+j*4+2]=p[2][j],f[o+j*4+3]=k[j],f[o+12+j]=c[j];f[o+15]=1}}
    draw(b,s,w,h,V,[A,C],[fx,fy],1/(z*9),D0,tt);
    if(on==1&&!(still&&t0>3&&fade>=1&&nxt<0))requestAnimationFrame(frame);else if(on==1)setTimeout(()=>requestAnimationFrame(frame),250)};
  function draw(b,s,W,H,V,ab,f,D,D0,t){
    if(cv.width!=W||cv.height!=H)cv.width=W,cv.height=H;
    let hq=HDR?(mob?1:lq):0,rt=hq&&targets(W,H),F=s.F.map(x=>x**2.2),P=pgs(hq)[0],U=P.u,I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],i,o;
    gl.bindFramebuffer(36160,hq?rt.f:null);gl.viewport(0,0,W,H);gl.disable(3042);gl.disable(2884);gl.depthMask(true);gl.enable(2929);gl.clearColor(0,0,0,1);gl.clear(16640);
    gl.depthMask(false);gl.disable(2929);fsq(fsp('sky',FSKY),{},{V,F,t,lq:hq?0:1});gl.enable(2929);gl.depthMask(true);
    gl.useProgram(P.p);gl.uniform1i(U.X,7);gl.uniformMatrix4fv(U.V,false,V);gl.uniformMatrix4fv(U.M,false,I);gl.uniform3fv(U.F,F);gl.uniform4f(U.J,D0*.5,D0*.5,-D0*.2,D0*.8);
    for(let[k,v]of[['D',D],['G',0],['A',1],['B',1],['N',0],['px',2/(f[1]*H)],['t',t],['gs',1.1],['T',2]])gl.uniform1f(U[k],v);
    for(let{h}of b){up(h);vao(h,0);gl.drawArraysInstanced(4,0,h.L.m.n,h.n)}
    if(!hq)return;
    gl.disable(2929);
    if(hq>1){gl.bindFramebuffer(36160,rt.fa);gl.viewport(0,0,rt.h[0],rt.h[1]);fsq(fsp('ao',FAO),{d:rt.d},{ab,f,r:[1/W,1/H]});
      gl.bindFramebuffer(36160,rt.fc);gl.viewport(0,0,W,H);gl.enable(3042);gl.blendFunc(0,768);fsq(fsp('ap',FAP),{a:rt.a,d:rt.d},{ab,r:[1/rt.h[0],1/rt.h[1]],s:[1/W,1/H],D});gl.disable(3042)}
    let M=rt.m,dn=fsp('dn',FDN),upp=fsp('up',FUP);
    for(i=0;i<5;i++)o=i?M[i-1]:{t:rt.c,w:W,h:H},gl.bindFramebuffer(36160,M[i].f),gl.viewport(0,0,M[i].w,M[i].h),fsq(dn,{c:o.t},{r:[1/o.w,1/o.h],h:i?0:1});
    if(hq>1)gl.bindFramebuffer(36160,rt.qf),gl.viewport(0,0,M[1].w,M[1].h),fsq(dn,{c:rt.c},{r:[2/W,2/H],h:0});
    gl.enable(3042);gl.blendFunc(1,1);for(i=4;i>0;i--)gl.bindFramebuffer(36160,M[i-1].f),gl.viewport(0,0,M[i-1].w,M[i-1].h),fsq(upp,{c:M[i].t},{r:[1/M[i].w,1/M[i].h]});gl.disable(3042);
    gl.bindFramebuffer(36160,rt.fl);gl.viewport(0,0,W,H);fsq(fsp('tn',FTN),{c:rt.c,b:M[0].t,d:rt.d,k:hq>1?rt.q:rt.c},{ab,D:D*.8,zs:D0*.5,dof:hq>1?1:0,bo:0,t});
    gl.bindFramebuffer(36160,null);fsq(fsp('fx',FXA),{c:rt.l},{r:[1/W,1/H]})}
  // qualité de départ, d'après la cadence mesurée ici (millisecondes par image, médiane)
  const tier=()=>{let m=tier.ms();return!HDR?0:m?m<24?mob?1:2:m<50?1:0:mob?1:2};
  tier.ms=()=>{let a=[...T].sort((x,y)=>x-y);return a.length?a[a.length>>1]:0};
  requestAnimationFrame(frame);
  return{tier,ms:tier.ms,call:(k,h)=>{hold=h;if(k!=null&&k!=cur)nxt=k;sw=0},stop:()=>{on=0}}})();
