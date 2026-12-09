// Controlla che i campi del CMS segnati «uguali nelle due lingue» (i18n: duplicate) abbiano
// davvero lo stesso valore nei file italiani e inglesi: se no, un salvataggio dal pannello
// sovrascriverebbe l’inglese. Uso: node scripts/controlla-lingue.cjs
const path=require('path'),fs=require('fs');const root=process.argv[2]||process.cwd();const yaml=require(path.join(root,'node_modules/js-yaml'));process.chdir(root);
const c=yaml.load(fs.readFileSync('public/admin/config.yml','utf8'));
const load=p=>{const t=fs.readFileSync(p,'utf8'); if(p.endsWith('.json'))return JSON.parse(t); const m=t.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/); const d=yaml.load(m[1])||{}; d.body=m[2]; return d};
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const rep={};
function walk(fields,a,b,p,who){ for(const f of fields||[]){ const x=a?.[f.name], y=b?.[f.name]; const key=p+f.name;
  if(f.i18n===undefined) (rep['SENZA i18n: '+key]=rep['SENZA i18n: '+key]||[]).push(who);
  if(f.widget==='list'&&(f.fields||f.types)){ const xs=x||[],ys=y||[];
    if(f.i18n===true) continue;
    if(xs.length!==ys.length){(rep['lista duplicate con numero di voci diverso: '+key]=rep['lista duplicate con numero di voci diverso: '+key]||[]).push(who);continue}
    xs.forEach((it,i)=>{ const fs_=f.types?(f.types.find(t=>t.name===it.tipo)||{}).fields:f.fields; if(f.types&&it.tipo!==ys[i].tipo)(rep['tipo diverso: '+key]=rep['tipo diverso: '+key]||[]).push(who); walk(fs_,it,ys[i],key+(f.types?'.'+it.tipo:'')+'.',who)});
  } else if(f.widget==='object'){ walk(f.fields,x,y,key+'.',who) }
  else if(f.i18n!==true && !same(x,y)) (rep[`${f.i18n} ma diverso: ${key}`]=rep[`${f.i18n} ma diverso: ${key}`]||[]).push(who+` [it=${JSON.stringify(x)?.slice(0,60)} | en=${JSON.stringify(y)?.slice(0,60)}]`);
}}
for(const col of c.collections){ if(col.divider||!col.i18n) continue;
  if(col.folder){ const it=col.folder.replace('{{locale}}','it'),en=col.folder.replace('{{locale}}','en');
    const A=fs.readdirSync(it).filter(x=>x.endsWith('.md')),B=fs.readdirSync(en).filter(x=>x.endsWith('.md'));
    for(const f of A) if(!B.includes(f)) console.log('solo IT:',col.name,f); for(const f of B) if(!A.includes(f)) console.log('solo EN:',col.name,f);
    for(const f of A.filter(x=>B.includes(x))) walk(col.fields,load(path.join(it,f)),load(path.join(en,f)),col.name+': ',f);
  } else for(const f of col.files){ if(!f.i18n) continue; walk(f.fields,load(f.file.replace('{{locale}}','it')),load(f.file.replace('{{locale}}','en')),col.name+'/'+f.name+': ',''); }
}
for(const[k,v]of Object.entries(rep)) console.log(k,'→',v.length, v.slice(0,3).join(' ; ').slice(0,330));
console.log('controllo finito');
