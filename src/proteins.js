// ================= protéines de forme réelle =================
// PRD (protein-data.js) contient des surfaces calculées par tools/mk-proteins.py à partir de structures expérimentales.
// PRM(nom) : maillage, en µm ; y = axe (protéine membranaire : y = 0 au milieu de la membrane, +y du côté indiqué dans l'outil).
// pro(L,nom,p,y,x) pose une protéine au point p, axe y, tournée vers x (au hasard si x manque). dPS fait de même dans un bloc dynamique.
const PRMc={},PRM=k=>PRMc[k]||(PRMc[k]=(()=>{let[cs,b]=PRD[k],B=Uint8Array.from(atob(b),c=>c.charCodeAt(0)),D=new DataView(B.buffer),nv=D.getUint16(0,true),nt=D.getUint16(2,true),f=i=>D.getFloat32(i,true),sc=f(4),o=[f(8),f(12),f(16)],
  V=[],C=[],N=Array.from({length:nv},()=>[0,0,0]),I=[],q=20,h=0,i,a,b1,c;
  for(i=0;i<nv;i++,q+=4){V.push([0,1,2].map(k=>(o[k]+B[q+k]*sc)*1e-3));a=B[q+3];c=K(cs[a>>4]);C.push([c[0],c[1],c[2],.3+.7*(a&15)/15])}
  for(i=0;i<nt*3;i++){let x=0,s=0,y;do y=B[q++],x|=(y&127)<<s,s+=7;while(y&128);I.push(x=h-x);h=max(h,x+1)}
  for(i=0;i<nt*3;i+=3){[a,b1,c]=[I[i],I[i+1],I[i+2]];let n=cr(sb(V[b1],V[a]),sb(V[c],V[a]));for(let j of[a,b1,c])N[j]=ad(N[j],n)}
  N=N.map(nm);const mk=(V,N,C,I)=>mesh(I.map(i=>V[i]),2,0,I.map(i=>N[i]),I.flatMap(i=>C[i])),mn=[0,1,2].map(k=>min(...V.map(v=>v[k]))),ex=max(...[0,1,2].map(k=>max(...V.map(v=>v[k]))-mn[k])),
  // versions allégées, par regroupement des sommets sur une grille de g cases : dessinées quand la protéine est petite à l'écran
  lo=g=>{let M=new Map,W=[],Y=[],Z=[],J=[],id=V.map((v,i)=>{let k=v.map((x,j)=>(x-mn[j])/ex*g+.5|0).join(),a=M.get(k);if(a==null)M.set(k,a=W.length),W.push([0,0,0,0]),Y.push([0,0,0]),Z.push([0,0,0,0]);for(let j=0;j<3;j++)W[a][j]+=v[j],Y[a][j]+=N[i][j];C[i].forEach((c,j)=>Z[a][j]+=c);W[a][3]++;return a});
    for(let i=0;i<I.length;i+=3){let[a,b,c]=[id[I[i]],id[I[i+1]],id[I[i+2]]];a!=b&&b!=c&&a!=c&&J.push(a,b,c)}
    return mk(W.map(w=>ml(w,1/w[3])),Y.map(nm),Z.map((z,i)=>z.map(c=>c/W[i][3])),J)},m=mk(V,N,C,I);m.lod=[lo(9),lo(5)];m.ex=ex;
  // version très proche : une subdivision de Loop (quatre fois plus de facettes, surface lissée), calculée au premier besoin
  m.hi=()=>{let E=new Map,nb=V.map(()=>[0,0,0,0,0,0,0,0]),ed_=(a,b,c)=>{let k=a<b?a*65536+b:b*65536+a,e=E.get(k);if(e)e.o.push(c);else E.set(k,e={a,b,o:[c]});return e},T=[],W,Y;
    for(let i=0;i<I.length;i+=3){let[a,b,c]=[I[i],I[i+1],I[i+2]];T.push([a,b,c,ed_(a,b,c),ed_(b,c,a),ed_(c,a,b)])}
    for(let e of E.values())for(let[a,b]of[[e.a,e.b],[e.b,e.a]]){let q=nb[a];for(let j=0;j<3;j++)q[j]+=V[b][j];for(let j=0;j<4;j++)q[3+j]+=C[b][j];q[7]++}
    W=V.map((v,i)=>{let q=nb[i],n=q[7]||1,b=n==3?.1875:.375/n;return v.map((x,j)=>x*(1-n*b)+q[j]*b)});let D=C.map((c,i)=>{let q=nb[i],n=q[7]||1;return c.map((x,j)=>x*.6+q[3+j]/n*.4)});
    for(let e of E.values()){let o=e.o,t=o.length>1;e.i=W.length;W.push(V[e.a].map((x,j)=>t?.375*(x+V[e.b][j])+.125*(V[o[0]][j]+V[o[1]][j]):.5*(x+V[e.b][j])));D.push(C[e.a].map((x,j)=>(x+C[e.b][j])/2))}
    let J=T.flatMap(([a,b,c,x,y,z])=>[a,x.i,z.i,x.i,b,y.i,z.i,y.i,c,x.i,y.i,z.i]);Y=W.map(()=>[0,0,0]);for(let i=0;i<J.length;i+=3){let n=cr(sb(W[J[i+1]],W[J[i]]),sb(W[J[i+2]],W[J[i]]));for(let j=0;j<3;j++)Y[J[i+j]]=ad(Y[J[i+j]],n)}
    return mk(W,Y.map(nm),D,J)};
  return m})()),
// blocs dynamiques de protéines : remis à zéro au début de chaque image, envoyés à la fin (voir loop.js)
DPL=[],dyp=(k,cap,o={},r=1e4)=>{let h=dy(Ly(PRM(k),1e9,0,o),cap,[0,0,0],r);DPL.push(h);return h},
prF=(y,x)=>{y=nm(y);x=x?ma(x,y,-dt(x,y)):pp(y);x=nm(x);return[x,y,cr(x,y)]},
pro=(L,p,y,x,c=[1,1,1,1])=>{let F=prF(y,x);El(L,p,F[0],F[1],F[2],c)};
// le bloc se recentre sur sa première protéine : les vues guidées se jouent très loin de la cellule
function dPS(h,p,y,x,c=[1,1,1,1]){if(h.n>=h.cap)return;if(!h.n&&!h.m)h.c=p.slice();let F=prF(y,x),f=h.f,o=h.n++*16,q=h.c;for(let i=0;i<3;i++)f[o+i*4]=F[0][i],f[o+i*4+1]=F[1][i],f[o+i*4+2]=F[2][i],f[o+i*4+3]=p[i]-q[i],f[o+12+i]=c[i];f[o+15]=c[3]}
