// Tous les fichiers de src/ partagent la même portée (voir docs/ARCHITECTURE.md). Une fonction déclarée deux fois remplace la première sans erreur,
// et un nom de boot() peut masquer un outil d'engine.js, gfx.js ou proteins.js. Ce contrôle liste ces deux cas ; il est lancé par « npm run build ».
const fs=require('fs'),path=require('path'),acorn=require('acorn');
const src=fs.readFileSync(path.join(__dirname,'..','dist','all.js'),'utf8'),A=acorn.parse(src,{ecmaVersion:2022});
const pat=(p,o)=>{if(!p)return o;p.type=='Identifier'?o.push(p.name):p.type=='ArrayPattern'?p.elements.forEach(e=>pat(e,o)):p.type=='ObjectPattern'?p.properties.forEach(e=>pat(e.value||e.argument,o)):p.type=='AssignmentPattern'?pat(p.left,o):p.type=='RestElement'&&pat(p.argument,o);return o};
const names=B=>B.flatMap(n=>n.type=='FunctionDeclaration'?[n.id.name]:n.type=='VariableDeclaration'?n.declarations.flatMap(d=>pat(d.id,[])):[]);
const boot=A.body.find(n=>n.type=='FunctionDeclaration'&&n.id.name=='boot'),G=names(A.body),I=names(boot.body.body);
const bad=[...I.filter((x,i)=>I.indexOf(x)!=i).map(x=>x+' (déclaré deux fois)'),...I.filter(x=>G.includes(x)).map(x=>x+' (masque un nom global)')];
if(bad.length){console.error('noms en conflit :',[...new Set(bad)].join(', '));process.exit(1)}console.log('noms : aucun conflit ('+(G.length+I.length)+')');
